"use client";

import { useEffect, useState } from "react";
import { WARNA_KARTU, type Warna } from "@/lib/wrapped";

type Gambar = { url: string; file: File };

export function KartuHasil({ tahun, alt }: { tahun: number; alt: string }) {
  const [warna, setWarna] = useState<Warna>("siang");
  const [gambar, setGambar] = useState<Gambar | null>(null);
  const [galat, setGalat] = useState("");
  const [percobaan, setPercobaan] = useState(0);

  // Gambar disiapkan lebih dulu: Safari menolak berbagi kalau harus menunggu unduhan setelah tombol ditekan.
  useEffect(() => {
    let batal = false;
    let url = "";
    fetch(`/api/kartu/${tahun}?warna=${warna}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const blob = await r.blob();
        if (batal) return;
        url = URL.createObjectURL(blob);
        setGambar({ url, file: new File([blob], `kapsulku-${tahun}.png`, { type: "image/png" }) });
      })
      .catch(() => !batal && setGalat("Gambar kartu belum bisa dibuat."));
    return () => {
      batal = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [tahun, warna, percobaan]);

  function muatUlang(w: Warna) {
    if (w === warna && !galat) return;
    setGambar(null);
    setGalat("");
    setWarna(w);
    setPercobaan((n) => n + 1);
  }

  const bisaBerbagi =
    gambar !== null && typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [gambar.file] });

  async function bagikan() {
    if (!gambar) return;
    try {
      await navigator.share({ files: [gambar.file] });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setGalat("Tidak bisa membuka menu berbagi. Unduh gambarnya saja.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="mx-auto flex aspect-[9/16] w-full max-w-72 items-center justify-center overflow-hidden rounded-2xl bg-white text-center">
        {gambar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={gambar.url} alt={alt} className="h-full w-full" />
        ) : (
          <p className="p-6 text-tinta/75">{galat ? "Kartu tidak termuat" : "Menggambar kartu…"}</p>
        )}
      </div>

      <fieldset className="flex justify-center gap-5">
        <legend className="sr-only">Suasana kartu</legend>
        {(Object.keys(WARNA_KARTU) as Warna[]).map((w) => (
          <label key={w} className="flex cursor-pointer flex-col items-center gap-1 text-[15px]">
            <input type="radio" name="warna" value={w} checked={warna === w} onChange={() => muatUlang(w)} className="peer sr-only" />
            <span
              className="size-11 rounded-full border-4 border-buih outline-2 outline-transparent peer-checked:outline-tinta peer-focus-visible:outline-4 peer-focus-visible:outline-tinta"
              style={{ background: `linear-gradient(${WARNA_KARTU[w].langit} 45%, ${WARNA_KARTU[w].air[1]} 45%)` }}
            />
            {WARNA_KARTU[w].nama}
          </label>
        ))}
      </fieldset>

      <div role="alert">
        {galat && (
          <p className="text-center font-medium text-merah">
            {galat}{" "}
            {!gambar && <button className="underline" onClick={() => muatUlang(warna)}>Coba lagi</button>}
          </p>
        )}
      </div>

      {gambar && (
        <div className="flex flex-col gap-3">
          {bisaBerbagi && <button type="button" onClick={bagikan} className="tombol">Bagikan kartu</button>}
          <a href={gambar.url} download={gambar.file.name} className={bisaBerbagi ? "tombol-polos" : "tombol"}>Unduh gambar</a>
        </div>
      )}
    </div>
  );
}
