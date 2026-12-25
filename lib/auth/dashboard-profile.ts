import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { EVANTRA_SESSION_COOKIE } from "@/lib/evantra/config";
import { decryptSession } from "@/lib/evantra/session";

export type DashboardProfile = {
  id: string;
  role: string | null;
  tenant_id: string | null;
  email: string;
  full_name: string | null;
};

/**
 * Resolves the signed-in user's StoreForge profile from the verified Evantra
 * session cookie, using the service-role client.
 *
 * Why not `supabase.from("profiles")` with the user JWT: that depends on the
 * short-lived Supabase JWT (SUPABASE_JWT_PRIVATE_JWK / legacy secret). When
 * that key is missing or rotated, the request silently falls back to anon and
 * RLS hides the row — which used to bounce the user back to /login forever
 * right after a successful sign-in. The session cookie is already
 * authenticated here, so a trusted server-side read is both safe and
 * independent of the JWT key configuration.
 */
export async function getDashboardProfile(): Promise<DashboardProfile | null> {
  const cookieStore = await cookies();
  const encoded = cookieStore.get(EVANTRA_SESSION_COOKIE)?.value;
  const session = encoded ? decryptSession(encoded) : null;
  if (!session) return null;

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("profiles")
      .select("id, role, tenant_id, email, full_name")
      .eq("id", session.profileId)
      .maybeSingle();
    if (error) {
      console.error("Dashboard profile lookup failed:", {
        code: (error as { code?: string }).code,
        message: (error as { message?: string }).message,
      });
      return null;
    }
    return (data as DashboardProfile) ?? null;
  } catch (error) {
    console.error(
      "Dashboard profile lookup could not reach the database:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}
