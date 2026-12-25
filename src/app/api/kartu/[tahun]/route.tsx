import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { ambilSesi } from "@/lib/supabase/server";
import { PERTANYAAN, WARNA_KARTU, bacaJawaban, tahunValid, type Jawaban, type Warna } from "@/lib/wrapped";
import { bintik } from "@/lib/bintik";

export const runtime = "nodejs";

const font = (nama: string) => readFile(join(process.cwd(), "assets", nama));

export async function GET(request: NextRequest, ctx: { params: Promise<{ tahun: string }> }) {
  const sesi = await ambilSesi();
  if (!sesi) return new Response("Belum login", { status: 401 });

  const tahun = tahunValid((await ctx.params).tahun);
  if (!tahun) return new Response("Tidak ditemukan", { status: 404 });

  const { data } = await sesi.supabase.from("wrapped").select("answers").eq("year", tahun).maybeSingle();
  if (!data) return new Response("Tidak ditemukan", { status: 404 });

  const jawaban = bacaJawaban(data.answers);
  const pilihan = request.nextUrl.searchParams.get("warna") as Warna;
  const w = Object.hasOwn(WARNA_KARTU, pilihan) ? WARNA_KARTU[pilihan] : WARNA_KARTU.hijau;

  const lingkaran = bintik(260, 1080, 1920, 7)
    .map((b) => `<circle cx="${b.x}" cy="${b.y}" r="${b.r * 2.4}"/>`)
    .join("");
  const latar = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><g fill="${w.bintik}" opacity=".3">${lingkaran}</g></svg>`;

  const [judul, judulExt, teks, teksExt, tebal, tebalExt] = await Promise.all([
    font("anybody-latin-900-normal.woff"),
    font("anybody-latin-ext-900-normal.woff"),
    font("instrument-sans-latin-500-normal.woff"),
    font("instrument-sans-latin-ext-500-normal.woff"),
    font("instrument-sans-latin-600-normal.woff"),
    font("instrument-sans-latin-ext-600-normal.woff"),
  ]);

  const total = PERTANYAAN.reduce((n, p) => n + jawaban[p.kunci].length, 0);
  const ukuran = total > 380 ? 42 : total > 220 ? 48 : 56;

  const gambar = (isi: Jawaban) => new ImageResponse(
    (
      <div
        style={{
          width: 1080, height: 1920, display: "flex", flexDirection: "column",
          background: w.dasar, color: w.teks, padding: "150px 84px 130px",
          fontFamily: "Teks", position: "relative",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt="" width={1080} height={1920}
          src={`data:image/svg+xml;base64,${Buffer.from(latar).toString("base64")}`}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <div style={{ display: "flex", fontSize: 50, fontWeight: 600 }}>
          {sesi.nama ? `Tahunnya ${sesi.nama}` : "Tahunku"}
        </div>
        <div style={{ display: "flex", fontFamily: "Judul", fontSize: 350, lineHeight: 1, letterSpacing: -14, marginLeft: -12 }}>
          {String(tahun)}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "space-around" }}>
          {PERTANYAAN.map((p) => (
            <div key={p.kunci} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div
                style={{
                  display: "flex", background: w.aksen, color: "#10281F", fontSize: 32,
                  fontWeight: 600, padding: "6px 18px", borderRadius: 6, marginBottom: 16,
                }}
              >
                {p.label}
              </div>
              <div style={{ display: "flex", fontSize: ukuran, fontWeight: 600, lineHeight: 1.22, maxWidth: 912, wordBreak: "break-word" }}>
                {isi[p.kunci]}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", fontFamily: "Judul", fontSize: 44 }}>KapsulKu</div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts: [
        { name: "Judul", data: judul, weight: 900 },
        { name: "Judul", data: judulExt, weight: 900 },
        { name: "Teks", data: teks, weight: 500 },
        { name: "Teks", data: teksExt, weight: 500 },
        { name: "Teks", data: tebal, weight: 600 },
        { name: "Teks", data: tebalExt, weight: 600 },
      ],
    },
  );

  // Emoji diambil dari CDN saat menggambar. Kalau gagal, kartu dibuat tanpa emoji.
  const kirim = async (isi: Jawaban) =>
    new Response(await gambar(isi).arrayBuffer(), {
      headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store" },
    });
  try {
    return await kirim(jawaban);
  } catch (e) {
    console.error("kartu", e);
    const polos = { ...jawaban };
    for (const { kunci } of PERTANYAAN)
      polos[kunci] = polos[kunci].replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, "").trim();
    return kirim(polos);
  }
}
