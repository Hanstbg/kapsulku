import { MOOD } from "@/lib/jurnal";

const MULUT = [
  "M13 29C16 23 24 23 27 29",
  "M14 27.5C17 25 23 25 26 27.5",
  "M14 26.5H26",
  "M13.5 24.5C16 28.5 24 28.5 26.5 24.5",
  "M12 23H28C27.5 32 12.5 32 12 23Z",
];

export function Wajah({ mood, className }: { mood: number; className?: string }) {
  const m = MOOD[mood - 1];
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="18.5" fill={m.warna} stroke="#10281F" strokeWidth="2" />
      <circle cx="14" cy="16" r="2.2" fill="#10281F" />
      <circle cx="26" cy="16" r="2.2" fill="#10281F" />
      <path d={MULUT[mood - 1]} fill={mood === 5 ? "#10281F" : "none"} stroke="#10281F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
