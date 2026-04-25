import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { normalizeDurationFeatures, normalizePricing } from "@/lib/product-utils";

const COOKIE = "beta_admin";

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const store = await cookies();
  if (!verifyAdminCookie(store.get(COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  let body: {
    name?: string;
    image_url?: string;
    pricing?: unknown;
    duration_features?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const patch: Record<string, unknown> = {};
  if (typeof body.name === "string") patch.name = body.name.trim();
  if (typeof body.image_url === "string") patch.image_url = body.image_url.trim();
  if (body.pricing !== undefined) {
    const p = normalizePricing(body.pricing);
    if (!p) {
      return NextResponse.json({ error: "تسعير غير صالح" }, { status: 400 });
    }
    patch.pricing = p;
  }
  if (body.duration_features !== undefined) {
    const df = normalizeDurationFeatures(body.duration_features);
    patch.duration_features = df ?? {};
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "لا يوجد تعديل" }, { status: 400 });
  }
  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ error: "No database" }, { status: 503 });
  }
  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ product: data });
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const store = await cookies();
  if (!verifyAdminCookie(store.get(COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ error: "No database" }, { status: 503 });
  }
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
