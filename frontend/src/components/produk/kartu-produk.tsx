"use client";

import Image from "next/image";
import Link from "next/link";

import { Camera, Heart, ShoppingBag } from "lucide-react";

import { toProdukKeranjang } from "@/features/keranjang/keranjang.utils";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import type { Produk } from "@/features/produk/produk.types";
import { formatRupiah } from "@/lib/format-rupiah";

interface KartuProdukProps {
  readonly produk: Produk;
}

interface StatusStok {
  readonly label: string;
  readonly className: string;
}

// Menentukan tampilan ketersediaan stok.
function getStatusStok(stock: number): StatusStok {
  if (stock > 5) {
    return {
      label: "Tersedia",
      className: "bg-green-50 text-green-700",
    };
  }

  if (stock > 0) {
    return {
      label: "Tersedia",
      className: "bg-orange-50 text-orange-700",
    };
  }

  return {
    label: "Habis",
    className: "bg-red-50 text-red-700",
  };
}

export function KartuProduk({ produk }: KartuProdukProps) {
  const { isInWishlist, toggleWishlist, tambahKeKeranjang } = useAksiBelanja();

  const statusStok = getStatusStok(produk.stock);
  const produkPayload = toProdukKeranjang(produk);
  const disukai = isInWishlist(produk.id);
  const hrefProduk = `/produk/${encodeURIComponent(produk.slug)}`;

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#FFD400] hover:shadow-xl hover:shadow-black/5">
      <div>
        <div className="relative aspect-4/3 overflow-hidden bg-[#F4F5F7]">
          <Link
            href={hrefProduk}
            aria-label={`Lihat ${produk.name}`}
            className="block size-full"
          >
            {produk.imageUrl ? (
              <Image
                src={produk.imageUrl}
                alt={produk.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                unoptimized
                className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div
                className="flex h-full items-center justify-center"
                aria-label="Gambar produk belum tersedia"
                role="img"
              >
                <Camera size={76} strokeWidth={1} className="text-[#C6CAD2]" />
              </div>
            )}
          </Link>

          {produk.isFeatured && (
            <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#FFD400] px-3 py-1 text-[10px] font-black uppercase tracking-wide text-[#171717]">
              Pilihan
            </span>
          )}

          <button
            type="button"
            onClick={() => toggleWishlist(produkPayload, produk.category.name)}
            aria-label={
              disukai
                ? `Hapus ${produk.name} dari wishlist`
                : `Simpan ${produk.name} ke wishlist`
            }
            aria-pressed={disukai}
            className={`absolute right-3 top-3 flex size-9 items-center justify-center rounded-full shadow-sm transition-all ${
              disukai
                ? "bg-[#FFD400] text-[#171717]"
                : "bg-white/95 text-[#171717] hover:bg-[#FFD400]"
            }`}
          >
            <Heart
              size={16}
              className={disukai ? "fill-[#171717]" : undefined}
            />
          </button>
        </div>

        <Link href={hrefProduk} className="block p-5 pb-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-bold uppercase tracking-wider text-[#A48600]">
              {produk.category.name}
            </span>

            {produk.brand && (
              <span className="truncate text-xs text-[#858B96]">
                {produk.brand}
              </span>
            )}
          </div>

          <h3 className="mt-3 line-clamp-2 min-h-12 text-base font-bold leading-6 text-[#171717] transition-colors group-hover:text-[#927500]">
            {produk.name}
          </h3>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4">
            <div className="min-w-0">
              <p className="text-xs text-[#858B96]">Harga produk</p>

              <p className="mt-1 truncate text-lg font-black tracking-tight text-[#171717]">
                {formatRupiah(produk.price)}
              </p>
            </div>

            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStok.className}`}
            >
              {statusStok.label}
            </span>
          </div>
        </Link>
      </div>

      <div className="px-5 pb-5 pt-1">
        <button
          type="button"
          disabled={produk.stock < 1}
          onClick={() => tambahKeKeranjang(produkPayload, 1)}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors ${
            produk.stock > 0
              ? "bg-[#171717] text-white hover:bg-[#FFD400] hover:text-[#171717]"
              : "cursor-not-allowed bg-gray-100 text-gray-400"
          }`}
        >
          <ShoppingBag size={14} />
          <span>{produk.stock > 0 ? "Tambah ke Keranjang" : "Stok Habis"}</span>
        </button>
      </div>
    </article>
  );
}
