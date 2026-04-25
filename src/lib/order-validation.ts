import type { DurationKey, PaymentMethod } from "@/lib/types";
import { DURATION_KEYS } from "@/lib/types";

export function isDurationKey(v: string): v is DurationKey {
  return DURATION_KEYS.includes(v as DurationKey);
}

export function isPaymentMethod(v: string): v is PaymentMethod {
  return v === "zain_cash" || v === "fib" || v === "master_al_rafidain";
}

export function isUuid(s: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    s,
  );
}

export function normalizeWhatsappDigits(raw: string): string | null {
  const s = raw.trim().replace(/\s/g, "");
  const digits = s.replace(/\D/g, "");
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return null;
}
