"use client";

import { useEffect, useRef, useState } from "react";

const MAKS_DETIK = 120;
// MP4/AAC didahulukan karena bisa diputar di semua HP.
const FORMAT = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];

const waktu = (d: number) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;

export function Perekam({ saatBerubah, saatMerekam }: {
  saatBerubah: (file: File | null) => void; saatMerekam: (aktif: boolean) => void;
}) {
  const [status, setStatus] = useState<"kosong" | "merekam" | "ada">("kosong");
  const [detik, setDetik] = useState(0);
  const [url, setUrl] = useState("");
  const [galat, setGalat] = useState("");
  const perekam = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    if (status !== "merekam") return;
    const mulai = Date.now();
    const id = setInterval(() => {
      const d = Math.floor((Date.now() - mulai) / 1000);
      setDetik(d);
      if (d >= MAKS_DETIK && perekam.current?.state === "recording") perekam.current.stop();
    }, 250);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  // Matikan mikrofon kalau halaman ditinggalkan.
  useEffect(() => () => perekam.current?.stream.getTracks().forEach((t) => t.stop()), []);

  async function mulai() {
    setGalat("");
    const mimeType = typeof MediaRecorder === "undefined" ? undefined : FORMAT.find((f) => MediaRecorder.isTypeSupported(f));
    if (!mimeType || !navigator.mediaDevices) {
      setGalat("Browser ini belum mendukung rekaman suara. Coba buka di Chrome atau Safari.");
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setGalat("Mikrofon belum bisa dipakai. Izinkan akses mikrofon di pengaturan browser, lalu coba lagi.");
      return;
    }
    const potongan: Blob[] = [];
    const r = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 64000 });
    r.ondataavailable = (e) => { if (e.data.size) potongan.push(e.data); };
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      saatMerekam(false);
      const jenis = mimeType.split(";")[0];
      const file = new File(potongan, "suara", { type: jenis });
      if (!file.size) {
        setGalat("Rekamannya kosong. Coba rekam lagi.");
        setStatus("kosong");
        return;
      }
      setUrl(URL.createObjectURL(file));
      setStatus("ada");
      saatBerubah(file);
    };
    perekam.current = r;
    setDetik(0);
    r.start();
    setStatus("merekam");
    saatMerekam(true);
  }

  function hapus() {
    setUrl("");
    setStatus("kosong");
    saatBerubah(null);
  }

  return (
    <div className="space-y-3">
      {status === "kosong" && <button type="button" onClick={mulai} className="tombol-polos w-full">Rekam suara</button>}
      {status === "merekam" && (
        <button type="button" onClick={() => perekam.current?.stop()} className="tombol w-full !bg-merah">
          <span className="size-4 rounded-sm bg-white" aria-hidden="true" />
          <span className="tabular-nums">Berhenti, {waktu(detik)} dari {waktu(MAKS_DETIK)}</span>
        </button>
      )}
      {status === "ada" && (
        <div className="rounded-2xl border-2 border-tinta/25 bg-white p-3">
          <audio controls src={url} className="w-full" aria-label="Rekaman suaramu" />
          <div className="mt-1 flex items-center justify-between px-1">
            <span className="text-tinta/75">Durasi {waktu(detik)}</span>
            <button type="button" onClick={hapus} className="min-h-11 underline underline-offset-4">Hapus rekaman</button>
          </div>
        </div>
      )}
      {galat && <p role="alert" className="font-medium text-merah">{galat}</p>}
    </div>
  );
}
