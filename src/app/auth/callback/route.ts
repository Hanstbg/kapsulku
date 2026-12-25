import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { TOKEN_UNDANGAN } from "@/lib/uuid";
import { buatSupabase } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const kode = request.nextUrl.searchParams.get("code");
  if (kode) {
    const supabase = await buatSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(kode);
    if (!error) {
      const toko = await cookies();
      const undangan = toko.get("undangan")?.value ?? "";
      toko.delete("undangan");
      redirect(TOKEN_UNDANGAN.test(undangan) ? `/undangan/${undangan}` : "/rak");
    }
    console.error("callback", error.message);
  }
  redirect("/?galat=login");
}
