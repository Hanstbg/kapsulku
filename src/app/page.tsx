import { redirect } from "next/navigation";
import { KalengDepan } from "@/components/KalengDepan";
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
    <main className="mx-auto grid min-h-dvh max-w-5xl content-center gap-6 px-6 py-6 md:grid-cols-2 md:items-center md:gap-14">
      <KalengDepan tahun={tahun + 1} />
      <div className="space-y-5">
        <p className="font-judul text-xl font-extrabold text-hijau">KapsulKu</p>
        <h1 className="text-[2.25rem] font-black leading-[1.02] md:text-6xl">Simpan tahun {tahun}, buka lagi nanti</h1>
        <p className="max-w-md text-lg leading-relaxed">
          Rangkum tahunmu jadi satu kartu untuk story. Lalu tulis pesan untuk dirimu sendiri, dan kunci sampai tanggal
          yang kamu pilih.
        </p>
        {envSiap ? (
          <form action={masukGoogle} className="space-y-4">
            {akun === "terhapus" && <p role="status" className="rounded-md bg-white px-4 py-3 font-medium">Akun dan semua datamu sudah dihapus.</p>}
            <Galat teks={galat ? "Login belum berhasil. Coba masuk lagi." : undefined} />
            <TombolKirim saatProses="Membuka Google…" className="tombol w-full md:w-auto">Masuk dengan Google</TombolKirim>
          </form>
        ) : (
          <div className="rounded-lg border-2 border-tinta bg-kuning p-5">
            <p className="font-semibold">Supabase belum tersambung</p>
            <p className="mt-1">
              Salin <code>.env.example</code> menjadi <code>.env.local</code>, isi URL dan publishable key, lalu jalankan
              ulang <code>npm run dev</code>. Langkah lengkapnya ada di README.
            </p>
          </div>
        )}
        <a href="/privasi" className="inline-block py-2 underline underline-offset-4">Kebijakan privasi</a>
      </div>
    </main>
  );
}
