"use client";

import { useActionState, useState } from "react";
import { Galat, TombolKirim } from "@/components/Tombol";
import { hapusKapsul } from "@/lib/aksi";

export function HapusKapsul({ id, terkunci }: { id: string; terkunci: boolean }) {
  const [yakin, setYakin] = useState(false);
  const [hasil, kirim] = useActionState(hapusKapsul, {});

  if (!yakin)
    return (
      <button type="button" onClick={() => setYakin(true)} className="mx-auto block min-h-11 px-3 text-tinta/75 underline underline-offset-4">
        Hapus kapsul
      </button>
    );

  return (
    <form action={kirim} className="space-y-4 rounded-2xl border-2 border-merah p-5 text-center">
      <input type="hidden" name="id" value={id} />
      <p className="font-medium">
        {terkunci ? "Hapus kapsul ini tanpa pernah membacanya? " : "Hapus kapsul ini? "}Isinya hilang permanen.
      </p>
      <Galat teks={hasil.galat} />
      <div className="flex justify-center gap-3">
        <button type="button" onClick={() => setYakin(false)} className="tombol-polos">Batal</button>
        <TombolKirim saatProses="Menghapus…" className="tombol !bg-merah">Hapus kapsul</TombolKirim>
      </div>
    </form>
  );
}
