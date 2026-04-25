import { shortOrderId } from "@/lib/format";

/** رقم واتساب المتجر (عراق — بدون + في الرابط) */
export const STORE_WHATSAPP_E164 = "9647714123896";

/** عرض محلي مثل 07714123896 */
export function displayStorePhoneLocal(): string {
  if (STORE_WHATSAPP_E164.startsWith("964")) {
    return `0${STORE_WHATSAPP_E164.slice(3)}`;
  }
  return STORE_WHATSAPP_E164;
}

/** أرقام محفوظة للعميل → مسار wa.me (تقريب عراقي: 0… → 964…) */
export function waMePathFromStoredDigits(digits: string): string {
  const d = digits.replace(/\D/g, "");
  if (!d) return STORE_WHATSAPP_E164;
  if (d.startsWith("964")) return d;
  if (d.startsWith("0") && d.length >= 10) return `964${d.slice(1)}`;
  if (d.length === 10 && d.startsWith("7")) return `964${d}`;
  return d;
}

export function buildWhatsAppLink(productName: string, durationLabelAr: string) {
  const text = `السلام عليكم، أود الاشتراك في ${productName} — المدة: ${durationLabelAr} — 2026`;
  return `https://wa.me/${STORE_WHATSAPP_E164}?text=${encodeURIComponent(text)}`;
}

/** بعد إرسال الطلب من الموقع — رسالة جاهمة للمتجر */
export function buildOrderSubmittedWhatsAppLink(params: {
  orderId: string;
  productName: string;
  durationLabelAr: string;
  customerContact: string;
}) {
  const text = `السلام عليكم، أرسلت طلباً من موقع BETA.STORE
رقم الطلب: ${params.orderId}
البرنامج: ${params.productName}
المدة: ${params.durationLabelAr}
رقمي للتواصل: ${params.customerContact}`;
  return `https://wa.me/${STORE_WHATSAPP_E164}?text=${encodeURIComponent(text)}`;
}

/** من لوحة الإدارة — فتح محادثة العميل مع سياق الطلب */
export function buildAdminToCustomerWhatsAppLink(order: {
  id: string;
  whatsapp: string;
  product_name: string;
}) {
  const path = waMePathFromStoredDigits(order.whatsapp);
  const sid = shortOrderId(order.id);
  const text = `السلام عليكم، معك BETA.STORE بخصوص طلبك (${sid}) — ${order.product_name}`;
  return `https://wa.me/${path}?text=${encodeURIComponent(text)}`;
}
