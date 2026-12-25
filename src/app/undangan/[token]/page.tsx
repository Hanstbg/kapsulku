import type { Metadata } from "next";
import Link from "next/link";
import { Botol } from "@/components/Botol";
import { FormGabung } from "@/components/FormGabung";
import { Gelembung, Ombak } from "@/components/Laut";
import { TombolKirim } from "@/components/Tombol";
import { Tanggal } from "@/components/Waktu";
import { masukGoogle } from "@/lib/aksi";
import { ambilSesi, buatSupabase } from "@/lib/supabase/server";
import { TOKEN_UNDANGAN } from "@/lib/uuid";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Undangan kapsul bareng",
  description: "Kamu diajak menulis pesan di satu kapsul yang terbuka bersamaan.",
  robots: { index: false },
};

type Undangan = { title: string; open_at: string; host: string | null; members: number };

export default async function HalamanUndangan({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sesi = await ambilSesi();
  let u: Undangan | undefined;
  if (TOKEN_UNDANGAN.test(token)) {
    const { data, error } = await (sesi?.supabase ?? (await buatSupabase())).rpc("preview_group_invite", { p_token: token });
    if (error) throw new Error("Gagal memuat undangan");
    u = (data as Undangan[])[0];
  }
  const lewat = !!u && new Date(u.open_at).getTime() <= Date.now();

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-b from-[#ffe9b8] to-langit to-[36%]">
      <p className="mx-auto w-full max-w-xl px-6 pt-6 font-judul text-xl font-extrabold text-biru">KapsulKu</p>
      <div className="relative h-60 shrink-0">
        <div className="absolute inset-x-0 bottom-0 h-16 bg-[#3d9be0]"><Ombak className="absolute inset-x-0 -top-9 h-10 text-[#3d9be0]" gerak="ombak-lambat" /></div>
        <div className="absolute -bottom-10 left-1/2 w-36 -translate-x-1/2"><div className="mengapung"><Botol warna={2} className="block w-full" /></div></div>
      </div>
      <div className="relative flex-1 bg-gradient-to-b from-biru to-dalam text-white">
        <Ombak className="absolute inset-x-0 -top-9 h-10 text-biru" />
        <Gelembung />
        <div className="relative mx-auto max-w-xl space-y-5 px-6 pb-8 pt-9">
          {!u ? (
            <>
              <h1 className="judul">Undangan ini tidak ditemukan</h1>
              <p className="text-lg">Tautannya mungkin terpotong, atau kapsulnya sudah dihapus. Minta tautan baru ke temanmu.</p>
              <Link href="/" className="tombol-kuning">Ke halaman depan</Link>
            </>
          ) : (
            <>
              <h1 className="judul [overflow-wrap:anywhere]">{u.title}</h1>
              <p className="text-lg leading-relaxed">
                {u.host ? `${u.host} mengajakmu` : "Kamu diajak"} mengisi kapsul ini. Semua pesannya terkunci, lalu terbuka
                bersamaan pada <Tanggal iso={u.open_at} jam />. Sudah ada {u.members} orang di dalamnya.
              </p>
              {lewat && !sesi && <p className="text-lg">Kapsul ini sudah terbuka. Masuk untuk membacanya kalau kamu anggotanya.</p>}
              {sesi ? <FormGabung token={token} /> : (
                <form action={masukGoogle}>
                  <input type="hidden" name="undangan" value={token} />
                  <TombolKirim saatProses="Membuka Google…" className="tombol-kuning w-full focus-visible:outline-white">Masuk dengan Google</TombolKirim>
                </form>
              )}
              <p className="text-[15px]">Nama akun Google-mu akan terlihat oleh anggota lain.</p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
