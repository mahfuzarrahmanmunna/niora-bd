/** @type {import('next').NextConfig} */
const nextConfig = {
  // Development only: a fresh address for every script and stylesheet, so a
  // browser holding year-old-cache copies of the previous ones can't use them.
  assetPrefix: process.env.NODE_ENV === "development" ? "/fresh" : undefined,

  // Development only: check files on a timer. The system's file-watch limit can
  // run out when several VS Code windows are open, and then every page fails.
  watchOptions: { pollIntervalMs: 1000 },

  experimental: {
    cpus: 1,
  },

  images: {
    formats: ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },

  // Pages from the original template that only held demo content.
  async redirects() {
    return [
      { source: "/help-and-support", destination: "/faq", permanent: true },
      { source: "/categories", destination: "/all-products", permanent: true },
      { source: "/categories/:slug", destination: "/all-products", permanent: true },
      { source: "/not-found", destination: "/", permanent: true },
    ];
  },

  async headers() {
    // Private pages: usable by customers, kept out of search results.
    const noindex = ["account", "checkout", "dashboard", "manage-add-to-cart", "manage-my-order", "order-confirmation", "payment", "search", "sign-in", "sign-up"].map(
      (page) => ({ source: `/${page}/:path*`, headers: [{ key: "X-Robots-Tag", value: "noindex" }] })
    );

    // Never cache .css/.js here: Next already does it safely in production, and
    // in development the file names don't change, so browsers kept old styles.
    if (process.env.NODE_ENV === "development") {
      return [...noindex, { source: "/", headers: [{ key: "Clear-Site-Data", value: '"cache"' }] }];
    }
    return [
      ...noindex,
      {
        source: "/(.*).(jpg|jpeg|png|webp|svg|gif|ico)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
