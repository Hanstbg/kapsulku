import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HapusKapsul } from "@/components/HapusKapsul";
import { IsiKapsul } from "@/components/IsiKapsul";
import { Perairan } from "@/components/Perairan";
import { HitungMundur, Tanggal } from "@/components/Waktu";
import { TombolKalender } from "@/components/TombolKalender";
import { dekripsiTeks } from "@/lib/enkripsi";
import { wajibLogin } from "@/lib/supabase/server";
import { UUID } from "@/lib/uuid";
import { warnaDariId } from "@/lib/warna";

export const metadata: Metadata = { title: "Kapsul" };

export default async function HalamanKapsul({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ baru?: string }>;
}) {
  const { supabase, userId } = await wajibLogin();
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
  // Storage memakai aturan yang sama: izin baca hanya keluar setelah open_at.
  const bolehSuara = kapsul.audio_path
    ? (await supabase.storage.from("suara").createSignedUrl(kapsul.audio_path, 60)).data?.signedUrl
    : undefined;
  const suara = bolehSuara ? `/api/suara?kapsul=${id}` : undefined;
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
        <IsiKapsul surat={[{ kunci: id, pesan: isi ? dekripsiTeks(isi.message, userId) : undefined, suara, suaraGagal }]} warna={warna} />
      ) : (
        <div className="space-y-6 text-center">
          <Perairan tenggelam warna={warna} label="Terkunci" baru={baru} />
          <p className="text-lg font-semibold">
            {baru ? "Kapsulmu terkunci sampai " : "Terkunci sampai "}<Tanggal iso={kapsul.open_at} jam />
          </p>
          <HitungMundur iso={kapsul.open_at} />
          <TombolKalender judul={kapsul.title} buka={kapsul.open_at} alamat={`/kapsul/${id}`} />
        </div>
      )}
      <HapusKapsul id={kapsul.id} terkunci={!terbuka} />
    </div>
  );
}
