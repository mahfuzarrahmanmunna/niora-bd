import { dbConnect } from "./dbConnect";
import { buildProductSlug } from "./slug";

const FIELDS = [
  "name", "brand", "category", "price", "finalPrice", "discount", "rating", "stock",
  "imageUrls", "images", "imageUrl", "slug", "id", "shipping", "createdAt", "updatedAt",
];

// Every product, newest first, ready to hand to client components.
export async function listProducts() {
  try {
    const collection = await dbConnect("products");
    const products = await collection
      .find({}, { projection: Object.fromEntries(FIELDS.map((f) => [f, 1])) })
      .sort({ createdAt: -1 })
      .toArray();
    return products.map((p) => JSON.parse(JSON.stringify({ ...p, slug: p.slug || buildProductSlug(p) })));
  } catch (error) {
    console.error("Catalog error:", error);
    return [];
  }
}
