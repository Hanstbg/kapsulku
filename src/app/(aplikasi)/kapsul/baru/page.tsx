import type { Metadata } from "next";
import { FormKapsul } from "@/components/FormKapsul";

export const metadata: Metadata = { title: "Tulis kapsul" };

export default function KapsulBaru() {
  return (
    <div className="space-y-6 pt-2">
      <h1 className="judul">Tulis untuk dirimu nanti</h1>
      <FormKapsul />
    </div>
  );
}
