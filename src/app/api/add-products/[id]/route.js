// /src/app/api/add-products/[id]/route.js
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";
import { ObjectId } from "mongodb";
import { buildProductSlug } from "@/lib/slug";

// ============================================================
// ImgBB upload helper — only used for legacy base64 images.
// The new ManageProducts frontend uploads directly from the
// browser and sends URLs in `imageUrls`, so this is rarely hit.
// ============================================================
async function uploadImagesToImgBB(base64Images) {
  const apiKey = "f2f3f75de26957d089ecdb402788644c";
  const uploadPromises = base64Images.map((image) => {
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
// Sanitize customAttributes — only allow primitive values + arrays
// of strings. Prevents nested objects or malicious payloads.
// ============================================================
function sanitizeCustomAttributes(raw) {
  if (raw === undefined || raw === null) return undefined; // signal "don't update"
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
// Helper: find a product by id (ObjectId or custom id field)
// ============================================================
async function findProduct(collection, id) {
  if (ObjectId.isValid(id)) {
    return await collection.findOne({ _id: new ObjectId(id) });
  }
  return await collection.findOne({ id: id });
}

// ============================================================
// Helper: build the update filter { _id } or { id }
// ============================================================
function buildFilter(id) {
  if (ObjectId.isValid(id)) {
    return { _id: new ObjectId(id) };
  }
  return { id: id };
}

// ============================================================
// GET /api/add-products/[id] — single product
// ============================================================
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const collection = await dbConnect("products");

    const product = await findProduct(collection, id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    // Normalise image fields so the frontend always has all three
    const imageUrls = Array.isArray(product.imageUrls)
      ? product.imageUrls
      : Array.isArray(product.images)
      ? product.images
      : product.imageUrl
      ? [product.imageUrl]
      : [];

    return NextResponse.json(
      {
        success: true,
        data: {
          ...product,
          imageUrls,
          images: imageUrls,
          imageUrl: imageUrls[0] || "",
          customAttributes: product.customAttributes || {},
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch product", error: error.message },
      { status: 500 }
    );
  }
}

// ============================================================
// PUT /api/add-products/[id] — update product
// ============================================================
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const collection = await dbConnect("products");
    const filter = buildFilter(id);

    // Fetch existing product so we can merge for slug + preserve fields
    const existingProduct = await findProduct(collection, id);
    if (!existingProduct) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    // -------- Handle images --------
    // The new frontend sends `imageUrls` (already-uploaded URLs).
    // Legacy clients might send `images` with base64 strings or URLs mixed.
    // We normalize everything to `imageUrls` (array of URL strings).
    let finalImageUrls = existingProduct.imageUrls || existingProduct.images || [];

    if (Array.isArray(body.imageUrls)) {
      // New path: frontend already uploaded and sent URLs
      finalImageUrls = body.imageUrls.filter(
        (url) => typeof url === "string" && /^https?:\/\//.test(url)
      );
    } else if (Array.isArray(body.images) && body.images.length > 0) {
      // Legacy / mixed path: separate URLs from base64
      const urlImages = body.images.filter(
        (img) => typeof img === "string" && /^https?:\/\//.test(img)
      );
      const base64Images = body.images.filter(
        (img) => typeof img === "string" && img.startsWith("data:image")
      );

      if (base64Images.length > 0) {
        try {
          const uploaded = await uploadImagesToImgBB(base64Images);
          finalImageUrls = [...urlImages, ...uploaded];
        } catch (error) {
          console.error("Error uploading images:", error);
          return NextResponse.json(
            { success: false, message: "Failed to upload images: " + error.message },
            { status: 500 }
          );
        }
      } else {
        finalImageUrls = urlImages;
      }
    }

    // -------- Build the $set object explicitly --------
    // Only include fields that are present in the body — supports partial updates.
    const update = {
      updatedAt: new Date(),
    };

    if (body.name !== undefined) update.name = String(body.name).trim();
    if (body.brand !== undefined) update.brand = String(body.brand).trim();
    if (body.category !== undefined) update.category = String(body.category).trim();
    if (body.description !== undefined) update.description = body.description;
    if (body.color !== undefined) update.color = body.color;
    if (body.id !== undefined) update.id = String(body.id).trim();

    // Pricing
    if (body.price !== undefined) update.price = parseFloat(body.price) || 0;
    if (body.discount !== undefined) update.discount = parseFloat(body.discount) || 0;
    if (body.finalPrice !== undefined) update.finalPrice = parseFloat(body.finalPrice) || 0;

    // Inventory
    if (body.stock !== undefined) update.stock = parseInt(body.stock) || 0;
    if (body.rating !== undefined) update.rating = parseFloat(body.rating) || 0;

    // Arrays
    if (Array.isArray(body.features)) update.features = body.features.filter((f) => typeof f === "string");
    if (Array.isArray(body.tags)) update.tags = body.tags.filter((t) => typeof t === "string");
    if (Array.isArray(body.sizes)) update.sizes = body.sizes.filter((s) => typeof s === "string");

    // Shipping
    if (body.shipping !== undefined) {
      update.shipping = {
        insideDhaka: parseFloat(body.shipping?.insideDhaka) || 0,
        outsideDhaka: parseFloat(body.shipping?.outsideDhaka) || 0,
      };
    }

    // Images (always update if any image handling happened)
    if (Array.isArray(body.imageUrls) || Array.isArray(body.images)) {
      update.imageUrls = finalImageUrls;
      update.images = finalImageUrls; // alias
      update.imageUrl = finalImageUrls[0] || ""; // single-image fallback
    }

    // customAttributes (dynamic category-specific fields)
    const sanitizedAttrs = sanitizeCustomAttributes(body.customAttributes);
    if (sanitizedAttrs !== undefined) {
      update.customAttributes = sanitizedAttrs;
    }

    // Slug — rebuild from merged data so it stays in sync
    update.slug = buildProductSlug({ ...existingProduct, ...update });

    // -------- Perform the update --------
    const result = await collection.findOneAndUpdate(
      filter,
      { $set: update },
      { returnDocument: "after" }
    );

    if (!result) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Product updated successfully",
        data: {
          ...result,
          imageUrls: result.imageUrls || [],
          customAttributes: result.customAttributes || {},
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update product", error: error.message },
      { status: 500 }
    );
  }
}

// ============================================================
// DELETE /api/add-products/[id]
// ============================================================
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const collection = await dbConnect("products");
    const filter = buildFilter(id);

    const result = await collection.deleteOne(filter);

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Product deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete product", error: error.message },
      { status: 500 }
    );
  }
}