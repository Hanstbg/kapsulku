import Link from "next/link";

export default function TidakAda() {
  return (
    <main className="mx-auto max-w-xl space-y-5 px-6 py-20">
      <h1 className="judul">Halaman ini tidak ada</h1>
      <p className="text-lg">Kapsulnya mungkin sudah dihapus, atau tautannya salah.</p>
      <Link href="/rak" className="tombol">Kembali ke laut</Link>
    </main>
  );
}
