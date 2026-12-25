import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Wajah } from "@/components/Wajah";
import { Tanggal } from "@/components/Waktu";
import { namaMood, rataRata, tulisTanggal } from "@/lib/jurnal";
import { wajibLogin } from "@/lib/supabase/server";
import { tahunValid } from "@/lib/wrapped";

export const metadata: Metadata = { title: "Arsip" };

export default async function ArsipTahun({ params }: { params: Promise<{ tahun: string }> }) {
  const { supabase } = await wajibLogin();
  const tahun = tahunValid((await params).tahun);
  if (!tahun) notFound();

  const [w, k, g, j] = await Promise.all([
    supabase.from("wrapped").select("year").eq("year", tahun).maybeSingle(),
    supabase.from("capsules").select("id, title, open_at")
      .gte("created_at", `${tahun}-01-01T00:00:00+07:00`).lt("created_at", `${tahun + 1}-01-01T00:00:00+07:00`)
      .order("created_at"),
    supabase.from("group_capsules").select("id, title, open_at")
      .gte("created_at", `${tahun}-01-01T00:00:00+07:00`).lt("created_at", `${tahun + 1}-01-01T00:00:00+07:00`)
      .order("created_at"),
    supabase.from("journal_entries").select("entry_date, mood")
      .gte("entry_date", `${tahun}-01-01`).lte("entry_date", `${tahun}-12-31`).order("entry_date").limit(1000),
  ]);
  if (w.error || k.error || g.error || j.error) throw new Error("Gagal memuat arsip");

  const perBulan = new Map<string, number[]>();
  for (const c of j.data) {
    const b = c.entry_date.slice(0, 7);
    perBulan.set(b, [...(perBulan.get(b) ?? []), c.mood]);
  }
  const sekarang = Date.now();
  const kapsul = [
    ...k.data.map((c) => ({ ...c, alamat: `/kapsul/${c.id}` })),
    ...g.data.map((c) => ({ ...c, alamat: `/bareng/${c.id}` })),
  ];

  return (
    <div className="space-y-9 pt-2">
      <h1 className="font-judul text-7xl font-black tracking-tight">{tahun}</h1>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Wrapped</h2>
        {w.data ? (
          <div className="flex flex-wrap gap-3">
            <Link href={`/wrapped/${tahun}/putar`} className="tombol">Putar Wrapped</Link>
            <Link href={`/wrapped/${tahun}`} className="tombol-polos">Lihat kartu</Link>
          </div>
        ) : (
          <p>Belum diisi. <Link href={`/wrapped?tahun=${tahun}`} className="underline underline-offset-4">Isi Wrapped {tahun}</Link></p>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Jurnal</h2>
        {perBulan.size === 0 ? <p>Tidak ada catatan di tahun ini.</p> : (
          <ul className="divide-y-2 divide-tinta/15">
            {[...perBulan].map(([b, mood]) => {
              const rata = rataRata(mood);
              return (
                <li key={b}>
                  <Link href={`/jurnal?bulan=${b}`} className="flex min-h-16 items-center gap-4 py-2">
                    <Wajah mood={Math.round(rata)} className="size-10" />
                    <span className="flex-1 text-lg font-semibold">{tulisTanggal(`${b}-01`, { month: "long" })}</span>
                    <span className="text-tinta/75">{mood.length} catatan, {namaMood(rata)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Kapsul yang ditulis</h2>
        {kapsul.length === 0 ? <p>Tidak ada kapsul di tahun ini.</p> : (
          <ul className="divide-y-2 divide-tinta/15">
            {kapsul.map((c) => (
              <li key={c.id}>
                <Link href={c.alamat} className="block py-3">
                  <span className="block text-lg font-semibold [overflow-wrap:anywhere]">{c.title}</span>
                  <span className="text-tinta/75">
                    {new Date(c.open_at).getTime() <= sekarang ? "Bisa dibuka sejak " : "Terkunci sampai "}<Tanggal iso={c.open_at} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
