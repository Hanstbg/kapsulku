import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/env";

/**
 * Klien dengan kunci rahasia yang melewati RLS. Hanya untuk server, dan hanya
 * dipakai setelah pemilik data dipastikan lewat wajibLogin().
 */
export function buatAdmin() {
  const kunci = process.env.SUPABASE_SECRET_KEY;
  if (!kunci) return null;
  return createClient(SUPABASE_URL, kunci, { auth: { persistSession: false, autoRefreshToken: false } });
}
