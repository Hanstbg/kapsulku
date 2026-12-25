"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { buatSupabase, wajibLogin } from "@/lib/supabase/server";
import { PERTANYAAN, tahunValid } from "@/lib/wrapped";

export type Hasil = { galat?: string };

function pesanGalat(kode: string | undefined, bawaan: string) {
  if (kode === "PGRST205" || kode === "PGRST202" || kode === "42P01")
    return "Tabel database belum ada. Jalankan supabase/001_tahap1.sql di SQL Editor Supabase.";
  return bawaan;
}

export async function masukGoogle() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? "http";
  const supabase = await buatSupabase();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${proto}://${host}/auth/callback` },
  });
  if (error || !data.url) redirect("/?galat=login");
  redirect(data.url);
}

export async function keluar() {
  const supabase = await buatSupabase();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}

export async function simpanWrapped(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase, userId } = await wajibLogin();
  const tahun = tahunValid(String(form.get("tahun")));
  if (!tahun) return { galat: "Tahun tidak valid." };

  const answers: Record<string, string> = {};
  for (const p of PERTANYAAN) {
    const isi = String(form.get(p.kunci) ?? "").replace(/\s+/g, " ").trim();
    if (!isi) return { galat: `Isi dulu bagian "${p.label}".` };
    if (isi.length > p.maks) return { galat: `"${p.label}" paling panjang ${p.maks} karakter.` };
    answers[p.kunci] = isi;
  }

  const { error } = await supabase
    .from("wrapped")
    .upsert({ user_id: userId, year: tahun, answers }, { onConflict: "user_id,year" });
  if (error) {
    console.error("simpanWrapped", error.code, error.message);
    return { galat: pesanGalat(error.code, "Wrapped belum tersimpan. Periksa koneksi, lalu simpan lagi.") };
  }
  revalidatePath("/rak");
  redirect(form.get("baru") ? `/wrapped/${tahun}/putar` : `/wrapped/${tahun}`);
}

export async function kunciKapsul(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase } = await wajibLogin();
  const judul = String(form.get("judul") ?? "").trim();
  const pesan = String(form.get("pesan") ?? "").replace(/\r\n/g, "\n").trim();
  const buka = new Date(String(form.get("buka") ?? ""));

  if (!judul || judul.length > 100) return { galat: "Judul harus diisi, paling panjang 100 karakter." };
  if (!pesan || pesan.length > 10000) return { galat: "Pesan harus diisi, paling panjang 10.000 karakter." };
  if (Number.isNaN(buka.getTime()) || buka.getTime() <= Date.now())
    return { galat: "Pilih waktu buka yang belum lewat." };

  // Satu transaksi di database. Isi pesan tidak pernah dikirim balik.
  const { data: id, error } = await supabase.rpc("create_capsule", {
    p_title: judul,
    p_message: pesan,
    p_open_at: buka.toISOString(),
  });
  if (error) {
    console.error("kunciKapsul", error.code);
    if (error.code === "42501") return { galat: "Pilih waktu buka yang belum lewat." };
    return { galat: pesanGalat(error.code, "Kapsul belum terkunci. Periksa koneksi, lalu coba lagi.") };
  }
  revalidatePath("/rak");
  redirect(`/kapsul/${id}?baru=1`);
}

export async function hapusKapsul(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase } = await wajibLogin();
  const { error } = await supabase.from("capsules").delete().eq("id", String(form.get("id")));
  if (error) return { galat: "Kapsul belum terhapus. Coba lagi." };
  revalidatePath("/rak");
  redirect("/rak");
}
