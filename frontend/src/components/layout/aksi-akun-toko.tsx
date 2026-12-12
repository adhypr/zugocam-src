"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";

import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { hitungJumlahItem } from "@/features/keranjang/keranjang.utils";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";

/**
 * Tombol akun, wishlist (guest & login), dan keranjang (login-only badge) di header toko.
 */
export function AksiAkunToko() {
  const { t } = useBahasa();

  const { user, isAuthenticated, wishlistItems, keranjangItems } =
    useAksiBelanja();

  const jumlahWishlist = wishlistItems.length;
  const jumlahKeranjang = isAuthenticated
    ? hitungJumlahItem(keranjangItems)
    : 0;
  const namaDepan = user?.name?.trim().split(/\s+/)[0] || "Akun Saya";

  return (
    <div className="flex items-center justify-end gap-1 sm:gap-5">
      <Link
        href={isAuthenticated ? "/akun" : "/masuk"}
        className="group flex min-h-11 w-11 shrink-0 flex-col sm:w-auto items-center justify-center gap-1 sm:flex-row sm:gap-2"
        aria-label={t(isAuthenticated ? "Halaman akun" : "Masuk ke akun")}
      >
        <span className="flex size-9 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] transition-colors group-hover:border-[#FFD400] group-hover:bg-[#FFF5B8]">
          <IkonZugocam nama="profil" ukuran={32} />
        </span>

        <span className="flex min-w-0 flex-col text-center text-[10px] leading-tight sm:text-left sm:text-[11px]">
          <span className="hidden text-[#737987] sm:block">
            <T>{"Akun"}</T>
          </span>
          <span className="max-w-11 truncate font-bold sm:max-w-22 text-[#171717]">
            {isAuthenticated ? namaDepan : <T>{"Masuk"}</T>}
          </span>
        </span>
      </Link>

      <Link
        href="/wishlist"
        className="group flex min-h-11 w-11 shrink-0 flex-col sm:w-auto items-center justify-center gap-1 sm:flex-row sm:gap-2"
        aria-label="Wishlist"
      >
        <span className="relative flex size-9 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] transition-colors group-hover:border-[#FFD400] group-hover:bg-[#FFF5B8]">
          <IkonZugocam nama="favorit" ukuran={32} />
          {jumlahWishlist > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-none bg-[#FFD400] px-1 text-[10px] font-black text-[#171717]">
              {jumlahWishlist > 99 ? "99+" : jumlahWishlist}
            </span>
          )}
        </span>

        <span className="flex min-w-0 flex-col text-center text-[10px] leading-tight sm:text-left sm:text-[11px]">
          <span className="hidden text-[#737987] sm:block">
            <T>{"Favorit"}</T>
          </span>
          <span className="font-bold text-[#171717]">Wishlist</span>
        </span>
      </Link>

      <Link
        href="/keranjang"
        className="group flex min-h-11 w-11 shrink-0 flex-col sm:w-auto items-center justify-center gap-1 sm:flex-row sm:gap-2"
        aria-label={t("Keranjang belanja")}
      >
        <span className="relative flex size-9 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] transition-colors group-hover:border-[#FFD400] group-hover:bg-[#FFF5B8]">
          <IkonZugocam nama="keranjang" ukuran={32} />
          {jumlahKeranjang > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-none bg-[#171717] px-1 text-[10px] font-black text-[#FFD400]">
              {jumlahKeranjang > 99 ? "99+" : jumlahKeranjang}
            </span>
          )}
        </span>

        <span className="flex min-w-0 flex-col text-center text-[10px] leading-tight sm:text-left sm:text-[11px]">
          <span className="hidden text-[#737987] sm:block">
            <T>{"Belanja"}</T>
          </span>
          <span className="font-bold text-[#171717]">
            <T>{"Keranjang"}</T>
          </span>
        </span>
      </Link>
    </div>
  );
}
