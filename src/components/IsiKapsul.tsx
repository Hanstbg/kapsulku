"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Kaleng } from "@/components/Kaleng";

export function IsiKapsul({ pesan, suara, suaraGagal, warna }: {
  pesan?: string; suara?: string; suaraGagal: boolean; warna: number;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const diam = useReducedMotion();

  return (
    <div className="space-y-6 text-center">
      <Kaleng warna={warna} label={terbuka ? undefined : "Bisa dibuka"} terbuka={terbuka} className="mx-auto mt-8 w-60" />
      {terbuka ? (
        <motion.div
          tabIndex={-1} ref={(el: HTMLDivElement | null) => el?.focus({ preventScroll: true })}
          initial={diam ? false : { opacity: 0, scaleY: 0.2 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ duration: 0.45, delay: 0.45 }}
          className="origin-top space-y-5 rounded bg-white px-6 py-7 text-left text-lg leading-relaxed outline-none [overflow-wrap:anywhere]"
        >
          {pesan && <p className="whitespace-pre-wrap">{pesan}</p>}
          {suara && <audio controls preload="metadata" src={suara} className="w-full" aria-label="Rekaman suara dari dirimu" />}
          {suaraGagal && <p className="font-medium text-merah">Rekaman suaranya belum termuat. Muat ulang halaman ini.</p>}
        </motion.div>
      ) : (
        <button type="button" onClick={() => setTerbuka(true)} className="tombol w-full">Buka kapsul</button>
      )}
    </div>
  );
}
