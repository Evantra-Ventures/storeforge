import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { EVANTRA_SESSION_COOKIE } from "@/lib/evantra/config";
import { decryptSession } from "@/lib/evantra/session";

/**
 * True when the request carries a valid Evantra session cookie. Routes that
 * serve machine callers (Paystack webhooks, email workers, crons) must use
 * `createAdminClient()` instead of relying on a cookie-less user client.
 */
export function hasEvantraSession(cookieValue?: string) {
  return Boolean(cookieValue && decryptSession(cookieValue));
}

export type StoreforgeAdminClient = SupabaseClient;

/**
 * Service-role client for trusted server flows (payment webhooks, email
 * workers, admin APIs). It bypasses RLS, so every caller must authenticate the
 * request itself before touching tenant data.
 */
export function createAdminClient(): StoreforgeAdminClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase service credentials are not configured.");
  }

  // The `storeforge` schema param narrows the client generic, so it is cast
  // back to the schema-agnostic alias callers depend on.
  return createClient(url, serviceKey, {
    db: { schema: "storeforge" },
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      headers: { "X-Client-Info": "storeforge-server-admin" },
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  }) as unknown as StoreforgeAdminClient;
}

export { EVANTRA_SESSION_COOKIE };
