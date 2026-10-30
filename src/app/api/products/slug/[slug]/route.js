import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import { buildProductSlug } from "@/lib/slug";

export async function GET(_request, { params }) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json(
        { success: false, message: "Product slug is required" },
        { status: 400 },
      );
    }

    const collection = await dbConnect("products");
    let product = await collection.findOne({ slug });

    if (!product) {
      const legacyProducts = collection.find(
        { slug: { $exists: false } },
        { projection: { name: 1, brand: 1 } },
      );

      for await (const legacyProduct of legacyProducts) {
        if (buildProductSlug(legacyProduct) === slug) {
          product = await collection.findOne({ _id: legacyProduct._id });
          if (product) {
            await collection.updateOne(
              { _id: legacyProduct._id, slug: { $exists: false } },
              { $set: { slug } },
            );
          }
          break;
        }
      }
    }

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error("Error fetching product by slug:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch product" },
      { status: 500 },
    );
  }
}
