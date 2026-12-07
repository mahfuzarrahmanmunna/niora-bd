import { permanentRedirect } from "next/navigation";
import { DEPARTMENT_NAMES, categoryHref, departmentOf } from "@/lib/departments";

// Old listing address. Each department now has its own /shop page.
export default async function ProductsPage({ searchParams }) {
  const { category } = await searchParams;
  if (typeof category !== "string" || !category.trim()) permanentRedirect("/all-products");
  const exact = DEPARTMENT_NAMES.find((n) => n.toLowerCase() === category.trim().toLowerCase());
  permanentRedirect(categoryHref(exact ?? departmentOf(category)));
}
