"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

const tanpaLangganan = () => () => {};

/** Tanggal dalam zona waktu perangkat. Saat dirender di server memakai WIB. */
export function Tanggal({ iso, jam = false }: { iso: string; jam?: boolean }) {
  const tulis = (timeZone?: string) =>
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric", month: "long", year: "numeric",
      ...(jam ? { hour: "2-digit", minute: "2-digit" } : {}),
      timeZone,
    }).format(new Date(iso));
  const teks = useSyncExternalStore(tanpaLangganan, () => tulis(), () => tulis("Asia/Jakarta"));
  return <time dateTime={iso}>{teks}</time>;
}

function pecah(ms: number) {
  const d = Math.max(0, Math.floor(ms / 1000));
  return [
    { satuan: "hari", nilai: Math.floor(d / 86400) },
    { satuan: "jam", nilai: Math.floor(d / 3600) % 24 },
    { satuan: "menit", nilai: Math.floor(d / 60) % 60 },
    { satuan: "detik", nilai: d % 60 },
  ];
}

/** Hitung mundur. Memuat ulang data halaman saat waktunya tiba. */
export function HitungMundur({ iso }: { iso: string }) {
  const router = useRouter();
  const [sisa, setSisa] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(iso).getTime();
    const detak = () => {
      const s = target - Date.now();
      setSisa(s);
      // Jeda sedetik supaya jam server pasti sudah melewati waktu buka.
      if (s < -1000) router.refresh();
    };
    detak();
    const id = setInterval(detak, 1000);
    return () => clearInterval(id);
  }, [iso, router]);

  return (
    <dl className="flex justify-center gap-5" role="timer">
      {pecah(sisa ?? 0).map(({ satuan, nilai }) => (
        <div key={satuan} className="flex min-w-14 flex-col-reverse items-center">
          <dt className="text-sm text-tinta/70">{satuan}</dt>
          <dd className="font-judul text-3xl font-extrabold tabular-nums">{sisa === null ? "–" : nilai}</dd>
        </div>
      ))}
    </dl>
  );
}
