import { NextRequest, NextResponse } from "next/server";
import { EVANTRA_SESSION_COOKIE } from "@/lib/evantra/config";
import { decryptSession, toSupabaseUser } from "@/lib/evantra/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const encoded = request.cookies.get(EVANTRA_SESSION_COOKIE)?.value;
  const session = encoded ? decryptSession(encoded) : null;
  if (!session) return NextResponse.json({ user: null }, { status: 401, headers: { "Cache-Control": "no-store" } });

  return NextResponse.json({ user: toSupabaseUser(session) }, { headers: { "Cache-Control": "no-store, private" } });
}
