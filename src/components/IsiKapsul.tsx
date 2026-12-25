"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Perairan } from "@/components/Perairan";

export type Surat = { kunci: string; dari?: string; pesan?: string | null; suara?: string; suaraGagal?: boolean };

export function IsiKapsul({ surat, warna }: { surat: Surat[]; warna: number }) {
  const [terbuka, setTerbuka] = useState(false);
  const diam = useReducedMotion();

  return (
    <div className="space-y-6 text-center">
      <Perairan tenggelam={false} warna={warna} terbuka={terbuka} />
      {terbuka ? (
        <div tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })} className="space-y-4 outline-none">
          {surat.map((s, i) => (
            <motion.article
              key={s.kunci}
              initial={diam ? false : { opacity: 0, scaleY: 0.2 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ duration: 0.45, delay: 0.45 + Math.min(i, 6) * 0.15 }}
              className="origin-top space-y-4 rounded-2xl bg-white px-6 py-7 text-left text-lg leading-relaxed [overflow-wrap:anywhere]"
            >
              {s.dari && <h2 className="text-lg font-bold">Dari {s.dari}</h2>}
              {s.pesan && <p className="whitespace-pre-wrap">{s.pesan}</p>}
              {s.pesan === null && <p className="font-medium text-merah">Pesan ini tidak bisa dibuka karena kunci enkripsinya tidak cocok. Hubungi pengelola KapsulKu.</p>}
              {s.suara && <audio controls preload="metadata" src={s.suara} className="w-full" aria-label={s.dari ? `Rekaman suara ${s.dari}` : "Rekaman suara dari dirimu"} />}
              {s.suaraGagal && <p className="font-medium text-merah">Rekaman suaranya belum termuat. Muat ulang halaman ini.</p>}
            </motion.article>
          ))}
          {surat.length === 0 && <p className="text-lg">Botolnya kosong. Tidak ada yang sempat menulis pesan.</p>}
        </div>
      ) : (
        <button type="button" onClick={() => setTerbuka(true)} className="tombol w-full">Buka kapsul</button>
      )}
    </div>
  );
}
