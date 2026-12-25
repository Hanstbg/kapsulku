"use client";

import { useFormStatus } from "react-dom";

export function TombolKirim({ children, saatProses, className = "tombol", proses = false }: {
  children: React.ReactNode; saatProses: string; className?: string; proses?: boolean;
}) {
  const status = useFormStatus();
  const pending = status.pending || proses;
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? saatProses : children}
    </button>
  );
}

export function Galat({ teks }: { teks?: string }) {
  return (
    <div role="alert">
      {teks && <p className="rounded-md bg-merah/10 px-4 py-3 font-medium text-merah">{teks}</p>}
    </div>
  );
}
