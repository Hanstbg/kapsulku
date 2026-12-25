export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

// false kalau .env.local belum diisi atau masih berisi contoh.
export const envSiap =
  SUPABASE_URL.startsWith("http") && SUPABASE_KEY.length > 0 && !/x{8}/.test(SUPABASE_URL + SUPABASE_KEY);
