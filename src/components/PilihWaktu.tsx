"use client";

import { useState } from "react";

const PILIHAN = [
  { label: "6 bulan lagi", bulan: 6 },
  { label: "1 tahun lagi", bulan: 12 },
  { label: "5 tahun lagi", bulan: 60 },
];

const dua = (n: number) => String(n).padStart(2, "0");

function tambahBulan(bulan: number) {
  const d = new Date();
  const hari = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + bulan);
  d.setDate(Math.min(hari, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
}

export function useWaktuBuka() {
  const [tanggal, setTanggal] = useState("");
  const [jam, setJam] = useState("00:00");
  /** Dihitung di perangkat supaya mengikuti zona waktu pengguna. Null kalau sudah lewat. */
  const baca = () => {
    const d = new Date(`${tanggal}T${jam || "00:00"}`);
    return Number.isNaN(d.getTime()) || d.getTime() <= Date.now() ? null : d.toISOString();
  };
  return { tanggal, setTanggal, jam, setJam, baca };
}

export function PilihWaktu({ waktu }: { waktu: ReturnType<typeof useWaktuBuka> }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-lg font-semibold">Dibuka pada</legend>
      <div className="mb-3 flex flex-wrap gap-2">
        {PILIHAN.map((p) => (
          <button key={p.bulan} type="button" onClick={() => waktu.setTanggal(tambahBulan(p.bulan))} className="min-h-11 rounded-full border-2 border-biru/35 bg-white px-4 hover:border-biru">
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-[1.25fr_1fr]">
        <input type="date" aria-label="Tanggal buka" required value={waktu.tanggal} onChange={(e) => waktu.setTanggal(e.target.value)} className="isian min-w-0 !px-3" />
        <input type="time" aria-label="Jam buka" required value={waktu.jam} onChange={(e) => waktu.setJam(e.target.value)} className="isian min-w-0 !px-3" />
      </div>
    </fieldset>
  );
}
