"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Kaleng } from "@/components/Kaleng";
import { bintik } from "@/lib/bintik";
import { PERTANYAAN, WARNA_KARTU, type Jawaban } from "@/lib/wrapped";

const BINTIK = bintik(130, 400, 800, 7);
const URUTAN_WARNA = [
  WARNA_KARTU.hijau, WARNA_KARTU.jambu, WARNA_KARTU.biru, WARNA_KARTU.hijau, WARNA_KARTU.jambu, WARNA_KARTU.biru,
];
const TERAKHIR = PERTANYAAN.length + 1;

function ukuranTeks(panjang: number) {
  if (panjang <= 40) return "text-5xl";
  if (panjang <= 90) return "text-4xl";
  return "text-2xl min-[360px]:text-3xl";
}

/** Teks muncul kata demi kata. */
function KataDemiKata({ teks, diam }: { teks: string; diam: boolean }) {
  if (diam) return <>{teks}</>;
  return (
    <>
      <span className="sr-only">{teks}</span>
      <span aria-hidden="true">
        {teks.split(" ").map((kata, i) => (
          <motion.span
            key={i}
            className="mr-[0.25em] inline-block max-w-full"
            initial={{ opacity: 0, y: 18, rotate: 4 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: 0.45 + i * 0.09, type: "spring", stiffness: 260, damping: 20 }}
          >
            {kata}
          </motion.span>
        ))}
      </span>
    </>
  );
}

export function PutarWrapped({ tahun, nama, jawaban }: { tahun: number; nama: string; jawaban: Jawaban }) {
  const router = useRouter();
  const diam = !!useReducedMotion();
  const [slide, setSlide] = useState(0);
  const [jeda, setJeda] = useState(false);
  const [ditahan, setDitahan] = useState(false);
  const [kalengTerbuka, setKalengTerbuka] = useState(false);
  const mulaiTahan = useRef(0);

  const w = URUTAN_WARNA[slide];
  const tanya = slide > 0 && slide < TERAKHIR ? PERTANYAAN[slide - 1] : null;
  const teks = tanya ? jawaban[tanya.kunci] : "";
  const durasi = 3800 + teks.length * 55;
  const berhenti = jeda || ditahan;

  const maju = () => setSlide((s) => Math.min(s + 1, TERAKHIR));
  const mundur = () => setSlide((s) => Math.max(s - 1, 0));

  useEffect(() => {
    const id = setTimeout(() => setKalengTerbuka(slide === 0), slide === 0 ? 900 : 0);
    return () => clearTimeout(id);
  }, [slide]);

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") maju();
      else if (e.key === "ArrowLeft") mundur();
      else if (e.key === "Escape") router.push(`/wrapped/${tahun}`);
    };
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [router, tahun]);

  // Tahan layar untuk berhenti sejenak, ketuk untuk pindah.
  const zona = (aksi: () => void) => ({
    onPointerDown: () => { mulaiTahan.current = Date.now(); setDitahan(true); },
    onPointerUp: () => setDitahan(false),
    onPointerLeave: () => setDitahan(false),
    onPointerCancel: () => setDitahan(false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onClick: (e: React.MouseEvent) => {
      // detail 0 berarti ditekan lewat keyboard.
      if (e.detail === 0 || Date.now() - mulaiTahan.current < 300) aksi();
    },
  });

  return (
    <div
      className="fixed inset-0 z-50 select-none overflow-hidden transition-colors duration-500"
      style={{ background: w.dasar, color: w.teks }}
    >
      <svg aria-hidden="true" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <g fill={w.bintik} opacity=".3">
          {BINTIK.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} />)}
        </g>
      </svg>

      <div className="relative mx-auto flex h-full max-w-xl flex-col px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex gap-1.5" aria-hidden="true">
          {Array.from({ length: TERAKHIR + 1 }, (_, i) => (
            <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-current/30">
              {i < slide || (i === slide && (diam || slide === TERAKHIR)) ? (
                <div className="h-full bg-current" />
              ) : i === slide ? (
                <div
                  key={slide}
                  className="isi-story h-full bg-current"
                  style={{ animationDuration: `${durasi}ms`, animationPlayState: berhenti ? "paused" : "running" }}
                  onAnimationEnd={maju}
                />
              ) : null}
            </div>
          ))}
        </div>

        <div className="relative z-20 -mx-2 mt-2 flex justify-between">
          {!diam && slide < TERAKHIR ? (
            <button type="button" onClick={() => setJeda((j) => !j)} className="min-h-11 px-2 font-semibold focus-visible:outline-current">
              {jeda ? "Lanjutkan" : "Jeda"}
            </button>
          ) : <span />}
          <Link href={`/wrapped/${tahun}`} className="flex min-h-11 items-center px-2 font-semibold focus-visible:outline-current">Tutup</Link>
        </div>

        <div key={slide} aria-live="polite" className="flex min-h-0 flex-1 flex-col justify-center">
          {slide === 0 && (
            <>
              <Kaleng terbuka={kalengTerbuka} warna={2} className="mx-auto mb-6 mt-14 w-52" />
              <p className="text-2xl font-semibold">{nama ? `Tahunnya ${nama}` : "Tahunku"}</p>
              <motion.h1
                className="text-[clamp(5.5rem,27vw,10rem)] font-black leading-none tracking-tighter"
                initial={diam ? false : { scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 180, damping: 14, delay: 0.3 }}
                style={{ transformOrigin: "left bottom" }}
              >
                {tahun}
              </motion.h1>
            </>
          )}

          {tanya && (
            <>
              <motion.p
                className="mb-6 self-start rounded-md px-4 py-1.5 text-xl font-semibold text-tinta"
                style={{ background: w.aksen }}
                initial={diam ? false : { x: -60, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 220, damping: 20 }}
              >
                {tanya.label}
              </motion.p>
              <p className={`font-judul font-extrabold leading-tight [overflow-wrap:anywhere] ${ukuranTeks(teks.length)}`}>
                <KataDemiKata teks={teks} diam={diam} />
              </p>
            </>
          )}

          {slide === TERAKHIR && (
            <div className="relative z-20 space-y-6">
              <h1 className="text-5xl font-black leading-[1.05]">Itu tahun {tahun}. Sampai jumpa di {tahun + 1}</h1>
              <div className="flex flex-col gap-3">
                <Link href={`/wrapped/${tahun}`} className="flex min-h-13 items-center justify-center rounded-lg px-6 text-lg font-semibold text-tinta focus-visible:outline-current" style={{ background: w.aksen }}>
                  Bagikan kartunya
                </Link>
                <Link href="/kapsul/baru" className="flex min-h-13 items-center justify-center rounded-lg border-2 border-current px-6 text-lg font-semibold focus-visible:outline-current">
                  Tulis kapsul
                </Link>
                <button type="button" onClick={() => { setJeda(false); setSlide(0); }} className="min-h-11 underline underline-offset-4 focus-visible:outline-current">
                  Putar lagi
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <button type="button" aria-label="Sebelumnya" disabled={slide === 0} {...zona(mundur)} className="absolute inset-y-0 left-0 z-10 w-1/3 touch-manipulation focus-visible:outline-current focus-visible:-outline-offset-4" />
      {slide < TERAKHIR && (
        <button type="button" aria-label="Berikutnya" {...zona(maju)} className="absolute inset-y-0 right-0 z-10 w-2/3 touch-manipulation focus-visible:outline-current focus-visible:-outline-offset-4" />
      )}
    </div>
  );
}
