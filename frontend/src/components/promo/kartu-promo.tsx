"use client";
import { getIntlLocale } from "@/i18n/language.store";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

import type { PromoPublic } from "@/features/promo/promo.types";
import { formatRupiah } from "@/lib/format-rupiah";

interface KartuPromoProps {
  readonly promo: PromoPublic;
}

function formatTanggalPendek(tanggal: string): string {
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

export function KartuPromo({ promo }: KartuPromoProps) {
  const { t } = useBahasa();

  const [tersalin, setTersalin] = useState(false);

  const isPersen = promo.discountType === "PERCENTAGE";
  const labelDiskon = isPersen
    ? `DISKON ${Number(promo.discountValue)}%`
    : `POTONGAN ${formatRupiah(promo.discountValue)}`;
  const minBelanjaAngka = Number(promo.minPurchase);
  const sisaHari = hitungSisaHari(promo.endsAt);

  async function salinKode(): Promise<void> {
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
    <article className="flex h-full flex-col justify-between rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717]">
      {/* Header Banner Voucher */}
      <div>
        <div className="relative flex min-h-36 flex-col justify-between overflow-hidden border-b border-[#171717] bg-[#171717] p-5 text-white">
          {promo.imageUrl && (
            <img
              src={promo.imageUrl}
              alt={promo.name}
              className="absolute inset-0 h-full w-full object-cover opacity-30"
              loading="lazy"
            />
          )}

          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 bg-[#FFD400] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#171717]">
              <Gift className="size-3" />
              <span>
                <T>{isPersen ? "Diskon Persentase" : "Potongan Harga"}</T>
              </span>
            </span>

            {sisaHari !== null && (
              <span className="border border-white/25 bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFD400]">
                <T>
                  {sisaHari === 0
                    ? "Berakhir Hari Ini"
                    : `Aktif • Sisa ${sisaHari} Hari`}
                </T>
              </span>
            )}
          </div>

          <div className="relative mt-4">
            <p className="text-2xl font-black uppercase tracking-tight text-[#FFD400] sm:text-3xl">
              {labelDiskon}
            </p>
          </div>
        </div>

        {/* Detail Syarat & Masa Berlaku */}
        <div className="space-y-3 p-5">
          <div>
            <h3 className="text-base font-black uppercase tracking-tight text-[#171717]">
              {promo.name}
            </h3>
            {promo.description && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#525252]">
                {promo.description}
              </p>
            )}
          </div>

          <div className="space-y-2 border-t border-[#E5E7EB] pt-3 text-xs text-[#404040]">
            <div className="flex items-start gap-2">
              <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-[#171717]" />
              <span>
                <T>{"Periode Aktif:"}</T>
                <T> </T>
                <strong className="text-[#171717]">
                  {formatTanggalPendek(promo.startsAt)} –<T> </T>
                  {formatTanggalPendek(promo.endsAt)}
                </strong>
              </span>
            </div>

            <div className="flex items-start gap-2">
              <Tag className="mt-0.5 size-3.5 shrink-0 text-[#171717]" />
              <span>
                <T>{"Minimal Belanja:"}</T>
                <T> </T>
                <strong className="text-[#171717]">
                  <T>
                    {minBelanjaAngka > 0
                      ? formatRupiah(minBelanjaAngka)
                      : "Tanpa Minimum"}
                  </T>
                </strong>
              </span>
            </div>

            {promo.maxDiscount && Number(promo.maxDiscount) > 0 && (
              <div className="flex items-start gap-2">
                <Gift className="mt-0.5 size-3.5 shrink-0 text-[#171717]" />
                <span>
                  <T>{"Maks. Potongan:"}</T>
                  <T> </T>
                  <strong className="text-[#171717]">
                    {formatRupiah(promo.maxDiscount)}
                  </strong>
                </span>
              </div>
            )}

            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
              <div className="min-w-0">
                <span>
                  <T>{"Berlaku untuk:"}</T>
                  <T> </T>
                  <strong className="text-[#171717]">
                    <T>
                      {promo.appliesToAllProducts
                        ? "Seluruh Produk ZUGOCAM"
                        : `Produk Pilihan (${promo.applicableProducts.length} produk)`}
                    </T>
                  </strong>
                </span>
                {!promo.appliesToAllProducts &&
                  promo.applicableProducts.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {promo.applicableProducts.slice(0, 3).map((produk) => (
                        <Link
                          key={produk.id}
                          href={`/produk/${produk.slug}`}
                          className="inline-block max-w-44 truncate border border-[#D4D4D4] bg-[#F9FAFB] px-2 py-0.5 text-[10px] font-bold text-[#171717] transition hover:border-[#171717] hover:bg-[#FFD400]"
                        >
                          {produk.name}
                        </Link>
                      ))}
                      {promo.applicableProducts.length > 3 && (
                        <span className="inline-block border border-[#E5E7EB] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#737373]">
                          <T>
                            {`+${promo.applicableProducts.length - 3} produk lainnya`}
                          </T>
                        </span>
                      )}
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Kotak Kode Voucher + CTA */}
      <div className="space-y-2.5 border-t border-[#E5E7EB] bg-[#FAFAFA] p-4">
        <div className="flex items-center justify-between gap-2 border-2 border-dashed border-[#171717] bg-[#FFFDF2] px-3 py-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#737373]">
              <T>{"Kode Voucher"}</T>
            </p>
            <p className="truncate font-mono text-sm font-black tracking-wider text-[#171717]">
              {promo.code}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void salinKode()}
            aria-label={t(`Salin kode promo ${promo.code}`)}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-none bg-[#171717] px-3 text-[11px] font-black uppercase text-[#FFD400] transition hover:bg-[#303030]"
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

        <Link
          href="/produk"
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00]"
        >
          <span>
            <T>{"Belanja & Pakai Voucher"}</T>
          </span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}

export default KartuPromo;
