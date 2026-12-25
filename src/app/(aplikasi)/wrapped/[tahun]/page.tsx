import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { KartuHasil } from "@/components/KartuHasil";
import { wajibLogin } from "@/lib/supabase/server";
import { PERTANYAAN, bacaJawaban, tahunValid } from "@/lib/wrapped";

export const metadata: Metadata = { title: "Kartu Wrapped" };

export default async function HalamanKartu({ params }: { params: Promise<{ tahun: string }> }) {
  const { supabase } = await wajibLogin();
  const tahun = tahunValid((await params).tahun);
  if (!tahun) notFound();
  const { data, error } = await supabase.from("wrapped").select("answers").eq("year", tahun).maybeSingle();
  if (error) throw new Error("Gagal memuat kartu");
  if (!data) redirect(`/wrapped?tahun=${tahun}`);
  const jawaban = bacaJawaban(data.answers);
  const alt = `Kartu Wrapped ${tahun}. ` + PERTANYAAN.map((p) => `${p.label}: ${jawaban[p.kunci]}`).join(". ");

  return (
    <div className="space-y-6 pt-2">
      <h1 className="judul">Kartu {tahun} sudah jadi</h1>
      <Link href={`/wrapped/${tahun}/putar`} className="tombol-polos w-full">Putar Wrapped</Link>
      <KartuHasil tahun={tahun} alt={alt} />
      <div className="space-y-3 border-t-2 border-tinta/15 pt-6">
        <p className="text-lg">Lanjut tulis pesan untuk dirimu di masa depan.</p>
        <Link href="/kapsul/baru" className="tombol w-full">Tulis kapsul</Link>
        <Link href={`/wrapped?tahun=${tahun}`} className="flex min-h-11 items-center justify-center underline underline-offset-4">
          Ubah jawaban
        </Link>
      </div>
    </div>
  );
}
