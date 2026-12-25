import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PutarWrapped } from "@/components/PutarWrapped";
import { wajibLogin } from "@/lib/supabase/server";
import { bacaJawaban, tahunValid } from "@/lib/wrapped";

export const metadata: Metadata = { title: "Putar Wrapped" };

export default async function HalamanPutar({ params }: { params: Promise<{ tahun: string }> }) {
  const { supabase, nama } = await wajibLogin();
  const tahun = tahunValid((await params).tahun);
  if (!tahun) notFound();
  const { data, error } = await supabase.from("wrapped").select("answers").eq("year", tahun).maybeSingle();
  if (error) throw new Error("Gagal memuat Wrapped");
  if (!data) redirect(`/wrapped?tahun=${tahun}`);
  return <PutarWrapped tahun={tahun} nama={nama} jawaban={bacaJawaban(data.answers)} />;
}
