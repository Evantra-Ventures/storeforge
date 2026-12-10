import { createClient } from "@/lib/supabase/server";

/**
 * Destination after a successful Evantra sign-in.
 *
 * Ecommerce logic:
 * - A merchant (store_owner) belongs in their store dashboard / onboarding.
 * - A customer belongs back in the storefront where they were shopping, or
 *   their orders, never on the marketing homepage.
 * - An explicit, same-site `returnTo` (e.g. back to checkout) always wins.
 *
 * Returning `/` is only a last resort: landing merchants or shoppers on the
 * StoreForge marketing page makes it look like sign-in did nothing.
 */
export function sanitizeReturnTo(value?: string | null) {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;

  try {
    const url = new URL(value, "https://storeforge.local");
    if (url.origin !== "https://storeforge.local") return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export function isAuthRoute(pathname: string) {
  return [
    "/login",
    "/signup",
    "/start-selling",
    "/onboarding",
    "/api/auth",
  ].some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

type Role = "merchant" | "admin" | "customer" | "onboarding";

export type PostAuthDestination = {
  path: string;
  role: Role;
};

export async function resolvePostAuthDestination({
  requestedReturnTo,
  storeSlug,
}: {
  requestedReturnTo?: string | null;
  storeSlug?: string | null;
} = {}): Promise<PostAuthDestination> {
  const safeReturn = sanitizeReturnTo(requestedReturnTo);
  const usableReturn = safeReturn && !isAuthRoute(safeReturn) ? safeReturn : null;
  const profile = await getCurrentProfile();

  if (!profile) {
    // No profile row yet: ask for a store name to finish onboarding.
    return { path: usableReturn || "/onboarding", role: "onboarding" };
  }

  if (["admin", "super_admin", "platform_admin"].includes(profile.role || "")) {
    return { path: usableReturn || "/admin", role: "admin" };
  }

  if (profile.role === "customer") {
    const storeFront = storeSlug ? `/store/${encodeURIComponent(storeSlug)}` : null;
    return { path: usableReturn || storeFront || "/my-orders", role: "customer" };
  }

  if (!profile.tenant_id) {
    return { path: usableReturn || "/onboarding", role: "onboarding" };
  }

  // store_owner / owner and any remaining authenticated merchant roles.
  return { path: usableReturn || "/dashboard", role: "merchant" };
}

export async function getCurrentProfile() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, tenant_id, email")
    .eq("id", user.id)
    .maybeSingle();

  return profile ?? null;
}
