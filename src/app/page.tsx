import { redirect } from "next/navigation";
import { BotolDepan } from "@/components/BotolDepan";
import { Gelembung, Ikan, Ombak } from "@/components/Laut";
import { Galat, TombolKirim } from "@/components/Tombol";
import { masukGoogle } from "@/lib/aksi";
import { envSiap } from "@/lib/env";
import { ambilSesi } from "@/lib/supabase/server";
import { tahunWrapped } from "@/lib/wrapped";

export const dynamic = "force-dynamic";

export default async function Depan({ searchParams }: { searchParams: Promise<{ galat?: string; akun?: string }> }) {
  if (await ambilSesi()) redirect("/rak");
  const { galat, akun } = await searchParams;
  const tahun = tahunWrapped();

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-b from-[#ffe9b8] to-langit to-[36%]">
      <p className="mx-auto w-full max-w-5xl px-6 pt-6 font-judul text-xl font-extrabold text-biru">KapsulKu</p>

      <div className="relative h-60 shrink-0 md:h-72">
        <div className="absolute inset-x-0 bottom-0 h-16 bg-[#3d9be0]">
          <Ombak className="absolute inset-x-0 -top-9 h-10 text-[#3d9be0]" gerak="ombak-lambat" />
        </div>
        <div className="absolute -bottom-10 left-1/2 w-36 -translate-x-1/2 md:w-44">
          <BotolDepan />
        </div>
      </div>

      <div className="relative flex-1 bg-gradient-to-b from-biru to-dalam text-white">
        <Ombak className="absolute inset-x-0 -top-9 h-10 text-biru" />
        <Gelembung />
        <Ikan className="absolute bottom-16 right-[8%] hidden w-56 text-white/15 md:block" />
        <div className="relative mx-auto max-w-5xl space-y-5 px-6 pb-8 pt-9 md:pt-14">
          <h1 className="max-w-2xl text-[2.25rem] font-black leading-[1.04] md:text-6xl">Simpan tahun {tahun}, buka lagi nanti</h1>
          <p className="max-w-lg text-lg leading-relaxed">
            Rangkum tahunmu jadi satu kartu untuk story. Lalu tulis pesan dalam botol untuk dirimu sendiri, dan biarkan
            tenggelam sampai tanggal yang kamu pilih.
          </p>
          {envSiap ? (
            <form action={masukGoogle} className="space-y-4">
              {akun === "terhapus" && <p role="status" className="rounded-xl bg-white px-4 py-3 font-medium text-tinta">Akun dan semua datamu sudah dihapus.</p>}
              <Galat teks={galat ? "Login belum berhasil. Coba masuk lagi." : undefined} />
              <TombolKirim saatProses="Membuka Google…" className="tombol-kuning w-full focus-visible:outline-white md:w-auto">Masuk dengan Google</TombolKirim>
            </form>
          ) : (
            <div className="rounded-xl bg-kuning p-5 text-tinta">
              <p className="font-semibold">Supabase belum tersambung</p>
              <p className="mt-1">
                Salin <code>.env.example</code> menjadi <code>.env.local</code>, isi nilainya, lalu jalankan ulang{" "}
                <code>npm run dev</code>. Langkah lengkapnya ada di README.
              </p>
            </div>
          )}
          <a href="/privasi" className="inline-block py-2 underline underline-offset-4 focus-visible:outline-white">Kebijakan privasi</a>
        </div>
      </div>
    </main>
  );
}
