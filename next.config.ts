import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  images: { qualities: [75, 90] },
  partialPrefetching: true,
  // The CRM opens on the live site when CRM_LIVE=1 is set on Vercel (planned for 20 Dec);
  // until then /crm on the live site goes to the home page. Local development is unaffected.
  async redirects() {
    if (process.env.VERCEL_ENV !== "production" || process.env.CRM_LIVE === "1") return [];
    return [
      { source: "/crm", destination: "/", permanent: false },
      { source: "/crm/:path*", destination: "/", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
