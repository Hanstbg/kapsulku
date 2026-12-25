import type { SupabaseClient } from "@supabase/supabase-js";
import { enkripsi } from "@/lib/enkripsi";

export const BUCKET = { foto: "foto", suara: "suara" } as const;

const MAKS = 3 * 1024 * 1024 - 1024;
const JENIS: Record<keyof typeof BUCKET, Record<string, string>> = {
  foto: { "image/jpeg": "jpg" },
  suara: { "audio/mp4": "m4a", "audio/webm": "webm", "audio/ogg": "ogg" },
};

/** Mengunggah ke folder milik pengguna dengan nama acak. Rekaman dienkripsi lebih dulu. */
export async function simpanBerkas(
  supabase: SupabaseClient, bucket: keyof typeof BUCKET, userId: string, file: File,
): Promise<{ path: string } | { galat: string }> {
  const sebutan = bucket === "foto" ? "Foto" : "Rekaman";
  const jenis = file.type.split(";")[0];
  const akhiran = JENIS[bucket][jenis];
  if (!akhiran) return { galat: `Format ${sebutan.toLowerCase()} ini tidak didukung.` };
  if (file.size > MAKS) return { galat: `${sebutan} terlalu besar, paling besar 3 MB.` };

  const rahasia = bucket === "suara";
  const path = `${userId}/${crypto.randomUUID()}.${akhiran}${rahasia ? ".enc" : ""}`;
  const asli = Buffer.from(await file.arrayBuffer());
  const { error } = await supabase.storage.from(BUCKET[bucket]).upload(
    path, rahasia ? enkripsi(asli, path) : asli, { contentType: rahasia ? "application/octet-stream" : jenis },
  );
  if (error) {
    console.error("simpanBerkas", bucket, error.message);
    return { galat: `${sebutan} belum terunggah. Periksa koneksi, lalu coba lagi.` };
  }
  return { path };
}

export function jenisSuara(path: string) {
  const akhiran = path.replace(/\.enc$/, "").split(".").pop();
  return Object.entries(JENIS.suara).find(([, a]) => a === akhiran)?.[0] ?? "application/octet-stream";
}
