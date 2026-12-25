"use client";

export default function Galat() {
  return (
    <div className="space-y-4 py-10">
      <h1 className="judul">Data belum bisa dimuat</h1>
      <p>
        Periksa koneksi internetmu, lalu muat ulang. Kalau aplikasi ini baru dipasang, pastikan
        <code> supabase/001_tahap1.sql </code> sudah dijalankan di SQL Editor.
      </p>
      <button className="tombol" onClick={() => window.location.reload()}>Muat ulang</button>
    </div>
  );
}
