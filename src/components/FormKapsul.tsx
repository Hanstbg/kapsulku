"use client";

import { useActionState, useState } from "react";
import { IsianPesan, useIsianPesan } from "@/components/IsianPesan";
import { PilihWaktu, useWaktuBuka } from "@/components/PilihWaktu";
import { Galat, TombolKirim } from "@/components/Tombol";
import { kunciKapsul } from "@/lib/aksi";

export function FormKapsul() {
  const [hasil, kirim, proses] = useActionState(kunciKapsul, {});
  const [judul, setJudul] = useState("");
  const [galat, setGalat] = useState("");
  const isian = useIsianPesan();
  const waktu = useWaktuBuka();

  function kunci(form: FormData) {
    const kurang = isian.siapkan(form);
    if (kurang) return setGalat(kurang);
    const buka = waktu.baca();
    if (!buka) return setGalat("Pilih waktu buka yang belum lewat.");
    setGalat("");
    form.set("buka", buka);
    kirim(form);
  }

  return (
    <form action={kunci} className="space-y-6">
      <div>
        <label htmlFor="judul" className="mb-2 block text-lg font-semibold">Judul</label>
        <input
          id="judul" name="judul" required maxLength={100} value={judul} onChange={(e) => setJudul(e.target.value)}
          placeholder="Buat aku yang sudah lulus" className="isian" aria-describedby="ket-judul"
        />
        <p id="ket-judul" className="mt-1.5 text-[15px] text-tinta/75">Judul tetap terlihat selama kapsul terkunci.</p>
      </div>
      <IsianPesan isian={isian} contoh="Hai, waktu kamu baca ini…" />
      <PilihWaktu waktu={waktu} />
      <Galat teks={galat || hasil.galat} />
      <div className="space-y-3">
        <TombolKirim proses={proses} saatProses="Mengunci…" className="tombol w-full">Kunci kapsul</TombolKirim>
        <p className="text-center text-[15px] text-tinta/75">
          Setelah dikunci, isi dan tanggalnya tidak bisa diubah. Kapsul hanya bisa dihapus.
        </p>
      </div>
    </form>
  );
}
