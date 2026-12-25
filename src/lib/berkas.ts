import type { SupabaseClient } from "@supabase/supabase-js";

export const BUCKET = { foto: "foto", suara: "suara" } as const;

const MAKS = 3 * 1024 * 1024;
const JENIS: Record<keyof typeof BUCKET, Record<string, string>> = {
  foto: { "image/jpeg": "jpg" },
  suara: { "audio/mp4": "m4a", "audio/webm": "webm", "audio/ogg": "ogg" },
};

/** Mengunggah ke folder milik pengguna dengan nama acak. */
export async function simpanBerkas(
  supabase: SupabaseClient, bucket: keyof typeof BUCKET, userId: string, file: File,
): Promise<{ path: string } | { galat: string }> {
  const sebutan = bucket === "foto" ? "Foto" : "Rekaman";
  const jenis = file.type.split(";")[0];
  const akhiran = JENIS[bucket][jenis];
  if (!akhiran) return { galat: `Format ${sebutan.toLowerCase()} ini tidak didukung.` };
  if (file.size > MAKS) return { galat: `${sebutan} terlalu besar, paling besar 3 MB.` };

  const path = `${userId}/${crypto.randomUUID()}.${akhiran}`;
  const { error } = await supabase.storage.from(BUCKET[bucket]).upload(path, await file.arrayBuffer(), { contentType: jenis });
  if (error) {
    console.error("simpanBerkas", bucket, error.message);
    return { galat: `${sebutan} belum terunggah. Periksa koneksi, lalu coba lagi.` };
  }
  return { path };
}
