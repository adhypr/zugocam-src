"use client";
import { T } from "@/i18n/text";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

import { ArrowRight, Camera } from "lucide-react";

import { useDaftarProduk } from "@/features/produk/produk.hooks";
import { useTerakhirDilihatStore } from "@/features/produk/terakhir-dilihat.store";
import { formatRupiah } from "@/lib/format-rupiah";

export function TerakhirDilihat() {
  const items = useTerakhirDilihatStore((state) => state.items);
  const isHydrated = useTerakhirDilihatStore((state) => state.isHydrated);

  const fallbackQuery = useDaftarProduk({
    limit: 5,
    page: 1,
    sort: "newest",
  });

  useEffect(() => {
    if (!useTerakhirDilihatStore.getState().isHydrated) {
      void Promise.resolve(useTerakhirDilihatStore.persist.rehydrate()).finally(
        () => {
          useTerakhirDilihatStore.getState().setHydrated(true);
        },
      );
    }
  }, []);

  const riwayat = isHydrated ? items.slice(0, 5) : [];
  const dariRiwayat = riwayat.length > 0;

  const daftarTampil = dariRiwayat
    ? riwayat
    : (fallbackQuery.data?.data ?? []).slice(0, 5).map((item) => ({
        id: item.id,
        slug: item.slug,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
        categoryName: item.category.name,
      }));

  if (daftarTampil.length === 0) {
    return null;
  }

  return (
    <section className="container-zugocam mt-10 pb-2">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 rounded-none bg-[#FFD400]" />
          <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
            <T>{dariRiwayat ? "Terakhir Dilihat" : "Rekomendasi Pilihan"}</T>
          </h2>
        </div>

        <Link
          href="/produk"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] transition-colors hover:text-[#9A7D00]"
        >
          <span>
            <T>{"Lihat Riwayat Produk"}</T>
          </span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {daftarTampil.map((item) => (
          <Link
            key={item.id}
            href={`/produk/${encodeURIComponent(item.slug)}`}
            className="group flex items-center gap-3 rounded-none border border-[#171717] bg-white p-3 shadow-[3px_3px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFFDF2] hover:shadow-[5px_5px_0px_0px_#171717]"
          >
            <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-none bg-[#F7F8FA]">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="64px"
                  unoptimized
                  className="object-contain p-1.5 transition-transform group-hover:scale-105"
                />
              ) : (
                <Camera size={24} className="text-[#C6CAD2]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-bold uppercase text-[#858B96]">
                {item.categoryName}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs font-extrabold leading-4 text-[#171717] group-hover:text-[#9A7D00]">
                {item.name}
              </p>
              <p className="mt-1 truncate text-xs font-black text-[#171717]">
                {formatRupiah(item.price)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
