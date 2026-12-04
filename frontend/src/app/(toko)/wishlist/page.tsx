"use client";

import Image from "next/image";
import Link from "next/link";

import { ArrowRight, Camera, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import { useWishlistStore } from "@/features/wishlist/wishlist.store";
import { formatRupiah } from "@/lib/format-rupiah";

/**
 * Halaman Wishlist ZUGOCAM yang dapat diakses oleh tamu maupun pengguna login.
 * Memasukkan item dari wishlist ke keranjang tetap mewajibkan login.
 */
export default function HalamanWishlist() {
  const {
    wishlistItems,
    wishlistHydrated,
    isAuthenticated,
    tambahKeKeranjang,
  } = useAksiBelanja();

  const hapusItem = useWishlistStore((state) => state.hapusItem);
  const kosongkanWishlist = useWishlistStore(
    (state) => state.kosongkanWishlist,
  );

  return (
    <div className="w-full bg-[#F4F5F7] pb-16">
      <section className="border-b-4 border-[#FFD400] bg-[#171717] px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs text-gray-400"
          >
            <Link href="/" className="transition-colors hover:text-[#FFD400]">
              Beranda
            </Link>
            <span>/</span>
            <span className="font-semibold text-gray-200">Wishlist</span>
          </nav>

          <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#FFD400]">
            ZUGOCAM WISHLIST
          </p>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Produk <span className="text-[#FFD400]">Favoritmu</span>
          </h1>

          <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            Simpan kamera, lensa, atau aksesoris incaranmu di sini tanpa perlu
            login. Saat siap belanja, masuk ke akunmu untuk memindahkannya ke
            keranjang.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pt-8">
        {!wishlistHydrated ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl border border-gray-200/80 bg-white"
              />
            ))}
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center shadow-2xs">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-[#FEF9C3] text-[#171717]">
              <Heart className="size-8" />
            </div>

            <h2 className="mt-5 text-lg font-black text-[#171717]">
              Wishlist masih kosong
            </h2>

            <p className="mt-2 max-w-md text-xs leading-relaxed text-gray-500">
              Tekan ikon hati pada produk mana saja untuk menyimpannya di sini
              meski kamu belum login.
            </p>

            <Link
              href="/produk"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FFD400] px-6 py-3 text-xs font-extrabold text-[#171717] transition-colors hover:bg-[#E9BD00]"
            >
              <span>Jelajahi Katalog</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs">
              <p className="text-xs font-semibold text-gray-600">
                Menampilkan{" "}
                <strong className="text-[#171717]">
                  {wishlistItems.length}
                </strong>{" "}
                produk tersimpan
                {!isAuthenticated && (
                  <span className="ml-1.5 text-gray-400">
                    (Tersimpan lokal di browser ini)
                  </span>
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  kosongkanWishlist();
                  toast("Wishlist dikosongkan.");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3.5 py-1.5 text-xs font-bold text-gray-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="size-3.5" />
                Kosongkan Wishlist
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {wishlistItems.map((item) => {
                const hrefProduk = `/produk/${encodeURIComponent(item.slug)}`;
                const stokAda = item.stock > 0;

                return (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs transition-all hover:border-[#FFD400] hover:shadow-md"
                  >
                    <Link href={hrefProduk} className="block">
                      <div className="relative aspect-4/3 overflow-hidden bg-[#F4F5F7]">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            unoptimized
                            className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#C6CAD2]">
                            <Camera size={64} strokeWidth={1} />
                          </div>
                        )}
                      </div>

                      <div className="p-4 pb-2">
                        <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-[#A48600]">
                          <span className="truncate">
                            {item.categoryName ?? "ZUGOCAM"}
                          </span>
                          {item.brand && (
                            <span className="truncate text-gray-400">
                              {item.brand}
                            </span>
                          )}
                        </div>

                        <h2 className="mt-2 line-clamp-2 min-h-10 text-sm font-extrabold leading-snug text-[#171717] transition-colors group-hover:text-[#C99700]">
                          {item.name}
                        </h2>

                        <p className="mt-2 text-base font-black text-[#171717]">
                          {formatRupiah(item.price)}
                        </p>
                      </div>
                    </Link>

                    <div className="flex items-center gap-2 p-4 pt-2">
                      <button
                        type="button"
                        disabled={!stokAda}
                        onClick={() => tambahKeKeranjang(item, 1)}
                        className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-extrabold transition-colors ${
                          stokAda
                            ? "bg-[#FFD400] text-[#171717] hover:bg-[#E9BD00]"
                            : "cursor-not-allowed bg-gray-100 text-gray-400"
                        }`}
                      >
                        <ShoppingBag className="size-3.5" />
                        <span>{stokAda ? "+ Keranjang" : "Habis"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          hapusItem(item.id);
                          toast(`${item.name} dihapus dari wishlist.`);
                        }}
                        aria-label={`Hapus ${item.name} dari wishlist`}
                        className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
