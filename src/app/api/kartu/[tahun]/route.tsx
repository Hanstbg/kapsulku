import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { ambilSesi } from "@/lib/supabase/server";
import { PERTANYAAN, WARNA_KARTU, bacaJawaban, tahunValid, type Jawaban, type Warna } from "@/lib/wrapped";
import { bintik } from "@/lib/bintik";
import { jalurOmbak } from "@/lib/ombak";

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
  const w = Object.hasOwn(WARNA_KARTU, pilihan) ? WARNA_KARTU[pilihan] : WARNA_KARTU.siang;

  // Angka tahun berada di antara dua lapis ombak, jadi tampak mengapung.
  const svg = (isi: string) =>
    `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${isi}</svg>`).toString("base64")}`;
  const bintang = pilihan === "malam"
    ? bintik(40, 1080, 400, 9).map((b) => `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="#fff" opacity=".8"/>`).join("")
    : "";
  const belakang = svg(`${bintang}<path d="${jalurOmbak({ lebar: 1400, periode: 540, tinggi: 26, y: 420, dasar: 700, geser: 120 })}" fill="${w.air[0]}"/>`);
  const gelembung = bintik(46, 1080, 1300, 7)
    .map((b) => `<circle cx="${b.x}" cy="${b.y + 600}" r="${b.r * 5}"/>`).join("");
  const depan = svg(
    `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.air[1]}"/><stop offset="1" stop-color="${w.air[2]}"/></linearGradient></defs>` +
    `<path d="${jalurOmbak({ lebar: 1400, periode: 640, tinggi: 24, y: 468, dasar: 1920 })}" fill="url(#a)"/>` +
    `<g fill="none" stroke="#fff" stroke-width="3" opacity=".2">${gelembung}</g>`,
  );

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
          background: w.langit, color: "#fff", padding: "150px 84px 130px",
          fontFamily: "Teks", position: "relative",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={1080} height={1920} src={belakang} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", fontSize: 50, fontWeight: 600, color: w.angka }}>
          {sesi.nama ? `Tahunnya ${sesi.nama}` : "Tahunku"}
        </div>
        <div style={{ display: "flex", fontFamily: "Judul", fontSize: 350, lineHeight: 1, letterSpacing: -14, marginLeft: -12, color: w.angka }}>
          {String(tahun)}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={1080} height={1920} src={depan} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "space-around" }}>
          {PERTANYAAN.map((p) => (
            <div key={p.kunci} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div
                style={{
                  display: "flex", background: "#FFD24A", color: "#0A2342", fontSize: 32,
                  fontWeight: 600, padding: "6px 22px", borderRadius: 40, marginBottom: 16,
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
