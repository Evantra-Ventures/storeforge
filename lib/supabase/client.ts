import { createBrowserClient } from "@supabase/ssr";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function authenticatedFetch(input: RequestInfo | URL, init?: RequestInit) {
  const requestUrl = new URL(input instanceof Request ? input.url : String(input));
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const isSupabaseDataRequest = requestUrl.pathname.startsWith("/rest/v1/") || requestUrl.pathname.startsWith("/storage/v1/");
  if (supabaseUrl && requestUrl.origin === new URL(supabaseUrl).origin && isSupabaseDataRequest) {
    if (!cachedToken || cachedToken.expiresAt <= Date.now()) {
      const tokenResponse = await fetch("/api/auth/evantra/db-token", { cache: "no-store", credentials: "same-origin" });
      if (tokenResponse.ok) {
        const body = (await tokenResponse.json()) as { access_token: string; expires_in: number };
        cachedToken = { value: body.access_token, expiresAt: Date.now() + Math.max(0, Math.min(30, body.expires_in - 5)) * 1000 };
      }
    }

    if (cachedToken) {
      const headers = new Headers(input instanceof Request ? input.headers : undefined);
      new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
      headers.set("Authorization", `Bearer ${cachedToken.value}`);
      return fetch(input, { ...init, headers });
    }
  }
  return fetch(input, init);
}

export const createClient = () => {
  const client = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { db: { schema: "storeforge" }, global: { fetch: authenticatedFetch } }
  );

  (client.auth as unknown as { getUser: () => Promise<unknown> }).getUser = async () => {
    try {
      const response = await fetch("/api/auth/evantra/session", { cache: "no-store", credentials: "same-origin" });
      if (!response.ok) return { data: { user: null }, error: null };
      const body = await response.json();
      return { data: { user: body.user }, error: null };
    } catch {
      // Network hiccup: treat as signed out instead of hanging the caller.
      return { data: { user: null }, error: null };
    }
  };

  return client;
};
