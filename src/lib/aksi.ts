"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { buatAdmin } from "@/lib/supabase/admin";
import { BUCKET, simpanBerkas } from "@/lib/berkas";
import { enkripsiSiap, enkripsiTeks } from "@/lib/enkripsi";
import { TOKEN_UNDANGAN } from "@/lib/uuid";
import { tanggalValid } from "@/lib/jurnal";
import { buatSupabase, wajibLogin } from "@/lib/supabase/server";
import { PERTANYAAN, tahunValid } from "@/lib/wrapped";

export type Hasil = { galat?: string };

function pesanGalat(kode: string | undefined, bawaan: string) {
  if (kode === "PGRST205" || kode === "PGRST202" || kode === "42P01")
    return "Tabel database belum ada. Jalankan semua file di folder supabase lewat SQL Editor Supabase.";
  return bawaan;
}

export async function masukGoogle(form: FormData) {
  const h = await headers();
  // Diingat supaya setelah login pengguna kembali ke undangannya.
  const undangan = String(form.get("undangan") ?? "");
  const toko = await cookies();
  if (TOKEN_UNDANGAN.test(undangan)) toko.set("undangan", undangan, { httpOnly: true, sameSite: "lax", maxAge: 600, path: "/" });
  else toko.delete("undangan");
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
  const { supabase, userId } = await wajibLogin();
  const judul = String(form.get("judul") ?? "").trim();
  const pesan = String(form.get("pesan") ?? "").replace(/\r\n/g, "\n").trim();
  const buka = new Date(String(form.get("buka") ?? ""));

  if (!judul || judul.length > 100) return { galat: "Judul harus diisi, paling panjang 100 karakter." };
  const suara = form.get("suara");
  const adaSuara = suara instanceof File && suara.size > 0;
  if (!pesan && !adaSuara) return { galat: "Tulis pesan atau rekam suara dulu." };
  if (pesan.length > 10000) return { galat: "Pesan paling panjang 10.000 karakter." };
  if (Number.isNaN(buka.getTime()) || buka.getTime() <= Date.now())
    return { galat: "Pilih waktu buka yang belum lewat." };

  if (!enkripsiSiap()) return { galat: "Kunci enkripsi belum dipasang di server. Hubungi pengelola KapsulKu." };

  let suaraPath: string | null = null;
  if (adaSuara) {
    const simpan = await simpanBerkas(supabase, "suara", userId, suara);
    if ("galat" in simpan) return { galat: simpan.galat };
    suaraPath = simpan.path;
  }

  // Satu transaksi di database. Isi pesan tidak pernah dikirim balik.
  const { data: id, error } = await supabase.rpc("create_capsule", {
    p_title: judul,
    p_message: enkripsiTeks(pesan, userId),
    p_open_at: buka.toISOString(),
    ...(suaraPath ? { p_audio_path: suaraPath } : {}),
  });
  if (error) {
    console.error("kunciKapsul", error.code);
    if (suaraPath) await buatAdmin()?.storage.from(BUCKET.suara).remove([suaraPath]);
    if (error.code === "42501") return { galat: "Pilih waktu buka yang belum lewat." };
    return { galat: pesanGalat(error.code, "Kapsul belum terkunci. Periksa koneksi, lalu coba lagi.") };
  }
  revalidatePath("/rak");
  redirect(`/kapsul/${id}?baru=1`);
}

export async function hapusKapsul(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase } = await wajibLogin();
  const { data, error } = await supabase
    .from("capsules").delete().eq("id", String(form.get("id"))).select("audio_path");
  if (error) return { galat: "Kapsul belum terhapus. Coba lagi." };
  // Rekaman yang masih terkunci hanya bisa dihapus dengan kunci server.
  const suara = data.flatMap((k) => (k.audio_path ? [k.audio_path as string] : []));
  if (suara.length) {
    const hapus = await buatAdmin()?.storage.from(BUCKET.suara).remove(suara);
    if (!hapus || hapus.error) console.error("hapusKapsul: rekaman tertinggal di Storage", suara);
  }
  revalidatePath("/rak");
  redirect("/rak");
}

export async function simpanJurnal(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase, userId } = await wajibLogin();
  const tanggal = String(form.get("tanggal") ?? "");
  const mood = Number(form.get("mood"));
  const catatan = String(form.get("catatan") ?? "").replace(/\r\n/g, "\n").trim();
  if (!tanggalValid(tanggal)) return { galat: "Pilih tanggal yang benar, paling lambat hari ini." };
  if (!Number.isInteger(mood) || mood < 1 || mood > 5) return { galat: "Pilih dulu mood-mu." };
  if (catatan.length > 1000) return { galat: "Catatan paling panjang 1.000 karakter." };

  const foto = form.get("foto");
  let fotoPath: string | null = null;
  if (foto instanceof File && foto.size > 0) {
    const simpan = await simpanBerkas(supabase, "foto", userId, foto);
    if ("galat" in simpan) return { galat: simpan.galat };
    fotoPath = simpan.path;
  }

  const { error } = await supabase
    .from("journal_entries")
    .insert({ user_id: userId, entry_date: tanggal, mood, note: catatan, photo_path: fotoPath });
  if (error) {
    console.error("simpanJurnal", error.code, error.message);
    if (fotoPath) await supabase.storage.from(BUCKET.foto).remove([fotoPath]);
    return { galat: pesanGalat(error.code, "Jurnal belum tersimpan. Periksa koneksi, lalu simpan lagi.") };
  }
  revalidatePath("/jurnal");
  redirect(`/jurnal?bulan=${tanggal.slice(0, 7)}`);
}

export async function hapusJurnal(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase } = await wajibLogin();
  const { data, error } = await supabase
    .from("journal_entries").delete().eq("id", String(form.get("id"))).select("photo_path");
  if (error) return { galat: "Catatan belum terhapus. Coba lagi." };
  const foto = data.flatMap((j) => (j.photo_path ? [j.photo_path as string] : []));
  if (foto.length) {
    const hapus = await supabase.storage.from(BUCKET.foto).remove(foto);
    if (hapus.error) console.error("hapusJurnal: foto tertinggal di Storage", foto);
  }
  revalidatePath("/jurnal");
  return {};
}

export async function hapusAkun(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase, userId } = await wajibLogin();
  if (String(form.get("konfirmasi")).trim().toUpperCase() !== "HAPUS")
    return { galat: "Ketik HAPUS untuk melanjutkan." };
  const admin = buatAdmin();
  if (!admin) {
    console.error("hapusAkun: SUPABASE_SECRET_KEY belum diisi");
    return { galat: "Hapus akun belum diaktifkan. Hubungi pengelola lewat halaman Kebijakan privasi." };
  }

  // File dulu, baru akun: kalau gagal di tengah, akunnya masih ada dan bisa dicoba lagi.
  for (const bucket of Object.values(BUCKET)) {
    for (;;) {
      const { data, error } = await admin.storage.from(bucket).list(userId, { limit: 1000 });
      if (error) return { galat: "Akun belum terhapus. Coba lagi." };
      if (data.length === 0) break;
      const hapus = await admin.storage.from(bucket).remove(data.map((f) => `${userId}/${f.name}`));
      if (hapus.error || hapus.data.length === 0) return { galat: "Akun belum terhapus. Coba lagi." };
    }
  }
  // Semua tabel ikut terhapus lewat "on delete cascade".
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    console.error("hapusAkun", error.message);
    return { galat: "Akun belum terhapus. Coba lagi." };
  }
  await supabase.auth.signOut({ scope: "local" });
  redirect("/?akun=terhapus");
}
