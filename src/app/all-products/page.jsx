// app/products/page.jsx
// NO "use client" — server component.
// Pre-renders the first page of products + banner at build time (SSG).
// Revalidates every hour (ISR) so new products appear automatically.

import { dbConnect } from "@/lib/dbConnect";
import { buildProductSlug } from "@/lib/slug";
import ProductsClient from "./ProductsClient";

// ============ ISR: revalidate every hour ============
export const revalidate = 3600;

// ============ SEO metadata ============
export async function generateMetadata() {
  return {
    title: "All Products · MR Imperial",
    description:
      "Discover our complete range of premium products — curated for the season, crafted to last.",
    openGraph: {
      title: "All Products · MR Imperial",
      description:
        "Discover our complete range of premium products — curated for the season, crafted to last.",
      images: [{ url: "/og-default.jpg", width: 1200, height: 630 }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "All Products · MR Imperial",
      description: "Discover our complete range of premium products.",
    },
  };
}

// ============ Fetch initial products + categories from MongoDB ============
async function getInitialData() {
  const PAGE_SIZE = 20;

  try {
    const collection = await dbConnect("products");

    // Fetch page 1 (newest first) with listing projection
    const products = await collection
      .find(
        {},
        {
          projection: {
            name: 1, brand: 1, category: 1, price: 1, finalPrice: 1,
            discount: 1, rating: 1, stock: 1, imageUrls: 1, images: 1,
            imageUrl: 1, slug: 1, id: 1, createdAt: 1,
          },
        }
      )
      .sort({ createdAt: -1 })
      .limit(PAGE_SIZE)
      .toArray();

    // Count total for pagination
    const total = await collection.countDocuments({});

    // ✅ FIX: Use aggregation instead of distinct()
    // distinct() is not supported in MongoDB API Version 1 with apiStrict:true
    const categoryResults = await collection
      .aggregate([{ $group: { _id: "$category" } }])
      .toArray();
    const categories = categoryResults.map((d) => d._id).filter(Boolean);

    // Normalise products
    const normalisedProducts = products.map((p) => ({
      ...p,
      _id: p._id.toString(),
      imageUrls: Array.isArray(p.imageUrls)
        ? p.imageUrls
        : Array.isArray(p.images)
        ? p.images
        : p.imageUrl
        ? [p.imageUrl]
        : [],
      slug: p.slug || buildProductSlug(p),
      createdAt:
        p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
    }));

    const normalisedCategories = ["all", ...categories.filter(Boolean)];

    return {
      products: normalisedProducts,
      categories: normalisedCategories,
      pagination: {
        page: 1,
        limit: PAGE_SIZE,
        total,
        pages: Math.ceil(total / PAGE_SIZE),
      },
    };
  } catch (error) {
    console.error("getInitialData error:", error);
    return {
      products: [],
      categories: ["all"],
      pagination: { page: 1, limit: 20, total: 0, pages: 1 },
    };
  }
}

// ============ Render ============
export default async function ProductsPage() {
  const data = await getInitialData();

  return (
    <ProductsClient
      initialProducts={data.products}
      initialCategories={data.categories}
      initialPagination={data.pagination}
    />
  );
}