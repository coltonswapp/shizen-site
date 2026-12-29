import type { NextConfig } from "next";
import { SITE_URL } from "./lib/site";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [{
      source: "/beta/:feature",
      headers: [
        { key: "Cache-Control", value: "no-store" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'none'" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }];
  },
  // Run the www redirects before normalizing trailing slashes.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      // Absolute destination so www/index.html is also a single hop.
      {
        source: "/index.html{/}?",
        destination: `${SITE_URL}/`,
        statusCode: 301,
      },
      {
        source: "/",
        has: [{ type: "host", value: "www.shizenapp.com" }],
        destination: `${SITE_URL}/`,
        statusCode: 301,
      },
      // Drop a trailing slash in the same hop, so www + slash is one redirect, not two.
      {
        source: "/:path+/",
        has: [{ type: "host", value: "www.shizenapp.com" }],
        destination: `${SITE_URL}/:path+`,
        statusCode: 301,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.shizenapp.com" }],
        destination: `${SITE_URL}/:path*`,
        statusCode: 301,
      },
      {
        source: "/:path+/",
        destination: "/:path+",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
