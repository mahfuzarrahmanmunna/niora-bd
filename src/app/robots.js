import { SITE_URL } from "@/lib/site";

// Account and checkout pages stay crawlable so Google can see their noindex
// header (next.config.mjs); blocking them here would hide it.
export default function robots() {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/products", "/api/reviews"], disallow: ["/api/", "/dashboard"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
