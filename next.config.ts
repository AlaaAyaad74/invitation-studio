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

const nextConfig: NextConfig = {
  // Never ship readable source to the browser.
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  compiler: {
    // Strip console.log/info/debug from production bundles; keep errors.
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  images: {
    // Customer photos uploaded through /create live in Cloudinary.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: `/${cloudName}/image/upload/**`,
      },
    ],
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
    ];
  },
  experimental: {
    cpus: 2,
    imgOptConcurrency: 1,
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
};

export default nextConfig;
