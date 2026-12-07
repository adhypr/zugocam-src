"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Camera,
  Clock,
  ShoppingCart,
  Trash2,
} from "lucide-react";

import { toProdukKeranjang } from "@/features/keranjang/keranjang.utils";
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
          <ArrowLeftRight className="size-7" />
        </div>
        <h2 className="mt-4 text-base font-black uppercase text-[#171717]">
          Belum Ada Produk Dibandingkan
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-[#737373]">
          Centang opsi &ldquo;Bandingkan&rdquo; pada kartu produk di halaman
          katalog untuk melihat perbandingan spesifikasi kamera &amp; lensa
          secara berdampingan.
        </p>
        <Link
          href="/produk"
          className="mt-5 inline-flex items-center gap-2 rounded-none bg-[#FFD400] px-5 py-2.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
        >
          <span>Jelajahi Katalog</span>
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
              Perbandingan Produk
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#737373]">
            Menampilkan {items.length} produk yang sedang dibandingkan (maks. 4)
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-white px-3.5 py-2 text-xs font-bold text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
        >
          <Trash2 className="size-3.5" />
          Reset Perbandingan
        </button>
      </div>

      <div className="overflow-x-auto rounded-none border border-[#E5E7EB] bg-white">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
              <th className="w-40 border-r border-[#E5E7EB] px-4 py-3 font-black uppercase tracking-wider text-[#525252]">
                Atribut
              </th>
              {items.map((item) => (
                <th
                  key={item.id}
                  className="min-w-48 border-r border-[#E5E7EB] px-4 py-3 align-top last:border-r-0"
                >
                  <div className="relative mb-2.5 flex h-28 items-center justify-center border border-[#E5E7EB] bg-white p-2">
                    <button
                      type="button"
                      onClick={() => onHapusItem(item.id)}
                      aria-label={`Hapus ${item.name} dari perbandingan`}
                      className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] hover:border-red-300 hover:text-red-600"
                    >
                      <Trash2 className="size-3" />
                    </button>
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        width={96}
                        height={96}
                        unoptimized
                        className="h-24 w-auto object-contain"
                      />
                    ) : (
                      <Camera size={32} className="text-[#C6CAD2]" />
                    )}
                  </div>
                  <Link
                    href={`/produk/${encodeURIComponent(item.slug)}`}
                    className="line-clamp-2 text-xs font-black uppercase text-[#171717] hover:underline"
                  >
                    {item.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            <tr>
              <td className="border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5 font-bold text-[#525252]">
                Harga
              </td>
              {items.map((item) => (
                <td
                  key={item.id}
                  className="border-r border-[#E5E7EB] px-4 py-2.5 text-sm font-black text-[#171717] last:border-r-0"
                >
                  {formatRupiah(item.price)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5 font-bold text-[#525252]">
                Kategori
              </td>
              {items.map((item) => (
                <td
                  key={item.id}
                  className="border-r border-[#E5E7EB] px-4 py-2.5 font-semibold text-[#171717] last:border-r-0"
                >
                  {item.category.name}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5 font-bold text-[#525252]">
                Brand
              </td>
              {items.map((item) => (
                <td
                  key={item.id}
                  className="border-r border-[#E5E7EB] px-4 py-2.5 text-[#171717] last:border-r-0"
                >
                  {item.brand ?? "-"}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5 font-bold text-[#525252]">
                SKU
              </td>
              {items.map((item) => (
                <td
                  key={item.id}
                  className="border-r border-[#E5E7EB] px-4 py-2.5 font-mono text-[#525252] last:border-r-0"
                >
                  {item.sku}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5 font-bold text-[#525252]">
                Stok
              </td>
              {items.map((item) => (
                <td
                  key={item.id}
                  className="border-r border-[#E5E7EB] px-4 py-2.5 font-bold last:border-r-0"
                >
                  {item.stock > 0 ? (
                    <span className="text-emerald-700">
                      Tersedia ({item.stock})
                    </span>
                  ) : (
                    <span className="text-red-600">Stok Habis</span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 font-bold text-[#525252]">
                Aksi
              </td>
              {items.map((item) => (
                <td
                  key={item.id}
                  className="border-r border-[#E5E7EB] px-4 py-3 last:border-r-0"
                >
                  <button
                    type="button"
                    disabled={item.stock < 1}
                    onClick={() => onTambahKeranjang(toProdukKeranjang(item))}
                    className="flex h-8 w-full items-center justify-center gap-1.5 rounded-none bg-[#FFD400] px-3 text-[11px] font-black uppercase text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ShoppingCart className="size-3.5" />
                    Tambah ke Keranjang
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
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
          Belum Ada Riwayat Produk Dilihat
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-[#737373]">
          Produk yang Anda kunjungi halamannya akan muncul otomatis di sini agar
          mudah ditemukan kembali.
        </p>
        <Link
          href="/produk"
          className="mt-5 inline-flex items-center gap-2 rounded-none bg-[#FFD400] px-5 py-2.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
        >
          <span>Jelajahi Katalog</span>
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
              Terakhir Dilihat
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#737373]">
            {items.length} produk terakhir yang pernah Anda buka
          </p>
        </div>

        <button
          type="button"
          onClick={onKosongkan}
          className="inline-flex items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-white px-3.5 py-2 text-xs font-bold text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
        >
          <Trash2 className="size-3.5" />
          Bersihkan Riwayat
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
                  Lihat Produk
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
