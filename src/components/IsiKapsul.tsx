"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Kaleng } from "@/components/Kaleng";

export function IsiKapsul({ pesan, warna }: { pesan: string; warna: number }) {
  const [terbuka, setTerbuka] = useState(false);
  const diam = useReducedMotion();

  return (
    <div className="space-y-6 text-center">
      <Kaleng warna={warna} label={terbuka ? undefined : "Bisa dibuka"} terbuka={terbuka} className="mx-auto mt-8 w-60" />
      {terbuka ? (
        <motion.p
          tabIndex={-1} ref={(el: HTMLParagraphElement | null) => el?.focus({ preventScroll: true })}
          initial={diam ? false : { opacity: 0, scaleY: 0.2 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ duration: 0.45, delay: 0.45 }}
          className="origin-top whitespace-pre-wrap rounded bg-white px-6 py-7 text-left text-lg leading-relaxed outline-none [overflow-wrap:anywhere]"
        >
          {pesan}
        </motion.p>
      ) : (
        <button type="button" onClick={() => setTerbuka(true)} className="tombol w-full">Buka kapsul</button>
      )}
    </div>
  );
}
