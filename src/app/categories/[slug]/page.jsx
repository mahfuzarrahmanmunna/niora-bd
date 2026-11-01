import { notFound } from "next/navigation";
import products from "../../../../public/data.json";
import CategoryClient from "./CategoryClient";

function toCategorySlug(category) {
  return category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const categoriesBySlug = new Map(
  [...new Set(products.map((product) => product.category))].map((category) => [
    toCategorySlug(category),
    category,
  ]),
);

export const dynamicParams = false;

export function generateStaticParams() {
  return [...categoriesBySlug.keys()].map((slug) => ({ slug }));
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = categoriesBySlug.get(slug);

  if (!category) notFound();

  const categoryProducts = products.filter(
    (product) => product.category === category,
  );

  return (
    <CategoryClient
      key={slug}
      categorySlug={slug}
      initialProducts={categoryProducts}
    />
  );
}
