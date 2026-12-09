"use client";
import { T } from "@/i18n/text";

import { Suspense, useEffect } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { Search, Sparkles } from "lucide-react";

import { FormulirPencarian } from "@/components/pencarian/formulir-pencarian";

import { HasilPencarian } from "@/components/pencarian/hasil-pencarian";

import { usePencarian } from "@/features/pencarian/pencarian.hooks";

// Konten utama halaman pencarian.
function KontenPencarian() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const query = searchParams.get("q")?.trim() ?? "";

  useEffect(() => {
    document.title = query
      ? `Cari "${query}" | ZUGOCAM`
      : "Pencarian Produk | ZUGOCAM";
  }, [query]);

  // Memastikan nomor halaman selalu valid.
  const pageParameter = Number(searchParams.get("page") ?? "1");

  const page =
    Number.isInteger(pageParameter) && pageParameter > 0 ? pageParameter : 1;

  // Mengambil hasil pencarian dari backend.
  const hasilPencarian = usePencarian({
    q: query,
    page,
    limit: 12,
    sort: "relevance",
  });

  // Mengubah halaman tanpa menghilangkan kata kunci.
  function ubahHalaman(halaman: number) {
    const parameter = new URLSearchParams(searchParams.toString());

    parameter.set("page", String(halaman));

    router.push(`/pencarian?${parameter.toString()}`, {
      scroll: true,
    });
  }

  const totalProduk = hasilPencarian.data?.meta.totalItems ?? 0;

  return (
    <main className="min-h-screen bg-neutral-50">
      {/* Bagian judul dan formulir pencarian. */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-yellow-400 text-neutral-950">
              <Search className="size-6" />
            </div>

            <div className="mt-5 flex items-center justify-center gap-2">
              <Sparkles className="size-4 text-yellow-600" />

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
                <T>{"Pencarian produk"}</T>
              </p>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
              <span className="block">
                <T>{"Temukan perlengkapan"}</T>
              </span>

              <span className="block text-yellow-600">
                <T>{"kamera pilihanmu."}</T>
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-neutral-500 sm:text-base">
              <T>
                {
                  "Cari kamera, lensa, aksesori, dan berbagai perlengkapan fotografi dari koleksi Zugocam."
                }
              </T>
            </p>
          </div>

          <div className="mt-8">
            <FormulirPencarian initialQuery={query} />
          </div>
        </div>
      </section>

      {/* Bagian hasil pencarian. */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              <T>{"Katalog Zugocam"}</T>
            </p>

            <h2 className="mt-1 text-xl font-bold text-neutral-950">
              <T>{query ? "Produk yang kamu cari" : "Jelajahi produk"}</T>
            </h2>
          </div>

          {query.length > 0 && hasilPencarian.data && (
            <span className="rounded-full bg-yellow-100 px-3 py-1.5 text-xs font-bold text-yellow-800">
              {totalProduk}
              <T>{" produk ditemukan"}</T>
            </span>
          )}
        </div>

        <HasilPencarian
          query={query}
          response={hasilPencarian.data}
          isLoading={hasilPencarian.isLoading}
          isError={hasilPencarian.isError}
          page={page}
          onPageChange={ubahHalaman}
        />
      </section>
    </main>
  );
}

// Halaman pencarian dengan Suspense untuk useSearchParams.
export default function HalamanPencarian() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-neutral-50">
          <div className="mx-auto max-w-3xl px-4 py-20 text-center">
            <div className="mx-auto size-10 animate-pulse rounded-xl bg-yellow-200" />

            <p className="mt-5 text-sm text-neutral-500">
              <T>{"Menyiapkan halaman pencarian..."}</T>
            </p>
          </div>
        </main>
      }
    >
      <KontenPencarian />
    </Suspense>
  );
}
