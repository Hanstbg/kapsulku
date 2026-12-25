"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Botol } from "@/components/Botol";
import { Gelembung, Ikan, Ombak } from "@/components/Laut";

/** Botol tenggelam selama terkunci, dan mengapung ke permukaan saat bisa dibuka. */
export function Perairan({ tenggelam, baru = false, terbuka = false, label, warna }: {
  tenggelam: boolean; baru?: boolean; terbuka?: boolean; label?: string; warna: number;
}) {
  const diam = useReducedMotion();
  return (
    <div className="relative h-[25rem] overflow-hidden rounded-3xl bg-gradient-to-b from-[#ffe9b8] to-langit to-35%">
      <div className="absolute inset-x-0 bottom-0 top-[42%] bg-gradient-to-b from-[#3d9be0] to-biru to-40%">
        <Ombak className="absolute inset-x-0 -top-7 h-8 text-[#3d9be0]" gerak="ombak-lambat" />
      </div>
      {tenggelam && <Ikan className="absolute bottom-10 left-[6%] w-28 text-dalam/40" />}
      <motion.div
        className="absolute left-1/2 top-[16%] -ml-[4.5rem] w-36"
        initial={baru && !diam ? { y: 0 } : false}
        animate={{ y: tenggelam ? 96 : 0 }}
        transition={{ duration: diam ? 0 : 2.4, delay: baru && !diam ? 1.1 : 0, ease: [0.45, 0, 0.3, 1] }}
      >
        <div className="mengapung"><Botol warna={warna} label={label} terbuka={terbuka} baruDikunci={baru} className="block w-full" /></div>
      </motion.div>
      <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-b from-biru/40 to-dalam/55 ${tenggelam ? "top-[56%]" : "top-[62%]"}`}>
        <Ombak className="absolute inset-x-0 -top-8 h-8 text-biru/40" />
        <Gelembung jumlah={20} />
      </div>
    </div>
  );
}
