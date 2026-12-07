import type { Metadata } from "next";

import { KontenDetailProduk } from "@/components/produk/konten-detail-produk";
import {
  ambilDetailProdukServer,
  buatUrlGambarAbsolut,
  formatJudulDariSlug,
  getSiteUrl,
  potongDeskripsiSeo,
} from "@/lib/seo-server";

interface HalamanDetailProdukProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: HalamanDetailProdukProps): Promise<Metadata> {
  const { slug } = await params;
  const produk = await ambilDetailProdukServer(slug);
  const namaProduk = produk?.name ?? formatJudulDariSlug(slug);
  const deskripsi =
    potongDeskripsiSeo(produk?.description) ??
    `Beli ${namaProduk} original bergaransi resmi di ZUGOCAM. Stok terjamin dan pengiriman aman ke seluruh Indonesia.`;
  const gambarAbsolut = buatUrlGambarAbsolut(produk?.imageUrl);
  const urlKanoni = `/produk/${encodeURIComponent(slug)}`;

  return {
    title: namaProduk,
    description: deskripsi,
    alternates: {
      canonical: urlKanoni,
    },
    openGraph: {
      type: "website",
      locale: "id_ID",
      url: urlKanoni,
      siteName: "ZUGOCAM",
      title: `${namaProduk} | ZUGOCAM`,
      description: deskripsi,
      ...(gambarAbsolut
        ? {
            images: [
              {
                url: gambarAbsolut,
                alt: namaProduk,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${namaProduk} | ZUGOCAM`,
      description: deskripsi,
      ...(gambarAbsolut ? { images: [gambarAbsolut] } : {}),
    },
  };
}

export default async function HalamanDetailProduk({
  params,
}: HalamanDetailProdukProps) {
  const { slug } = await params;
  const produk = await ambilDetailProdukServer(slug);

  let jsonLd: string | null = null;

  if (produk) {
    const gambarAbsolut = buatUrlGambarAbsolut(produk.imageUrl);
    const deskripsi =
      potongDeskripsiSeo(produk.description, 300) ??
      `${produk.name} bergaransi resmi ZUGOCAM.`;

    const skemaProduk = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: produk.name,
      sku: produk.sku,
      category: produk.category.name,
      description: deskripsi,
      brand: {
        "@type": "Brand",
        name: produk.brand ?? "ZUGOCAM",
      },
      ...(gambarAbsolut ? { image: [gambarAbsolut] } : {}),
      offers: {
        "@type": "Offer",
        url: `${getSiteUrl()}/produk/${encodeURIComponent(produk.slug)}`,
        priceCurrency: "IDR",
        price: Number(produk.price),
        availability:
          produk.stock > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
      },
    };

    jsonLd = JSON.stringify(skemaProduk).replace(/</g, "\\u003c");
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
      <KontenDetailProduk />
    </>
  );
}
