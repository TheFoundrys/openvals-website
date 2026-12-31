import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Existing deploy constraint; prefer AVIF/WebP when optimization is enabled later.
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // Browsers obey this over HTTPS only, so localhost isn't affected
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          {
            // Doesn't limit where scripts come from: Next.js, Sanity Studio and Analytics need inline ones
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/vals-index",
        destination: "/openvals-index",
        permanent: true,
      },
      {
        // Keep the docs hub at /docs; only slug pages redirect into openvals-docs.
        source: "/docs/:slug+",
        destination: "/openvals-docs/:slug+",
        permanent: true,
      },
      {
        source: "/openvals-docs/quick-start",
        destination: "/openvals-docs/quickstart",
        permanent: true,
      },
      {
        source: "/aixlence-docs/:old(navigation|capability-levels)",
        destination: "/aixlence-docs/quickstart",
        permanent: true,
      },
      {
        source: "/aixlence-docs/rules-thresholds",
        destination: "/aixlence-docs/scores-and-gaps",
        permanent: true,
      },
      {
        source: "/aixlence-docs/reporting",
        destination: "/aixlence-docs/executive-dashboard",
        permanent: true,
      },
      {
        // Community Slack channel. Temporary (307) so the target can change later.
        source: "/community",
        destination: "https://drpinnacle.slack.com/archives/C0CMYN3N7EU",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
