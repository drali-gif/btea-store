"use client";

import {
  isDurationKey,
  isPaymentMethod,
  isUuid,
  normalizeWhatsappDigits,
} from "@/lib/order-validation";
import { createBrowserSupabase } from "@/lib/supabase-browser";

export type SubmitOrderClientInput = {
  product_id: string;
  product_name: string;
  duration: string;
  whatsapp: string;
  payment_method: string;
};

/**
 * حفظ الطلب من المتصفح مباشرة إلى Supabase (مفتاح anon + سياسة الإدراج).
 * نولّد `id` محلياً لأن RLS تمنع SELECT على الطلبات لذا لا نستخدم `.select()` بعد الإدراج.
 */
export async function submitOrderFromBrowser(
  input: SubmitOrderClientInput,
): Promise<{ success: true; id: string } | { success: false; error: string }> {
  const product_name = input.product_name?.trim() ?? "";
  const duration = input.duration ?? "";
  const payment_method = input.payment_method ?? "";

  if (!product_name || !isDurationKey(duration)) {
    return { success: false, error: "بيانات غير كاملة" };
  }

  const whatsapp = normalizeWhatsappDigits(input.whatsapp ?? "");
  if (!whatsapp) {
    return {
      success: false,
      error: "رقم واتساب غير صالح (10–15 رقماً)",
    };
  }

  if (!isPaymentMethod(payment_method)) {
    return { success: false, error: "طريقة دفع غير صالحة" };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  if (/xxxx\.supabase\.co/i.test(url)) {
    return {
      success: false,
      error:
        "رابط Supabase في البناء ما زال نموذجاً (xxxx). أوقف السيرفر، احذف مجلد .next، ثم أعد npm run dev بعد تصحيح .env.local.",
    };
  }

  const supabase = createBrowserSupabase();
  if (!supabase) {
    return { success: false, error: "لم يُضبط Supabase في الواجهة (NEXT_PUBLIC_…)" };
  }

  const product_id = input.product_id ?? "";
  const orderId = crypto.randomUUID();

  const { error } = await supabase.from("orders").insert({
    id: orderId,
    product_id: product_id && isUuid(product_id) ? product_id : null,
    product_name,
    duration,
    whatsapp,
    payment_method,
    status: "pending",
  });

  if (error) {
    return {
      success: false,
      error: error.message || "فشل حفظ الطلب من المتصفح",
    };
  }

  return { success: true, id: orderId };
}
