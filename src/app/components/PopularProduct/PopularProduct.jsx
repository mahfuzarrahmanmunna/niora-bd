// PopularProduct.jsx
// NO "use client" — server component.
// Fetches popular products directly from MongoDB at build/request time.
// No API call, no client-side fetch, no loading skeleton.

import { dbConnect } from "../../../lib/dbConnect";
import { buildProductSlug } from "../../../lib/slug";
import PopularProductClient from "./PopularProductClient";

// ============ Fetch popular products from MongoDB ============
// Sorted by rating (highest first), then by createdAt (newest first).
// Limit 12 for the grid. Projection includes only fields needed for cards.
async function getPopularProducts() {
  try {
    const collection = await dbConnect("products");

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
      .sort({ rating: -1, createdAt: -1 })
      .limit(12)
      .toArray();

    // Normalise for the client component
    const normalised = products.map((p) => ({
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
    }));

    return normalised;
  } catch (error) {
    console.error("getPopularProducts error:", error);
    return [];
  }
}

// ============ Render ============
export default async function PopularProduct() {
  const products = await getPopularProducts();
  return <PopularProductClient products={products} />;
}