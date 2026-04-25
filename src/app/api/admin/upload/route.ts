import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const COOKIE = "beta_admin";

const BUCKET = "product-images";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

const MAX_BYTES = 2 * 1024 * 1024;

export async function POST(req: Request) {
  const store = await cookies();
  if (!verifyAdminCookie(store.get(COOKIE)?.value)) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "اربط Supabase (المفاتيح في البيئة) لرفع الصور" },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "لم يُرسل ملف" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "نوع الملف غير مدعوم (JPEG، PNG، WebP، GIF، SVG)" },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "الحجم الأقصى ٢ ميغابايت" },
      { status: 400 },
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = EXT[file.type] ?? "bin";
  const path = `products/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, buf, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error("[admin/upload]", error);
    return NextResponse.json(
      {
        error:
          error.message.includes("Bucket not found") || error.message.includes("not found")
            ? "مساحة التخزين غير جاهزة. نفّذ ملف الهجرة 003_product_images_storage.sql في Supabase."
            : error.message || "فشل الرفع",
      },
      { status: 500 },
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return NextResponse.json({ url: publicUrl });
}
