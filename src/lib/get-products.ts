import { createAnonClient } from "@/lib/supabase/admin";
import { MOCK_PRODUCTS } from "@/lib/mock-products";
import { rowToProduct } from "@/lib/product-utils";
import type { Product } from "@/lib/types";

export async function getProducts(): Promise<Product[]> {
  const supabase = createAnonClient();
  if (!supabase) return MOCK_PRODUCTS;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) return MOCK_PRODUCTS;

  const products = (data ?? [])
    .map((row) => rowToProduct(row))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  return products.length > 0 ? products : MOCK_PRODUCTS;
}
