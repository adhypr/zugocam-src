"use client";

import { CreditCard } from "lucide-react";

import { T } from "@/i18n/text";

interface MetodePembayaranProps {
  readonly tersedia: boolean;
  readonly isProduction: boolean;
  readonly sedangMemuat?: boolean;
}

export function MetodePembayaran({
  tersedia,
  isProduction,
  sedangMemuat = false,
}: MetodePembayaranProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3 rounded-none border border-[#171717] bg-[#FFFDF2] p-3.5 ring-1 ring-[#FFD400]">
        <CreditCard className="mt-0.5 size-4 shrink-0 text-[#171717]" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-black text-[#171717]">
              Midtrans Payment Gateway
            </p>
            {tersedia && (
              <span className="border border-[#171717] bg-[#FFD400] px-1.5 py-0.5 text-[9px] font-black uppercase text-[#171717]">
                {isProduction ? "Snap Instan" : "Sandbox"}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-[#737373]">
            <T>
              {
                "Pilih Virtual Account, QRIS, e-wallet, atau kartu sesuai pilihan yang tersedia di halaman pembayaran Midtrans."
              }
            </T>
          </p>
        </div>
      </div>
      {!tersedia && (
        <p
          role="status"
          className="border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <T>
            {sedangMemuat
              ? "Memuat metode pembayaran..."
              : "Pembayaran Midtrans sedang tidak tersedia. Silakan coba lagi nanti."}
          </T>
        </p>
      )}
    </div>
  );
}
