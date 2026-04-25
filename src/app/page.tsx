import { HomeClient } from "@/components/HomeClient";
import { getProducts } from "@/lib/get-products";

export const revalidate = 60;

export default async function Home() {
  const products = await getProducts();
  return <HomeClient initialProducts={products} />;
}
