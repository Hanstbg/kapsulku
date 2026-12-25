"use client";

import { useState } from "react";
import { Botol } from "@/components/Botol";

export function BotolDepan() {
  const [terbuka, setTerbuka] = useState(false);
  return (
    <button
      type="button" onClick={() => setTerbuka((t) => !t)} aria-pressed={terbuka}
      aria-label={terbuka ? "Tutup botol" : "Buka botol"} className="mengapung block w-full rounded-3xl"
    >
      <Botol terbuka={terbuka} className="block w-full" />
    </button>
  );
}
