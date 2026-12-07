import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/seo-server";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/akun",
          "/akun/",
          "/checkout",
          "/keranjang",
          "/pesanan",
          "/pesanan/",
          "/pembayaran",
          "/pembayaran/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
