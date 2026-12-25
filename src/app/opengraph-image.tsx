import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { jalurOmbak } from "@/lib/ombak";

// Gambar pratinjau saat tautan dibagikan di WhatsApp dan media sosial.
export const alt = "KapsulKu: simpan tahunmu, buka lagi nanti";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Gambar() {
  const [judul, teks] = await Promise.all(
    ["anybody-latin-900-normal.woff", "instrument-sans-latin-600-normal.woff"].map((f) => readFile(join(process.cwd(), "assets", f))),
  );
  const badan = "M134 62V104C134 124 88 126 88 166V256Q88 284 116 284H184Q212 284 212 256V166C212 126 166 124 166 104V62Z";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <path d="${jalurOmbak({ lebar: 1500, periode: 420, tinggi: 20, y: 330, dasar: 630, geser: 90 })}" fill="#3D9BE0"/>
    <g transform="translate(790 20) rotate(12 150 200) scale(1.35)">
      <path d="${badan}" fill="#D9F4F8"/>
      <rect x="137" y="136" width="26" height="126" rx="7" fill="#fff" stroke="#0A2342" stroke-width="3"/>
      <rect x="135" y="190" width="30" height="13" rx="3" fill="#FF7D6B" stroke="#0A2342" stroke-width="3"/>
      <path d="${badan}" fill="#9BE3EE" fill-opacity=".45" stroke="#2B8FB0" stroke-width="6"/>
      <path d="M104 168C104 148 122 140 134 132M104 186V212" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      <rect x="126" y="54" width="48" height="16" rx="7" fill="#9BE3EE" stroke="#2B8FB0" stroke-width="6"/>
      <path d="M133 30Q133 25 138 25H162Q167 25 167 30L163 58H137Z" fill="#D79A5B" stroke="#7A4A1F" stroke-width="4"/>
    </g>
    <path d="${jalurOmbak({ lebar: 1500, periode: 480, tinggi: 20, y: 385, dasar: 630 })}" fill="#0B5FB5"/>
  </svg>`;
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "70px 80px 64px", background: "#CBEAFA", fontFamily: "Teks" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={1200} height={630} src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ display: "flex", fontFamily: "Judul", fontSize: 138, letterSpacing: -5, color: "#0A2342" }}>KapsulKu</div>
        <div style={{ display: "flex", fontSize: 46, color: "#fff", width: 720, lineHeight: 1.25 }}>Simpan tahunmu dalam botol, buka lagi nanti</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Judul", data: judul, weight: 900 }, { name: "Teks", data: teks, weight: 600 }] },
  );
}
