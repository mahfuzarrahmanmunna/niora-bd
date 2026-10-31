// /src/app/api/add-products/route.js
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import { buildProductSlug } from "@/lib/slug";

// ============================================================
// ImgBB upload helper (unchanged)
// ============================================================
async function uploadImagesToImgBB(images) {
  const apiKey = "f2f3f75de26957d089ecdb402788644c";
  const uploadPromises = images.map((image) => {
    const formData = new FormData();
    const base64Data = image.replace(/^data:image\/[a-z]+;base64,/, "");
    formData.append("key", apiKey);
    formData.append("image", base64Data);
    return fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: formData,
    }).then((r) => r.json());
  });

  const results = await Promise.all(uploadPromises);
  return results.map((result) => {
    if (result.success) return result.data.url;
    throw new Error(result.error?.message || "Upload failed");
  });
}

// ============================================================
// Sanitize customAttributes (unchanged)
// ============================================================
function sanitizeCustomAttributes(raw) {
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) return {};

  const cleaned = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof key !== "string" || !key.trim()) continue;
    if (value === null || ["string", "number", "boolean"].includes(typeof value)) {
      cleaned[key] = value;
    } else if (Array.isArray(value) && value.every((v) => typeof v === "string")) {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

// ============================================================
// NEW: Auto-save brand to the brands collection if it doesn't exist.
// Non-blocking — if this fails, the product is still saved.
// ============================================================
async function ensureBrandExists(brandName) {
  if (!brandName || typeof brandName !== "string") return;
  const trimmed = brandName.trim();
  if (!trimmed) return;

  try {
    const brandsCol = await dbConnect("brands");
    // Case-insensitive duplicate check
    const existing = await brandsCol.findOne({
      name: { $regex: `^${trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });
    if (!existing) {
      await brandsCol.insertOne({
        name: trimmed,
        slug: trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        createdAt: new Date(),
      });
    }
  } catch (err) {
    // Log but don't fail the product creation
    console.error("Error saving brand:", err);
  }
}

// ============================================================
// POST /api/add-products
// ============================================================
export async function POST(request) {
  try {
    const productData = await request.json();

    // -------- Validate required fields --------
    const missing = [];
    if (!productData.name) missing.push("name");
    if (!productData.brand) missing.push("brand");
    if (!productData.category) missing.push("category");
    if (!productData.price && productData.price !== 0) missing.push("price");
    if (!productData.stock && productData.stock !== 0) missing.push("stock");

    if (missing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Missing required fields: ${missing.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // -------- Generate ID if not provided --------
    if (!productData.id) {
      const prefix = (productData.category || "PRD").substring(0, 3).toUpperCase();
      const random = Math.floor(1000 + Math.random() * 9000);
      productData.id = `${prefix}${random}`;
    }

    // -------- Handle images (unchanged) --------
    let imageUrls = [];

    if (Array.isArray(productData.images) && productData.images.length > 0) {
      const urlImages = productData.images.filter(
        (img) => typeof img === "string" && /^https?:\/\//.test(img)
      );
      const base64Images = productData.images.filter(
        (img) => typeof img === "string" && img.startsWith("data:image")
      );

      if (base64Images.length > 0) {
        try {
          const uploaded = await uploadImagesToImgBB(base64Images);
          imageUrls = [...urlImages, ...uploaded];
        } catch (error) {
          console.error("Error uploading images:", error);
          return NextResponse.json(
            { success: false, message: "Failed to upload images: " + error.message },
            { status: 500 }
          );
        }
      } else {
        imageUrls = urlImages;
      }
    }

    // -------- Build the final document (unchanged) --------
    const now = new Date();
    const processedData = {
      id: productData.id,
      slug: buildProductSlug(productData),
      name: String(productData.name).trim(),
      brand: String(productData.brand).trim(),
      category: String(productData.category).trim(),
      price: parseFloat(productData.price) || 0,
      discount: parseFloat(productData.discount) || 0,
      finalPrice: parseFloat(productData.finalPrice) || parseFloat(productData.price) || 0,
      stock: parseInt(productData.stock) || 0,
      rating: parseFloat(productData.rating) || 0,
      imageUrls,
      images: imageUrls,
      imageUrl: imageUrls[0] || "",
      color: productData.color || "",
      description: productData.description || "",
      features: Array.isArray(productData.features) ? productData.features : [],
      tags: Array.isArray(productData.tags) ? productData.tags : [],
      sizes: Array.isArray(productData.sizes) ? productData.sizes : [],
      shipping: {
        insideDhaka: parseFloat(productData.shipping?.insideDhaka) || 0,
        outsideDhaka: parseFloat(productData.shipping?.outsideDhaka) || 0,
      },
      customAttributes: sanitizeCustomAttributes(productData.customAttributes),
      createdAt: now,
      updatedAt: now,
    };

    // -------- Insert product --------
    const collection = await dbConnect("products");
    const result = await collection.insertOne(processedData);

    // -------- NEW: Auto-save brand if it's new --------
    // Fire-and-forget — don't block the response on this.
    ensureBrandExists(processedData.brand);

    return NextResponse.json(
      {
        success: true,
        message: "Product added successfully",
        data: {
          _id: result.insertedId,
          id: processedData.id,
          slug: processedData.slug,
          name: processedData.name,
          imageUrls: processedData.imageUrls,
          customAttributes: processedData.customAttributes,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding product:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to add product",
        error: error.message,
      },
      { status: 500 }
    );
  }
}