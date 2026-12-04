"use client";

import {
  Banknote,
  QrCode,
  Wallet,
} from "lucide-react";

import type {
  MetodePembayaran,
} from "@/features/pesanan/pesanan.types";

// Konfigurasi metode pembayaran MVP.
const PILIHAN_PEMBAYARAN = [
  {
    value: "QRIS_MANUAL",
    label: "QRIS manual",
    description: "Pembayaran QRIS dan verifikasi manual.",
    icon: QrCode,
  },
  {
    value: "TRANSFER_MANUAL",
    label: "Transfer bank",
    description: "Transfer dan konfirmasi pembayaran manual.",
    icon: Banknote,
  },
  {
    value: "COD",
    label: "Bayar di tempat",
    description: "Metode ini perlu dikonfirmasi saat pesanan diproses.",
    icon: Wallet,
  },
] as const;

// Properti pilihan pembayaran.
interface MetodePembayaranProps {
  readonly value: MetodePembayaran;
  readonly onChange: (value: MetodePembayaran) => void;
  readonly disabled?: boolean;
}

// Komponen pilihan metode pembayaran.
export function MetodePembayaran({
  value,
  onChange,
  disabled = false,
}: MetodePembayaranProps) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-yellow-700">
          Langkah 03
        </p>

        <h2 className="mt-1 text-lg font-extrabold text-neutral-950">
          Metode pembayaran
        </h2>

        <p className="mt-1 text-xs leading-5 text-neutral-500">
          Pilih metode pembayaran yang tersedia.
        </p>
      </div>

      <div className="space-y-3">
        {PILIHAN_PEMBAYARAN.map((pilihan) => {
          const Icon = pilihan.icon;
          const terpilih = value === pilihan.value;

          return (
            <label
              key={pilihan.value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                terpilih
                  ? "border-yellow-400 bg-yellow-50 ring-2 ring-yellow-400/15"
                  : "border-neutral-200 hover:border-neutral-300"
              } ${
                disabled
                  ? "cursor-not-allowed opacity-60"
                  : ""
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={pilihan.value}
                checked={terpilih}
                disabled={disabled}
                onChange={() => {
                  onChange(pilihan.value);
                }}
                className="size-4 accent-yellow-500"
              />

              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-neutral-700">
                <Icon className="size-5" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-neutral-900">
                  {pilihan.label}
                </p>

                <p className="mt-1 text-xs leading-5 text-neutral-500">
                  {pilihan.description}
                </p>
              </div>
            </label>
          );
        })}
      </div>

      <p className="mt-4 rounded-xl bg-neutral-50 p-3 text-[11px] leading-5 text-neutral-500">
        Instruksi pembayaran dan verifikasi akan ditangani
        oleh modul pembayaran. Pilihan ini belum memicu
        transaksi otomatis.
      </p>
    </section>
  );
}
