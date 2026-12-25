import type { NextConfig } from "next";

const config: NextConfig = {
  // Foto dan rekaman dikirim lewat server action (bawaannya hanya 1 MB; batas Vercel 4,5 MB).
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  // Font untuk gambar kartu harus ikut terbawa saat deploy.
  outputFileTracingIncludes: { "/api/kartu/[tahun]": ["./assets/*.woff"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default config;
