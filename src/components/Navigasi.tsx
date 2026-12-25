"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/rak", label: "Rak", cocok: (p: string) => p === "/rak" || (p.startsWith("/kapsul/") && p !== "/kapsul/baru") },
  { href: "/jurnal", label: "Jurnal", cocok: (p: string) => p.startsWith("/jurnal") },
  { href: "/kapsul/baru", label: "Kapsul baru", cocok: (p: string) => p === "/kapsul/baru" },
  { href: "/wrapped", label: "Wrapped", cocok: (p: string) => p.startsWith("/wrapped") },
];

export function Navigasi() {
  const path = usePathname();
  return (
    <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-10 border-t border-tinta/15 bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-xl">
        {MENU.map((m) => {
          const aktif = m.cocok(path);
          return (
            <li key={m.href} className="flex-1">
              <Link
                href={m.href}
                aria-current={aktif ? "page" : undefined}
                className={`flex min-h-14 items-center justify-center border-t-4 text-[15px] ${
                  aktif ? "border-kuning font-semibold" : "border-transparent text-tinta/70"
                }`}
              >
                {m.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
