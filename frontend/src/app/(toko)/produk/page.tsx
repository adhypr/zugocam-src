import type { Metadata } from "next";
import { Suspense } from "react";

import { DaftarProduk } from "@/components/produk/daftar-produk";
import { formatJudulDariSlug } from "@/lib/seo-server";

interface HalamanProdukProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function ambilNilaiTunggal(
  nilai: string | string[] | undefined,
): string | undefined {
  const mentah = Array.isArray(nilai) ? nilai[0] : nilai;
  const bersih = mentah?.trim();
  return bersih ? bersih : undefined;
}

export async function generateMetadata({
  searchParams,
}: HalamanProdukProps): Promise<Metadata> {
  const params = await searchParams;
  const query = ambilNilaiTunggal(params.q);
  const kategori = ambilNilaiTunggal(params.kategori);
  const brand = ambilNilaiTunggal(params.brand);

  const labelKategori = kategori ? formatJudulDariSlug(kategori) : undefined;
  const labelBrand = brand ? formatJudulDariSlug(brand) : undefined;

  let title = "Katalog Produk";
  let description =
    "Jelajahi koleksi kamera, lensa, drone, dan perlengkapan fotografi bergaransi resmi di ZUGOCAM.";

  if (query) {
    title = `Cari "${query}"`;
    description = `Hasil pencarian "${query}" untuk kamera, lensa, dan perlengkapan fotografi di ZUGOCAM.`;
  } else if (labelKategori && labelBrand) {
    title = `${labelKategori} ${labelBrand}`;
    description = `Koleksi ${labelKategori} dari ${labelBrand} original bergaransi resmi di ZUGOCAM.`;
  } else if (labelKategori) {
    title = `Kategori ${labelKategori}`;
    description = `Pilihan ${labelKategori} terbaik bergaransi resmi untuk kebutuhan fotografi dan videografi di ZUGOCAM.`;
  } else if (labelBrand) {
    title = `Produk ${labelBrand}`;
    description = `Jelajahi produk resmi ${labelBrand} di ZUGOCAM — kamera, lensa, dan gear pro pilihan.`;
  }

  const queryKanoni = new URLSearchParams();
  if (kategori) queryKanoni.set("kategori", kategori);
  if (brand) queryKanoni.set("brand", brand);
  const qs = queryKanoni.toString();

  return {
    title,
    description,
    alternates: {
      canonical: qs ? `/produk?${qs}` : "/produk",
    },
  };
}

function LoadingKatalog() {
  return (
    <div className="bg-[#F7F8FA] py-10">
      <div className="container-zugocam">
        <div className="h-24 animate-pulse rounded-none bg-white" />

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-none bg-white"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProdukPage() {
  return (
    <Suspense fallback={<LoadingKatalog />}>
      <DaftarProduk />
    </Suspense>
  );
}
