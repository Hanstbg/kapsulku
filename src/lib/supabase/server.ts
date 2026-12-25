import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SUPABASE_KEY, SUPABASE_URL, envSiap } from "@/lib/env";

export async function buatSupabase() {
  const toko = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => toko.getAll(),
      setAll: (daftar) => {
        try {
          daftar.forEach(({ name, value, options }) => toko.set(name, value, options));
        } catch {
          // Server Component tidak boleh menulis cookie. Sesi diperbarui di proxy.ts.
        }
      },
    },
  });
}

/** Mengembalikan klien Supabase dan nama pengguna, atau null kalau belum login. */
export async function ambilSesi() {
  if (!envSiap) return null;
  const supabase = await buatSupabase();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;
  const nama = data.claims.user_metadata?.full_name;
  const email = typeof data.claims.email === "string" ? data.claims.email : "";
  return {
    supabase,
    userId: data.claims.sub,
    email,
    namaLengkap: (typeof nama === "string" && nama.trim() ? nama.trim() : "Teman").slice(0, 60),
    nama: typeof nama === "string" ? nama.split(" ")[0] : "",
  };
}

/** Sama seperti ambilSesi, tetapi mengalihkan ke halaman depan kalau belum login. */
export async function wajibLogin() {
  const sesi = await ambilSesi();
  if (!sesi) redirect("/");
  return sesi;
}
