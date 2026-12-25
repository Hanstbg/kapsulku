"use client";

import { useActionState, useState } from "react";
import { Perekam } from "@/components/Perekam";
import { Galat, TombolKirim } from "@/components/Tombol";
import { kunciKapsul } from "@/lib/aksi";

const PILIHAN = [
  { label: "6 bulan lagi", bulan: 6 },
  { label: "1 tahun lagi", bulan: 12 },
  { label: "5 tahun lagi", bulan: 60 },
];

const dua = (n: number) => String(n).padStart(2, "0");
const keTanggal = (d: Date) => `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;

function tambahBulan(bulan: number) {
  const d = new Date();
  const hari = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + bulan);
  d.setDate(Math.min(hari, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return keTanggal(d);
}

export function FormKapsul() {
  const [hasil, kirim, proses] = useActionState(kunciKapsul, {});
  const [judul, setJudul] = useState("");
  const [pesan, setPesan] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [jam, setJam] = useState("00:00");
  const [suara, setSuara] = useState<File | null>(null);
  const [merekam, setMerekam] = useState(false);
  const [galat, setGalat] = useState("");

  // Waktu dihitung di perangkat supaya mengikuti zona waktu pengguna.
  function kunci(form: FormData) {
    if (merekam) return setGalat("Hentikan rekamannya dulu.");
    if (!pesan.trim() && !suara) return setGalat("Tulis pesan atau rekam suara dulu.");
    const buka = new Date(`${tanggal}T${jam || "00:00"}`);
    if (Number.isNaN(buka.getTime()) || buka.getTime() <= Date.now()) {
      return setGalat("Pilih waktu buka yang belum lewat.");
    }
    setGalat("");
    if (suara) form.set("suara", suara);
    form.set("buka", buka.toISOString());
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
        <p id="ket-judul" className="mt-1.5 text-[15px] text-tinta/75">Judul tetap terlihat di rak selama kapsul terkunci.</p>
      </div>

      <div>
        <label htmlFor="pesan" className="mb-2 block text-lg font-semibold">Pesan</label>
        <textarea
          id="pesan" name="pesan" maxLength={10000} rows={8} value={pesan} onChange={(e) => setPesan(e.target.value)}
          placeholder="Hai, waktu kamu baca ini…" className="isian leading-relaxed" aria-describedby="ket-pesan"
        />
        <p id="ket-pesan" className="mt-1.5 text-[15px] text-tinta/75">
          Jangan simpan kata sandi atau data rahasia. Pesan dan rekaman belum dienkripsi, jadi pengelola KapsulKu secara teknis bisa
          melihatnya.
        </p>
      </div>

      <div>
        <p className="mb-2 text-lg font-semibold">Suara <span className="font-normal text-tinta/75">(boleh kosong)</span></p>
        <Perekam saatBerubah={setSuara} saatMerekam={setMerekam} />
      </div>

      <fieldset className="min-w-0">
        <legend className="mb-2 text-lg font-semibold">Dibuka pada</legend>
        <div className="mb-3 flex flex-wrap gap-2">
          {PILIHAN.map((p) => (
            <button
              key={p.bulan} type="button" onClick={() => setTanggal(tambahBulan(p.bulan))}
              className="min-h-11 rounded-lg border-2 border-tinta/25 bg-white px-4 hover:border-hijau"
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-[1.25fr_1fr]">
          <input
            type="date" aria-label="Tanggal buka" required value={tanggal} onChange={(e) => setTanggal(e.target.value)}
            className="isian min-w-0 !px-3"
          />
          <input
            type="time" aria-label="Jam buka" required value={jam} onChange={(e) => setJam(e.target.value)}
            className="isian min-w-0 !px-3"
          />
        </div>
      </fieldset>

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
