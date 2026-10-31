// AllProducts.jsx
// NO "use client" — server component.
// Fetches ALL products grouped by category at build time.
// Products are pre-rendered in HTML — zero API calls, zero loading skeletons.

import { dbConnect } from "../../../lib/dbConnect";
import { buildProductSlug } from "../../../lib/slug";
import AllProductsClient from "./AllProductsClient";

// ============ ISR: revalidate every hour ============
export const revalidate = 3600;

// ============ Fetch all products grouped by category ============
async function getProductsByCategory() {
  try {
    const collection = await dbConnect("products");

    // Fetch all products with listing projection (only fields needed for cards)
    const products = await collection
      .find(
        {},
        {
          projection: {
            name: 1,
            brand: 1,
            category: 1,
            price: 1,
            finalPrice: 1,
            discount: 1,
            rating: 1,
            stock: 1,
            imageUrls: 1,
            images: 1,
            imageUrl: 1,
            slug: 1,
            id: 1,
          },
        }
      )
      .toArray();

    // Group by category (in JS — avoids aggregation compatibility issues)
    const groups = {};
    const MAX_PER_CATEGORY = 8; // limit products per category for the overview

    products.forEach((p) => {
      const cat = p.category || "Other";
      if (!groups[cat]) groups[cat] = [];
      if (groups[cat].length < MAX_PER_CATEGORY) {
        groups[cat].push({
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
        });
      }
    });

    // Convert to array sorted by category name
    const groupedData = Object.entries(groups)
      .map(([category, products]) => ({ category, products }))
      .sort((a, b) => a.category.localeCompare(b.category));

    // Count total products across all categories (for banner stats)
    const totalProducts = products.length;
    const totalCategories = groupedData.length;

    return { groups: groupedData, totalProducts, totalCategories };
  } catch (error) {
    console.error("getProductsByCategory error:", error);
    return { groups: [], totalProducts: 0, totalCategories: 0 };
  }
}

// ============ Render ============
export default async function AllProducts() {
  const data = await getProductsByCategory();

  return (
    <AllProductsClient
      groups={data.groups}
      totalCategories={data.totalCategories}
      totalProducts={data.totalProducts}
    />
  );
}