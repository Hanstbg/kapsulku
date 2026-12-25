import type { NextRequest } from "next/server";
import { jenisSuara } from "@/lib/berkas";
import { dekripsi } from "@/lib/enkripsi";
import { ambilSesi } from "@/lib/supabase/server";
import { UUID } from "@/lib/uuid";

const tidakAda = () => new Response("Tidak ditemukan", { status: 404 });

// Rekaman tersimpan terenkripsi, jadi dibuka di server lalu dikirim ke pemiliknya.
// RLS tabel dan Storage yang menentukan boleh atau tidaknya, termasuk open_at.
export async function GET(request: NextRequest) {
  const sesi = await ambilSesi();
  if (!sesi) return new Response("Belum login", { status: 401 });
  const q = request.nextUrl.searchParams;
  const kapsul = q.get("kapsul"), bareng = q.get("bareng"), oleh = q.get("oleh");

  let path: string | null = null;
  if (kapsul && UUID.test(kapsul)) {
    path = (await sesi.supabase.from("capsules").select("audio_path").eq("id", kapsul).maybeSingle()).data?.audio_path ?? null;
  } else if (bareng && oleh && UUID.test(bareng) && UUID.test(oleh)) {
    path = (await sesi.supabase.from("group_messages").select("audio_path")
      .eq("capsule_id", bareng).eq("user_id", oleh).maybeSingle()).data?.audio_path ?? null;
  }
  if (!path) return tidakAda();
  const { data, error } = await sesi.supabase.storage.from("suara").download(path);
  if (error) return tidakAda();

  let isi: Buffer = Buffer.from(await data.arrayBuffer());
  if (path.endsWith(".enc")) {
    try {
      isi = dekripsi(isi, path);
    } catch (e) {
      console.error("suara", (e as Error).message);
      return new Response("Rekaman tidak bisa dibuka", { status: 500 });
    }
  }

  const kepala = { "Content-Type": jenisSuara(path), "Accept-Ranges": "bytes", "Cache-Control": "private, no-store" };
  // Safari hanya mau memutar audio dari server yang melayani permintaan sebagian.
  const potong = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (potong && (potong[1] || potong[2])) {
    const awal = potong[1] ? Number(potong[1]) : Math.max(0, isi.length - Number(potong[2]));
    const akhir = potong[1] && potong[2] ? Math.min(Number(potong[2]), isi.length - 1) : isi.length - 1;
    if (awal > akhir) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${isi.length}` } });
    return new Response(new Uint8Array(isi.subarray(awal, akhir + 1)), {
      status: 206, headers: { ...kepala, "Content-Range": `bytes ${awal}-${akhir}/${isi.length}` },
    });
  }
  return new Response(new Uint8Array(isi), { headers: kepala });
}
