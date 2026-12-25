"use client";

import { useActionState, useState } from "react";
import { Galat, TombolKirim } from "@/components/Tombol";
import { tinggalkanBareng } from "@/lib/aksi-bareng";

export function TinggalkanBareng({ id, pembuat }: { id: string; pembuat: boolean }) {
  const [yakin, setYakin] = useState(false);
  const [hasil, kirim] = useActionState(tinggalkanBareng, {});
  const nama = pembuat ? "Hapus kapsul" : "Keluar dari kapsul";

  if (!yakin)
    return <button type="button" onClick={() => setYakin(true)} className="mx-auto block min-h-11 px-3 text-tinta/75 underline underline-offset-4">{nama}</button>;
  return (
    <form action={kirim} className="space-y-4 rounded-2xl border-2 border-merah p-5 text-center">
      <input type="hidden" name="id" value={id} />
      <p className="font-medium">
        {pembuat
          ? "Hapus kapsul ini untuk semua anggota? Semua pesan di dalamnya hilang permanen."
          : "Keluar dari kapsul ini? Pesanmu di dalamnya ikut hilang permanen."}
      </p>
      <Galat teks={hasil.galat} />
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => setYakin(false)} className="tombol-polos">Batal</button>
        <TombolKirim saatProses="Memproses…" className="tombol !bg-merah">{nama}</TombolKirim>
      </div>
    </form>
  );
}
