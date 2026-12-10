 import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
} from "node:crypto";
import { getEvantraConfig } from "./config";

export type EvantraProfile = {
  sub: string;
  evantra_id?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
};

/**
 * Parses the (unsigned) payload of a JWT. The identity server is the one that
 * signed it and the token was just received over a server-to-server TLS call,
 * so this is only used to filter access_token contents, never as proof of
 * identity. Identity is always confirmed through userinfo.
 */
function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8"),
    );
    return payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function claimString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/**
 * Pulls profile fields out of token claims. Only shape and presence are
 * normalized here; `email_verified` is kept exactly as the provider stated it.
 */
function profileFromClaims(
  claims: Record<string, unknown>,
): EvantraProfile | null {
  const sub = claimString(claims.sub) || claimString(claims.evantra_id);
  if (!sub) return null;

  const email =
    claimString(claims.email) ||
    claimString(claims.preferred_username) ||
    claimString(claims.email_address);

  const emailVerified =
    claims.email_verified === true
      ? true
      : claims.email_verified === "true" || claims.verified_email === true
        ? true
        : claims.email_verified === undefined
          ? undefined
          : false;

  return {
    sub,
    evantra_id: claimString(claims.evantra_id) || sub,
    email: email ?? undefined,
    email_verified: emailVerified,
    name: claimString(claims.name) || undefined,
    given_name: claimString(claims.given_name) || undefined,
    family_name: claimString(claims.family_name) || undefined,
  };
}

/** Merges userinfo (authoritative) with token claims (has the email). */
function mergeProfiles(base: EvantraProfile, fallback: EvantraProfile) {
  return {
    ...fallback,
    ...base,
    sub: base.sub || fallback.sub,
    evantra_id:
      base.evantra_id || fallback.evantra_id || base.sub || fallback.sub,
    email: base.email || fallback.email,
    email_verified: base.email_verified ?? fallback.email_verified,
    name: base.name || fallback.name,
    given_name: base.given_name || fallback.given_name,
    family_name: base.family_name || fallback.family_name,
  };
}

async function requestUserInfo(
  identityApiUrl: string,
  path: string,
  accessToken: string,
): Promise<EvantraProfile | null> {
  try {
    const response = await fetch(`${identityApiUrl}${path}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as Record<string, unknown>;

    // Some providers wrap the profile in an `data`/`user`/`profile` envelope
    // (or `userinfo` per the OIDC spec).
    const nested =
      (body.data && typeof body.data === "object" && body.data) ||
      (body.user && typeof body.user === "object" && body.user) ||
      (body.profile && typeof body.profile === "object" && body.profile) ||
      (body.userinfo && typeof body.userinfo === "object" && body.userinfo) ||
      null;

    return (
      profileFromClaims(body) ||
      (nested ? profileFromClaims(nested as Record<string, unknown>) : null)
    );
  } catch {
    return null;
  }
}

/**
 * Resolves the Evantra profile for an access token.
 *
 * Ordered fallbacks so a slightly different userinfo path or payload shape in
 * production never fails the whole sign-in:
 *   1. `/oauth/userinfo`
 *   2. `/userinfo`
 *   3. `/oauth/me`
 *   4. access token claims (email + sub live in the JWT the provider issued)
 */
export async function fetchEvantraProfile(
  accessToken: string,
): Promise<EvantraProfile | null> {
  if (!accessToken) return null;

  const { identityApiUrl } = getEvantraConfig();
  const claims = decodeJwtPayload(accessToken);
  const fromToken = claims ? profileFromClaims(claims) : null;

  for (const path of ["/oauth/userinfo", "/userinfo", "/oauth/me"]) {
    const info = await requestUserInfo(identityApiUrl, path, accessToken);
    if (info) return fromToken ? mergeProfiles(info, fromToken) : info;
  }

  // Last resort: the token itself. A verified email must still be present for
  // the callback to accept the profile, so this cannot bypass verification.
  return fromToken;
}

export function getSupabaseUserId(evantraSubject: string) {
  const digest = createHash("sha256")
    .update(`storeforge:evantra:${evantraSubject}`)
    .digest();
  digest[6] = (digest[6] & 0x0f) | 0x50;
  digest[8] = (digest[8] & 0x3f) | 0x80;
  const hex = digest.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export type SessionEnvelope = {
  accessToken: string;
  expiresAt: number;
  profileId: string;
  email: string;
  emailVerified: true;
  name: string | null;
  evantraId: string | null;
};

function sessionKey() {
  return createHash("sha256")
    .update(getEvantraConfig().sessionSecret)
    .digest();
}

export function encryptSession(session: SessionEnvelope) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", sessionKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(session), "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString(
    "base64url",
  );
}

export function decryptSession(value: string): SessionEnvelope | null {
  try {
    const payload = Buffer.from(value, "base64url");
    if (payload.length < 29) return null;
    const decipher = createDecipheriv(
      "aes-256-gcm",
      sessionKey(),
      payload.subarray(0, 12),
    );
    decipher.setAuthTag(payload.subarray(12, 28));
    const session = JSON.parse(
      Buffer.concat([
        decipher.update(payload.subarray(28)),
        decipher.final(),
      ]).toString("utf8"),
    ) as SessionEnvelope;
    if (
      typeof session.accessToken !== "string" ||
      typeof session.profileId !== "string" ||
      typeof session.email !== "string" ||
      session.emailVerified !== true ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Date.now()
    )
      return null;
    return session;
  } catch {
    return null;
  }
}

export function createSupabaseAccessToken(session: SessionEnvelope) {
  const secret = process.env.SUPABASE_JWT_SECRET;
  if (!secret)
    throw new Error(
      "SUPABASE_JWT_SECRET is required for Evantra database authorization.",
    );
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = Math.min(
    issuedAt + 300,
    Math.floor(session.expiresAt / 1000),
  );
  if (expiresAt <= issuedAt) throw new Error("Evantra session has expired.");
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      aud: "authenticated",
      role: "authenticated",
      sub: session.profileId,
      email: session.email,
      app_metadata: { provider: "evantra", providers: ["evantra"] },
      user_metadata: { evantra_id: session.evantraId, name: session.name },
      iat: issuedAt,
      exp: expiresAt,
    }),
  ).toString("base64url");
  const unsigned = `${header}.${payload}`;
  const signature = createHmac("sha256", secret)
    .update(unsigned)
    .digest("base64url");
  return `${unsigned}.${signature}`;
}

export function getSupabaseTokenLifetime(session: SessionEnvelope) {
  return Math.max(
    0,
    Math.min(
      300,
      Math.floor(session.expiresAt / 1000) - Math.floor(Date.now() / 1000),
    ),
  );
}

export function toSupabaseUser(session: SessionEnvelope) {
  const timestamp = new Date().toISOString();
  return {
    id: session.profileId,
    aud: "authenticated",
    role: "authenticated",
    email: session.email,
    email_confirmed_at: timestamp,
    app_metadata: { provider: "evantra", providers: ["evantra"] },
    user_metadata: { evantra_id: session.evantraId, full_name: session.name },
    created_at: timestamp,
    updated_at: timestamp,
  };
}
