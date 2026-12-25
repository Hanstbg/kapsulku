"use client";

import { useState } from "react";
import { Perekam } from "@/components/Perekam";

export function useIsianPesan() {
  const [pesan, setPesan] = useState("");
  const [suara, setSuara] = useState<File | null>(null);
  const [merekam, setMerekam] = useState(false);
  /** Memasukkan rekaman ke formulir, atau mengembalikan alasan kenapa belum bisa dikirim. */
  const siapkan = (form: FormData) => {
    if (merekam) return "Hentikan rekamannya dulu.";
    if (!pesan.trim() && !suara) return "Tulis pesan atau rekam suara dulu.";
    if (suara) form.set("suara", suara);
    return "";
  };
  return { pesan, setPesan, setSuara, setMerekam, siapkan };
}

export function IsianPesan({ isian, contoh }: { isian: ReturnType<typeof useIsianPesan>; contoh: string }) {
  return (
    <>
      <div>
        <label htmlFor="pesan" className="mb-2 block text-lg font-semibold">Pesan</label>
        <textarea
          id="pesan" name="pesan" maxLength={10000} rows={8} value={isian.pesan} onChange={(e) => isian.setPesan(e.target.value)}
          placeholder={contoh} className="isian leading-relaxed" aria-describedby="ket-pesan"
        />
        <p id="ket-pesan" className="mt-1.5 text-[15px] text-tinta/75">
          Pesan dan rekaman disimpan terenkripsi. Tetap jangan simpan kata sandi di sini.
        </p>
      </div>
      <div>
        <p className="mb-2 text-lg font-semibold">Suara <span className="font-normal text-tinta/75">(boleh kosong)</span></p>
        <Perekam saatBerubah={isian.setSuara} saatMerekam={isian.setMerekam} />
      </div>
    </>
  );
}
