import type { Metadata } from "next";
import { FormJurnal } from "@/components/FormJurnal";

export const metadata: Metadata = { title: "Catat hari ini" };

export default function JurnalBaru() {
  return (
    <div className="space-y-6 pt-2">
      <h1 className="judul">Catat hari ini</h1>
      <FormJurnal />
    </div>
  );
}
