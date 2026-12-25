import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/standard.css";
import "@fontsource-variable/instrument-sans/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://kapsulku.vercel.app"),
  title: { default: "KapsulKu", template: "%s | KapsulKu" },
  description: "Rangkum tahunmu, lalu tulis pesan yang baru bisa dibuka di masa depan.",
};

export const viewport: Viewport = { themeColor: "#cbeafa", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
