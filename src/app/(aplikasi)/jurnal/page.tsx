import type { Metadata } from "next";
import Link from "next/link";
import { CatatanJurnal } from "@/components/CatatanJurnal";
import { GrafikMood, type TitikMood } from "@/components/GrafikMood";
import { bulanIni, geserBulan, namaMood, rataRata, tulisTanggal } from "@/lib/jurnal";
import { wajibLogin } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Jurnal" };

export default async function Jurnal({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const { supabase } = await wajibLogin();
  const minta = (await searchParams).bulan ?? "";
  const sekarang = bulanIni();
  const bulan = /^20\d\d-(0[1-9]|1[0-2])$/.test(minta) ? minta : sekarang;

  const { data, error } = await supabase
    .from("journal_entries")
    .select("id, entry_date, mood, note, photo_path")
    .gte("entry_date", `${bulan}-01`)
    .lt("entry_date", `${geserBulan(bulan, 1)}-01`)
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error("Gagal memuat jurnal");

  const jalur = data.flatMap((j) => (j.photo_path ? [j.photo_path as string] : []));
  const tautan = jalur.length ? (await supabase.storage.from("foto").createSignedUrls(jalur, 3600)).data ?? [] : [];
  const foto = new Map(tautan.map((t) => [t.path, t.signedUrl]));

  const harian = new Map<string, number[]>();
  for (const j of data) harian.set(j.entry_date, [...(harian.get(j.entry_date) ?? []), j.mood]);
  const titik: TitikMood[] = [...harian]
    .map(([tanggal, nilai]) => ({ tanggal, rata: rataRata(nilai), jumlah: nilai.length }))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const namaBulan = tulisTanggal(`${bulan}-01`, { month: "long", year: "numeric" });

  return (
    <div className="space-y-6 pt-2">
      <h1 className="judul">Jurnal {namaBulan}</h1>
      <Link href="/jurnal/baru" className="tombol w-full">Catat hari ini</Link>

      {data.length > 0 ? (
        <>
          <section className="rounded-2xl bg-white p-4">
            <h2 className="mb-3 text-lg font-bold">
              Rata-rata mood: {namaMood(rataRata(titik.map((p) => p.rata)))}
            </h2>
            <GrafikMood key={bulan} bulan={bulan} titik={titik} />
          </section>
          <ul className="divide-y-2 divide-tinta/15">
            {data.map((j) => (
              <CatatanJurnal key={j.id} id={j.id} tanggal={j.entry_date} mood={j.mood} catatan={j.note} foto={foto.get(j.photo_path) ?? undefined} />
            ))}
          </ul>
        </>
      ) : (
        <p className="py-8 text-center text-lg">
          Belum ada catatan di {namaBulan}. Mulai dari satu mood saja, catatan dan foto boleh kosong.
        </p>
      )}

      <nav aria-label="Pindah bulan" className="flex justify-between gap-3">
        <Link href={`/jurnal?bulan=${geserBulan(bulan, -1)}`} className="flex min-h-11 items-center underline underline-offset-4">
          {tulisTanggal(`${geserBulan(bulan, -1)}-01`, { month: "long", year: "numeric" })}
        </Link>
        {bulan < sekarang && (
          <Link href={`/jurnal?bulan=${geserBulan(bulan, 1)}`} className="flex min-h-11 items-center underline underline-offset-4">
            {tulisTanggal(`${geserBulan(bulan, 1)}-01`, { month: "long", year: "numeric" })}
          </Link>
        )}
      </nav>
    </div>
  );
}
