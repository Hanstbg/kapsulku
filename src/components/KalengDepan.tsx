"use client";

import { useState } from "react";
import { Kaleng } from "@/components/Kaleng";

export function KalengDepan({ tahun }: { tahun: number }) {
  const [terbuka, setTerbuka] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setTerbuka((t) => !t)}
      aria-pressed={terbuka}
      aria-label={terbuka ? "Tutup kaleng" : "Buka kaleng"}
      className="mx-auto block w-full max-w-60 rounded-lg pt-10 md:max-w-md"
    >
      <Kaleng terbuka={terbuka} label={`Buka tahun ${tahun}`} />
    </button>
  );
}
