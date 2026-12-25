"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Galat, TombolKirim } from "@/components/Tombol";
import { Wajah } from "@/components/Wajah";
import { simpanJurnal } from "@/lib/aksi";
import { MOOD } from "@/lib/jurnal";
import { hariIni, kecilkanFoto } from "@/lib/perangkat";

export function FormJurnal() {
  const [hasil, kirim, proses] = useActionState(simpanJurnal, {});
  const [tanggal, setTanggal] = useState("");
  const [maks, setMaks] = useState<string>();
  const [mood, setMood] = useState(0);
  const [catatan, setCatatan] = useState("");
  const [foto, setFoto] = useState<{ file: File; url: string } | null>(null);
  const [galat, setGalat] = useState("");
  const [memuat, setMemuat] = useState(false);
  const pilihFoto = useRef<HTMLInputElement>(null);

  // Tanggal diisi di perangkat, karena zona waktu server bisa berbeda.
  useEffect(() => {
    setTanggal(hariIni());
    setMaks(hariIni());
  }, []);
  useEffect(() => () => { if (foto) URL.revokeObjectURL(foto.url); }, [foto]);

  async function ambilFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const asli = e.target.files?.[0];
    e.target.value = "";
    if (!asli) return;
    setGalat("");
    setMemuat(true);
    try {
      const file = await kecilkanFoto(asli);
      setFoto({ file, url: URL.createObjectURL(file) });
    } catch {
      setGalat("Foto ini tidak bisa dibaca. Pilih foto JPG atau PNG.");
    } finally {
      setMemuat(false);
    }
  }

  function simpan(form: FormData) {
    if (!mood) return setGalat("Pilih dulu mood-mu.");
    setGalat("");
    if (foto) form.set("foto", foto.file);
    kirim(form);
  }

  return (
    <form action={simpan} className="space-y-6">
      <fieldset className="min-w-0">
        <legend className="mb-3 text-lg font-semibold">Hari ini rasanya</legend>
        <div className="grid grid-cols-5">
          {MOOD.map((m) => (
            <label key={m.nilai} className="flex cursor-pointer flex-col items-center gap-1.5 text-[15px] has-checked:font-bold">
              <input type="radio" name="mood" value={m.nilai} checked={mood === m.nilai} onChange={() => setMood(m.nilai)} className="peer sr-only" />
              <span className={`rounded-full p-1 outline-3 outline-transparent transition-transform peer-checked:scale-110 peer-checked:outline-tinta peer-focus-visible:outline-tinta ${mood && mood !== m.nilai ? "opacity-55" : ""}`}>
                <Wajah mood={m.nilai} className="size-12" />
              </span>
              {m.nama}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="catatan" className="mb-2 block text-lg font-semibold">Catatan <span className="font-normal text-tinta/75">(boleh kosong)</span></label>
        <textarea
          id="catatan" name="catatan" rows={5} maxLength={1000} value={catatan} onChange={(e) => setCatatan(e.target.value)}
          placeholder="Ada momen apa hari ini?" className="isian leading-relaxed"
        />
      </div>

      <div>
        <p className="mb-2 text-lg font-semibold">Foto <span className="font-normal text-tinta/75">(boleh kosong)</span></p>
        <input ref={pilihFoto} type="file" accept="image/*" onChange={ambilFoto} className="hidden" aria-label="Pilih foto" />
        {foto ? (
          <div className="space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto.url} alt="Foto yang dipilih" className="max-h-80 rounded-2xl" />
            <button type="button" onClick={() => setFoto(null)} className="min-h-11 underline underline-offset-4">Hapus foto</button>
          </div>
        ) : (
          <button type="button" disabled={memuat} onClick={() => pilihFoto.current?.click()} className="tombol-polos w-full">
            {memuat ? "Menyiapkan foto…" : "Pilih foto"}
          </button>
        )}
      </div>

      <div>
        <label htmlFor="tanggal" className="mb-2 block text-lg font-semibold">Tanggal</label>
        <input id="tanggal" name="tanggal" type="date" required max={maks} value={tanggal} onChange={(e) => setTanggal(e.target.value)} className="isian min-w-0" />
      </div>

      <Galat teks={galat || hasil.galat} />
      <TombolKirim proses={proses} saatProses="Menyimpan…" className="tombol w-full">Simpan catatan</TombolKirim>
    </form>
  );
}
