// app/product/[slug]/page.jsx
// NO "use client" — this is a server component.
// Pre-renders product pages at build time (SSG) with hourly revalidation (ISR).

import { dbConnect } from "@/lib/dbConnect";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import { buildProductSlug } from "@/lib/slug";
import ProductDetail from "./ProductDetail";

// ============ ISR: revalidate every hour ============
// New products added after build get generated on first visit (on-demand ISR).
export const revalidate = 3600;

// ============ SSG: pre-generate pages for all products at build time ============
export async function generateStaticParams() {
  try {
    const collection = await dbConnect("products");
    const products = await collection
      .find({}, { projection: { slug: 1, name: 1, brand: 1, category: 1, id: 1 } })
      .toArray();

    return products.map((p) => ({
      slug: p.slug || buildProductSlug(p),
    }));
  } catch (error) {
    console.error("generateStaticParams error:", error);
    return [];
  }
}

// ============ SEO metadata + JSON-LD structured data ============
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const collection = await dbConnect("products");

  const product = await collection.findOne(
    { $or: [{ slug }, { id: slug }] },
    {
      projection: {
        name: 1, description: 1, brand: 1, category: 1,
        finalPrice: 1, price: 1, discount: 1, stock: 1,
        imageUrls: 1, images: 1, imageUrl: 1,
      },
    }
  );

  if (!product) {
    return {
      title: "Product not found · MR Imperial",
      description: "The product you are looking for could not be found.",
    };
  }

  const imageUrls = Array.isArray(product.imageUrls)
    ? product.imageUrls
    : Array.isArray(product.images)
    ? product.images
    : product.imageUrl
    ? [product.imageUrl]
    : [];

  const title = `${product.name} · ${product.brand || "MR Imperial"}`;
  const description = product.description
    ? product.description.slice(0, 160)
    : `${product.name} — premium ${product.category?.toLowerCase()} from MR Imperial.`;
  const primaryImage = imageUrls[0] || "/og-default.jpg";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: primaryImage, width: 1200, height: 630, alt: product.name }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [primaryImage],
    },
    // JSON-LD structured data for Google rich results (Product schema)
    other: {
      "application/ld+json": JSON.stringify({
        "@context": "https://schema.org/",
        "@type": "Product",
        name: product.name,
        description,
        brand: { "@type": "Brand", name: product.brand || "MR Imperial" },
        category: product.category,
        image: imageUrls,
        offers: {
          "@type": "Offer",
          priceCurrency: "BDT",
          price: product.finalPrice || product.price || 0,
          availability:
            product.stock > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        },
      }),
    },
  };
}

// ============ Fetch product + related + reviews from MongoDB ============
async function getProductData(slug) {
  const collection = await dbConnect("products");

  // Find product by slug OR custom id
  const product = await collection.findOne({ $or: [{ slug }, { id: slug }] });
  if (!product) return null;

  // Fetch ONLY 4 related products — server-side, indexed query
  // (replaces the catastrophic /api/products?limit=5000 client-side fetch)
  const related = await collection
    .find(
      {
        category: product.category,
        _id: { $ne: product._id },
      },
      {
        projection: {
          name: 1, brand: 1, category: 1, price: 1, finalPrice: 1,
          discount: 1, rating: 1, imageUrls: 1, images: 1, imageUrl: 1,
          slug: 1, id: 1, stock: 1,
        },
      }
    )
    .limit(4)
    .toArray();

  // Fetch first 6 reviews (newest first) — for SEO + instant display
  const reviewsCol = await dbConnect("reviews");
  const reviews = await reviewsCol
    .find({ productId: product._id.toString() })
    .sort({ createdAt: -1 })
    .limit(6)
    .toArray();

  // Normalise product for the client component
  const normalisedProduct = {
    ...product,
    _id: product._id.toString(),
    imageUrls: Array.isArray(product.imageUrls)
      ? product.imageUrls
      : Array.isArray(product.images)
      ? product.images
      : product.imageUrl
      ? [product.imageUrl]
      : [],
    customAttributes: product.customAttributes || {},
  };

  const normalisedRelated = related.map((r) => ({
    ...r,
    _id: r._id.toString(),
    imageUrls: Array.isArray(r.imageUrls)
      ? r.imageUrls
      : Array.isArray(r.images)
      ? r.images
      : r.imageUrl
      ? [r.imageUrl]
      : [],
    slug: r.slug || buildProductSlug(r),
  }));

  const normalisedReviews = reviews.map((r) => ({
    ...r,
    _id: r._id.toString(),
    productId: r.productId.toString(),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
  }));

  return {
    product: normalisedProduct,
    related: normalisedRelated,
    reviews: normalisedReviews,
  };
}

// ============ Render ============
export default async function ProductPage({ params }) {
  const { slug } = await params;
  const data = await getProductData(slug);

  if (!data) {
    notFound();
  }

  return (
    <ProductDetail
      product={data.product}
      related={data.related}
      reviews={data.reviews}
    />
  );
}