# KapsulKu

Rangkum tahunmu jadi satu kartu untuk story, lalu tulis pesan yang baru bisa dibuka di masa depan.

Isi versi ini: login Google, Wrapped (kartu dan animasi), kapsul teks dan suara dengan tanggal buka, jurnal foto dan mood, grafik mood, arsip per tahun, kapsul bareng teman, pengingat Google Calendar, enkripsi isi kapsul, dan hapus akun.

Teknologi: Next.js 16 (App Router), Supabase, Tailwind CSS 4, Framer Motion.

## Yang dibutuhkan

- Node.js 20.9 atau lebih baru (`node -v`)
- Akun Supabase, Google Cloud, dan Vercel

## 1. Siapkan database

1. Buat project di https://supabase.com/dashboard, region Southeast Asia (Singapore).
2. Buka SQL Editor, jalankan `supabase/001_tahap1.sql`, `supabase/002_jurnal_suara_arsip.sql`, lalu `supabase/003_bareng_enkripsi.sql`.

File 001 cukup dijalankan sekali. Kalau muncul `relation "wrapped" already exists`, tabelnya sudah ada dan langkah ini selesai.

## 2. Aktifkan login Google

**Di Google Cloud Console** (https://console.cloud.google.com):

1. Buat project, lalu buka Google Auth Platform dan isi nama aplikasi serta email. Pilih audience External.
2. Buka Clients, buat client baru bertipe Web application.
3. Isi Authorized redirect URI dengan `https://ID-PROJECT.supabase.co/auth/v1/callback`. Alamat persisnya tertera di Supabase, pada halaman provider Google.
4. Simpan Client ID dan Client Secret.

**Di Supabase:**

1. Buka Authentication > Sign In / Providers > Google. Aktifkan, lalu isi Client ID dan Client Secret.
2. Buka Authentication > URL Configuration:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: tambahkan `http://localhost:3000/**`

Selama status aplikasi di Google masih Testing, hanya email yang kamu daftarkan sebagai test user yang bisa login. Klik Publish app di halaman Audience sebelum membagikannya ke orang lain.

## 3. Jalankan di komputer

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dari pengaturan project Supabase. 
   Isi `SUPABASE_SECRET_KEY` dengan Secret key. Nilai ini rahasia: jangan beri awalan `NEXT_PUBLIC_`.
   Buat `KAPSUL_KUNCI` dengan perintah di `.env.example`. Simpan cadangannya: kalau hilang, isi kapsul tidak bisa dibuka lagi.
3. Jalankan:

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

Untuk mencoba kapsul dengan cepat, pilih tanggal hari ini dan jam beberapa menit lagi. Halamannya terbuka sendiri saat waktunya tiba.

## 4. Deploy ke Vercel

1. Unggah folder ini ke repo GitHub, lalu import di https://vercel.com/new.
2. Isi empat Environment Variables yang sama dengan `.env.local`, lalu Deploy.
3. Di Supabase > Authentication > URL Configuration, ganti Site URL ke alamat Vercel dan tambahkan `https://ALAMAT-KAMU.vercel.app/**` ke Redirect URLs.

## Keamanan

- RLS aktif di semua tabel, dan pengguna hanya bisa mengakses datanya sendiri.
- Isi kapsul ada di tabel terpisah. Database menolak membacanya sebelum `open_at`, termasuk untuk pemiliknya.
- `open_at` tidak bisa diubah setelah kapsul dibuat.
- Rekaman suara mengikuti aturan yang sama lewat policy Storage. Foto dan rekaman ada di bucket privat.
- Secret key hanya dipakai di server, untuk menghapus akun dan rekaman yang masih terkunci.
- Isi dan rekaman kapsul dienkripsi (AES-256-GCM) dengan kunci yang hanya ada di environment server. Jurnal, foto, dan kapsul lama belum dienkripsi.
- Isi kapsul bareng hanya terbaca anggota, dan hanya setelah `open_at`.

## Sebelum menyimpan kapsul sungguhan

Project Supabase paket gratis dijeda kalau lama tidak dipakai, dan tidak punya backup otomatis. Kapsul bisa berumur bertahun-tahun, jadi ekspor database secara berkala dan pertimbangkan paket berbayar kalau penggunanya mulai banyak.

## Kalau ada masalah

| Gejala | Penyebab |
|---|---|
| "Supabase belum tersambung" | `.env.local` belum diisi, atau `npm run dev` belum dijalankan ulang |
| "Tabel database belum ada" atau "Data belum bisa dimuat" | Salah satu SQL di langkah 1 belum dijalankan |
| `redirect_uri_mismatch` dari Google | Redirect URI di Google Cloud tidak sama persis dengan yang di Supabase |
| `provider is not enabled` | Provider Google belum diaktifkan di Supabase |
| Setelah login di Vercel kembali ke localhost | Site URL dan Redirect URLs belum diganti (langkah 4) |

## Struktur

```
src/app            halaman dan route
src/components     komponen tampilan
src/lib/aksi.ts    semua aksi server (login, simpan, kunci, hapus)
src/lib/wrapped.ts pertanyaan Wrapped dan warna kartu
src/proxy.ts       pembaruan sesi login
supabase/          SQL
assets/            font untuk gambar kartu
```
