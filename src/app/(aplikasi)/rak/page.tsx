import type { Metadata } from "next";
import Link from "next/link";
import { Kaleng } from "@/components/Kaleng";
import { warnaDariId } from "@/lib/warna";
import { Tanggal } from "@/components/Waktu";
import { wajibLogin } from "@/lib/supabase/server";
import { tahunWrapped } from "@/lib/wrapped";

export const metadata: Metadata = { title: "Rak kapsul" };

export default async function Rak() {
  const { supabase, nama } = await wajibLogin();
  const tahun = tahunWrapped();
  const [kapsul, wrapped] = await Promise.all([
    supabase.from("capsules").select("id, title, open_at").order("open_at"),
    supabase.from("wrapped").select("year").eq("year", tahun).maybeSingle(),
  ]);
  if (kapsul.error || wrapped.error) throw new Error("Gagal memuat rak");
  const sekarang = Date.now();

  return (
    <div className="space-y-8 pt-2">
      <h1 className="judul">{nama ? `Rak kapsul ${nama}` : "Rak kapsul"}</h1>

      <Link
        href={wrapped.data ? `/wrapped/${tahun}` : "/wrapped"}
        className="flex items-center justify-between gap-4 rounded-lg bg-kuning px-5 py-4 text-lg font-semibold"
      >
        {wrapped.data ? `Lihat kartu Wrapped ${tahun}` : `Isi Wrapped ${tahun}, cuma empat pertanyaan`}
      </Link>

      {kapsul.data.length === 0 ? (
        <div className="space-y-4 text-center">
          <Kaleng terbuka className="mx-auto mt-16 w-44" />
          <p className="text-lg">Rakmu masih kosong. Tulis pesan pertama untuk dirimu di masa depan.</p>
          <Link href="/kapsul/baru" className="tombol">Tulis kapsul</Link>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-0 gap-y-7">
          {kapsul.data.map((k) => {
            const bisaDibuka = new Date(k.open_at).getTime() <= sekarang;
            return (
              <li key={k.id}>
                <Link href={`/kapsul/${k.id}`} className="block h-full">
                  <div className="border-b-8 border-tinta/80 px-6">
                    <Kaleng warna={warnaDariId(k.id)} label={bisaDibuka ? "Bisa dibuka" : undefined} className="-mb-2.5 w-full" />
                  </div>
                  <p className="mt-3 px-2 font-semibold leading-snug [overflow-wrap:anywhere]">{k.title}</p>
                  <p className="px-2 text-[15px] text-tinta/75">
                    {bisaDibuka ? "Sejak " : "Terkunci sampai "}<Tanggal iso={k.open_at} />
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
