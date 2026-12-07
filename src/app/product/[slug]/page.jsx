// app/product/[slug]/page.jsx
// NO "use client" — this is a server component.
// Pre-renders product pages at build time (SSG) with hourly revalidation (ISR).

import { dbConnect } from "@/lib/dbConnect";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import { buildProductSlug } from "@/lib/slug";
import { departmentOf, categoryHref } from "@/lib/departments";
import { productHref, productPrice, taka } from "@/lib/product";
import { SITE_URL, absolute, breadcrumbs, pageMeta, plainName, plainText } from "@/lib/site";
import JsonLd from "@/app/components/JsonLd/JsonLd";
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
        finalPrice: 1, price: 1, discount: 1, stock: 1, slug: 1, id: 1,
        imageUrls: 1, images: 1, imageUrl: 1,
      },
    }
  );

  if (!product) notFound();

  const images = imagesOf(product);
  const name = plainName(product);
  const price = productPrice(product);
  return pageMeta({
    title: `${name} Price in Bangladesh`,
    description: plainText(
      `Buy ${name} for ${taka(price)} in Bangladesh. Cash on delivery from MR Imperial. ${withoutName(product)}`,
      158
    ),
    path: productHref({ ...product, slug: product.slug || buildProductSlug(product) }),
    ...(images[0] && { images: [{ url: images[0], alt: name }] }),
  });
}

const imagesOf = (p) =>
  Array.isArray(p.imageUrls) ? p.imageUrls : Array.isArray(p.images) ? p.images : p.imageUrl ? [p.imageUrl] : [];

// Descriptions often open by repeating the product's name.
const withoutName = (p) => plainText(p.description).replace(plainName(p), "").trim();

const shippingTo = (region, rate) => ({
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: Number(rate) || 0, currency: "BDT" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "BD", ...(region && { addressRegion: region }) },
});

function productJsonLd(product, reviews) {
  const name = plainName(product);
  const rated = reviews.filter((r) => Number(r.rating) > 0);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: plainText(product.description, 4000) || name,
    image: product.imageUrls.map(absolute),
    sku: product._id,
    category: departmentOf(product.category),
    ...(product.brand && { brand: { "@type": "Brand", name: product.brand } }),
    // Only ratings customers really left; Google penalises invented ones.
    ...(rated.length && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: (rated.reduce((sum, r) => sum + Number(r.rating), 0) / rated.length).toFixed(1),
        reviewCount: rated.length,
      },
    }),
    offers: {
      "@type": "Offer",
      url: absolute(productHref(product)),
      priceCurrency: "BDT",
      price: productPrice(product),
      itemCondition: "https://schema.org/NewCondition",
      availability: Number(product.stock) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@id": `${SITE_URL}/#store` },
      ...(product.shipping && {
        shippingDetails: [shippingTo("Dhaka", product.shipping.insideDhaka), shippingTo(null, product.shipping.outsideDhaka)],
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
          slug: 1, id: 1, stock: 1, shipping: 1,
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

  const allRatings = await reviewsCol
    .find({ productId: product._id.toString() }, { projection: { rating: 1, _id: 0 } })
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
    allRatings,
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
    <>
      <JsonLd data={productJsonLd({ ...data.product, slug: data.product.slug || slug }, data.allRatings)} />
      <JsonLd
        data={breadcrumbs([
          ["Home", "/"],
          [departmentOf(data.product.category), categoryHref(departmentOf(data.product.category))],
          [plainName(data.product), productHref({ ...data.product, slug: data.product.slug || slug })],
        ])}
      />
      <ProductDetail product={data.product} related={data.related} reviews={data.reviews} />
    </>
  );
}