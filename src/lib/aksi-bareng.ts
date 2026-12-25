"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { Hasil } from "@/lib/aksi";
import { BUCKET, simpanBerkas } from "@/lib/berkas";
import { enkripsiSiap, enkripsiTeks } from "@/lib/enkripsi";
import { buatAdmin } from "@/lib/supabase/admin";
import { wajibLogin } from "@/lib/supabase/server";
import { TOKEN_UNDANGAN, UUID } from "@/lib/uuid";

const belumSiap = (kode?: string) =>
  kode === "PGRST202" || kode === "PGRST205"
    ? "Tabel database belum ada. Jalankan semua file di folder supabase lewat SQL Editor Supabase."
    : null;

export async function buatBareng(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase, namaLengkap } = await wajibLogin();
  const judul = String(form.get("judul") ?? "").trim();
  const buka = new Date(String(form.get("buka") ?? ""));
  if (!judul || judul.length > 100) return { galat: "Judul harus diisi, paling panjang 100 karakter." };
  if (Number.isNaN(buka.getTime()) || buka.getTime() <= Date.now()) return { galat: "Pilih waktu buka yang belum lewat." };

  const { data: id, error } = await supabase.rpc("create_group_capsule", {
    p_title: judul, p_open_at: buka.toISOString(), p_name: namaLengkap,
  });
  if (error) {
    console.error("buatBareng", error.code, error.message);
    return { galat: belumSiap(error.code) ?? "Kapsul belum dibuat. Periksa koneksi, lalu coba lagi." };
  }
  revalidatePath("/rak");
  redirect(`/bareng/${id}`);
}

export async function gabungBareng(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase, namaLengkap } = await wajibLogin();
  const token = String(form.get("token"));
  if (!TOKEN_UNDANGAN.test(token)) return { galat: "Tautan undangan ini tidak benar." };
  const { data: id, error } = await supabase.rpc("join_group_capsule", { p_token: token, p_name: namaLengkap });
  if (error) {
    if (error.code === "54000") return { galat: "Kapsul ini sudah penuh, paling banyak 30 orang." };
    if (error.code === "22023") return { galat: "Kapsul ini sudah terbuka, jadi tidak bisa diisi lagi." };
    console.error("gabungBareng", error.code, error.message);
    return { galat: belumSiap(error.code) ?? "Belum berhasil bergabung. Coba lagi." };
  }
  revalidatePath("/rak");
  redirect(`/bareng/${id}`);
}

export async function isiBareng(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase, userId } = await wajibLogin();
  const id = String(form.get("id"));
  const pesan = String(form.get("pesan") ?? "").replace(/\r\n/g, "\n").trim();
  const suara = form.get("suara");
  const adaSuara = suara instanceof File && suara.size > 0;
  if (!UUID.test(id)) return { galat: "Kapsul tidak ditemukan." };
  if (!pesan && !adaSuara) return { galat: "Tulis pesan atau rekam suara dulu." };
  if (pesan.length > 10000) return { galat: "Pesan paling panjang 10.000 karakter." };
  if (!enkripsiSiap()) return { galat: "Kunci enkripsi belum dipasang di server. Hubungi pengelola KapsulKu." };

  let path: string | null = null;
  if (adaSuara) {
    const simpan = await simpanBerkas(supabase, "suara", userId, suara);
    if ("galat" in simpan) return { galat: simpan.galat };
    path = simpan.path;
  }
  // Tanpa .select(): isinya memang belum boleh dibaca siapa pun.
  const { error } = await supabase
    .from("group_messages").insert({ capsule_id: id, message: enkripsiTeks(pesan, userId), audio_path: path });
  if (error) {
    console.error("isiBareng", error.code);
    if (path) await buatAdmin()?.storage.from(BUCKET.suara).remove([path]);
    if (error.code === "23505") return { galat: "Kamu sudah mengisi kapsul ini." };
    if (error.code === "42501") return { galat: "Kapsul ini sudah terbuka, jadi tidak bisa diisi lagi." };
    return { galat: "Pesan belum masuk. Periksa koneksi, lalu coba lagi." };
  }
  revalidatePath(`/bareng/${id}`);
  redirect(`/bareng/${id}`);
}

/** Pembuat menghapus kapsul untuk semua orang. Anggota lain hanya keluar beserta pesannya. */
export async function tinggalkanBareng(_: Hasil, form: FormData): Promise<Hasil> {
  const { supabase, userId } = await wajibLogin();
  const id = String(form.get("id"));
  if (!UUID.test(id)) return { galat: "Kapsul tidak ditemukan." };
  const { data: kapsul } = await supabase.from("group_capsules").select("owner_id").eq("id", id).maybeSingle();
  if (!kapsul) return { galat: "Kapsul tidak ditemukan." };
  const pembuat = kapsul.owner_id === userId;

  const admin = buatAdmin();
  let berkas = admin?.from("group_messages").select("audio_path").eq("capsule_id", id).not("audio_path", "is", null);
  if (!pembuat) berkas = berkas?.eq("user_id", userId);
  const daftar = await berkas;
  if (daftar?.error) console.error("tinggalkanBareng: daftar rekaman gagal dibaca", daftar.error.message);
  const jalur = (daftar?.data ?? []).map((b) => b.audio_path as string);

  const hapus = pembuat
    ? await supabase.from("group_capsules").delete().eq("id", id).select("id")
    : await supabase.from("group_members").delete().eq("capsule_id", id).eq("user_id", userId).select("user_id");
  if (hapus.error || hapus.data.length === 0) return { galat: "Belum berhasil. Coba lagi." };
  if (jalur.length) {
    const buang = await admin?.storage.from(BUCKET.suara).remove(jalur);
    if (!buang || buang.error) console.error("tinggalkanBareng: rekaman tertinggal di Storage", jalur);
  }
  revalidatePath("/rak");
  redirect("/rak");
}
