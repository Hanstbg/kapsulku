"use client";

import { useState } from "react";
import { MOOD, namaMood, tulisTanggal } from "@/lib/jurnal";

export type TitikMood = { tanggal: string; rata: number; jumlah: number };

const L = 340, T = 190, KIRI = 52, KANAN = 12, ATAS = 12, BAWAH = 28;

/** Mood harian dalam sebulan. Beberapa catatan di hari yang sama dirata-ratakan. */
export function GrafikMood({ bulan, titik }: { bulan: string; titik: TitikMood[] }) {
  const [pilih, setPilih] = useState<number | null>(null);
  const [t, b] = bulan.split("-").map(Number);
  const jumlahHari = new Date(Date.UTC(t, b, 0)).getUTCDate();
  const x = (iso: string) => KIRI + ((Number(iso.slice(8)) - 1) / (jumlahHari - 1)) * (L - KIRI - KANAN - 8) + 4;
  const y = (m: number) => ATAS + ((5 - m) / 4) * (T - ATAS - BAWAH - 8) + 4;
  const aktif = pilih === null ? null : titik[pilih];

  function dekat(e: React.PointerEvent<SVGSVGElement>) {
    const k = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - k.left) / k.width) * L;
    let terbaik = 0;
    titik.forEach((p, i) => {
      if (Math.abs(x(p.tanggal) - px) < Math.abs(x(titik[terbaik].tanggal) - px)) terbaik = i;
    });
    setPilih(terbaik);
  }

  return (
    <figure>
      <svg
        viewBox={`0 0 ${L} ${T}`} className="w-full touch-pan-y" role="img"
        aria-label={`Grafik mood ${tulisTanggal(`${bulan}-01`, { month: "long", year: "numeric" })}. Rinciannya ada di daftar catatan di bawah.`}
        onPointerDown={dekat} onPointerMove={dekat}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPilih(null)}
      >
        {MOOD.map((m) => (
          <g key={m.nilai}>
            <line x1={KIRI} x2={L - KANAN} y1={y(m.nilai)} y2={y(m.nilai)} stroke="#10281F" strokeOpacity=".12" />
            <text x="0" y={y(m.nilai) + 4} fontSize="12" fill="#10281F" fillOpacity=".8">{m.nama}</text>
          </g>
        ))}
        {[1, 8, 15, 22, jumlahHari].map((h) => (
          <text key={h} x={x(`${bulan}-${String(h).padStart(2, "0")}`)} y={T - 6} fontSize="12" textAnchor="middle" fill="#10281F" fillOpacity=".8">{h}</text>
        ))}
        {aktif && <line x1={x(aktif.tanggal)} x2={x(aktif.tanggal)} y1={ATAS} y2={T - BAWAH} stroke="#10281F" strokeOpacity=".4" />}
        <polyline points={titik.map((p) => `${x(p.tanggal)},${y(p.rata)}`).join(" ")} fill="none" stroke="#12634A" strokeWidth="2" strokeLinejoin="round" />
        {titik.map((p, i) => (
          <circle
            key={p.tanggal} cx={x(p.tanggal)} cy={y(p.rata)} r={i === pilih ? 6.5 : 4.5}
            fill={MOOD[Math.round(p.rata) - 1].warna} stroke="#10281F" strokeWidth="1.5"
          />
        ))}
      </svg>
      <figcaption className="mt-1 min-h-6 text-center text-[15px]">
        {aktif ? (
          <>
            <strong>{tulisTanggal(aktif.tanggal, { day: "numeric", month: "long" })}</strong>: {namaMood(aktif.rata)}
            {aktif.jumlah > 1 && `, rata-rata ${aktif.jumlah} catatan`}
          </>
        ) : (
          <span className="text-tinta/75">Sentuh grafik untuk melihat tiap hari</span>
        )}
      </figcaption>
    </figure>
  );
}
