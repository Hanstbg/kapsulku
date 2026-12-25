// Fungsi yang hanya berjalan di browser.

export function hariIni() {
  const d = new Date();
  const dua = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
}

/** Mengecilkan foto ke sisi terpanjang 1600 px. Data lokasi di dalam foto ikut terbuang. */
export async function kecilkanFoto(asli: File) {
  const gambar = await createImageBitmap(asli, { imageOrientation: "from-image" });
  const skala = Math.min(1, 1600 / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);
  const ctx = kanvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, kanvas.width, kanvas.height);
  ctx.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  gambar.close();
  const blob = await new Promise<Blob | null>((selesai) => kanvas.toBlob(selesai, "image/jpeg", 0.82));
  if (!blob) throw new Error("Gagal menyimpan foto");
  return new File([blob], "foto.jpg", { type: "image/jpeg" });
}
