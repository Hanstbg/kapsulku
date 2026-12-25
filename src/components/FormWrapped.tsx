"use client";

import { useActionState, useState } from "react";
import { Galat, TombolKirim } from "@/components/Tombol";
import { simpanWrapped } from "@/lib/aksi";
import { PERTANYAAN, type Jawaban } from "@/lib/wrapped";

export function FormWrapped({ tahun, awal, sudahAda }: { tahun: number; awal: Jawaban; sudahAda: boolean }) {
  const [hasil, kirim] = useActionState(simpanWrapped, {});
  const [isi, setIsi] = useState(awal);

  return (
    <form action={kirim} className="space-y-6">
      <input type="hidden" name="tahun" value={tahun} />
      {!sudahAda && <input type="hidden" name="baru" value="1" />}
      {PERTANYAAN.map((p) => (
        <div key={p.kunci}>
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <label htmlFor={p.kunci} className="text-lg font-semibold">{p.label}</label>
            <span className="text-sm tabular-nums text-tinta/70">{isi[p.kunci].length}/{p.maks}</span>
          </div>
          <textarea
            id={p.kunci} name={p.kunci} required maxLength={p.maks} rows={p.maks > 100 ? 3 : 2}
            placeholder={p.contoh} value={isi[p.kunci]}
            onChange={(e) => setIsi({ ...isi, [p.kunci]: e.target.value })}
            className="isian resize-none"
          />
        </div>
      ))}
      <Galat teks={hasil.galat} />
      <TombolKirim saatProses="Menyimpan…" className="tombol w-full">
        {sudahAda ? "Simpan perubahan" : "Buat kartu"}
      </TombolKirim>
    </form>
  );
}
