import type { NextConfig } from "next";

const upstreamApiUrl = (
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async rewrites() {
    return [
      {
        source: "/uploads/:path*",
        destination: `${new URL(upstreamApiUrl).origin}/uploads/:path*`,
      },
      {
        source: "/api/v1/:path*",
        destination: `${upstreamApiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
