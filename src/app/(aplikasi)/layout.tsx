import Link from "next/link";
import { Navigasi } from "@/components/Navigasi";
import { wajibLogin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LayoutAplikasi({ children }: { children: React.ReactNode }) {
  await wajibLogin();
  return (
    <div className="mx-auto min-h-dvh max-w-xl px-5 pb-32">
      <header className="flex items-center justify-between py-4">
        <Link href="/rak" className="font-judul text-xl font-extrabold text-hijau">KapsulKu</Link>
        <div className="flex gap-1">
          <Link href="/arsip" className="flex min-h-11 items-center px-2 text-tinta/75 underline underline-offset-4">Arsip</Link>
          <Link href="/akun" className="flex min-h-11 items-center px-2 text-tinta/75 underline underline-offset-4">Akun</Link>
        </div>
      </header>
      <main>{children}</main>
      <Navigasi />
    </div>
  );
}
