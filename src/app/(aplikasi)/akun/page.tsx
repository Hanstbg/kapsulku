import type { Metadata } from "next";
import Link from "next/link";
import { HapusAkun } from "@/components/HapusAkun";
import { keluar } from "@/lib/aksi";
import { wajibLogin } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Akun" };

export default async function Akun() {
  const { email } = await wajibLogin();
  return (
    <div className="space-y-8 pt-2">
      <h1 className="judul">Akun</h1>
      <div className="space-y-4">
        {email && <p className="text-lg [overflow-wrap:anywhere]">Kamu masuk sebagai <strong>{email}</strong></p>}
        <form action={keluar}><button className="tombol-polos w-full">Keluar</button></form>
        <Link href="/privasi" className="flex min-h-11 items-center underline underline-offset-4">Kebijakan privasi</Link>
      </div>
      <HapusAkun />
    </div>
  );
}
