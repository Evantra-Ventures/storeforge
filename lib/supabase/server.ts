import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { EVANTRA_SESSION_COOKIE } from "@/lib/evantra/config";
import { createSupabaseAccessToken, decryptSession, toSupabaseUser } from "@/lib/evantra/session";

export const createClient = () => {
  const cookieStore = cookies();

  const authenticatedFetch: typeof fetch = async (input, init) => {
    const requestUrl = new URL(input instanceof Request ? input.url : String(input));
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const encoded = cookieStore.get(EVANTRA_SESSION_COOKIE)?.value;
    const session = encoded ? decryptSession(encoded) : null;

    const isSupabaseDataRequest = requestUrl.pathname.startsWith("/rest/v1/") || requestUrl.pathname.startsWith("/storage/v1/");
    if (supabaseUrl && requestUrl.origin === new URL(supabaseUrl).origin && isSupabaseDataRequest && session) {
      let accessToken: string | null = null;
      try {
        accessToken = createSupabaseAccessToken(session);
      } catch (error) {
        // Do not crash the whole page when the JWT signing key is missing or
        // misconfigured; fall back to an unauthenticated (anonymous) request
        // so RLS still protects data and the page renders.
        console.error("Evantra database token could not be minted on the server:", error instanceof Error ? error.message : error);
      }
      if (accessToken) {
        const headers = new Headers(input instanceof Request ? input.headers : undefined);
        new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
        headers.set("Authorization", `Bearer ${accessToken}`);
        return fetch(input, { ...init, headers });
      }
    }
    return fetch(input, init);
  };

  const client = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      db: { schema: "storeforge" },
      global: { fetch: authenticatedFetch },
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  (client.auth as unknown as { getUser: () => Promise<unknown> }).getUser = async () => {
    const encoded = cookieStore.get(EVANTRA_SESSION_COOKIE)?.value;
    const session = encoded ? decryptSession(encoded) : null;
    if (!session) return { data: { user: null }, error: null };
    return { data: { user: toSupabaseUser(session) }, error: null };
  };

  return client;
};
