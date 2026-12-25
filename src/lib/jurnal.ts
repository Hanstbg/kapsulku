export const MOOD = [
  { nilai: 1, nama: "Berat", warna: "#5B82D6" },
  { nilai: 2, nama: "Kurang", warna: "#A9BFEA" },
  { nilai: 3, nama: "Biasa", warna: "#D5DDD9" },
  { nilai: 4, nama: "Baik", warna: "#FFE08A" },
  { nilai: 5, nama: "Seru", warna: "#FFC93C" },
] as const;

export const namaMood = (rata: number) => MOOD[Math.min(5, Math.max(1, Math.round(rata))) - 1].nama;

export const rataRata = (nilai: number[]) => nilai.reduce((a, b) => a + b, 0) / nilai.length;

/** YYYY-MM-DD yang benar-benar ada, tidak lebih dari hari ini (longgar sehari untuk beda zona waktu). */
export function tanggalValid(teks: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(teks) || teks < "2000-01-01") return false;
  const d = new Date(`${teks}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === teks && d.getTime() < Date.now() + 14 * 3600_000;
}

/** Bulan berjalan dalam WIB, "YYYY-MM". */
export const bulanIni = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 7);

export function geserBulan(bulan: string, n: number) {
  const [t, b] = bulan.split("-").map(Number);
  return new Date(Date.UTC(t, b - 1 + n, 1)).toISOString().slice(0, 7);
}

export function tulisTanggal(iso: string, opsi: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("id-ID", { ...opsi, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}
