"use client";

import { getIntlLocale, useBahasa } from "@/i18n/language.store";
import { T } from "@/i18n/text";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Aperture,
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  Gift,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { usePengaturanPublik } from "@/features/pengaturan/pengaturan.hooks";
import { formatRupiah } from "@/lib/format-rupiah";

const KUNCI_DISMISS_POPUP_PROMO = "zugocam-promo-popup-dismissed-v1";

function formatTanggalRingkas(tanggal: string): string {
  const waktu = new Date(tanggal);
  if (Number.isNaN(waktu.getTime())) return "-";
  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(waktu);
}

function hitungSisaHari(endsAt: string): number | null {
  const target = new Date(endsAt).getTime();
  if (Number.isNaN(target)) return null;
  const selisih = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
  return selisih >= 0 ? selisih : 0;
}

/**
 * Popup banner promo terpusat yang muncul saat halaman beranda dibuka
 * apabila diaktifkan di Pengaturan Admin dan terdapat promo aktif.
 */
export function PopupBannerPromo() {
  const { t } = useBahasa();
  const pengaturanQuery = usePengaturanPublik();

  const [dismissedPromoId, setDismissedPromoId] = useState<string | null>(null);
  const [siapTampil, setSiapTampil] = useState(false);
  const [tersalin, setTersalin] = useState(false);

  const pengaturan = pengaturanQuery.data;
  const promo =
    pengaturan && pengaturan.promoPopupEnabled ? pengaturan.promoPopup : null;
  const promoId = promo?.id ?? null;

  useEffect(() => {
    if (!promoId) {
      setSiapTampil(false);
      return;
    }

    try {
      const tersimpan = window.sessionStorage.getItem(
        KUNCI_DISMISS_POPUP_PROMO,
      );
      if (tersimpan === promoId) {
        setDismissedPromoId(promoId);
        setSiapTampil(false);
        return;
      }
    } catch {
      // Abaikan apabila sessionStorage tidak tersedia.
    }

    const timer = window.setTimeout(() => {
      setSiapTampil(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [promoId]);

  const tutupPopup = useCallback(() => {
    if (promoId) {
      setDismissedPromoId(promoId);
      try {
        window.sessionStorage.setItem(KUNCI_DISMISS_POPUP_PROMO, promoId);
      } catch {
        // Abaikan error penyimpanan sesi browser.
      }
    }
    setSiapTampil(false);
  }, [promoId]);

  const sedangTerbuka = Boolean(
    promo && siapTampil && dismissedPromoId !== promo.id,
  );

  useEffect(() => {
    if (!sedangTerbuka) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        tutupPopup();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sedangTerbuka, tutupPopup]);

  if (!promo || !sedangTerbuka) {
    return null;
  }

  const isPersen = promo.discountType === "PERCENTAGE";
  const labelDiskon = isPersen
    ? `DISKON ${Number(promo.discountValue)}%`
    : `POTONGAN ${formatRupiah(promo.discountValue)}`;
  const minBelanja = Number(promo.minPurchase);
  const sisaHari = hitungSisaHari(promo.endsAt);
  const produkTunggal =
    !promo.appliesToAllProducts && promo.applicableProducts.length === 1
      ? promo.applicableProducts[0]
      : undefined;
  const hrefBelanja = produkTunggal
    ? `/produk/${produkTunggal.slug}`
    : "/produk";

  async function salinKodeVoucher(): Promise<void> {
    if (!promo) return;
    try {
      await navigator.clipboard.writeText(promo.code);
      setTersalin(true);
      toast.success(t(`Kode voucher ${promo.code} disalin!`));
      window.setTimeout(() => setTersalin(false), 2000);
    } catch {
      toast.error(t("Gagal menyalin kode. Silakan salin secara manual."));
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="popup-banner-promo-judul"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/75 p-4 backdrop-blur-xs"
      onClick={tutupPopup}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border-2 border-[#171717] bg-white shadow-[8px_8px_0px_0px_#FFD400]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="grid md:grid-cols-12">
          {/* Panel Visual Studio (Kiri / Atas) */}
          <div className="relative flex min-h-52 flex-col justify-between overflow-hidden border-b-2 border-[#171717] bg-[#171717] p-6 text-white md:col-span-5 md:min-h-full md:border-r-2 md:border-b-0">
            {promo.imageUrl ? (
              <>
                <img
                  src={promo.imageUrl}
                  alt={promo.name}
                  className="absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#171717] via-[#171717]/65 to-[#171717]/35" />
              </>
            ) : (
              <>
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,212,0,0.24),transparent_62%)]" />
                <div className="pointer-events-none absolute -right-8 -bottom-8 opacity-12">
                  <Aperture
                    size={165}
                    strokeWidth={1.1}
                    className="text-[#FFD400]"
                  />
                </div>
              </>
            )}

            <div className="relative flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 bg-[#FFD400] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#171717]">
                <Sparkles className="size-3" />
                <span>
                  <T>{"Promo Spesial"}</T>
                </span>
              </span>
            </div>

            <div className="relative mt-6 space-y-2.5">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-neutral-300">
                <T>{"Penawaran Terbatas"}</T>
              </p>
              <p className="text-3xl leading-none font-black uppercase tracking-tight text-[#FFD400] sm:text-4xl">
                <T>{labelDiskon}</T>
              </p>

              {promo.maxDiscount && Number(promo.maxDiscount) > 0 && (
                <p className="text-xs font-semibold text-neutral-200">
                  <T>{"Maks. Potongan:"}</T>{" "}
                  <span className="font-black text-white">
                    {formatRupiah(promo.maxDiscount)}
                  </span>
                </p>
              )}

              {sisaHari !== null && (
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1.5 border border-[#FFD400]/50 bg-[#FFD400]/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#FFD400]">
                    <Gift className="size-3" />
                    <T>
                      {sisaHari === 0
                        ? "Berakhir Hari Ini"
                        : `Aktif • Sisa ${sisaHari} Hari`}
                    </T>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Panel Detail & Kode Voucher (Kanan / Bawah) */}
          <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-7">
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 border border-[#171717] bg-[#F7F8FA] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#171717]">
                  <T>{"Promo Eksklusif ZUGOCAM"}</T>
                </span>

                <button
                  type="button"
                  onClick={tutupPopup}
                  aria-label={t("Tutup banner promo")}
                  className="-mt-1 -mr-1 flex size-8 shrink-0 items-center justify-center border border-[#171717] bg-white text-[#171717] transition-colors hover:bg-[#FFD400]"
                >
                  <X className="size-4" />
                </button>
              </div>

              <h2
                id="popup-banner-promo-judul"
                className="mt-3 text-xl leading-tight font-black uppercase tracking-tight text-[#171717] sm:text-2xl"
              >
                {promo.name}
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-[#525252] sm:text-sm">
                {promo.description?.trim() ? (
                  promo.description
                ) : (
                  <T>
                    {
                      "Potongan otomatis dihitung saat voucher digunakan di Keranjang sebelum checkout."
                    }
                  </T>
                )}
              </p>

              {/* Syarat Ringkas */}
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-[#404040]">
                <span className="inline-flex items-center gap-1.5 border border-gray-200 bg-[#FAFAFA] px-2.5 py-1">
                  <Tag className="size-3 text-[#171717]" />
                  <span>
                    {minBelanja > 0 ? (
                      <T>{`Min. ${formatRupiah(minBelanja)}`}</T>
                    ) : (
                      <T>{"Tanpa min."}</T>
                    )}
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 border border-gray-200 bg-[#FAFAFA] px-2.5 py-1">
                  <CalendarDays className="size-3 text-[#171717]" />
                  <span>
                    <T>{`Berlaku s/d ${formatTanggalRingkas(promo.endsAt)}`}</T>
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 border border-gray-200 bg-[#FAFAFA] px-2.5 py-1">
                  <Sparkles className="size-3 text-[#171717]" />
                  <span>
                    {promo.appliesToAllProducts ? (
                      <T>{"Semua produk"}</T>
                    ) : (
                      <T>
                        {`Produk pilihan (${promo.applicableProducts.length})`}
                      </T>
                    )}
                  </span>
                </span>
              </div>

              {!promo.appliesToAllProducts &&
                promo.applicableProducts.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {promo.applicableProducts.slice(0, 2).map((produk) => (
                      <Link
                        key={produk.id}
                        href={`/produk/${produk.slug}`}
                        onClick={tutupPopup}
                        className="inline-block max-w-44 truncate border border-[#D4D4D4] bg-[#F9FAFB] px-2 py-0.5 text-[10px] font-bold text-[#171717] transition hover:border-[#171717] hover:bg-[#FFD400]"
                      >
                        {produk.name}
                      </Link>
                    ))}
                    {promo.applicableProducts.length > 2 && (
                      <span className="inline-block border border-[#E5E7EB] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#737373]">
                        <T>
                          {`+${promo.applicableProducts.length - 2} produk lainnya`}
                        </T>
                      </span>
                    )}
                  </div>
                )}
            </div>

            {/* Kotak Voucher + Tombol CTA */}
            <div className="mt-5 space-y-3 border-t border-gray-200 pt-4">
              <div className="flex items-center justify-between gap-2 border-2 border-dashed border-[#171717] bg-[#FFFDF2] px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#737373]">
                    <T>{"Kode Voucher"}</T>
                  </p>
                  <p className="truncate font-mono text-base font-black tracking-widest text-[#171717]">
                    {promo.code}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void salinKodeVoucher()}
                  aria-label={t(`Salin kode promo ${promo.code}`)}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 bg-[#171717] px-3.5 text-xs font-black uppercase text-[#FFD400] transition-colors hover:bg-[#2c2c2c]"
                >
                  {tersalin ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                  <span>
                    <T>{tersalin ? "Tersalin" : "Salin"}</T>
                  </span>
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <Link
                  href={hrefBelanja}
                  onClick={tutupPopup}
                  className="inline-flex h-10 items-center justify-center gap-1.5 border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wide text-[#171717] shadow-[3px_3px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#f0c700] hover:shadow-[4px_4px_0px_0px_#171717]"
                >
                  <span>
                    <T>
                      {produkTunggal
                        ? "Belanja Produk Ini"
                        : "Belanja Sekarang"}
                    </T>
                  </span>
                  <ArrowRight className="size-3.5" />
                </Link>

                <Link
                  href="/promo"
                  onClick={tutupPopup}
                  className="inline-flex h-10 items-center justify-center gap-1.5 border border-[#171717] bg-white px-4 text-xs font-black uppercase tracking-wide text-[#171717] transition-colors hover:bg-[#F7F8FA]"
                >
                  <span>
                    <T>{"Lihat Semua Promo"}</T>
                  </span>
                </Link>
              </div>

              <div className="flex justify-center pt-0.5">
                <button
                  type="button"
                  onClick={tutupPopup}
                  className="text-[11px] font-semibold text-gray-500 underline-offset-4 transition-colors hover:text-[#171717] hover:underline"
                >
                  <T>{"Tutup, nanti saja"}</T>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
