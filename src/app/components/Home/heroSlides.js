import { categoryHref } from "@/lib/departments";

// Images in /public/brand/hero: cut/<id>.webp is the banner's cut-out product;
// <id>.webp (wide) and <id>-m.webp (tall) are the category tiles' photos.
// `color` is the banner backdrop, `tint` and `focus` belong to the tile photo.
export const SLIDES = [
  { id: "finds", name: "All finds", word: "Trending", line: "Trendy finds, all over Bangladesh", cta: "Shop everything", href: "/all-products", color: "#4a4238", tint: "#161514", focus: "45%", size: 0.92 },
  { id: "watches", name: "Watches", word: "Watches", line: "Time looks good on you", cta: "Shop watches", color: "#404a55", tint: "#26180f", focus: "70%", size: 1.06 },
  { id: "gadgets", name: "Gadgets", word: "Gadgets", line: "Turn the world down", cta: "Shop gadgets", color: "#574840", tint: "#2c1e19", focus: "82%", size: 1 },
  { id: "kitchen", name: "Home & Kitchen", word: "Kitchen", line: "Good things are cooking", cta: "Shop home & kitchen", color: "#3c4d49", tint: "#181618", focus: "70%", size: 1 },
  { id: "heater", name: "Water Heater", word: "Heaters", line: "Hot water for cold days", cta: "Shop water heaters", color: "#53473d", tint: "#1c1614", focus: "75%", size: 1 },
  { id: "winter", name: "Winter Essentials", word: "Winter", line: "Winter, wrapped up", cta: "Shop winter", color: "#464d3f", tint: "#1e1108", focus: "78%", size: 1.05 },
].map((s) => ({ ...s, href: s.href ?? categoryHref(s.name) }));

export const tileImage = (id) => ({ wide: `/brand/hero/${id}.webp`, tall: `/brand/hero/${id}-m.webp` });
export const cutout = (id) => `/brand/hero/cut/${id}.webp`;
