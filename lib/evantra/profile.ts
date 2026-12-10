import { createClient } from "@supabase/supabase-js";
import { getSupabaseUserId, type EvantraProfile } from "./session";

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

  const bySubject = await database.from("profiles").select("id").eq("evantra_subject", profile.sub).maybeSingle();
  if (bySubject.error) throw bySubject.error;
  if (bySubject.data) {
    const updated = await database.from("profiles").update({ email, ...(name ? { full_name: name } : {}) }).eq("id", bySubject.data.id);
    if (updated.error) throw updated.error;
    return String(bySubject.data.id);
  }

  const byEmail = await database.from("profiles").select("id").eq("email", email).limit(2);
  if (byEmail.error) throw byEmail.error;
  if (byEmail.data.length > 1) throw new Error("More than one StoreForge profile matches this verified email.");
  if (byEmail.data.length === 1) {
    const updated = await database.from("profiles").update({
      evantra_subject: profile.sub,
      email,
      ...(name ? { full_name: name } : {}),
    }).eq("id", byEmail.data[0].id);
    if (updated.error) throw updated.error;
    return String(byEmail.data[0].id);
  }

  const created = await database.from("profiles").insert({
    id: getSupabaseUserId(profile.sub),
    evantra_subject: profile.sub,
    email,
    full_name: name,
    role: "customer",
  }).select("id").single();
  if (created.error) throw created.error;
  return String(created.data.id);
}
