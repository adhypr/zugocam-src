"use client";
import { T } from "@/i18n/text";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

import { ArrowLeft, ImageOff, Newspaper, RefreshCw } from "lucide-react";

import { useDetailArtikel } from "@/features/artikel/artikel.hooks";

import { KontenArtikel } from "@/components/artikel/konten-artikel";
import { MetaArtikel } from "@/components/artikel/meta-artikel";

// Halaman detail artikel.
export default function HalamanDetailArtikel() {
  const params = useParams<{
    slug: string;
  }>();

  const slug = params.slug;

  const { data, isLoading, isError, refetch } = useDetailArtikel(slug);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-neutral-50 px-4 py-16">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="h-8 w-1/3 animate-pulse rounded-lg bg-neutral-200" />
          <div className="h-16 animate-pulse rounded-xl bg-neutral-200" />
          <div className="aspect-16/8 animate-pulse rounded-2xl bg-neutral-200" />
          <div className="space-y-3">
            <div className="h-4 animate-pulse rounded bg-neutral-200" />
            <div className="h-4 animate-pulse rounded bg-neutral-200" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-200" />
          </div>
        </div>
      </main>
    );
  }

  if (isError || !data?.data) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-neutral-50 px-4">
        <div className="max-w-md rounded-3xl border border-neutral-200 bg-white p-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-800">
            <Newspaper className="size-7" />
          </div>

          <h1 className="mt-5 text-xl font-extrabold text-neutral-950">
            <T>{"Artikel tidak ditemukan"}</T>
          </h1>

          <p className="mt-2 text-sm leading-6 text-neutral-500">
            <T>
              {
                "Artikel mungkin sudah dihapus, belum dipublikasikan, atau alamat halaman tidak sesuai."
              }
            </T>
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                void refetch();
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-200 px-4 text-xs font-bold text-neutral-700 hover:bg-neutral-100"
            >
              <RefreshCw className="size-4" />
              <T>{"Coba lagi"}</T>
            </button>

            <Link
              href="/artikel"
              className="inline-flex h-10 items-center rounded-xl bg-yellow-400 px-4 text-xs font-bold text-neutral-950 hover:bg-yellow-300"
            >
              <T>{"Semua artikel"}</T>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const artikel = data.data;

  return (
    <main className="min-h-screen bg-white">
      <article>
        {/* Header artikel. */}
        <header className="border-b border-neutral-200 bg-neutral-50">
          <div className="mx-auto max-w-4xl px-4 py-9 sm:px-6">
            <Link
              href="/artikel"
              className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
            >
              <ArrowLeft className="size-4" />
              <T>{"Kembali ke artikel"}</T>
            </Link>

            <div className="mt-8">
              <MetaArtikel artikel={artikel} />

              <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl">
                {artikel.title}
              </h1>

              {artikel.excerpt && (
                <p className="mt-5 text-base leading-8 text-neutral-500 sm:text-lg">
                  {artikel.excerpt}
                </p>
              )}
            </div>
          </div>
        </header>

        {/* Gambar cover. */}
        <section className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
          <div className="relative aspect-16/8 overflow-hidden rounded-2xl bg-neutral-100 sm:rounded-3xl">
            {artikel.coverImageUrl ? (
              <Image
                src={artikel.coverImageUrl}
                alt={artikel.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-neutral-300">
                <ImageOff className="size-12" />
              </div>
            )}
          </div>
        </section>

        {/* Isi artikel. */}
        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,760px)_260px] lg:justify-center">
          <div className="min-w-0">
            <KontenArtikel artikel={artikel} />

            <div className="mt-12 border-t border-neutral-200 pt-7">
              <Link
                href="/artikel"
                className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-5 py-3 text-xs font-bold text-neutral-700 transition hover:bg-neutral-100"
              >
                <ArrowLeft className="size-4" />
                <T>{"Jelajahi artikel lainnya"}</T>
              </Link>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-neutral-200 bg-neutral-50 p-5 lg:sticky lg:top-24">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
              ZUGOCAM JOURNAL
            </p>

            <h2 className="mt-3 text-lg font-extrabold leading-7 text-neutral-950">
              <T>{"Temukan wawasan fotografi berikutnya."}</T>
            </h2>

            <p className="mt-3 text-xs leading-6 text-neutral-500">
              <T>
                {
                  "Baca panduan dan informasi lainnya untuk membantu memilih serta menggunakan peralatan kamera."
                }
              </T>
            </p>

            <Link
              href="/artikel"
              className="mt-5 flex h-10 items-center justify-center rounded-xl bg-yellow-400 text-xs font-bold text-neutral-950 transition hover:bg-yellow-300"
            >
              <T>{"Lihat semua artikel"}</T>
            </Link>
          </aside>
        </section>
      </article>
    </main>
  );
}
