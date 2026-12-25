import type { Metadata } from "next";
import { FormWrapped } from "@/components/FormWrapped";
import { wajibLogin } from "@/lib/supabase/server";
import { bacaJawaban, tahunValid, tahunWrapped } from "@/lib/wrapped";

export const metadata: Metadata = { title: "Wrapped" };

export default async function HalamanWrapped({ searchParams }: { searchParams: Promise<{ tahun?: string }> }) {
  const { supabase } = await wajibLogin();
  const tahun = tahunValid((await searchParams).tahun ?? "") ?? tahunWrapped();
  const { data, error } = await supabase.from("wrapped").select("answers").eq("year", tahun).maybeSingle();
  if (error) throw new Error("Gagal memuat Wrapped");

  return (
    <div className="space-y-6 pt-2">
      <h1 className="judul">{tahun} dalam empat jawaban</h1>
      <FormWrapped tahun={tahun} awal={bacaJawaban(data?.answers)} sudahAda={!!data} />
    </div>
  );
}
