import { listProducts } from "@/lib/catalog";
import { DEPARTMENT_NAMES, categoryHref, departmentOf } from "@/lib/departments";
import { productHref } from "@/lib/product";
import { absolute } from "@/lib/site";

export const revalidate = 3600;

const newest = (products) =>
  products.map((p) => new Date(p.updatedAt || p.createdAt)).filter((d) => !isNaN(d)).sort((a, b) => b - a)[0];

export default async function sitemap() {
  const products = await listProducts();
  const departments = DEPARTMENT_NAMES
    .map((name) => ({ name, items: products.filter((p) => departmentOf(p.category) === name) }))
    .filter((d) => d.items.length);

  return [
    { url: absolute("/"), lastModified: newest(products), priority: 1 },
    { url: absolute("/all-products"), lastModified: newest(products), priority: 0.9 },
    ...departments.map((d) => ({ url: absolute(categoryHref(d.name)), lastModified: newest(d.items), priority: 0.9 })),
    ...products.map((p) => ({
      url: absolute(productHref(p)),
      lastModified: newest([p]),
      priority: 0.8,
      images: (p.imageUrls || p.images || []).filter((u) => typeof u === "string" && u.startsWith("http")).slice(0, 5).map((u) => u.replace(/&/g, "&amp;")),
    })),
    ...["/about-us", "/contact", "/faq", "/shipping-policy"].map((path) => ({ url: absolute(path), priority: 0.4 })),
  ];
}
