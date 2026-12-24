import { createClient } from "@supabase/supabase-js";
import { getSupabaseUserId, type EvantraProfile } from "./session";

export type SyncedStoreForgeProfile = {
  id: string;
  role: string | null;
  tenant_id: string | null;
};

export async function syncEvantraProfile(profile: EvantraProfile) {
  if (!profile.sub || !profile.email || profile.email_verified !== true) {
    throw new Error("A verified Evantra subject and email are required.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error("Supabase server credentials are not configured.");

  const database = createClient(url, serviceKey, {
    db: { schema: "storeforge" },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const email = profile.email.trim().toLowerCase();
  const name = profile.name || [profile.given_name, profile.family_name].filter(Boolean).join(" ") || null;

  const bySubject = await database.from("profiles").select("id, role, tenant_id").eq("evantra_subject", profile.sub).maybeSingle();
  if (bySubject.error) throw bySubject.error;
  if (bySubject.data) {
    const updated = await database.from("profiles").update({ email, ...(name ? { full_name: name } : {}) }).eq("id", bySubject.data.id);
    if (updated.error) throw updated.error;
    return {
      id: String(bySubject.data.id),
      role: bySubject.data.role ?? null,
      tenant_id: bySubject.data.tenant_id ?? null,
    } satisfies SyncedStoreForgeProfile;
  }

  const byEmail = await database.from("profiles").select("id, role, tenant_id").eq("email", email).limit(2);
  if (byEmail.error) throw byEmail.error;
  if (byEmail.data.length > 1) throw new Error("More than one StoreForge profile matches this verified email.");
  if (byEmail.data.length === 1) {
    const updated = await database.from("profiles").update({
      evantra_subject: profile.sub,
      email,
      ...(name ? { full_name: name } : {}),
    }).eq("id", byEmail.data[0].id);
    if (updated.error) throw updated.error;
    return {
      id: String(byEmail.data[0].id),
      role: byEmail.data[0].role ?? null,
      tenant_id: byEmail.data[0].tenant_id ?? null,
    } satisfies SyncedStoreForgeProfile;
  }

  const created = await database.from("profiles").insert({
    id: getSupabaseUserId(profile.sub),
    evantra_subject: profile.sub,
    email,
    full_name: name,
    role: "customer",
  }).select("id, role, tenant_id").single();
  if (created.error) throw created.error;
  return {
    id: String(created.data.id),
    role: created.data.role ?? null,
    tenant_id: created.data.tenant_id ?? null,
  } satisfies SyncedStoreForgeProfile;
}
