"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  ArrowRight,
  Camera,
  Heart,
  LockKeyhole,
  ShoppingBag,
  X,
} from "lucide-react";

import { usePromptMasukStore } from "@/features/keranjang/prompt-masuk.store";
import { formatRupiah } from "@/lib/format-rupiah";

/**
 * Modal prompt login saat pengunjung tamu mencoba menambahkan produk ke keranjang.
 */
export function ModalPromptMasuk() {
  const { t } = useBahasa();

  const pathname = usePathname();
  const isOpen = usePromptMasukStore((state) => state.isOpen);
  const pendingItem = usePromptMasukStore((state) => state.pendingItem);
  const tutupPromptMasuk = usePromptMasukStore(
    (state) => state.tutupPromptMasuk,
  );

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        tutupPromptMasuk();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, tutupPromptMasuk]);

  if (!isOpen) {
    return null;
  }

  const nextUrl = encodeURIComponent(pathname || "/");
  const produk = pendingItem?.produk;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-masuk-judul"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/60 p-4 backdrop-blur-xs"
      onClick={tutupPromptMasuk}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={tutupPromptMasuk}
          aria-label={t("Tutup dialog login")}
          className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-[#171717]"
        >
          <X className="size-4" />
        </button>

        <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-[#FFD400] text-[#171717]">
          <LockKeyhole className="size-6" />
        </div>

        <h2
          id="prompt-masuk-judul"
          className="text-lg font-black text-[#171717]"
        >
          <T>{"Masuk untuk menambahkan ke keranjang"}</T>
        </h2>

        <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
          <T>
            {
              "Untuk menambahkan barang ke keranjang dan melanjutkan checkout, silakan masuk ke akun ZUGOCAM terlebih dahulu. Setelah masuk, produk ini otomatis masuk ke keranjangmu."
            }
          </T>
        </p>

        {produk && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-[#F4F5F7] p-3">
            <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white">
              {produk.imageUrl ? (
                <Image
                  src={produk.imageUrl}
                  alt={produk.name}
                  fill
                  sizes="56px"
                  unoptimized
                  className="object-contain p-1.5"
                />
              ) : (
                <Camera className="size-6 text-gray-300" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-xs font-extrabold text-[#171717]">
                {produk.name}
              </p>
              <p className="mt-0.5 text-xs font-black text-[#C99700]">
                {formatRupiah(produk.price)}
              </p>
              {pendingItem && pendingItem.quantity > 1 && (
                <p className="mt-0.5 text-[10px] font-semibold text-gray-500">
                  <T>{"Jumlah: "}</T>
                  {pendingItem.quantity} unit
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-5 space-y-2.5">
          <Link
            href={`/masuk?next=${nextUrl}`}
            onClick={tutupPromptMasuk}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFD400] px-5 py-3 text-xs font-extrabold text-[#171717] shadow-xs transition-colors hover:bg-[#E9BD00]"
          >
            <ShoppingBag className="size-4" />
            <span>
              <T>{"Masuk ke Akun"}</T>
            </span>
            <ArrowRight className="size-3.5" />
          </Link>

          <Link
            href={`/daftar?next=${nextUrl}`}
            onClick={tutupPromptMasuk}
            className="flex w-full items-center justify-center rounded-full border border-gray-200 bg-white px-5 py-2.5 text-xs font-bold text-[#171717] transition-colors hover:bg-gray-50"
          >
            <T>{"Belum punya akun? Daftar Sekarang"}</T>
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
          <Heart className="size-3.5 text-[#C99700]" />
          <span>
            <T>{"Ingin simpan dulu? Kamu tetap bisa simpan ke"}</T>
            <T> </T>
            <Link
              href="/wishlist"
              onClick={tutupPromptMasuk}
              className="font-bold text-[#171717] underline"
            >
              Wishlist
            </Link>
            <T> </T>
            <T>{"tanpa login."}</T>
          </span>
        </div>
      </div>
    </div>
  );
}
