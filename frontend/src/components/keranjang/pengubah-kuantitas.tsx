"use client";

import {
  Minus,
  Plus,
} from "lucide-react";

// Properti pengubah jumlah produk.
interface PengubahKuantitasProps {
  readonly quantity: number;
  readonly stock: number;
  readonly disabled?: boolean;
  readonly onChange: (quantity: number) => void;
}

// Kontrol kuantitas produk.
export function PengubahKuantitas({
  quantity,
  stock,
  disabled = false,
  onChange,
}: PengubahKuantitasProps) {
  return (
    <div
      className="inline-flex h-10 items-center overflow-hidden rounded-xl border border-neutral-200 bg-white"
      aria-label="Pengubah kuantitas"
    >
      <button
        type="button"
        aria-label="Kurangi kuantitas"
        disabled={disabled || quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        className="flex size-10 items-center justify-center text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Minus className="size-4" />
      </button>

      <span
        className="min-w-9 text-center text-sm font-bold tabular-nums text-neutral-900"
        aria-live="polite"
      >
        {quantity}
      </span>

      <button
        type="button"
        aria-label="Tambah kuantitas"
        disabled={disabled || quantity >= stock || quantity >= 99}
        onClick={() => onChange(quantity + 1)}
        className="flex size-10 items-center justify-center text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
