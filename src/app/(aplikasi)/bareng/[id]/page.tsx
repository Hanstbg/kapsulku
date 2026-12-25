import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormIsiBareng } from "@/components/FormBareng";
import { IsiKapsul, type Surat } from "@/components/IsiKapsul";
import { Perairan } from "@/components/Perairan";
import { TinggalkanBareng } from "@/components/TinggalkanBareng";
import { TombolKalender } from "@/components/TombolKalender";
import { Undang } from "@/components/Undang";
import { HitungMundur, Tanggal } from "@/components/Waktu";
import { dekripsiTeks } from "@/lib/enkripsi";
import { wajibLogin } from "@/lib/supabase/server";
import { UUID } from "@/lib/uuid";
import { warnaDariId } from "@/lib/warna";

export const metadata: Metadata = { title: "Kapsul bareng" };

type Anggota = { user_id: string; name: string; written: boolean };

export default async function HalamanBareng({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, userId } = await wajibLogin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { data: k, error } = await supabase
    .from("group_capsules").select("id, title, open_at, owner_id, invite_token").eq("id", id).maybeSingle();
  if (error) throw new Error("Gagal memuat kapsul");
  if (!k) notFound();
  const [status, isi] = await Promise.all([
    supabase.rpc("group_capsule_status", { p_capsule: id }),
    supabase.from("group_messages").select("user_id, message, audio_path").eq("capsule_id", id).order("created_at"),
  ]);
  if (status.error || isi.error) throw new Error("Gagal memuat kapsul");
  const anggota = status.data as Anggota[];
  const nama = new Map(anggota.map((a) => [a.user_id, a.name]));
  const jumlahPesan = anggota.filter((a) => a.written).length;

  // Database yang menentukan: sebelum open_at, tidak ada pesan yang dikembalikan.
  const terbuka = isi.data.length > 0 || (jumlahPesan === 0 && new Date(k.open_at).getTime() <= Date.now());
  const surat: Surat[] = isi.data.map((p) => ({
    kunci: p.user_id,
    dari: nama.get(p.user_id) ?? "Anggota",
    pesan: p.message ? dekripsiTeks(p.message, p.user_id) : undefined,
    suara: p.audio_path ? `/api/suara?bareng=${id}&oleh=${p.user_id}` : undefined,
  }));
  const sudah = anggota.some((a) => a.user_id === userId && a.written);

  return (
    <div className="space-y-7 pt-2">
      <div className="text-center">
        <h1 className="judul [overflow-wrap:anywhere]">{k.title}</h1>
        <p className="mt-2 text-tinta/75">Kapsul bareng {anggota.length} orang</p>
      </div>

      {terbuka ? <IsiKapsul surat={surat} warna={warnaDariId(k.id)} /> : (
        <>
          <div className="space-y-6 text-center">
            <Perairan tenggelam warna={warnaDariId(k.id)} label="Terkunci" />
            <p className="text-lg font-semibold">Terbuka bersamaan pada <Tanggal iso={k.open_at} jam /></p>
            <HitungMundur iso={k.open_at} />
          </div>
          {sudah
            ? <p className="rounded-2xl bg-white px-5 py-4 text-center text-lg font-semibold">Pesanmu sudah ada di dalam botol.</p>
            : <FormIsiBareng id={k.id} />}
          <Undang token={k.invite_token} judul={k.title} />
          <TombolKalender judul={k.title} buka={k.open_at} alamat={`/bareng/${k.id}`} />
          <section>
            <h2 className="mb-2 text-xl font-bold">Anggota</h2>
            <ul className="divide-y-2 divide-tinta/15">
              {anggota.map((a) => (
                <li key={a.user_id} className="flex items-center justify-between gap-4 py-3 text-lg">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{a.name}{a.user_id === userId && " (kamu)"}</span>
                  <span className={`shrink-0 text-[15px] ${a.written ? "font-semibold text-biru" : "text-tinta/75"}`}>{a.written ? "Sudah menulis" : "Belum menulis"}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      <TinggalkanBareng id={k.id} pembuat={k.owner_id === userId} />
    </div>
  );
}
