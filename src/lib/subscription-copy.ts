import type { DurationKey, Product } from "./types";
import { DURATION_LABELS } from "./types";

/** نصوص احتياطية عند عدم وجود مميزات مخصّصة في المنتج */
const FALLBACK_BY_DURATION: Record<DurationKey, string[]> = {
  "1m": [
    "تفعيل خلال وقت قصير بعد تأكيد الدفع",
    "متابعة عبر الواتساب حتى اكتمال التفعيل",
    "مناسب لتجربة الخدمة أو الاستخدام المؤقت",
  ],
  "3m": [
    "وفّر مقارنة بالاشتراك الشهري",
    "تفعيل ومتابعة خلال فترة الاشتراك",
    "دعم عند الحاجة عبر الواتساب",
  ],
  "6m": [
    "سعر أفضل للالتزام الأطول",
    "متابعة دورية لحالة الاشتراك",
    "مناسب للاستخدام المستمر",
  ],
  "1y": [
    "أفضل قيمة للسعر على المدى الطويل",
    "متابعة وتذكير قبل انتهاء الاشتراك عند الحاجة",
    "دعم أولوي عبر الواتساب",
  ],
};

export function getDurationFeatures(
  product: Product,
  duration: DurationKey,
): string[] {
  const fromProduct = product.duration_features?.[duration];
  if (fromProduct?.length) return fromProduct;
  return FALLBACK_BY_DURATION[duration];
}

export function durationLabelAr(duration: DurationKey): string {
  return DURATION_LABELS[duration].ar;
}
