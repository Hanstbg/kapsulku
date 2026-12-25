"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ombak } from "@/components/Laut";

const MENU = [
  { href: "/rak", label: "Laut", cocok: (p: string) => p === "/rak" || ((p.startsWith("/kapsul/") || p.startsWith("/bareng/")) && !p.endsWith("/baru")) },
  { href: "/jurnal", label: "Jurnal", cocok: (p: string) => p.startsWith("/jurnal") },
  { href: "/kapsul/baru", label: "Kapsul baru", cocok: (p: string) => p === "/kapsul/baru" || p === "/bareng/baru" },
  { href: "/wrapped", label: "Wrapped", cocok: (p: string) => p.startsWith("/wrapped") },
];

export function Navigasi() {
  const path = usePathname();
  return (
    <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-10 bg-biru pb-[env(safe-area-inset-bottom)] text-white">
      <Ombak className="absolute inset-x-0 -top-4 h-[1.1rem] text-biru" gerak="" />
      <ul className="relative mx-auto flex max-w-xl">
        {MENU.map((m) => {
          const aktif = m.cocok(path);
          return (
            <li key={m.href} className="flex-1">
              <Link
                href={m.href} aria-current={aktif ? "page" : undefined}
                className="flex min-h-15 items-center justify-center text-[15px] focus-visible:-outline-offset-4 focus-visible:outline-white"
              >
                <span className={aktif ? "border-b-4 border-kuning pt-1 font-bold" : "border-b-4 border-transparent pt-1"}>{m.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
