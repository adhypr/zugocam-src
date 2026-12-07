import type { MetadataRoute } from "next";

import { ambilDaftarSitemapServer, getSiteUrl } from "@/lib/seo-server";

export const revalidate = 300;

interface KonfigurasiRuteStatis {
  path: string;
  changeFrequency: NonNullable<
    MetadataRoute.Sitemap[number]["changeFrequency"]
  >;
  priority: number;
}

const RUTE_PUBLIK_STATIS: readonly KonfigurasiRuteStatis[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/produk", changeFrequency: "daily", priority: 0.9 },
  { path: "/kategori", changeFrequency: "weekly", priority: 0.85 },
  { path: "/promo", changeFrequency: "daily", priority: 0.85 },
  { path: "/flash-sale", changeFrequency: "daily", priority: 0.85 },
  { path: "/artikel", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pencarian", changeFrequency: "weekly", priority: 0.7 },
  { path: "/lacak-pesanan", changeFrequency: "monthly", priority: 0.6 },
  { path: "/tentang-kami", changeFrequency: "monthly", priority: 0.6 },
  { path: "/lokasi-toko", changeFrequency: "monthly", priority: 0.6 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.6 },
  { path: "/pusat-bantuan", changeFrequency: "monthly", priority: 0.6 },
  { path: "/kontak", changeFrequency: "monthly", priority: 0.5 },
  { path: "/kebijakan", changeFrequency: "monthly", priority: 0.4 },
];

function parseTanggalValid(nilai: string | null | undefined): Date | null {
  if (!nilai) {
    return null;
  }

  const tanggal = new Date(nilai);
  return Number.isNaN(tanggal.getTime()) ? null : tanggal;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const sekarang = new Date();
  const { products, categories, articles } = await ambilDaftarSitemapServer();

  const entriStatis: MetadataRoute.Sitemap = RUTE_PUBLIK_STATIS.map((rute) => ({
    url: rute.path === "/" ? siteUrl : `${siteUrl}${rute.path}`,
    lastModified: sekarang,
    changeFrequency: rute.changeFrequency,
    priority: rute.priority,
  }));

  const entriKategori: MetadataRoute.Sitemap = categories
    .filter((kategori) => Boolean(kategori.slug))
    .map((kategori) => {
      const tanggal = parseTanggalValid(kategori.createdAt);

      return {
        url: `${siteUrl}/produk?kategori=${encodeURIComponent(kategori.slug)}`,
        ...(tanggal ? { lastModified: tanggal } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.75,
      };
    });

  const entriProduk: MetadataRoute.Sitemap = products
    .filter((produk) => Boolean(produk.slug) && produk.isActive)
    .map((produk) => {
      const tanggal =
        parseTanggalValid(produk.updatedAt) ??
        parseTanggalValid(produk.createdAt);

      return {
        url: `${siteUrl}/produk/${encodeURIComponent(produk.slug)}`,
        ...(tanggal ? { lastModified: tanggal } : {}),
        changeFrequency: "daily" as const,
        priority: 0.85,
      };
    });

  const entriArtikel: MetadataRoute.Sitemap = articles
    .filter((artikel) => Boolean(artikel.slug))
    .map((artikel) => {
      const tanggal = parseTanggalValid(artikel.publishedAt);

      return {
        url: `${siteUrl}/artikel/${encodeURIComponent(artikel.slug)}`,
        ...(tanggal ? { lastModified: tanggal } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      };
    });

  return [...entriStatis, ...entriKategori, ...entriProduk, ...entriArtikel];
}
