import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/admin";

const COOKIE = "beta_admin";

export async function GET() {
  const store = await cookies();
  if (!verifyAdminCookie(store.get(COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ orders: [] });
  }
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ orders: data ?? [] });
}
