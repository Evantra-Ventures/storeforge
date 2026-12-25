import { createClient } from "@/lib/supabase/server";
import type { SyncedStoreForgeProfile } from "@/lib/evantra/profile";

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
  syncedProfile,
}: {
  requestedReturnTo?: string | null;
  storeSlug?: string | null;
  syncedProfile?: SyncedStoreForgeProfile;
} = {}): Promise<PostAuthDestination> {
  const safeReturn = sanitizeReturnTo(requestedReturnTo);
  const onboardingReturn =
    safeReturn === "/onboarding" || safeReturn?.startsWith("/onboarding?")
      ? safeReturn
      : null;
  const usableReturn = safeReturn && !isAuthRoute(safeReturn) ? safeReturn : null;
  // The callback chooses a destination before its new session cookie reaches
  // the browser, so use the profile it just synced when available.
  const profile = syncedProfile ?? (await getCurrentProfile());

  if (!profile) {
    // No profile row yet: ask for a store name to finish onboarding.
    return { path: onboardingReturn || usableReturn || "/onboarding", role: "onboarding" };
  }

  if (["admin", "super_admin", "platform_admin"].includes(profile.role || "")) {
    // One dashboard: admins get the merchant dashboard too, with a link to
    // the admin console in the sidebar for cross-navigation.
    return { path: usableReturn || "/dashboard", role: "admin" };
  }

  if (onboardingReturn && !profile.tenant_id) {
    return { path: onboardingReturn, role: "onboarding" };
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
