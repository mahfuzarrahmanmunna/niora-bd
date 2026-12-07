import { buildProductSlug } from "./slug";

export const taka = (value) =>
  `৳${(Number(value) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const productPrice = (p) => Number(p.finalPrice) || Number(p.price) || 0;

export const productHref = (p) => `/product/${p.slug || buildProductSlug(p)}`;

export const productImage = (p) =>
  p.imageUrls?.[0] || p.images?.[0] || p.imageUrl || "";

// Some listings paste markdown-style asterisks into the name.
export const productName = (p) => (p.name || "").replace(/\*/g, "").trim();
