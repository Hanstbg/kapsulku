export const PERTANYAAN = [
  { kunci: "momen", label: "Momen terbaik", contoh: "Akhirnya ke Bukit Holbung bareng teman sekamar", maks: 140 },
  { kunci: "lagu", label: "Lagu tahun ini", contoh: "Judul dan penyanyinya", maks: 80 },
  { kunci: "pelajaran", label: "Hal yang kupelajari", contoh: "Minta tolong lebih cepat, jangan tunggu mentok", maks: 140 },
  { kunci: "target", label: "Target tahun depan", contoh: "Lari 5 km tanpa berhenti", maks: 140 },
] as const;

export type Kunci = (typeof PERTANYAAN)[number]["kunci"];
export type Jawaban = Record<Kunci, string>;

export const JAWABAN_KOSONG: Jawaban = { momen: "", lagu: "", pelajaran: "", target: "" };

export function bacaJawaban(data: unknown): Jawaban {
  const sumber = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const hasil = { ...JAWABAN_KOSONG };
  for (const { kunci } of PERTANYAAN) {
    const nilai = sumber[kunci];
    if (typeof nilai === "string") hasil[kunci] = nilai;
  }
  return hasil;
}

/** Tahun yang sedang dirangkum. Selama Januari masih tahun sebelumnya (WIB). */
export function tahunWrapped(sekarang = new Date()) {
  const wib = new Date(sekarang.getTime() + 7 * 3600_000);
  return wib.getUTCMonth() === 0 ? wib.getUTCFullYear() - 1 : wib.getUTCFullYear();
}

export function tahunValid(teks: string) {
  const tahun = Number(teks);
  return Number.isInteger(tahun) && tahun >= 2000 && tahun <= tahunWrapped() + 1 ? tahun : null;
}

export const WARNA_KARTU = {
  siang: { nama: "Siang", langit: "#BDE6F8", angka: "#0A2342", air: ["#4AA5E6", "#1668B8", "#07305F"] },
  senja: { nama: "Senja", langit: "#FFB79C", angka: "#6B1638", air: ["#8D7BD0", "#4A4AA3", "#1F2459"] },
  malam: { nama: "Malam", langit: "#0B2447", angka: "#FFD24A", air: ["#1F63AC", "#12468A", "#04142E"] },
} as const;

export type Warna = keyof typeof WARNA_KARTU;
