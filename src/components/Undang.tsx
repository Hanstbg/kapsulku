"use client";

import { useState } from "react";

export function Undang({ token, judul }: { token: string; judul: string }) {
  const [info, setInfo] = useState("");

  async function salin(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setInfo("Tautan tersalin. Tempel di grup kalian.");
    } catch {
      setInfo(url);
    }
  }
  async function undang() {
    const url = `${window.location.origin}/undangan/${token}`;
    if (!navigator.share) return salin(url);
    try {
      await navigator.share({ title: "KapsulKu", text: `Yuk isi kapsul "${judul}" bareng. Buka di Chrome atau Safari ya.`, url });
    } catch (e) {
      if ((e as Error).name !== "AbortError") await salin(url);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={undang} className="tombol-kuning w-full">Undang teman</button>
      <p role="status" className="text-center text-[15px] [overflow-wrap:anywhere]">{info || "Siapa pun yang punya tautannya bisa bergabung, paling banyak 30 orang."}</p>
    </div>
  );
}
