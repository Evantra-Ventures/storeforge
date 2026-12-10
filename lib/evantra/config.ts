const DEFAULT_IDENTITY_API_URL = "https://evantra-headquarters.onrender.com";

/**
 * Normalizes a configured base URL. The result never carries a trailing
 * path, slash or query, so `${base}/oauth/token` can be built safely even when
 * the deployed value was pasted as `https://host/` or `https://host/oauth`.
 */
function normalizeUrl(value: string | undefined, fallback?: string) {
  const candidate = cleanValue(value) || fallback || "";
  if (!candidate) return null;
  try {
    return new URL(candidate).origin;
  } catch {
    throw new Error(`Invalid URL configured: "${candidate}"`);
  }
}

/**
 * Strips whitespace, stray surrounding quotes and any `NAME=` prefix that
 * hosts (or copy-pasted `.env` lines) sometimes leave on the value. A secret
 * that is silently "  " or `"abc"` is worse than a missing one.
 */
function cleanValue(value: string | undefined) {
  if (!value) return "";
  let cleaned = value.trim().replace(/^(['"])(.*)\1$/s, "$2").trim();
  const assignment = cleaned.match(/^[A-Z0-9_]+\s*=\s*(.*)$/s);
  if (assignment) cleaned = assignment[1].trim().replace(/^(['"])(.*)\1$/s, "$2").trim();
  return cleaned;
}

/**
 * Returns the trimmed value unless it is an unedited placeholder such as
 * `replace_with_your_evantra_client_secret` or `replace_me`. Placeholders are
 * treated as "not configured" instead of being sent to the identity provider.
 */
function realValue(value: string | undefined) {
  const cleaned = cleanValue(value);
  if (!cleaned) return "";
  if (/^(replace[_-]|your[_-]|change[_-]|changeme|<)/i.test(cleaned)) return "";
  return cleaned;
}

function getSiteUrl() {
  const configured = normalizeUrl(
    cleanValue(process.env.NEXT_PUBLIC_SITE_URL),
  );
  if (configured) return new URL(configured);

  const vercelUrl =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelUrl)
    return new URL(
      vercelUrl.startsWith("http") ? vercelUrl : `https://${vercelUrl}`,
    );

  return new URL("http://localhost:3000");
}

export function getEvantraConfig() {
  const clientId = realValue(process.env.EVANTRA_CLIENT_ID);
  const sessionSecret = realValue(process.env.EVANTRA_SESSION_SECRET);
  const siteUrl = getSiteUrl();

  if (!clientId) throw new Error("EVANTRA_CLIENT_ID is not configured.");
  if (sessionSecret.length < 32)
    throw new Error("EVANTRA_SESSION_SECRET must be at least 32 characters.");

  const identityApiUrl = normalizeUrl(
    cleanValue(process.env.EVANTRA_IDENTITY_API_URL),
    DEFAULT_IDENTITY_API_URL,
  );
  if (!identityApiUrl)
    throw new Error("EVANTRA_IDENTITY_API_URL is not configured.");

  if (
    process.env.NODE_ENV === "production" &&
    !identityApiUrl.startsWith("https:")
  ) {
    throw new Error("EVANTRA_IDENTITY_API_URL must use HTTPS in production.");
  }
  if (process.env.NODE_ENV === "production" && siteUrl.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS in production.");
  }

  // Public (PKCE-only) clients have no secret. Treat blank or placeholder
  // values as "no secret" rather than sending a bogus client_secret.
  const clientSecret = realValue(process.env.EVANTRA_CLIENT_SECRET);

  return {
    clientId,
    clientSecret: clientSecret || null,
    identityApiUrl,
    siteUrl: siteUrl.origin,
    redirectUri: new URL("/api/auth/evantra/callback", siteUrl).toString(),
    sessionSecret,
    scopes: "openid profile email",
  };
}

export const EVANTRA_SESSION_COOKIE = "storeforge_evantra_session";
export const EVANTRA_STATE_COOKIE = "storeforge_evantra_state";
export const EVANTRA_VERIFIER_COOKIE = "storeforge_evantra_verifier";
export const EVANTRA_RETURN_TO_COOKIE = "storeforge_evantra_return_to";

export function getCookieOptions(maxAge: number) {
  return {
    // Never expect the identity flow to work over plain HTTP in production;
    // forcing `secure` there keeps cookies off insecure transports.
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" ||
      process.env.EVANTRA_COOKIE_SECURE === "true",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
