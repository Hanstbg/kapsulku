import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { buatSupabase } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const kode = request.nextUrl.searchParams.get("code");
  if (kode) {
    const supabase = await buatSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(kode);
    if (!error) redirect("/rak");
    console.error("callback", error.message);
  }
  redirect("/?galat=login");
}
