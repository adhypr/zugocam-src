"use client";
import { T } from "@/i18n/text";

import Image from "next/image";
import Link from "next/link";

import { ArrowUpRight, Package } from "lucide-react";

import { formatRupiah } from "@/lib/format-rupiah";

import type { AiProductCard } from "@/features/ai-chat/ai-chat.types";

// Properti kartu rekomendasi produk.
interface KartuProdukEzaProps {
  readonly product: AiProductCard;
}

// Menampilkan produk yang relevan dengan jawaban Eza.
export function KartuProdukEza({ product }: KartuProdukEzaProps) {
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex min-w-0 gap-3 rounded-xl border border-neutral-200 bg-white p-3 transition hover:border-yellow-400 hover:shadow-sm"
    >
      <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="64px"
            unoptimized
            className="object-contain p-1"
          />
        ) : (
          <Package className="size-7 text-neutral-400" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
          {product.brand || product.category.name}
        </p>

        <h4 className="mt-1 line-clamp-2 text-xs font-bold leading-5 text-neutral-900 group-hover:text-yellow-700">
          {product.name}
        </h4>

        <p className="mt-1 text-xs font-extrabold text-neutral-950">
          {formatRupiah(Number(product.price))}
        </p>

        <p className="mt-1 text-[10px] text-neutral-500">
          <T>{product.stock > 0 ? `Stok ${product.stock}` : "Stok habis"}</T>
        </p>
      </div>

      <ArrowUpRight className="size-4 shrink-0 text-neutral-400 transition group-hover:text-yellow-600" />
    </Link>
  );
}
