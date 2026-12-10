import { NextRequest, NextResponse } from "next/server";
import { EVANTRA_SESSION_COOKIE, getCookieOptions } from "@/lib/evantra/config";

export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/", request.url), { status: 303 });
  response.cookies.set(EVANTRA_SESSION_COOKIE, "", { ...getCookieOptions(0), maxAge: 0 });
  return response;
}
