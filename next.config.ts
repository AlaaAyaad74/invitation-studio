import type { NextConfig } from "next";

// Real protection lives on the server; these headers stop other sites from
// framing the pages, sniffing content types, or using device features.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

/** Cloudinary cloud name (the part after "@" in CLOUDINARY_URL); not a secret. */
const cloudName = "qiyo8he6";

const longCache = [
  {
    key: "Cache-Control",
    value: "public, max-age=31536000, immutable",
  },
];

const nextConfig: NextConfig = {
  // Never ship readable source to the browser.
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  images: {
    // Serve modern formats from the image optimizer when the client accepts them.
    formats: ["image/avif", "image/webp"],
    // Homepage cards and posters; keep quality modest for LCP/bandwidth.
    qualities: [60, 75, 85],
    // Optimized images are content-addressed by query; cache them longer on the CDN.
    minimumCacheTTL: 2678400,
    // Customer photos uploaded through /create live in Cloudinary.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: `/${cloudName}/image/upload/**`,
      },
    ],
  },
  compiler: {
    // Strip console.log/info/debug from production bundles; keep errors.
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The /create form shows its preview in a frame; only this site may frame it.
      {
        source: "/create/preview/:id",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
      // Public media: long cache. (/_next/static already gets immutable caching from Next.)
      { source: "/videos/:path*", headers: longCache },
      { source: "/templates/:path*", headers: longCache },
      { source: "/photos/:path*", headers: longCache },
      { source: "/reviews/:path*", headers: longCache },
      {
        source:
          "/:folder(botanical|elegant|coastal-light|heritage-script|desert-bloom|moonlit-gate|lace-garden|minimal|couples)/:path*",
        headers: longCache,
      },
      // Media files only: /custom-templates/<slug> pages come from Redis and
      // must show admin edits, so they keep Next's own caching.
      { source: "/custom-templates/:file(.*\\..*)", headers: longCache },
      { source: "/logo.webp", headers: longCache },
      { source: "/icon-:size(\\d+).png", headers: longCache },
      { source: "/apple-touch-icon.png", headers: longCache },
      { source: "/favicon.ico", headers: longCache },
    ];
  },
  experimental: {
    cpus: 2,
    imgOptConcurrency: 1,
    turbopackPluginRuntimeStrategy: "workerThreads",
    // Tree-shake icon imports so FAQ/TrustStrip do not pull the whole pack.
    optimizePackageImports: ["react-icons"],
  },
};

export default nextConfig;
