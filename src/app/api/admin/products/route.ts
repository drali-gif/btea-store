import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { normalizeDurationFeatures, normalizePricing } from "@/lib/product-utils";

const COOKIE = "beta_admin";

export async function GET() {
  const store = await cookies();
  if (!verifyAdminCookie(store.get(COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ products: [] });
  }
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ products: data ?? [] });
}

export async function POST(req: Request) {
  const store = await cookies();
  if (!verifyAdminCookie(store.get(COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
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
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const image_url =
    typeof body.image_url === "string" ? body.image_url.trim() : "";
  const pricing = normalizePricing(body.pricing);
  if (!name || !image_url || !pricing) {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
  const duration_features = normalizeDurationFeatures(body.duration_features);
  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ error: "No database" }, { status: 503 });
  }
  const { data, error } = await supabase
    .from("products")
    .insert({
      name,
      image_url,
      pricing,
      ...(duration_features ? { duration_features } : {}),
    })
    .select("*")
    .single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ product: data });
}
