import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function manifest() {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#14120d",
    theme_color: "#14120d",
    icons: [192, 512].map((s) => ({ src: `/brand/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
  };
}
