"use server";

import { submitOrderCore } from "@/lib/submit-order";

export async function submitOrderAction(input: {
  product_id: string;
  product_name: string;
  duration: string;
  whatsapp: string;
  payment_method: string;
}) {
  try {
    const result = await submitOrderCore(input);
    if (!result.ok) {
      return { success: false as const, error: result.error };
    }
    return { success: true as const, id: result.id };
  } catch (e) {
    console.error("[submitOrderAction]", e);
    return {
      success: false as const,
      error:
        "خطأ في الخادم. تحقق من إعدادات Supabase وجدول الطلبات.",
    };
  }
}
