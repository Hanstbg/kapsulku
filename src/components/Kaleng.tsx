"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { bintik } from "@/lib/bintik";

const CAT = [
  { dasar: "#12634A", gelap: "#0B4836", bintik: "#DDF3E6" },
  { dasar: "#234BA0", gelap: "#17357A", bintik: "#DCE6FF" },
  { dasar: "#F58FB0", gelap: "#D9688D", bintik: "#FFF1F5" },
];
const BINTIK_BADAN = bintik(90, 220, 170, 11);
const BINTIK_TUTUP = bintik(45, 232, 60, 5);

type Props = {
  terbuka?: boolean;
  /** Tutup jatuh dari atas saat pertama tampil. */
  baruDikunci?: boolean;
  warna?: number;
  label?: string;
  className?: string;
};

/** Kaleng enamel bertutup: tertutup saat kapsul terkunci, terangkat saat dibuka. */
export function Kaleng({ terbuka = false, baruDikunci = false, warna = 0, label, className }: Props) {
  const id = useId();
  const diam = useReducedMotion();
  const c = CAT[warna % CAT.length];
  const transisi = diam ? { duration: 0 } : { type: "spring" as const, stiffness: 170, damping: 17 };
  const posisi = terbuka ? { y: -78, x: 34, rotate: 15 } : { y: 0, x: 0, rotate: 0 };

  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={`${id}b`}>
          <path d="M40 112V262A110 22 0 0 0 260 262V112A110 22 0 0 1 40 112Z" />
        </clipPath>
        <clipPath id={`${id}t`}>
          <path d="M34 88V112A116 24 0 0 0 266 112V88A116 24 0 0 0 34 88Z" />
        </clipPath>
      </defs>

      <ellipse cx="150" cy="112" rx="110" ry="22" fill="#10281F" />
      <motion.g initial={false} animate={{ y: terbuka ? -62 : 20 }} transition={{ ...transisi, delay: terbuka && !diam ? 0.18 : 0 }}>
        <rect x="88" y="100" width="118" height="120" rx="3" fill="#FFFFFF" />
        <path d="M102 122h88M102 138h76M102 154h82" stroke="#A9BDB3" strokeWidth="4" strokeLinecap="round" />
      </motion.g>

      <g clipPath={`url(#${id}b)`}>
        <rect x="40" y="100" width="220" height="190" fill={c.dasar} />
        <g fill={c.bintik} opacity=".75">
          {BINTIK_BADAN.map((b, i) => <circle key={i} cx={40 + b.x} cy={115 + b.y} r={b.r} />)}
        </g>
        <path d="M40 262A110 22 0 0 0 260 262" fill="none" stroke={c.gelap} strokeWidth="12" />
        {label && (
          <>
            <path d="M40 168A110 22 0 0 0 260 168V214A110 22 0 0 1 40 214Z" fill="#FFC93C" />
            <path id={`${id}l`} d="M44 199A110 22 0 0 0 256 199" fill="none" />
            <text className="font-judul" fontSize="23" fontWeight="800" fill="#10281F" textAnchor="middle">
              <textPath href={`#${id}l`} startOffset="50%">{label}</textPath>
            </text>
          </>
        )}
      </g>

      <motion.g
        initial={baruDikunci && !diam ? { y: -140, x: 20, rotate: 14 } : false}
        animate={posisi}
        transition={baruDikunci ? { type: "spring", stiffness: 240, damping: 15, delay: 0.35 } : transisi}
      >
        <g clipPath={`url(#${id}t)`}>
          <rect x="34" y="60" width="232" height="80" fill={c.gelap} />
        </g>
        <ellipse cx="150" cy="88" rx="116" ry="24" fill={c.dasar} />
        <g fill={c.bintik} opacity=".75">
          {BINTIK_TUTUP.filter((b) => ((b.x - 116) / 108) ** 2 + ((b.y - 30) / 20) ** 2 < 1).map((b, i) => (
            <circle key={i} cx={34 + b.x} cy={58 + b.y} r={b.r} />
          ))}
        </g>
        <path d="M139 84V72H161V84A11 4 0 0 1 139 84Z" fill={c.gelap} />
        <ellipse cx="150" cy="68" rx="19" ry="9" fill="#10281F" />
      </motion.g>
    </svg>
  );
}
