import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import type { OrderStatus } from "@/lib/types";

const COOKIE = "beta_admin";

function isStatus(v: string): v is OrderStatus {
  return (
    v === "pending" ||
    v === "processing" ||
    v === "completed" ||
    v === "cancelled"
  );
}

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const store = await cookies();
  if (!verifyAdminCookie(store.get(COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  let body: { status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.status || !isStatus(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ error: "No database" }, { status: 503 });
  }
  const { error } = await supabase
    .from("orders")
    .update({ status: body.status })
    .eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
