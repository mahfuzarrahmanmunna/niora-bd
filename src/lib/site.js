import { productName } from "./product";

// The address Google should know. Every canonical, sitemap entry and share link uses it.
export const SITE_URL = "https://www.mrimperialbd.com";
export const SITE_NAME = "MR Imperial";
export const SITE_DESCRIPTION =
  "Shop watches, gadgets, home & kitchen items, water heaters and winter essentials online at MR Imperial. Cash on delivery all over Bangladesh.";
export const OG_IMAGE = { url: "/brand/og.jpg", width: 1200, height: 630, alt: "MR Imperial, online shop in Bangladesh" };

export const absolute = (path) => new URL(path, SITE_URL).href;

// Product names carry emoji and asterisks from Facebook posts; search results shouldn't.
export const plainName = (p) =>
  productName(p).replace(/[\p{Extended_Pictographic}️‍]/gu, "").replace(/\s+/g, " ").trim();

export const plainText = (text, max) => {
  const clean = String(text ?? "").replace(/[*_#]|[\p{Extended_Pictographic}️‍]/gu, "").replace(/\s+/g, " ").trim();
  if (!max || clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
};

// One page's title, description, canonical and share card.
export const pageMeta = ({ title, description, path, images = [OG_IMAGE], index = true }) => {
  const shareTitle = typeof title === "string" ? `${title} | ${SITE_NAME}` : title.absolute;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: shareTitle, description, url: path, siteName: SITE_NAME, locale: "en_BD", type: "website", images },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: images.map((i) => i.url) },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
};

export const breadcrumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
});
