// /src/app/api/categories/route.js
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/dbConnect";

// Allowed custom-field types (kept in sync with the frontend FIELD_TYPES)
const FIELD_TYPES = ["text", "number", "select", "textarea", "boolean", "color"];

// Generate a stable id for new custom fields that don't already have one
const generateFieldId = () =>
  `field_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

/**
 * Validate + normalise an array of custom field definitions.
 * Returns { ok: true, fields: [...] } or { ok: false, message: "..." }.
 */
function normaliseCustomFields(raw) {
  if (raw === undefined || raw === null) return { ok: true, fields: [] };
  if (!Array.isArray(raw)) {
    return { ok: false, message: "customFields must be an array" };
  }

  const seen = new Set();
  for (const field of raw) {
    if (!field || typeof field !== "object") {
      return { ok: false, message: "Each custom field must be an object" };
    }
    if (!field.label || !String(field.label).trim()) {
      return { ok: false, message: "Every custom field needs a label" };
    }
    if (!field.name || !String(field.name).trim()) {
      return { ok: false, message: `Field "${field.label}" needs a name` };
    }
    if (!FIELD_TYPES.includes(field.type)) {
      return { ok: false, message: `Field "${field.label}" has invalid type: ${field.type}` };
    }
    if (seen.has(field.name)) {
      return { ok: false, message: `Duplicate field name: ${field.name}` };
    }
    seen.add(field.name);

    if (field.type === "select") {
      const opts = (field.options || []).filter((o) => String(o).trim());
      if (opts.length < 2) {
        return {
          ok: false,
          message: `Dropdown field "${field.label}" needs at least 2 non-empty options`,
        };
      }
    }
  }

  // Normalise each field
  const fields = raw.map((f) => ({
    id: f.id || generateFieldId(),
    label: String(f.label).trim(),
    name: String(f.name).trim(),
    type: f.type,
    required: Boolean(f.required),
    options:
      f.type === "select"
        ? (f.options || []).map((o) => String(o).trim()).filter(Boolean)
        : [],
    placeholder: f.placeholder || "",
    defaultValue: f.defaultValue || "",
    unit: f.unit || "",
    helpText: f.helpText || "",
  }));

  return { ok: true, fields };
}

// ============================================================
// GET /api/categories — list with customFields + productCount
// ============================================================
export async function GET(request) {
  try {
    const collection = await dbConnect("categories");

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const search = searchParams.get("search");

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { id: { $regex: search, $options: "i" } },
      ];
    }

    const total = await collection.countDocuments(query);

    const categories = await collection
      .aggregate([
        { $match: query },
        {
          $lookup: {
            from: "products",
            localField: "name",
            foreignField: "category",
            as: "categoryProducts",
          },
        },
        {
          $addFields: {
            productCount: { $size: "$categoryProducts" },
          },
        },
        {
          $project: {
            _id: 0,                                    // exclude raw ObjectId
            id: { $toString: "$_id" },                 // expose as string for URL routing
            name: 1,
            description: 1,
            image: { $ifNull: ["$image", "$imageUrl"] }, // backwards-compat with legacy imageUrl
            customFields: { $ifNull: ["$customFields", []] },
            productCount: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
      ])
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      data: categories,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch categories: " + error.message },
      { status: 500 }
    );
  }
}

// ============================================================
// POST /api/categories — create a new category (with customFields)
// ============================================================
export async function POST(request) {
  try {
    const collection = await dbConnect("categories");
    const body = await request.json();

    // Required: name
    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json(
        { success: false, message: "Category name is required" },
        { status: 400 }
      );
    }

    // Validate + normalise customFields
    const fieldResult = normaliseCustomFields(body.customFields);
    if (!fieldResult.ok) {
      return NextResponse.json(
        { success: false, message: fieldResult.message },
        { status: 400 }
      );
    }

    // Check for duplicate name (case-insensitive)
    const existing = await collection.findOne({
      name: { $regex: `^${String(body.name).trim()}$`, $options: "i" },
    });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: `Category "${body.name}" already exists`,
        },
        { status: 409 }
      );
    }

    const now = new Date();
    const newCategory = {
      name: String(body.name).trim(),
      description: body.description || "",
      image: body.image || "",
      customFields: fieldResult.fields,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newCategory);

    return NextResponse.json(
      {
        success: true,
        data: {
          id: result.insertedId.toString(),
          ...newCategory,
        },
        message: "Category created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create category: " + error.message },
      { status: 500 }
    );
  }
}