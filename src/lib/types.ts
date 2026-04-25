export type DurationKey = "1m" | "3m" | "6m" | "1y";

export interface DurationPricing {
  price: number;
  inStock: boolean;
}

export type ProductPricing = Record<DurationKey, DurationPricing>;

/** مميزات نصية لكل مدة (عربي) — اختياري من قاعدة البيانات */
export type DurationFeaturesMap = Partial<Record<DurationKey, string[]>>;

export interface Product {
  id: string;
  name: string;
  image_url: string;
  pricing: ProductPricing;
  /** مميزات الاشتراك لكل مدة */
  duration_features?: DurationFeaturesMap;
  created_at?: string;
  updated_at?: string;
}

export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

export type PaymentMethod = "zain_cash" | "fib" | "master_al_rafidain";

export interface Order {
  id: string;
  product_id: string | null;
  product_name: string;
  duration: DurationKey;
  whatsapp: string;
  payment_method: PaymentMethod;
  status: OrderStatus;
  created_at: string;
}

export const DURATION_KEYS: DurationKey[] = ["1m", "3m", "6m", "1y"];

export const DURATION_LABELS: Record<
  DurationKey,
  { ar: string; en: string }
> = {
  "1m": { ar: "شهر واحد", en: "1 Month" },
  "3m": { ar: "3 أشهر", en: "3 Months" },
  "6m": { ar: "6 أشهر", en: "6 Months" },
  "1y": { ar: "سنة واحدة", en: "1 Year" },
};

export const PAYMENT_LABELS: Record<PaymentMethod, { ar: string; en: string }> =
  {
    zain_cash: { ar: "زين كاش", en: "Zain Cash" },
    fib: { ar: "فيب", en: "FIB" },
    master_al_rafidain: {
      ar: "ماستر الرافدين",
      en: "Master Al-Rafidain",
    },
  };
