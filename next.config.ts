import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      // Absolute destination so www/index.html is also a single hop.
      {
        source: "/index.html",
        destination: "https://shizenapp.com/",
        permanent: true,
      },
      {
        source: "/",
        has: [{ type: "host", value: "www.shizenapp.com" }],
        destination: "https://shizenapp.com/",
        permanent: true,
      },
      // Drop a trailing slash in the same hop, so www + slash is one redirect, not two.
      {
        source: "/:path+/",
        has: [{ type: "host", value: "www.shizenapp.com" }],
        destination: "https://shizenapp.com/:path+",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.shizenapp.com" }],
        destination: "https://shizenapp.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
