import { NextResponse } from "next/server";
import { getEvantraConfig } from "@/lib/evantra/config";

/**
 * Evantra client registration reference for StoreForge.
 * This is public information (no secrets) used to register the OAuth client.
 */
export async function GET() {
  let redirectUri: string | null = null;
  let identityApiUrl: string | null = null;
  let configurationError: string | null = null;

  try {
    const config = getEvantraConfig();
    redirectUri = config.redirectUri;
    identityApiUrl = config.identityApiUrl;
  } catch (error) {
    configurationError =
      error instanceof Error ? error.message : "Evantra is not configured.";
  }

  return NextResponse.json(
    {
      ok: !configurationError,
      clientId: process.env.EVANTRA_CLIENT_ID || null,
      callbackUrl: redirectUri,
      identityApiUrl,
      scopes: ["openid", "profile", "email"],
      grantType: "authorization_code",
      codeChallengeMethod: "S256",
      clientSecretConfigured: Boolean(process.env.EVANTRA_CLIENT_SECRET),
      configurationError,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
