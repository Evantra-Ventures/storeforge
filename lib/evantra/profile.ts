import { createClient } from "@supabase/supabase-js";
import { getSupabaseUserId, type EvantraProfile } from "./session";

export type SyncedStoreForgeProfile = {
  id: string;
  role: string | null;
  tenant_id: string | null;
  email: string;
  full_name: string | null;
};

/**
 * Evantra's userinfo does not always include the contact email (the provider
 * has been observed returning only `sub`, `first_name` and `last_name`).
 * StoreForge still needs a non-empty, unique email to identify a new profile,
 * so when the provider does not give one we derive a stable placeholder from
 * the subject. It is never used to contact the user and never sent to the
 * identity provider.
 */
function resolveEmail(profile: EvantraProfile) {
  const email = profile.email?.trim().toLowerCase();
  if (email) return email;
  const local = profile.sub.toLowerCase().replace(/[^a-z0-9._-]/g, "");
  return `${local || "evantra"}@users.evantra.local`;
}

/** True when Postgres/PostgREST reports a column that has not been migrated yet. */
function isMissingColumnError(error: unknown, column: string) {
  if (!error || typeof error !== "object") return false;
  const record = error as { code?: string; message?: string };
  return (
    record.code === "42703" &&
    typeof record.message === "string" &&
    record.message.includes(column)
  );
}

export async function syncEvantraProfile(profile: EvantraProfile) {
  if (!profile.sub) {
    throw new Error("A verified Evantra subject is required.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey)
    throw new Error("Supabase server credentials are not configured.");

  const database = createClient(url, serviceKey, {
    db: { schema: "storeforge" },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const deterministicId = getSupabaseUserId(profile.sub);
  const email = resolveEmail(profile);
  const name =
    (
      profile.name ||
      [profile.given_name, profile.family_name].filter(Boolean).join(" ") ||
      null
    )?.trim() || null;

  // 1. Returning user matched by their stable Evantra subject.
  const bySubject = await database
    .from("profiles")
    .select("id, role, tenant_id")
    .eq("evantra_subject", profile.sub)
    .maybeSingle();
  if (bySubject.error && !isMissingColumnError(bySubject.error, "evantra_subject")) {
    throw bySubject.error;
  }
  if (bySubject.data) {
    const updatePayload: Record<string, unknown> = {
      ...(name ? { full_name: name } : {}),
    };
    if (!isMissingColumnError(bySubject.error, "evantra_subject")) {
      updatePayload.email = email;
    }
    const updated = await database
      .from("profiles")
      .update(updatePayload)
      .eq("id", bySubject.data.id);
    if (updated.error && !isMissingColumnError(updated.error, "email")) {
      throw updated.error;
    }
    return {
      id: String(bySubject.data.id),
      role: bySubject.data.role ?? null,
      tenant_id: bySubject.data.tenant_id ?? null,
      email,
      full_name: name,
    } satisfies SyncedStoreForgeProfile;
  }

  // 2. Existing profile linked by email (e.g. created before Evantra sign-in).
  //    Skipped when the `email` column has not been migrated.
  if (!isMissingColumnError(bySubject.error, "evantra_subject")) {
    const byEmail = await database
      .from("profiles")
      .select("id, role, tenant_id")
      .eq("email", email)
      .limit(2);
    if (byEmail.error && !isMissingColumnError(byEmail.error, "email")) {
      throw byEmail.error;
    }
    if (byEmail.data && byEmail.data.length > 1)
      throw new Error(
        "More than one StoreForge profile matches this verified email.",
      );
    if (byEmail.data && byEmail.data.length === 1) {
      const updated = await database
        .from("profiles")
        .update({
          evantra_subject: profile.sub,
          email,
          ...(name ? { full_name: name } : {}),
        })
        .eq("id", byEmail.data[0].id);
      if (updated.error) throw updated.error;
      return {
        id: String(byEmail.data[0].id),
        role: byEmail.data[0].role ?? null,
        tenant_id: byEmail.data[0].tenant_id ?? null,
        email,
        full_name: name,
      } satisfies SyncedStoreForgeProfile;
    }
  }

  // 3. Existing profile created by this deterministic id (covers databases
  //    where evantra_subject/email have not been migrated yet, so a returning
  //    user is found instead of hitting a primary key conflict).
  const byId = await database
    .from("profiles")
    .select("id, role, tenant_id")
    .eq("id", deterministicId)
    .maybeSingle();
  if (byId.error) throw byId.error;
  if (byId.data) {
    const updated = await database
      .from("profiles")
      .update({ ...(name ? { full_name: name } : {}) })
      .eq("id", byId.data.id);
    if (updated.error) throw updated.error;
    return {
      id: String(byId.data.id),
      role: byId.data.role ?? null,
      tenant_id: byId.data.tenant_id ?? null,
      email,
      full_name: name,
    } satisfies SyncedStoreForgeProfile;
  }

  // 4. New customer profile.
  const baseInsert: Record<string, unknown> = {
    id: deterministicId,
    full_name: name,
    role: "customer",
  };
  const hasSubject = !isMissingColumnError(bySubject.error, "evantra_subject");
  const fullInsert = {
    ...baseInsert,
    ...(hasSubject ? { evantra_subject: profile.sub } : {}),
    email,
  };
  const created = await database
    .from("profiles")
    .insert(fullInsert)
    .select("id, role, tenant_id")
    .single();
  if (created.error && isMissingColumnError(created.error, "email")) {
    // Database predates the `email`/`evantra_subject` migration: insert only
    // the columns the table actually has so sign-in still works.
    const fallback = await database
      .from("profiles")
      .insert(baseInsert)
      .select("id, role, tenant_id")
      .single();
    if (fallback.error) throw fallback.error;
    return {
      id: String(fallback.data.id),
      role: fallback.data.role ?? null,
      tenant_id: fallback.data.tenant_id ?? null,
      email,
      full_name: name,
    } satisfies SyncedStoreForgeProfile;
  }
  if (created.error) throw created.error;
  return {
    id: String(created.data.id),
    role: created.data.role ?? null,
    tenant_id: created.data.tenant_id ?? null,
    email,
    full_name: name,
  } satisfies SyncedStoreForgeProfile;
}
