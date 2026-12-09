"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";

import { useState } from "react";

import { toast } from "sonner";

import { useBuatPembayaran } from "../../features/pembayaran/pembayaran.hooks";

interface TombolBayarProps {
  readonly orderId: string;
  readonly disabled?: boolean;
  readonly label?: string;
  readonly className?: string;
}

const HOST_MIDTRANS_DIIZINKAN = new Set([
  "app.midtrans.com",
  "app.sandbox.midtrans.com",
]);

export function TombolBayar({
  orderId,
  disabled = false,
  label = "Lanjutkan Pembayaran",
  className,
}: TombolBayarProps) {
  const { t } = useBahasa();

  const [sedangMengalihkan, setSedangMengalihkan] = useState(false);

  const pembayaran = useBuatPembayaran();

  const sedangMemproses = pembayaran.isPending || sedangMengalihkan;

  async function handleBayar(): Promise<void> {
    if (!orderId.trim()) {
      toast.error(t("ID pesanan tidak valid."));
      return;
    }

    try {
      const hasil = await pembayaran.mutateAsync({
        orderId,
      });

      let url: URL;

      try {
        url = new URL(hasil.redirectUrl);
      } catch {
        throw new Error("URL pembayaran dari server tidak valid.");
      }

      if (
        url.protocol !== "https:" ||
        !HOST_MIDTRANS_DIIZINKAN.has(url.hostname)
      ) {
        throw new Error(
          "URL pembayaran bukan berasal dari layanan Midtrans resmi.",
        );
      }

      setSedangMengalihkan(true);

      window.location.assign(url.toString());
    } catch (error) {
      setSedangMengalihkan(false);

      toast.error(
        t(
          error instanceof Error
            ? error.message
            : "Pembayaran gagal disiapkan.",
        ),
      );
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleBayar()}
      disabled={disabled || sedangMemproses || !orderId.trim()}
      className={
        className ??
        "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-neutral-950 shadow-sm transition hover:bg-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      }
    >
      {sedangMemproses ? (
        <>
          <LoaderCircle className="h-5 w-5 animate-spin" />

          <span>
            <T>
              {sedangMengalihkan
                ? "Mengalihkan ke Midtrans..."
                : "Menyiapkan pembayaran..."}
            </T>
          </span>
        </>
      ) : (
        <>
          <ShieldCheck className="h-5 w-5" />

          <span>
            <T>{label}</T>
          </span>

          <ArrowRight className="h-4 w-4" />
        </>
      )}
    </button>
  );
}

export default TombolBayar;
