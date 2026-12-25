import { bintik } from "@/lib/bintik";
import { jalurOmbak } from "@/lib/ombak";

const JALUR = jalurOmbak({ lebar: 2400, periode: 300, tinggi: 14, y: 30, dasar: 60 });

/** Puncak ombak. Letakkan tepat di atas bidang air berwarna sama. */
export function Ombak({ className = "", gerak = "ombak" }: { className?: string; gerak?: "ombak" | "ombak-lambat" | "" }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      <svg viewBox="0 0 2400 60" preserveAspectRatio="none" className={`block h-full w-[200%] min-w-[1600px] ${gerak}`}>
        <path d={JALUR} fill="currentColor" />
      </svg>
    </div>
  );
}

export function Gelembung({ jumlah = 26, benih = 5, className = "" }: { jumlah?: number; benih?: number; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <g fill="#fff" fillOpacity=".07" stroke="#fff" strokeOpacity=".32" strokeWidth="1.2">
        {bintik(jumlah, 400, 800, benih).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r * 2.6} />)}
      </g>
    </svg>
  );
}

export function Ikan({ className = "" }: { className?: string }) {
  const ikan = [[10, 34, 1], [58, 14, 0.8], [66, 52, 0.9], [112, 32, 1.1], [150, 60, 0.7], [160, 12, 0.75]];
  return (
    <svg aria-hidden="true" viewBox="0 0 220 90" className={`pointer-events-none ${className}`} fill="currentColor">
      {ikan.map(([x, y, s], i) => (
        <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0 10C10-2 28-2 38 8L50 0V20L38 12C28 22 10 22 0 10Z" />
      ))}
    </svg>
  );
}
