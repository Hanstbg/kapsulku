import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Kebijakan privasi" };

// Ganti dengan email yang bisa dihubungi pengguna.
const EMAIL = "tobingbrothers61@gmail.com";

const BAGIAN = [
  {
    judul: "Data yang disimpan",
    isi: "Nama, alamat email, dan foto profil dari akun Google-mu, jawaban Wrapped, catatan jurnal beserta mood dan fotonya, serta judul, isi, rekaman suara, dan tanggal buka kapsul. KapsulKu tidak pernah menerima kata sandi Google-mu.",
  },
  {
    judul: "Untuk apa data dipakai",
    isi: "Hanya untuk login, membuat kartu dan grafik mood, serta menyimpan jurnal dan kapsulmu. Data tidak dijual dan tidak dipakai untuk iklan.",
  },
  {
    judul: "Siapa yang bisa melihat",
    isi: "Pengguna lain tidak bisa melihat datamu, kecuali nama dan pesanmu di kapsul bareng, yang terlihat oleh anggotanya. Isi dan rekaman kapsul disimpan terenkripsi, tapi pengelola KapsulKu memegang kuncinya, jadi secara teknis masih bisa membukanya. Jurnal, foto, Wrapped, dan kapsul yang dibuat sebelum 26 Desember 2026 belum dienkripsi. Jangan tulis kata sandi atau data rahasia.",
  },
  {
    judul: "Layanan yang dipakai",
    isi: "Data disimpan di Supabase, aplikasi berjalan di Vercel, dan login memakai Google. Saat menggambar kartu, emoji dan huruf non-Latin bisa diambil dari layanan pihak ketiga. Cookie hanya dipakai untuk menjaga kamu tetap login.",
  },
];

export default function Privasi() {
  return (
    <main className="mx-auto max-w-xl space-y-7 px-6 py-10 text-lg leading-relaxed">
      <Link href="/" className="font-judul text-xl font-extrabold text-biru">KapsulKu</Link>
      <h1 className="judul">Kebijakan privasi</h1>
      <p>Berlaku sejak 25 Desember 2026.</p>
      {BAGIAN.map((b) => (
        <section key={b.judul}>
          <h2 className="mb-1 text-xl font-bold">{b.judul}</h2>
          <p>{b.isi}</p>
        </section>
      ))}
      <section>
        <h2 className="mb-1 text-xl font-bold">Menghapus data</h2>
        <p>
          Kapsul dan catatan jurnal bisa kamu hapus sendiri kapan saja. Untuk menghapus akun beserta semua datanya, buka
          menu Akun. Kalau ada kendala, kirim email ke{" "}
          <a href={`mailto:${EMAIL}`} className="underline underline-offset-4 [overflow-wrap:anywhere]">{EMAIL}</a>.
        </p>
      </section>
    </main>
  );
}
