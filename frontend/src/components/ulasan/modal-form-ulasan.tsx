"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { Package, ShieldCheck, Star, X } from "lucide-react";
import { toast } from "sonner";

import { useBuatUlasan, useUbahUlasan } from "@/features/ulasan/ulasan.hooks";

export type TargetModalUlasan =
  | {
      readonly mode: "buat";
      readonly orderItemId: string;
      readonly orderNumber: string;
      readonly productName: string;
      readonly productImageUrl: string | null;
    }
  | {
      readonly mode: "ubah";
      readonly reviewId: string;
      readonly orderNumber?: string;
      readonly productName: string;
      readonly productImageUrl: string | null;
      readonly ratingAwal: number;
      readonly titleAwal: string | null;
      readonly commentAwal: string | null;
    };

interface ModalFormUlasanProps {
  readonly target: TargetModalUlasan | null;
  readonly onTutup: () => void;
  readonly onSukses?: () => void;
}

const LABEL_RATING: Record<number, string> = {
  1: "Sangat Buruk",
  2: "Kurang Memuaskan",
  3: "Cukup Baik",
  4: "Bagus & Memuaskan",
  5: "Sangat Puas!",
};

export function ModalFormUlasan({
  target,
  onTutup,
  onSukses,
}: ModalFormUlasanProps) {
  if (!target) {
    return null;
  }

  return (
    <KontenModalFormUlasan
      key={
        target.mode === "buat"
          ? `buat-${target.orderItemId}`
          : `ubah-${target.reviewId}`
      }
      target={target}
      onTutup={onTutup}
      {...(onSukses ? { onSukses } : {})}
    />
  );
}

function KontenModalFormUlasan({
  target,
  onTutup,
  onSukses,
}: {
  readonly target: TargetModalUlasan;
  readonly onTutup: () => void;
  readonly onSukses?: () => void;
}) {
  const { t } = useBahasa();

  const buatMutation = useBuatUlasan();
  const ubahMutation = useUbahUlasan();

  const [rating, setRating] = useState(
    target.mode === "ubah" ? target.ratingAwal : 5,
  );
  const [hoverRating, setHoverRating] = useState(0);
  const [judul, setJudul] = useState(
    target.mode === "ubah" ? (target.titleAwal ?? "") : "",
  );
  const [komentar, setKomentar] = useState(
    target.mode === "ubah" ? (target.commentAwal ?? "") : "",
  );
  const [errorForm, setErrorForm] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onTutup();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onTutup]);

  const sedangSimpan = buatMutation.isPending || ubahMutation.isPending;
  const ratingTampil = hoverRating > 0 ? hoverRating : rating;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorForm(null);

    if (rating < 1 || rating > 5) {
      setErrorForm("Silakan pilih rating bintang dari 1 sampai 5.");
      return;
    }

    const judulBersih = judul.trim();
    if (judulBersih.length > 0 && judulBersih.length < 3) {
      setErrorForm("Judul ulasan minimal 3 karakter jika diisi.");
      return;
    }

    const komentarBersih = komentar.trim();
    if (komentarBersih.length < 5) {
      setErrorForm("Ulasan/komentar wajib diisi minimal 5 karakter.");
      return;
    }

    try {
      if (target.mode === "buat") {
        await buatMutation.mutateAsync({
          orderItemId: target.orderItemId,
          rating,
          ...(judulBersih ? { title: judulBersih } : {}),
          comment: komentarBersih,
        });
        toast.success(t("Terima kasih! Ulasan kamu berhasil dipublikasikan."));
      } else {
        await ubahMutation.mutateAsync({
          reviewId: target.reviewId,
          input: {
            rating,
            title: judulBersih ? judulBersih : null,
            comment: komentarBersih,
          },
        });
        toast.success(t("Ulasan berhasil diperbarui."));
      }

      onSukses?.();
      onTutup();
    } catch (error) {
      const pesan =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan ulasan. Silakan coba lagi.";
      setErrorForm(pesan);
      toast.error(t(pesan));
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-modal-ulasan"
      onClick={onTutup}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-auto rounded-none border-2 border-[#171717] bg-white shadow-[6px_6px_0px_0px_#171717]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header Hitam Premium */}
        <div className="flex items-center justify-between border-b border-[#171717] bg-[#171717] px-5 py-4 text-white">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[#FFD400]">
              ZUGOCAM REVIEW
            </p>
            <h2 id="judul-modal-ulasan" className="text-base font-black">
              <T>
                {target.mode === "buat"
                  ? "Beri Rating & Tulis Ulasan"
                  : "Perbarui Ulasan Produk"}
              </T>
            </h2>
          </div>

          <button
            type="button"
            onClick={onTutup}
            aria-label={t("Tutup form ulasan")}
            className="flex size-8 items-center justify-center rounded-none border border-white/20 text-white transition hover:border-[#FFD400] hover:bg-[#FFD400] hover:text-[#171717]"
          >
            <X size={16} />
          </button>
        </div>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="space-y-5 p-5"
        >
          {/* Ringkasan Produk */}
          <div className="flex items-center gap-3 rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-3">
            <div className="relative flex size-14 shrink-0 items-center justify-center border border-[#E5E7EB] bg-white">
              {target.productImageUrl ? (
                <Image
                  src={target.productImageUrl}
                  alt={target.productName}
                  fill
                  sizes="56px"
                  unoptimized
                  className="object-contain p-1"
                />
              ) : (
                <Package className="size-6 text-[#9CA3AF]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 bg-[#FFD400] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#171717]">
                  <ShieldCheck className="size-3" />
                  <T>{"Pembelian Terverifikasi"}</T>
                </span>
                {target.orderNumber ? (
                  <span className="font-mono text-[10px] font-bold text-[#525252]">
                    #{target.orderNumber}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 line-clamp-2 text-xs font-black uppercase text-[#171717]">
                {target.productName}
              </p>
            </div>
          </div>

          {/* Pemilih Bintang */}
          <div className="space-y-2">
            <label className="block text-xs font-black uppercase tracking-wide text-[#171717]">
              <T>{"Nilai Kualitas Produk "}</T>
              <span className="text-red-600">*</span>
            </label>

            <div className="flex flex-wrap items-center gap-3 rounded-none border border-[#171717] bg-[#FFFBEB]/50 px-4 py-3">
              <div
                className="flex items-center gap-1.5"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((nilai) => {
                  const aktif = nilai <= ratingTampil;

                  return (
                    <button
                      key={nilai}
                      type="button"
                      onMouseEnter={() => setHoverRating(nilai)}
                      onClick={() => setRating(nilai)}
                      aria-label={t(`Beri ${nilai} dari 5 bintang`)}
                      className="rounded-none p-0.5 transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star
                        className={`size-7 transition-colors ${
                          aktif
                            ? "fill-[#FFD400] text-[#171717]"
                            : "fill-[#E5E7EB] text-[#A3A3A3]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="ml-auto text-right">
                <span className="inline-block bg-[#171717] px-2.5 py-1 text-[11px] font-black text-[#FFD400]">
                  {ratingTampil}/5 —<T> </T>
                  <T>{LABEL_RATING[ratingTampil] ?? "Sangat Puas!"}</T>
                </span>
              </div>
            </div>
          </div>

          {/* Judul Ulasan (Opsional) */}
          <div className="space-y-1.5">
            <label
              htmlFor="ulasan-judul"
              className="block text-xs font-black uppercase tracking-wide text-[#171717]"
            >
              <T>{"Judul Singkat"}</T>
              <T> </T>
              <span className="font-normal text-[#737373]">
                <T>{"(Opsional)"}</T>
              </span>
            </label>
            <input
              id="ulasan-judul"
              type="text"
              maxLength={191}
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              placeholder={t("Contoh: Tajam banget, packing kayu super aman!")}
              className="h-10 w-full rounded-none border border-[#171717] bg-white px-3 text-xs text-[#171717] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
            />
          </div>

          {/* Isi Komentar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ulasan-komentar"
                className="block text-xs font-black uppercase tracking-wide text-[#171717]"
              >
                <T>{"Ceritakan Pengalamanmu "}</T>
                <span className="text-red-600">*</span>
              </label>
              <span className="text-[11px] text-[#737373]">
                {komentar.trim().length}
                <T>{"/5000 karakter (min. 5)"}</T>
              </span>
            </div>
            <textarea
              id="ulasan-komentar"
              rows={4}
              maxLength={5000}
              value={komentar}
              onChange={(event) => setKomentar(event.target.value)}
              placeholder={t(
                "Bagaimana kualitas barang, kelengkapan garansi resmi, dan pengirimannya?",
              )}
              className="w-full resize-y rounded-none border border-[#171717] bg-white p-3 text-xs leading-relaxed text-[#171717] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
            />
          </div>

          {errorForm ? (
            <div
              role="alert"
              className="rounded-none border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              <T>{errorForm}</T>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E5E7EB] pt-4">
            <button
              type="button"
              disabled={sedangSimpan}
              onClick={onTutup}
              className="h-10 rounded-none border border-[#171717] bg-white px-4 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#F4F5F7] disabled:opacity-50"
            >
              <T>{"Batal"}</T>
            </button>

            <button
              type="submit"
              disabled={sedangSimpan}
              className="h-10 rounded-none border border-[#171717] bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <T>
                {sedangSimpan
                  ? "Menyimpan..."
                  : target.mode === "buat"
                    ? "Kirim Ulasan"
                    : "Simpan Perubahan"}
              </T>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
