"use client";

import Image from "next/image";
import Link from "next/link";

import {
  Package,
  Trash2,
} from "lucide-react";

import { formatRupiah } from "@/lib/format-rupiah";

import type {
  ItemKeranjang,
} from "@/features/keranjang/keranjang.types";

import { PengubahKuantitas } from "./pengubah-kuantitas";

// Properti kartu keranjang.
interface KartuKeranjangProps {
  readonly item: ItemKeranjang;
  readonly onQuantityChange: (quantity: number) => void;
  readonly onRemove: () => void;
}

// Kartu untuk satu produk dalam keranjang.
export function KartuKeranjang({
  item,
  onQuantityChange,
  onRemove,
}: KartuKeranjangProps) {
  const subtotal = item.price * item.quantity;

  return (
    <article className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:gap-5">
      {/* Gambar produk. */}
      <Link
        href={`/produk/${item.slug}`}
        className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-50 sm:size-32"
      >
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="128px"
            unoptimized
            className="object-contain p-2"
          />
        ) : (
          <Package className="size-8 text-neutral-300" />
        )}
      </Link>

      {/* Informasi produk. */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                {item.brand || "Produk Zugocam"}
              </p>

              <Link
                href={`/produk/${item.slug}`}
                className="mt-1 block line-clamp-2 text-sm font-bold leading-5 text-neutral-900 transition hover:text-yellow-700 sm:text-base"
              >
                {item.name}
              </Link>

              <p className="mt-1 text-xs text-neutral-400">
                SKU: {item.sku}
              </p>
            </div>

            <button
              type="button"
              onClick={onRemove}
              aria-label={`Hapus ${item.name}`}
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="size-4" />
            </button>
          </div>

          <p className="mt-3 text-sm font-bold text-neutral-900">
            {formatRupiah(item.price)}
          </p>
        </div>

        {/* Pengatur jumlah dan subtotal. */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <PengubahKuantitas
              quantity={item.quantity}
              stock={item.stock}
              onChange={onQuantityChange}
            />

            <p className="mt-1 text-[10px] text-neutral-400">
              Stok tersedia: {item.stock}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[10px] text-neutral-400">
              Subtotal
            </p>

            <p className="mt-1 text-sm font-extrabold tabular-nums text-neutral-950">
              {formatRupiah(subtotal)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
