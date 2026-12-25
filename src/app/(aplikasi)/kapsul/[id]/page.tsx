import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HapusKapsul } from "@/components/HapusKapsul";
import { IsiKapsul } from "@/components/IsiKapsul";
import { Kaleng } from "@/components/Kaleng";
import { HitungMundur, Tanggal } from "@/components/Waktu";
import { wajibLogin } from "@/lib/supabase/server";
import { warnaDariId } from "@/lib/warna";

export const metadata: Metadata = { title: "Kapsul" };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default async function HalamanKapsul({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ baru?: string }>;
}) {
  const { supabase } = await wajibLogin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data: kapsul, error } = await supabase
    .from("capsules").select("id, title, open_at, created_at, audio_path").eq("id", id).maybeSingle();
  if (error) throw new Error("Gagal memuat kapsul");
  if (!kapsul) notFound();

  // Database yang menentukan: sebelum open_at, baris isi tidak pernah dikembalikan.
  const { data: isi, error: galatIsi } = await supabase
    .from("capsule_contents").select("message").eq("capsule_id", id).maybeSingle();
  if (galatIsi) throw new Error("Gagal memuat isi kapsul");
  // Storage memakai aturan yang sama: tautan hanya terbit setelah open_at.
  const suara = kapsul.audio_path
    ? (await supabase.storage.from("suara").createSignedUrl(kapsul.audio_path, 3600)).data?.signedUrl
    : undefined;
  const terbuka = !!isi || !!suara;
  const suaraGagal = !!isi && !!kapsul.audio_path && !suara;
  const warna = warnaDariId(kapsul.id);
  const baru = (await searchParams).baru === "1";

  return (
    <div className="space-y-6 pt-2">
      <div className="text-center">
        <h1 className="judul [overflow-wrap:anywhere]">{kapsul.title}</h1>
        <p className="mt-2 text-tinta/75">Ditulis <Tanggal iso={kapsul.created_at} /></p>
      </div>
      {terbuka ? (
        <IsiKapsul pesan={isi?.message} suara={suara} suaraGagal={suaraGagal} warna={warna} />
      ) : (
        <div className="space-y-6 text-center">
          <Kaleng warna={warna} label="Terkunci" baruDikunci={baru} className="mx-auto w-60" />
          <p className="text-lg font-semibold">
            {baru ? "Kapsulmu terkunci sampai " : "Terkunci sampai "}<Tanggal iso={kapsul.open_at} jam />
          </p>
          <HitungMundur iso={kapsul.open_at} />
        </div>
      )}
      <HapusKapsul id={kapsul.id} terkunci={!terbuka} />
    </div>
  );
}
