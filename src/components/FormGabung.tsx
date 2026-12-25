"use client";

import { useActionState } from "react";
import { Galat, TombolKirim } from "@/components/Tombol";
import { gabungBareng } from "@/lib/aksi-bareng";

export function FormGabung({ token }: { token: string }) {
  const [hasil, kirim] = useActionState(gabungBareng, {});
  return (
    <form action={kirim} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Galat teks={hasil.galat} />
      <TombolKirim saatProses="Bergabung…" className="tombol-kuning w-full focus-visible:outline-white">Gabung</TombolKirim>
    </form>
  );
}
