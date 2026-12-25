import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// AES-256-GCM. Kuncinya hanya ada di environment server, tidak di database.
const AWALAN = "kku1:";

function kunci() {
  const k = Buffer.from(process.env.KAPSUL_KUNCI ?? "", "base64");
  return k.length === 32 ? k : null;
}

export const enkripsiSiap = () => kunci() !== null;

/** `konteks` mengikat data ke pemiliknya, jadi tidak bisa dipindah ke tempat lain. */
export function enkripsi(data: Buffer, konteks: string) {
  const k = kunci();
  if (!k) throw new Error("KAPSUL_KUNCI belum diisi");
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", k, iv).setAAD(Buffer.from(konteks));
  const isi = Buffer.concat([c.update(data), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), isi]);
}

export function dekripsi(data: Buffer, konteks: string) {
  const k = kunci();
  if (!k) throw new Error("KAPSUL_KUNCI belum diisi");
  const d = createDecipheriv("aes-256-gcm", k, data.subarray(0, 12), { authTagLength: 16 })
    .setAAD(Buffer.from(konteks))
    .setAuthTag(data.subarray(12, 28));
  return Buffer.concat([d.update(data.subarray(28)), d.final()]);
}

export const enkripsiTeks = (teks: string, konteks: string) =>
  teks ? AWALAN + enkripsi(Buffer.from(teks), konteks).toString("base64") : "";

/** Mengembalikan null kalau kuncinya tidak cocok. Pesan lama yang belum dienkripsi dikembalikan apa adanya. */
export function dekripsiTeks(teks: string, konteks: string): string | null {
  if (!teks.startsWith(AWALAN)) return teks;
  try {
    return dekripsi(Buffer.from(teks.slice(AWALAN.length), "base64"), konteks).toString();
  } catch (e) {
    console.error("dekripsiTeks", (e as Error).message);
    return null;
  }
}
