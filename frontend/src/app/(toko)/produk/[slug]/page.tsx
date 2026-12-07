"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  ArrowLeft,
  Camera,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import { toast } from "sonner";

import { toProdukKeranjang } from "@/features/keranjang/keranjang.utils";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import { useDetailProduk } from "@/features/produk/produk.hooks";
import { useTerakhirDilihatStore } from "@/features/produk/terakhir-dilihat.store";

import { formatRupiah } from "@/lib/format-rupiah";

import { GaleriProduk } from "@/components/produk/galeri-produk";
import { InformasiStok } from "@/components/produk/informasi-stok";
import { SpesifikasiProduk } from "@/components/produk/spesifikasi-produk";

export default function DetailProdukPage() {
  const params = useParams<{ slug: string }>();
  const [kuantitas, setKuantitas] = useState(1);

  const { data, isLoading, isError, refetch } = useDetailProduk(params.slug);
  const { isInWishlist, toggleWishlist, tambahKeKeranjang } = useAksiBelanja();

  const produkDetail = data?.data.product;

  useEffect(() => {
    if (!produkDetail) return;

    void Promise.resolve(useTerakhirDilihatStore.persist.rehydrate()).then(
      () => {
        useTerakhirDilihatStore.getState().catatProduk(produkDetail);
      },
    );
  }, [produkDetail]);

  if (isLoading) {
    return (
      <div className="container-zugocam grid gap-8 py-16 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-[#F4F5F7]" />

        <div className="space-y-5">
          <div className="h-5 w-32 animate-pulse rounded bg-[#F4F5F7]" />
          <div className="h-10 w-full animate-pulse rounded bg-[#F4F5F7]" />
          <div className="h-8 w-48 animate-pulse rounded bg-[#F4F5F7]" />
          <div className="h-24 animate-pulse rounded bg-[#F4F5F7]" />
        </div>
      </div>
    );
  }

  if (isError || !data?.data.product) {
    return (
      <div className="container-zugocam py-24 text-center">
        <Camera size={55} className="mx-auto text-[#B5BAC4]" />

        <h1 className="mt-5 text-2xl font-black text-[#171717]">
          Produk tidak ditemukan
        </h1>

        <p className="mt-3 text-sm text-[#737987]">
          Produk mungkin telah dihapus atau sedang tidak tersedia.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-xl bg-[#171717] px-5 py-3 text-sm font-bold text-white"
          >
            Coba Lagi
          </button>

          <Link
            href="/produk"
            className="rounded-xl bg-[#FFD400] px-5 py-3 text-sm font-bold text-[#171717]"
          >
            Katalog Produk
          </Link>
        </div>
      </div>
    );
  }

  const produk = data.data.product;
  const produkPayload = toProdukKeranjang(produk);
  const disukai = isInWishlist(produk.id);
  const stokTersedia = produk.stock > 0;
  const maxQty = Math.max(1, Math.min(produk.stock, 99));
  const qtyAktif = Math.min(kuantitas, maxQty);

  return (
    <div className="container-zugocam py-10 md:py-16">
      <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-[#858B96]">
        <Link href="/" className="hover:text-[#171717]">
          Beranda
        </Link>

        <span>/</span>

        <Link href="/produk" className="hover:text-[#171717]">
          Produk
        </Link>

        <span>/</span>

        <span className="max-w-52 truncate font-semibold text-[#171717]">
          {produk.name}
        </span>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <GaleriProduk
          nama={produk.name}
          imageUrl={produk.imageUrl}
          gallery={produk.gallery}
        />

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[#FFF5B8] px-4 py-2 text-xs font-black uppercase tracking-wide text-[#806500]">
              {produk.category.name}
            </span>

            {produk.isFeatured && (
              <span className="rounded-full bg-[#171717] px-4 py-2 text-xs font-bold text-[#FFD400]">
                Produk Pilihan
              </span>
            )}
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#858B96]">
            {produk.brand ?? "ZUGOCAM Collection"}
          </p>

          <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight text-[#171717] md:text-4xl">
            {produk.name}
          </h1>

          <p className="mt-4 text-xs text-[#858B96]">SKU: {produk.sku}</p>

          <div className="my-7 border-t border-[#E5E7EB]" />

          <p className="text-xs font-semibold uppercase tracking-wider text-[#858B96]">
            Harga Produk
          </p>

          <p className="mt-2 text-4xl font-black tracking-tight text-[#171717]">
            {formatRupiah(produk.price)}
          </p>

          <div className="mt-6">
            <InformasiStok stock={produk.stock} />
          </div>

          <p className="mt-6 text-sm leading-8 text-[#737987]">
            {produk.description ?? "Informasi deskripsi produk belum tersedia."}
          </p>

          <div className="mt-8 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              {stokTersedia && (
                <div className="inline-flex h-13 items-center rounded-xl border border-[#E5E7EB] bg-white px-2">
                  <button
                    type="button"
                    onClick={() =>
                      setKuantitas((prev) => Math.max(1, prev - 1))
                    }
                    disabled={qtyAktif <= 1}
                    aria-label="Kurangi jumlah"
                    className="flex size-9 items-center justify-center rounded-lg text-[#171717] transition-colors hover:bg-[#F4F5F7] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="min-w-10 text-center text-sm font-extrabold tabular-nums text-[#171717]">
                    {qtyAktif}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setKuantitas((prev) => Math.min(maxQty, prev + 1))
                    }
                    disabled={qtyAktif >= maxQty}
                    aria-label="Tambah jumlah"
                    className="flex size-9 items-center justify-center rounded-lg text-[#171717] transition-colors hover:bg-[#F4F5F7] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={!stokTersedia}
                onClick={() => tambahKeKeranjang(produkPayload, qtyAktif)}
                className={`inline-flex min-h-13 flex-1 items-center justify-center gap-2.5 rounded-xl px-6 text-sm font-extrabold transition-colors ${
                  stokTersedia
                    ? "bg-[#FFD400] text-[#171717] hover:bg-[#E9BD00]"
                    : "cursor-not-allowed bg-gray-200 text-gray-500"
                }`}
              >
                <ShoppingBag size={18} />
                <span>
                  {stokTersedia ? "Tambah ke Keranjang" : "Stok Habis"}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  toggleWishlist(produkPayload, produk.category.name)
                }
                aria-pressed={disukai}
                className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border px-5 text-xs font-extrabold transition-colors ${
                  disukai
                    ? "border-[#FFD400] bg-[#FEF9C3] text-[#171717]"
                    : "border-[#E5E7EB] bg-white text-[#171717] hover:border-[#FFD400]"
                }`}
              >
                <Heart
                  size={17}
                  className={disukai ? "fill-[#171717]" : undefined}
                />
                <span>
                  {disukai ? "Tersimpan di Wishlist" : "Simpan ke Wishlist"}
                </span>
              </button>

              <Link
                href="/kontak"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] px-5 text-xs font-bold text-[#171717] transition-colors hover:border-[#FFD400]"
              >
                <MessageCircle size={17} />
                Tanya Produk
              </Link>
            </div>
          </div>

          <div className="mt-7 flex items-center gap-3 rounded-xl bg-[#F4F5F7] p-4">
            <ShieldCheck size={22} className="shrink-0 text-[#A48600]" />

            <p className="text-xs leading-6 text-[#737987]">
              Informasi produk dan stok ditampilkan berdasarkan data katalog
              ZUGOCAM.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard
                .writeText(window.location.href)
                .then(() => toast.success("Link produk berhasil disalin."))
                .catch(() => toast.error("Gagal menyalin link."));
            }}
            className="mt-5 text-xs font-bold text-[#927500] hover:underline"
          >
            Salin Link Produk
          </button>
        </div>
      </div>

      <div className="mt-16 border-t border-[#E5E7EB] pt-12">
        <SpesifikasiProduk specifications={produk.specifications} />
      </div>

      <div className="mt-12">
        <Link
          href="/produk"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#737987] hover:text-[#171717]"
        >
          <ArrowLeft size={17} />
          Kembali ke Katalog Produk
        </Link>
      </div>
    </div>
  );
}
