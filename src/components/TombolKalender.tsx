const format = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

/** Membuka Google Calendar dengan acara yang sudah terisi. Pengguna tinggal menyimpannya. */
export function TombolKalender({ judul, buka, alamat }: { judul: string; buka: string; alamat: string }) {
  const mulai = new Date(buka);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `Buka kapsul: ${judul}`,
    dates: `${format(mulai)}/${format(new Date(mulai.getTime() + 30 * 60_000))}`,
    details: `Kapsulmu sudah bisa dibuka: https://kapsulku.vercel.app${alamat}`,
  });
  return (
    <a href={`https://calendar.google.com/calendar/render?${q}`} target="_blank" rel="noopener noreferrer" className="tombol-polos w-full">
      Ingatkan di Google Calendar
    </a>
  );
}
