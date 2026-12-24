import type { NextRequest } from "next/server";
import { GET as handleEvantraCallback } from "@/app/api/auth/evantra/callback/route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  return handleEvantraCallback(request);
}
