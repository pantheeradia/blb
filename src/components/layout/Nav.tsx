import { getStorefrontCategories } from "@/lib/categoryImages";
import { NavClient } from "./NavClient";

export async function Nav() {
  const categories = await getStorefrontCategories();
  return <NavClient categories={categories} />;
}
