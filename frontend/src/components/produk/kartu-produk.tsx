"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Camera, Heart, ShieldCheck, ShoppingCart, Zap } from "lucide-react";

import { toProdukKeranjang } from "@/features/keranjang/keranjang.utils";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import { usePerbandinganStore } from "@/features/perbandingan/perbandingan.store";
import type { Produk } from "@/features/produk/produk.types";
import { formatRupiah } from "@/lib/format-rupiah";

interface KartuProdukProps {
  readonly produk: Produk;
  readonly tampilan?: "grid" | "list";
}

interface StatusStok {
  readonly label: string;
  readonly dotClass: string;
  readonly textClass: string;
}

function getStatusStok(stock: number): StatusStok {
  if (stock > 5) {
    return {
      label: "Tersedia",
      dotClass: "bg-emerald-500",
      textClass: "text-emerald-700",
    };
  }

  if (stock > 0) {
    return {
      label: `Stok Terbatas (${stock})`,
      dotClass: "bg-orange-500",
      textClass: "text-orange-700",
    };
  }

  return {
    label: "Stok Habis",
    dotClass: "bg-red-500",
    textClass: "text-red-600",
  };
}

function isProdukBaru(createdAt: string): boolean {
  const waktu = new Date(createdAt).getTime();
  if (Number.isNaN(waktu)) return false;

  const selisihHari = (Date.now() - waktu) / (1000 * 60 * 60 * 24);
  return selisihHari <= 30;
}

export function KartuProduk({ produk, tampilan = "grid" }: KartuProdukProps) {
  const { t } = useBahasa();

  const router = useRouter();
  const { isInWishlist, toggleWishlist, tambahKeKeranjang } = useAksiBelanja();
  const bandingkanItems = usePerbandinganStore((state) => state.items);
  const toggleBandingkan = usePerbandinganStore((state) => state.toggleProduk);

  const statusStok = getStatusStok(produk.stock);
  const produkPayload = toProdukKeranjang(produk);
  const disukai = isInWishlist(produk.id);
  const dipilihBandingkan = bandingkanItems.some(
    (item) => item.id === produk.id,
  );
  const hrefProduk = `/produk/${encodeURIComponent(produk.slug)}`;
  const baru = isProdukBaru(produk.createdAt);
  const isList = tampilan === "list";

  function handleBeliSekarang() {
    const berhasil = tambahKeKeranjang(produkPayload, 1);
    if (berhasil) {
      router.push("/checkout");
    }
  }

  const areaGambar = (
    <div
      className={
        isList
          ? "relative aspect-4/3 w-full shrink-0 overflow-hidden bg-[#F7F8FA] sm:w-52"
          : "relative aspect-4/3 overflow-hidden bg-[#F7F8FA]"
      }
    >
      <Link
        href={hrefProduk}
        aria-label={t(`Lihat ${produk.name}`)}
        className="block size-full"
      >
        {produk.imageUrl ? (
          <Image
            src={produk.imageUrl}
            alt={produk.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            unoptimized
            className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full items-center justify-center"
            aria-label={t("Gambar produk belum tersedia")}
            role="img"
          >
            <Camera size={60} strokeWidth={1.1} className="text-[#C6CAD2]" />
          </div>
        )}
      </Link>

      {/* Badge Kiri Atas (Tanpa Pre-Order) */}
      {produk.isFeatured ? (
        <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-none bg-[#171717] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#FFD400]">
          <T>{"UNGGULAN"}</T>
        </span>
      ) : baru ? (
        <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-none bg-[#FFD400] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#171717]">
          NEW
        </span>
      ) : null}

      {/* Tombol Wishlist */}
      <button
        type="button"
        onClick={() => toggleWishlist(produkPayload, produk.category.name)}
        aria-label={t(
          disukai
            ? `Hapus ${produk.name} dari wishlist`
            : `Simpan ${produk.name} ke wishlist`,
        )}
        aria-pressed={disukai}
        className={`absolute right-1 top-1 flex size-10 sm:right-2.5 sm:top-2.5 sm:size-8 items-center justify-center rounded-none border shadow-2xs transition-all ${
          disukai
            ? "border-[#FFD400] bg-[#FFD400] text-[#171717]"
            : "border-[#E5E7EB] bg-white/95 text-[#171717] hover:border-[#FFD400] hover:bg-[#FFF5B8]"
        }`}
      >
        <Heart size={15} className={disukai ? "fill-[#171717]" : undefined} />
      </button>
    </div>
  );

  const areaAksi = (
    <div
      className={
        isList
          ? "flex shrink-0 flex-col justify-center gap-1.5 border-t border-[#F1F3F5] p-3.5 sm:w-52 sm:border-l sm:border-t-0"
          : "space-y-2 px-2 pb-3 pt-1 sm:px-3.5"
      }
    >
      <button
        type="button"
        disabled={produk.stock < 1}
        onClick={handleBeliSekarang}
        className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-none text-[11px] font-black uppercase tracking-wide transition-colors ${
          produk.stock > 0
            ? "bg-[#FFD400] text-[#171717] hover:bg-[#E9BD00]"
            : "cursor-not-allowed bg-gray-100 text-gray-400"
        }`}
      >
        <Zap size={13} />
        <span>
          <T>{produk.stock > 0 ? "Beli Sekarang" : "Stok Habis"}</T>
        </span>
      </button>

      <button
        type="button"
        disabled={produk.stock < 1}
        onClick={() => tambahKeKeranjang(produkPayload, 1)}
        className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-none border text-[11px] font-bold uppercase tracking-wide transition-colors ${
          produk.stock > 0
            ? "border-[#D1D5DB] bg-white text-[#171717] hover:border-[#171717] hover:bg-[#171717] hover:text-white"
            : "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-400"
        }`}
      >
        <ShoppingCart size={13} />
        <span>
          <span className="sm:hidden">
            <T>{"Keranjang"}</T>
          </span>
          <span className="hidden sm:inline">
            <T>{"Tambah ke Keranjang"}</T>
          </span>
        </span>
      </button>

      <label className="flex min-h-9 cursor-pointer items-center justify-center gap-1.5 border-t border-[#F1F3F5] pt-2 text-[11px] font-semibold text-[#525866] select-none hover:text-[#171717]">
        <input
          type="checkbox"
          checked={dipilihBandingkan}
          onChange={() => toggleBandingkan(produk)}
          className="size-3.5 cursor-pointer accent-[#171717]"
        />
        <span>
          <T>{"Bandingkan"}</T>
        </span>
      </label>
    </div>
  );

  if (isList) {
    return (
      <article className="group flex flex-col overflow-hidden rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717] sm:flex-row">
        {areaGambar}

        <Link
          href={hrefProduk}
          className="flex min-w-0 flex-1 flex-col justify-between p-4"
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="truncate text-[10px] font-extrabold uppercase tracking-wider text-[#858B96]">
                {produk.category.name}
              </span>
              {produk.brand && (
                <>
                  <span className="text-[#D1D5DB]">•</span>
                  <span className="truncate text-[10px] font-bold uppercase text-[#737987]">
                    {produk.brand}
                  </span>
                </>
              )}
            </div>

            <h3 className="mt-1.5 text-sm font-extrabold text-[#171717] transition-colors group-hover:text-[#927500] sm:text-base">
              {produk.name}
            </h3>

            {produk.description && (
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#525866]">
                {produk.description}
              </p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-lg font-black tracking-tight text-[#171717]">
                {formatRupiah(produk.price)}
              </p>
              <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 text-[#737987]">
                  <ShieldCheck size={13} className="text-[#D6AC00]" />
                  <T>{"Original & Garansi Resmi"}</T>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span
                className={`size-2 shrink-0 rounded-none ${statusStok.dotClass}`}
              />
              <span className={`text-[11px] font-bold ${statusStok.textClass}`}>
                <T>{statusStok.label}</T>
              </span>
            </div>
          </div>
        </Link>

        {areaAksi}
      </article>
    );
  }

  return (
    <article className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717]">
      <div>
        {areaGambar}

        <Link
          href={hrefProduk}
          className="block min-w-0 px-2 pb-2 pt-3 sm:px-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[10px] font-extrabold uppercase tracking-wider text-[#858B96]">
              {produk.category.name}
            </span>

            {produk.brand && (
              <span className="truncate text-[10px] font-bold text-[#737987]">
                {produk.brand}
              </span>
            )}
          </div>

          <h3 className="mt-1 line-clamp-2 min-h-10 text-xs font-extrabold leading-5 text-[#171717] transition-colors group-hover:text-[#927500] sm:text-[13px]">
            {produk.name}
          </h3>

          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-[#737987]">
            <ShieldCheck size={13} className="shrink-0 text-[#D6AC00]" />
            <span className="truncate">
              <T>{"Original & Garansi Resmi"}</T>
            </span>
          </div>

          <p className="mt-2 break-words text-sm sm:text-base font-black tracking-tight text-[#171717]">
            {formatRupiah(produk.price)}
          </p>

          <div className="mt-1 flex items-center gap-1.5">
            <span
              className={`size-2 shrink-0 rounded-none ${statusStok.dotClass}`}
            />
            <span className={`text-[11px] font-bold ${statusStok.textClass}`}>
              <T>{statusStok.label}</T>
            </span>
          </div>
        </Link>
      </div>

      {areaAksi}
    </article>
  );
}
