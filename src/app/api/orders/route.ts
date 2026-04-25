import { NextResponse } from "next/server";
import { submitOrderCore } from "@/lib/submit-order";

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    const b = body as Record<string, unknown>;
    const result = await submitOrderCore({
      product_id: typeof b.product_id === "string" ? b.product_id : "",
      product_name: typeof b.product_name === "string" ? b.product_name : "",
      duration: typeof b.duration === "string" ? b.duration : "",
      whatsapp: typeof b.whatsapp === "string" ? b.whatsapp : "",
      payment_method:
        typeof b.payment_method === "string" ? b.payment_method : "",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, id: result.id });
  } catch (err) {
    console.error("[api/orders]", err);
    return NextResponse.json(
      {
        error:
          "خطأ في الخادم. إن كان لديك Supabase، تحقق من المفاتيح وجداول قاعدة البيانات.",
      },
      { status: 500 },
    );
  }
}
