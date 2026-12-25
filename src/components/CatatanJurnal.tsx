"use client";

import { useActionState, useState } from "react";
import { Galat, TombolKirim } from "@/components/Tombol";
import { Wajah } from "@/components/Wajah";
import { hapusJurnal } from "@/lib/aksi";
import { MOOD, tulisTanggal } from "@/lib/jurnal";

type Props = { id: string; tanggal: string; mood: number; catatan: string; foto?: string };

export function CatatanJurnal({ id, tanggal, mood, catatan, foto }: Props) {
  const [yakin, setYakin] = useState(false);
  const [hasil, kirim] = useActionState(hapusJurnal, {});
  const hari = tulisTanggal(tanggal, { weekday: "long", day: "numeric", month: "long" });

  return (
    <li className="flex gap-4 py-5">
      <Wajah mood={mood} className="size-12 shrink-0" />
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold">{hari}</p>
            <p className="text-tinta/75">{MOOD[mood - 1].nama}</p>
          </div>
          {!yakin && (
            <button type="button" onClick={() => setYakin(true)} aria-label={`Hapus catatan ${hari}`} className="min-h-11 px-1 text-[15px] text-tinta/75 underline underline-offset-4">
              Hapus
            </button>
          )}
        </div>
        {catatan && <p className="whitespace-pre-wrap text-lg leading-relaxed [overflow-wrap:anywhere]">{catatan}</p>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {foto && <img src={foto} alt={`Foto ${hari}`} loading="lazy" className="max-h-[28rem] max-w-full rounded-2xl" />}
        {yakin && (
          <form action={kirim} className="space-y-3 rounded-2xl border-2 border-merah p-4">
            <input type="hidden" name="id" value={id} />
            <p className="font-medium">Hapus catatan ini? {foto ? "Fotonya ikut hilang permanen." : "Isinya hilang permanen."}</p>
            <Galat teks={hasil.galat} />
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setYakin(false)} className="tombol-polos">Batal</button>
              <TombolKirim saatProses="Menghapus…" className="tombol !bg-merah">Hapus</TombolKirim>
            </div>
          </form>
        )}
      </div>
    </li>
  );
}
