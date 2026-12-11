"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";
import { T } from "@/i18n/text";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Clock, Trash2 } from "lucide-react";

import { TabelPerbandinganProduk } from "@/components/produk/tabel-perbandingan-produk";
import type { ProdukKeranjang } from "@/features/keranjang/keranjang.types";
import type { Produk } from "@/features/produk/produk.types";
import type { ItemTerakhirDilihat } from "@/features/produk/terakhir-dilihat.store";
import { formatRupiah } from "@/lib/format-rupiah";

interface TabBandingkanProps {
  readonly items: Produk[];
  readonly onHapusItem: (productId: string) => void;
  readonly onReset: () => void;
  readonly onTambahKeranjang: (produk: ProdukKeranjang) => boolean;
}

export function TabBandingkan({
  items,
  onHapusItem,
  onReset,
  onTambahKeranjang,
}: TabBandingkanProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-16 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
          <IkonZugocam nama="perbandingan" ukuran={64} />
        </div>
        <h2 className="mt-4 text-base font-black uppercase text-[#171717]">
          <T>{"Belum Ada Produk Dibandingkan"}</T>
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-[#737373]">
          <T>
            {
              "Centang opsi “Bandingkan” pada kartu produk di halaman katalog untuk melihat perbandingan spesifikasi kamera & lensa secara berdampingan."
            }
          </T>
        </p>
        <Link
          href="/produk"
          className="mt-5 inline-flex items-center gap-2 rounded-none bg-[#FFD400] px-5 py-2.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
        >
          <span>
            <T>{"Jelajahi Katalog"}</T>
          </span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-base font-black uppercase tracking-wide text-[#171717]">
              <T>{"Perbandingan Produk"}</T>
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#737373]">
            <T>{"Menampilkan "}</T>
            {items.length}
            <T>{" produk yang sedang dibandingkan (maks. 4)"}</T>
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-white px-3.5 py-2 text-xs font-bold text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
        >
          <Trash2 className="size-3.5" />
          <T>{"Reset Perbandingan"}</T>
        </button>
      </div>

      <TabelPerbandinganProduk
        items={items}
        onHapusItem={onHapusItem}
        onTambahKeranjang={onTambahKeranjang}
      />
    </div>
  );
}

interface TabTerakhirDilihatProps {
  readonly items: ItemTerakhirDilihat[];
  readonly onKosongkan: () => void;
}

export function TabTerakhirDilihat({
  items,
  onKosongkan,
}: TabTerakhirDilihatProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-16 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
          <Clock className="size-7" />
        </div>
        <h2 className="mt-4 text-base font-black uppercase text-[#171717]">
          <T>{"Belum Ada Riwayat Produk Dilihat"}</T>
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-[#737373]">
          <T>
            {
              "Produk yang Anda kunjungi halamannya akan muncul otomatis di sini agar mudah ditemukan kembali."
            }
          </T>
        </p>
        <Link
          href="/produk"
          className="mt-5 inline-flex items-center gap-2 rounded-none bg-[#FFD400] px-5 py-2.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
        >
          <span>
            <T>{"Jelajahi Katalog"}</T>
          </span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-base font-black uppercase tracking-wide text-[#171717]">
              <T>{"Terakhir Dilihat"}</T>
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#737373]">
            {items.length}
            <T>{" produk terakhir yang pernah Anda buka"}</T>
          </p>
        </div>

        <button
          type="button"
          onClick={onKosongkan}
          className="inline-flex items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-white px-3.5 py-2 text-xs font-bold text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
        >
          <Trash2 className="size-3.5" />
          <T>{"Bersihkan Riwayat"}</T>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const hrefProduk = `/produk/${encodeURIComponent(item.slug)}`;
          return (
            <article
              key={item.id}
              className="group flex flex-col justify-between rounded-none border border-[#E5E7EB] bg-white transition hover:border-[#171717]"
            >
              <Link href={hrefProduk} className="block">
                <div className="relative aspect-square overflow-hidden border-b border-[#F1F3F5] bg-[#F9FAFB]">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      unoptimized
                      className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#C6CAD2]">
                      <Camera size={48} strokeWidth={1.1} />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 p-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A7D00]">
                    {item.categoryName}
                  </p>
                  <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-black uppercase leading-snug text-[#171717] group-hover:underline">
                    {item.name}
                  </h3>
                  <p className="text-base font-black text-[#171717]">
                    {formatRupiah(item.price)}
                  </p>
                </div>
              </Link>

              <div className="p-3.5 pt-0">
                <Link
                  href={hrefProduk}
                  className="flex h-9 w-full items-center justify-center rounded-none bg-[#FFD400] text-[11px] font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00]"
                >
                  <T>{"Lihat Produk"}</T>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
