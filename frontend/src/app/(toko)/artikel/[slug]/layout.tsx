import type { Metadata } from "next";
import type { ReactNode } from "react";

import {
  ambilDetailArtikelServer,
  buatMetadataHalaman,
  buatUrlGambarAbsolut,
  formatJudulDariSlug,
  getSiteUrl,
  potongDeskripsiSeo,
} from "@/lib/seo-server";

interface ArtikelDetailLayoutProps {
  children: ReactNode;
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const artikel = await ambilDetailArtikelServer(slug);
  const judul =
    artikel?.metaTitle?.trim() || artikel?.title || formatJudulDariSlug(slug);
  const deskripsi =
    artikel?.metaDescription?.trim() ||
    potongDeskripsiSeo(artikel?.excerpt) ||
    `Baca artikel ${judul} seputar kamera, lensa, dan tips fotografi resmi dari ZUGOCAM.`;

  return buatMetadataHalaman({
    title: judul,
    description: deskripsi,
    path: `/artikel/${encodeURIComponent(slug)}`,
    type: "article",
    image: artikel?.coverImageUrl ?? null,
  });
}

export default async function ArtikelDetailLayout({
  children,
  params,
}: ArtikelDetailLayoutProps) {
  const { slug } = await params;
  const artikel = await ambilDetailArtikelServer(slug);

  let jsonLd: string | null = null;

  if (artikel) {
    const gambarAbsolut = buatUrlGambarAbsolut(artikel.coverImageUrl);
    const deskripsi =
      artikel.metaDescription?.trim() ||
      potongDeskripsiSeo(artikel.excerpt, 300) ||
      artikel.title;

    const skemaArtikel = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: artikel.title,
      description: deskripsi,
      mainEntityOfPage: `${getSiteUrl()}/artikel/${encodeURIComponent(artikel.slug)}`,
      ...(gambarAbsolut ? { image: [gambarAbsolut] } : {}),
      ...(artikel.publishedAt ? { datePublished: artikel.publishedAt } : {}),
      dateModified: artikel.updatedAt,
      author: {
        "@type": "Person",
        name: artikel.author?.name ?? "Tim Editorial ZUGOCAM",
      },
      publisher: {
        "@type": "Organization",
        name: "ZUGOCAM",
      },
    };

    jsonLd = JSON.stringify(skemaArtikel).replace(/</g, "\\u003c");
  }

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          // Aman karena seluruh karakter `<` sudah di-escape sebelumnya.
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      ) : null}
      {children}
    </>
  );
}
