import type { Metadata } from "next";

import type {
  ArtikelDetail,
  ArtikelRingkas,
  DaftarArtikelResponse,
  DetailArtikelResponse,
} from "@/features/artikel/artikel.types";
import type {
  DaftarKategoriResponse,
  Kategori,
} from "@/features/kategori/kategori.types";
import type {
  DaftarProdukResponse,
  DetailProdukResponse,
  Produk,
} from "@/features/produk/produk.types";

const DEFAULT_SITE_URL = "http://localhost:3000";
const DEFAULT_API_URL = "http://localhost:8080/api/v1";
const SERVER_FETCH_TIMEOUT_MS = 4000;

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(
    /\/+$/,
    "",
  );
}

export function getServerApiBaseUrl(): string {
  return (
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    DEFAULT_API_URL
  ).replace(/\/+$/, "");
}

export function formatJudulDariSlug(slug: string): string {
  const decoded = decodeURIComponent(slug).trim();

  if (!decoded) {
    return "Produk";
  }

  return decoded
    .split(/[-_]+/)
    .filter(Boolean)
    .map((bagian) => bagian.charAt(0).toUpperCase() + bagian.slice(1))
    .join(" ");
}

export function buatUrlGambarAbsolut(
  url: string | null | undefined,
): string | null {
  if (!url) {
    return null;
  }

  const trimmed = url.trim();

  if (!trimmed) {
    return null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${getSiteUrl()}${normalizedPath}`;
}

export function potongDeskripsiSeo(
  teks: string | null | undefined,
  maksKarakter = 160,
): string | null {
  if (!teks) {
    return null;
  }

  const bersih = teks
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!bersih) {
    return null;
  }

  if (bersih.length <= maksKarakter) {
    return bersih;
  }

  return `${bersih.slice(0, maksKarakter - 1).trimEnd()}…`;
}

async function fetchJsonServer<T>(path: string): Promise<T | null> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  try {
    const response = await fetch(`${getServerApiBaseUrl()}${normalizedPath}`, {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(SERVER_FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const result: unknown = await response.json();
    return result as T;
  } catch {
    return null;
  }
}

export async function ambilDetailProdukServer(
  slug: string,
): Promise<Produk | null> {
  const cleanedSlug = slug.trim();

  if (!cleanedSlug) {
    return null;
  }

  const response = await fetchJsonServer<DetailProdukResponse>(
    `/products/${encodeURIComponent(cleanedSlug)}`,
  );

  return response?.success ? response.data.product : null;
}

export async function ambilDetailArtikelServer(
  slug: string,
): Promise<ArtikelDetail | null> {
  const cleanedSlug = slug.trim();

  if (!cleanedSlug) {
    return null;
  }

  const response = await fetchJsonServer<DetailArtikelResponse>(
    `/articles/${encodeURIComponent(cleanedSlug)}`,
  );

  return response?.success ? response.data : null;
}

export interface OpsiMetadataHalaman {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  type?: "website" | "article";
  image?: string | null;
}

export function buatMetadataHalaman({
  title,
  description,
  path,
  noIndex = false,
  type = "website",
  image,
}: OpsiMetadataHalaman): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const gambarAbsolut = buatUrlGambarAbsolut(image);

  return {
    title,
    description,
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      type,
      locale: "id_ID",
      url: normalizedPath,
      siteName: "ZUGOCAM",
      title: `${title} | ZUGOCAM`,
      description,
      ...(gambarAbsolut
        ? {
            images: [
              {
                url: gambarAbsolut,
                alt: title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ZUGOCAM`,
      description,
      ...(gambarAbsolut ? { images: [gambarAbsolut] } : {}),
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}

export interface DataSitemapServer {
  products: Produk[];
  categories: Kategori[];
  articles: ArtikelRingkas[];
}

export async function ambilDaftarSitemapServer(): Promise<DataSitemapServer> {
  const [produkRes, kategoriRes, artikelRes] = await Promise.all([
    fetchJsonServer<DaftarProdukResponse>("/products?limit=100&page=1"),
    fetchJsonServer<DaftarKategoriResponse>("/categories?limit=100&page=1"),
    fetchJsonServer<DaftarArtikelResponse>("/articles?limit=100&page=1"),
  ]);

  return {
    products:
      produkRes?.success && Array.isArray(produkRes.data) ? produkRes.data : [],
    categories:
      kategoriRes?.success && Array.isArray(kategoriRes.data)
        ? kategoriRes.data
        : [],
    articles:
      artikelRes?.success && Array.isArray(artikelRes.data)
        ? artikelRes.data
        : [],
  };
}
