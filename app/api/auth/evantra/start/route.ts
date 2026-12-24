import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  EVANTRA_RETURN_TO_COOKIE,
  EVANTRA_STATE_COOKIE,
  EVANTRA_VERIFIER_COOKIE,
  getCookieOptions,
  getEvantraConfig,
} from "@/lib/evantra/config";
import { sanitizeReturnTo } from "@/lib/auth/post-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const config = getEvantraConfig();
    // OAuth cookies are host-only. Always begin the flow on the same origin
    // that is registered as the callback host, otherwise a custom/preview
    // domain can lose the state and PKCE cookies on the way back.
    if (request.nextUrl.origin !== config.siteUrl) {
      const canonicalStartUrl = new URL(
        `${request.nextUrl.pathname}${request.nextUrl.search}`,
        config.siteUrl,
      );
      return NextResponse.redirect(canonicalStartUrl);
    }

    const state = randomBytes(32).toString("base64url");
    const verifier = randomBytes(48).toString("base64url");
    const challenge = createHash("sha256").update(verifier).digest("base64url");

    const authorize = new URL(`${config.identityApiUrl}/oauth/authorize`);
    authorize.search = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: "code",
      scope: config.scopes,
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
    }).toString();

    // Only same-site paths are remembered. Anything else (including the
    // homepage) is intentionally dropped so the callback can pick the right
    // landing page from the user's role instead of dumping them on `/`.
    const returnTo = sanitizeReturnTo(
      request.nextUrl.searchParams.get("returnTo"),
    );
    const storeSlug = request.nextUrl.searchParams.get("store");
    const pendingDestination = storeSlug
      ? `/client-area?store=${encodeURIComponent(storeSlug)}`
      : returnTo;

    const response = NextResponse.redirect(authorize);
    response.cookies.set(EVANTRA_STATE_COOKIE, state, getCookieOptions(600));
    response.cookies.set(
      EVANTRA_VERIFIER_COOKIE,
      verifier,
      getCookieOptions(600),
    );

    response.cookies.set(
      EVANTRA_RETURN_TO_COOKIE,
      pendingDestination || "",
      {
        ...getCookieOptions(pendingDestination ? 600 : 0),
        maxAge: pendingDestination ? 600 : 0,
      },
    );

    return response;
  } catch (error) {
    console.error("Evantra sign-in configuration error:", error);
    return NextResponse.redirect(
      new URL("/login?error=identity_unavailable", request.url),
    );
  }
}
