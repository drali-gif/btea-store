import type { DurationFeaturesMap, Product, ProductPricing } from "./types";
import { DURATION_KEYS } from "./types";

export function normalizeDurationFeatures(
  raw: unknown,
): DurationFeaturesMap | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const o = raw as Record<string, unknown>;
  const out: DurationFeaturesMap = {};
  for (const k of DURATION_KEYS) {
    const v = o[k];
    if (!Array.isArray(v)) continue;
    const bullets = v.filter((x): x is string => typeof x === "string");
    if (bullets.length) out[k] = bullets;
  }
  return Object.keys(out).length ? out : undefined;
}

export function normalizePricing(raw: unknown): ProductPricing | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const out = {} as ProductPricing;
  for (const k of DURATION_KEYS) {
    const v = o[k];
    if (!v || typeof v !== "object") return null;
    const p = v as { price?: unknown; inStock?: unknown };
    if (typeof p.price !== "number" || typeof p.inStock !== "boolean")
      return null;
    out[k] = { price: p.price, inStock: p.inStock };
  }
  return out;
}

export function rowToProduct(row: {
  id: string;
  name: string;
  image_url: string;
  pricing: unknown;
  duration_features?: unknown;
  created_at?: string;
  updated_at?: string;
}): Product | null {
  const pricing = normalizePricing(row.pricing);
  if (!pricing) return null;
  const duration_features = normalizeDurationFeatures(row.duration_features);
  return {
    id: row.id,
    name: row.name,
    image_url: row.image_url,
    pricing,
    duration_features,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
