import { NextRequest, NextResponse } from "next/server";
import {
  EVANTRA_RETURN_TO_COOKIE,
  EVANTRA_SESSION_COOKIE,
  EVANTRA_STATE_COOKIE,
  EVANTRA_VERIFIER_COOKIE,
  getCookieOptions,
  getEvantraConfig,
} from "@/lib/evantra/config";
import {
  encryptSession,
  fetchEvantraProfile,
  introspectEvantraToken,
} from "@/lib/evantra/session";
import { syncEvantraProfile } from "@/lib/evantra/profile";
import {
  sanitizeReturnTo,
  resolvePostAuthDestination,
} from "@/lib/auth/post-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type EvantraConfig = ReturnType<typeof getEvantraConfig>;

/**
 * Exchanges the authorization code at `/oauth/token`. Falls back to `/token`
 * and retries without `client_secret` when the identity server rejects it, so
 * a confidential-secret mismatch does not break PKCE sign-in in production.
 */
async function exchangeCode({
  config,
  code,
  verifier,
}: {
  config: EvantraConfig;
  code: string;
  verifier: string;
}) {
  const params = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: config.clientId,
    ...(config.clientSecret ? { client_secret: config.clientSecret } : {}),
    code,
    redirect_uri: config.redirectUri,
    code_verifier: verifier,
  });

  const post = (path: string, withSecret: boolean) => {
    const retry = new URLSearchParams(params);
    if (!withSecret) retry.delete("client_secret");
    return fetch(`${config.identityApiUrl}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: retry,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  };

  const path = "/oauth/token";
  let response = await post(path, true);
  if (response.status === 405) response = await post("/token", true);
  if (config.clientSecret && (response.status === 401 || response.status === 400)) {
    // Public client: ignore the secret and rely on PKCE.
    response = await post(path, false);
    if (response.status === 405) response = await post("/token", false);
  }
  return response;
}

export async function GET(request: NextRequest) {
  // A misconfigured deployment must still land the user on a usable page with
  // an error code, not on a 500 from the identity callback.
  let config: EvantraConfig;
  try {
    config = getEvantraConfig();
  } catch (error) {
    console.error("Evantra callback configuration error:", error);
    return NextResponse.redirect(
      new URL("/login?error=identity_unavailable", request.nextUrl.origin),
    );
  }

  const requestedReturnTo = sanitizeReturnTo(
    request.cookies.get(EVANTRA_RETURN_TO_COOKIE)?.value ||
      request.nextUrl.searchParams.get("returnTo"),
  );

  const clearFlowCookies = (response: NextResponse) => {
    for (const name of [
      EVANTRA_STATE_COOKIE,
      EVANTRA_VERIFIER_COOKIE,
      EVANTRA_RETURN_TO_COOKIE,
    ]) {
      response.cookies.set(name, "", { ...getCookieOptions(0), maxAge: 0 });
    }
    return response;
  };

  const fail = (reason: string) => {
    const url = new URL("/login", request.nextUrl.origin);
    url.searchParams.set("error", reason);
    const safeReturn = sanitizeReturnTo(requestedReturnTo);
    if (safeReturn) url.searchParams.set("redirect", safeReturn);
    return clearFlowCookies(NextResponse.redirect(url));
  };

  const error = request.nextUrl.searchParams.get("error");
  // `access_denied` is the user choosing "Deny access" on the consent screen,
  // not a broken sign-in. Tell them plainly so they can retry.
  if (error === "access_denied") return fail("identity_access_denied");
  if (error) return fail("identity_sign_in_failed");

  const code = request.nextUrl.searchParams.get("code");
  const returnedState = request.nextUrl.searchParams.get("state");
  const expectedState = request.cookies.get(EVANTRA_STATE_COOKIE)?.value;
  const verifier = request.cookies.get(EVANTRA_VERIFIER_COOKIE)?.value;
  if (!code || !returnedState || returnedState !== expectedState || !verifier) {
    console.warn("Evantra callback state validation failed", {
      hasCode: Boolean(code),
      hasReturnedState: Boolean(returnedState),
      hasExpectedStateCookie: Boolean(expectedState),
      stateMatches: Boolean(returnedState && expectedState && returnedState === expectedState),
      hasVerifierCookie: Boolean(verifier),
    });
    return fail("identity_state_invalid");
  }

  let callbackStage = "token_exchange";
  try {
    const tokenResponse = await exchangeCode({
      config,
      code,
      verifier,
    });
    if (!tokenResponse.ok) {
      const detail = await tokenResponse.text().catch(() => "");
      throw new Error(
        `Evantra token exchange failed (${tokenResponse.status}): ${detail.slice(0, 300)}`,
      );
    }

    const tokens = (await tokenResponse.json()) as {
      access_token?: string;
      expires_in?: number;
      token_type?: string;
    };
    if (
      !tokens.access_token ||
      (tokens.token_type && tokens.token_type.toLowerCase() !== "bearer")
    ) {
      throw new Error("Invalid Evantra token response.");
    }

    callbackStage = "profile_fetch";
    const profile = await fetchEvantraProfile(tokens.access_token);

    // Evantra's userinfo currently omits the contact email and the
    // `email_verified` flag, so a missing email must not fail the sign-in.
    // Introspection is a secondary source of the account id (and confirms the
    // token is active); it is never required for a usable userinfo `sub`.
    if (profile && !profile.sub) {
      const introspected = await introspectEvantraToken(tokens.access_token);
      if (introspected?.accountId) profile.sub = introspected.accountId;
    }
    if (!profile?.sub) throw new Error("Evantra did not return a verified profile.");
    // If Evantra explicitly says the email is not verified, refuse the
    // sign-in. A missing email claim is different: the provider simply does
    // not always emit it, and the profile sync handles that case.
    if (profile.email && profile.email_verified === false) {
      throw new Error("Evantra did not return a verified profile.");
    }

    callbackStage = "profile_sync";
    const syncedProfile = await syncEvantraProfile(profile);
    const displayName =
      profile.name ||
      [profile.given_name, profile.family_name].filter(Boolean).join(" ") ||
      syncedProfile.full_name ||
      null;

    const maxAge = Math.min(Math.max(tokens.expires_in || 3600, 60), 86400);
    const sessionCookie = encryptSession({
      accessToken: tokens.access_token,
      expiresAt: Date.now() + maxAge * 1000,
      profileId: syncedProfile.id,
      email: syncedProfile.email,
      emailVerified: true,
      name: displayName,
      evantraId: profile.evantra_id || profile.sub,
    });

    // Decide the landing page from the user's actual role on the server so
    // merchants land in their dashboard and customers land in the storefront.
    callbackStage = "post_auth_redirect";
    const { path } = await resolvePostAuthDestination({
      requestedReturnTo,
      storeSlug: request.nextUrl.searchParams.get("store"),
      syncedProfile,
    });

    const destination = new URL(path, request.nextUrl.origin);

    const response = NextResponse.redirect(destination);

    // Set the session cookie explicitly, replacing any older copy of the same
    // cookie. This is what stops the browser from silently dropping the
    // session and sending the user back to the public homepage.
    response.cookies.set(
      EVANTRA_SESSION_COOKIE,
      sessionCookie,
      getCookieOptions(maxAge),
    );

    return clearFlowCookies(response);
  } catch (callbackError) {
    console.error("Evantra callback failed", {
      stage: callbackStage,
      error:
        callbackError instanceof Error
          ? callbackError.message
          : "Unknown callback error",
    });
    const reason =
      callbackError instanceof Error &&
      callbackError.message === "Supabase server credentials are not configured."
        ? "store_setup_unavailable"
        : "identity_sign_in_failed";
    return fail(reason);
  }
}
