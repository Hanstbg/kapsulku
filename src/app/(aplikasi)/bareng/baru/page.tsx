import type { Metadata } from "next";
import { FormBareng } from "@/components/FormBareng";

export const metadata: Metadata = { title: "Kapsul bareng" };

export default function BarengBaru() {
  return (
    <div className="space-y-6 pt-2">
      <h1 className="judul">Satu botol, banyak pesan</h1>
      <p className="text-lg leading-relaxed">
        Buat kapsulnya, undang teman lewat tautan, lalu masing-masing menulis satu pesan. Semuanya terbuka bersamaan.
      </p>
      <FormBareng />
    </div>
  );
}
