export function buildProductSlug(product) {
  const source = [product?.name, product?.brand]
    .filter((value) => typeof value === "string" && value.trim())
    .join("-");

  const slug = source
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || "product";
}
