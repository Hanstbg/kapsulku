import type { Metadata } from "next";
import Link from "next/link";
import { wajibLogin } from "@/lib/supabase/server";
import { tahunWrapped } from "@/lib/wrapped";

export const metadata: Metadata = { title: "Arsip" };

const tahunWib = (iso: string) => new Date(new Date(iso).getTime() + 7 * 3600_000).getUTCFullYear();

export default async function Arsip() {
  const { supabase } = await wajibLogin();
  // Cukup catatan tertua dari tiap tabel untuk tahu rentang tahunnya.
  const [w, k, j] = await Promise.all([
    supabase.from("wrapped").select("year").order("year").limit(1).maybeSingle(),
    supabase.from("capsules").select("created_at").order("created_at").limit(1).maybeSingle(),
    supabase.from("journal_entries").select("entry_date").order("entry_date").limit(1).maybeSingle(),
  ]);
  if (w.error || k.error || j.error) throw new Error("Gagal memuat arsip");

  const akhir = Math.max(tahunWrapped(), tahunWib(new Date().toISOString()));
  const awal = Math.min(
    akhir,
    w.data?.year ?? akhir,
    k.data ? tahunWib(k.data.created_at) : akhir,
    j.data ? Number(j.data.entry_date.slice(0, 4)) : akhir,
  );
  const tahun = Array.from({ length: akhir - awal + 1 }, (_, i) => akhir - i);

  return (
    <div className="space-y-6 pt-2">
      <h1 className="judul">Arsip</h1>
      <ul className="divide-y-2 divide-tinta/15 border-y-2 border-tinta/15">
        {tahun.map((t) => (
          <li key={t}>
            <Link href={`/arsip/${t}`} className="block py-4 font-judul text-6xl font-black tracking-tight text-hijau hover:text-hijau-gelap">{t}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
