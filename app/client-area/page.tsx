import { redirect } from "next/navigation";
import {
  sanitizeReturnTo,
  resolvePostAuthDestination,
} from "@/lib/auth/post-auth";

export const dynamic = "force-dynamic";

/**
 * Neutral post-sign-in landing page.
 *
 * Both `/start` and the callback point at `/client-area` so the real
 * destination can be computed once, on the server, after the session cookie is
 * in place. This is what fixes the "signed in, but bounced to the homepage"
 * behaviour: the user is never sent to `/` while signing in.
 */
export default async function ClientAreaPage({
  searchParams,
}: {
  searchParams?: { store?: string; returnTo?: string; next?: string };
}) {
  const requestedReturnTo =
    sanitizeReturnTo(searchParams?.returnTo) ||
    sanitizeReturnTo(searchParams?.next);
  const storeSlug = searchParams?.store || null;

  const { path } = await resolvePostAuthDestination({
    requestedReturnTo,
    storeSlug,
  });
  redirect(path);
}
