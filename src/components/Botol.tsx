"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

const KACA = [
  { isi: "#9BE3EE", tepi: "#2B8FB0" },
  { isi: "#A9D0FF", tepi: "#3F7FD0" },
  { isi: "#A6EBCF", tepi: "#2E9C83" },
];
const BADAN = "M134 62V104C134 124 88 126 88 166V256Q88 284 116 284H184Q212 284 212 256V166C212 126 166 124 166 104V62Z";

type Props = {
  terbuka?: boolean;
  /** Gabus jatuh menutup botol saat pertama tampil. */
  baruDikunci?: boolean;
  warna?: number;
  label?: string;
  className?: string;
};

/** Pesan dalam botol: bergabus saat terkunci, suratnya keluar saat dibuka. */
export function Botol({ terbuka = false, baruDikunci = false, warna = 0, label, className }: Props) {
  const id = useId();
  const diam = useReducedMotion();
  const k = KACA[warna % KACA.length];
  const pegas = diam ? { duration: 0 } : { type: "spring" as const, stiffness: 150, damping: 15 };

  return (
    <svg viewBox="50 0 200 300" className={className} aria-hidden="true" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={id}><path d={BADAN} /></clipPath>
      </defs>
      <path d={BADAN} fill="#fff" fillOpacity=".55" />

      <motion.g initial={false} animate={{ y: terbuka ? -132 : 0 }} transition={{ ...pegas, delay: terbuka && !diam ? 0.22 : 0 }}>
        <rect x="137" y="136" width="26" height="126" rx="7" fill="#fff" stroke="#0A2342" strokeWidth="3" />
        <path d="M145 141V257" stroke="#0A2342" strokeOpacity=".22" strokeWidth="3" />
        <rect x="135" y="190" width="30" height="13" rx="3" fill="#FF7D6B" stroke="#0A2342" strokeWidth="3" />
      </motion.g>

      <path d={BADAN} fill={k.isi} fillOpacity=".5" stroke={k.tepi} strokeWidth="6" strokeLinejoin="round" />
      <g clipPath={`url(#${id})`}>
        <path d="M104 168C104 148 122 140 134 132" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        <path d="M104 186V212" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        {label && (
          <>
            <rect x="80" y="214" width="140" height="42" fill="#FFD24A" />
            <text className="font-judul" x="150" y="241" fontSize="19" fontWeight="800" fill="#0A2342" textAnchor="middle">{label}</text>
          </>
        )}
      </g>
      <rect x="126" y="54" width="48" height="16" rx="7" fill={k.isi} stroke={k.tepi} strokeWidth="6" />

      <motion.g
        initial={baruDikunci && !diam ? { y: -80, x: 24, rotate: 30 } : false}
        animate={terbuka ? { y: -14, x: 66, rotate: 62 } : { y: 0, x: 0, rotate: 0 }}
        transition={baruDikunci ? { type: "spring", stiffness: 260, damping: 16, delay: 0.3 } : pegas}
      >
        <path d="M133 30Q133 25 138 25H162Q167 25 167 30L163 58H137Z" fill="#D79A5B" stroke="#7A4A1F" strokeWidth="4" strokeLinejoin="round" />
        <path d="M143 36H147M155 43H159M145 49H148" stroke="#7A4A1F" strokeWidth="3" strokeLinecap="round" />
      </motion.g>
    </svg>
  );
}
