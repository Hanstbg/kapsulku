"use client";

import { useActionState, useState } from "react";
import { IsianPesan, useIsianPesan } from "@/components/IsianPesan";
import { PilihWaktu, useWaktuBuka } from "@/components/PilihWaktu";
import { Galat, TombolKirim } from "@/components/Tombol";
import { buatBareng, isiBareng } from "@/lib/aksi-bareng";

export function FormBareng() {
  const [hasil, kirim, proses] = useActionState(buatBareng, {});
  const [judul, setJudul] = useState("");
  const [galat, setGalat] = useState("");
  const waktu = useWaktuBuka();

  function buat(form: FormData) {
    const buka = waktu.baca();
    if (!buka) return setGalat("Pilih waktu buka yang belum lewat.");
    setGalat("");
    form.set("buka", buka);
    kirim(form);
  }

  return (
    <form action={buat} className="space-y-6">
      <div>
        <label htmlFor="judul" className="mb-2 block text-lg font-semibold">Judul</label>
        <input id="judul" name="judul" required maxLength={100} value={judul} onChange={(e) => setJudul(e.target.value)} placeholder="Satu angkatan, lima tahun lagi" className="isian" />
      </div>
      <PilihWaktu waktu={waktu} />
      <Galat teks={galat || hasil.galat} />
      <TombolKirim proses={proses} saatProses="Membuat…" className="tombol w-full">Buat kapsul bareng</TombolKirim>
    </form>
  );
}

export function FormIsiBareng({ id }: { id: string }) {
  const [hasil, kirim, proses] = useActionState(isiBareng, {});
  const [galat, setGalat] = useState("");
  const isian = useIsianPesan();

  function isi(form: FormData) {
    const kurang = isian.siapkan(form);
    if (kurang) return setGalat(kurang);
    setGalat("");
    kirim(form);
  }

  return (
    <form action={isi} className="space-y-6">
      <input type="hidden" name="id" value={id} />
      <h2 className="text-xl font-bold">Tulis pesanmu</h2>
      <IsianPesan isian={isian} contoh="Hai kalian, waktu ini dibuka…" />
      <Galat teks={galat || hasil.galat} />
      <div className="space-y-3">
        <TombolKirim proses={proses} saatProses="Memasukkan…" className="tombol w-full">Masukkan ke botol</TombolKirim>
        <p className="text-center text-[15px] text-tinta/75">
          Pesanmu tidak bisa diubah lagi. Semua anggota bisa membacanya setelah kapsul terbuka.
        </p>
      </div>
    </form>
  );
}
