import { NextRequest, NextResponse } from "next/server";
import { EVANTRA_SESSION_COOKIE } from "@/lib/evantra/config";
import { createSupabaseAccessToken, decryptSession, getSupabaseTokenLifetime } from "@/lib/evantra/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const encoded = request.cookies.get(EVANTRA_SESSION_COOKIE)?.value;
  const session = encoded ? decryptSession(encoded) : null;
  if (!session) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  try {
    return NextResponse.json(
      { access_token: createSupabaseAccessToken(session), token_type: "bearer", sub: session.profileId, expires_in: getSupabaseTokenLifetime(session) },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  } catch {
    return NextResponse.json({ error: "database_auth_unavailable" }, { status: 503 });
  }
}
