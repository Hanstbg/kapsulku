import type { Metadata } from "next";
import Link from "next/link";
import { Botol } from "@/components/Botol";
import { Gelembung, Ikan, Ombak } from "@/components/Laut";
import { Tanggal } from "@/components/Waktu";
import { wajibLogin } from "@/lib/supabase/server";
import { warnaDariId } from "@/lib/warna";
import { tahunWrapped } from "@/lib/wrapped";

export const metadata: Metadata = { title: "Laut kapsul" };

const tahunWib = (iso: string) => new Date(new Date(iso).getTime() + 7 * 3600_000).getUTCFullYear();

export default async function Rak() {
  const { supabase, nama } = await wajibLogin();
  const tahun = tahunWrapped();
  const [pribadi, bareng, wrapped] = await Promise.all([
    supabase.from("capsules").select("id, title, open_at"),
    supabase.from("group_capsules").select("id, title, open_at"),
    supabase.from("wrapped").select("year").eq("year", tahun).maybeSingle(),
  ]);
  if (pribadi.error || bareng.error || wrapped.error) throw new Error("Gagal memuat rak");
  const sekarang = Date.now();
  const kapsul = [
    ...pribadi.data.map((k) => ({ ...k, bareng: false })),
    ...bareng.data.map((k) => ({ ...k, bareng: true })),
  ].sort((a, b) => new Date(a.open_at).getTime() - new Date(b.open_at).getTime());

  // Makin lama waktu bukanya, makin dalam letaknya.
  const lapisan = new Map<string, typeof kapsul>();
  for (const k of kapsul) {
    const nama = new Date(k.open_at).getTime() <= sekarang ? "Sudah di permukaan" : `Naik tahun ${tahunWib(k.open_at)}`;
    lapisan.set(nama, [...(lapisan.get(nama) ?? []), k]);
  }

  return (
    <div className="pt-2">
      <h1 className="judul">{nama ? `Laut kapsul ${nama}` : "Laut kapsul"}</h1>
      <Link
        href={wrapped.data ? `/wrapped/${tahun}` : "/wrapped"}
        className="tombol-kuning mt-6 w-full"
      >
        {wrapped.data ? `Lihat Wrapped ${tahun}` : `Isi Wrapped ${tahun}`}
      </Link>

      <div className="relative left-1/2 -mb-32 mt-20 min-h-[calc(100dvh-17rem)] w-dvw -translate-x-1/2 bg-gradient-to-b from-[#1670c4] via-biru-gelap via-45% to-dalam pb-40 text-white">
        <Ombak className="absolute inset-x-0 -top-14 h-10 text-[#3d9be0]" gerak="ombak-lambat" />
        <div className="absolute inset-x-0 -top-5 h-5 bg-[#3d9be0]" />
        <Ombak className="absolute inset-x-0 -top-9 h-10 text-[#1670c4]" />
        <Gelembung jumlah={30} />
        <Ikan className="absolute bottom-28 right-6 w-36 text-white/15" />

        <div className="relative mx-auto max-w-xl px-5">
          {kapsul.length === 0 ? (
            <div className="space-y-5 pt-6 text-center">
              <div className="mengapung mx-auto w-28"><Botol terbuka className="block w-full" /></div>
              <p className="text-lg">Lautmu masih kosong. Tulis pesan pertama untuk dirimu di masa depan.</p>
              <Link href="/kapsul/baru" className="tombol-kuning focus-visible:outline-white">Tulis kapsul</Link>
            </div>
          ) : (
            <div className="space-y-12 pt-6">
              {[...lapisan].map(([judul, isi]) => (
                <section key={judul}>
                  <h2 className="mb-5 text-xl font-extrabold">{judul}</h2>
                  <ul className="grid grid-cols-2 gap-x-5 gap-y-9">
                    {isi.map((k, i) => {
                      const bisa = new Date(k.open_at).getTime() <= sekarang;
                      return (
                        <li key={k.id} className={i % 2 ? "pt-7" : ""}>
                          <Link href={`/${k.bareng ? "bareng" : "kapsul"}/${k.id}`} className="block rounded-xl text-center focus-visible:outline-white">
                            <div className="mengapung mx-auto w-24" style={{ animationDelay: `${-(i * 1.7) % 5}s` }}>
                              <Botol warna={warnaDariId(k.id)} className="block w-full" />
                            </div>
                            <p className="mt-3 font-semibold leading-snug [overflow-wrap:anywhere]">{k.title}</p>
                            <p className="text-[15px] text-white/85">{bisa ? "Bisa dibuka" : <Tanggal iso={k.open_at} />}</p>
                            {k.bareng && <p className="text-[15px] font-semibold text-kuning">Bareng teman</p>}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
