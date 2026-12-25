"use client";

import { useActionState, useState } from "react";
import { Galat, TombolKirim } from "@/components/Tombol";
import { hapusAkun } from "@/lib/aksi";

export function HapusAkun() {
  const [hasil, kirim] = useActionState(hapusAkun, {});
  const [teks, setTeks] = useState("");
  return (
    <section className="space-y-4 border-t-2 border-tinta/15 pt-6">
      <h2 className="text-xl font-bold">Hapus akun</h2>
      <p>
        Semua kapsul, jurnal, foto, rekaman, dan Wrapped akan hilang permanen, termasuk kapsul yang belum sempat dibuka.
        Data yang sudah dihapus tidak bisa dikembalikan.
      </p>
      <form action={kirim} className="space-y-4">
        <div>
          <label htmlFor="konfirmasi" className="mb-2 block font-semibold">Ketik HAPUS untuk melanjutkan</label>
          <input id="konfirmasi" name="konfirmasi" autoComplete="off" value={teks} onChange={(e) => setTeks(e.target.value)} className="isian" />
        </div>
        <Galat teks={hasil.galat} />
        {teks.trim().toUpperCase() === "HAPUS" && (
          <TombolKirim saatProses="Menghapus akun…" className="tombol w-full !bg-merah">Hapus akun dan semua data</TombolKirim>
        )}
      </form>
    </section>
  );
}
