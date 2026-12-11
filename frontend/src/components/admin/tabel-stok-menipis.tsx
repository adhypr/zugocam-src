"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Package } from "lucide-react";

import type { Produk } from "@/features/produk/produk.types";

interface TabelStokMenipisProps {
  readonly products: readonly Produk[];
  readonly sedangMemuat?: boolean;
}

export function TabelStokMenipis({
  products,
  sedangMemuat = false,
}: TabelStokMenipisProps) {
  const produkMenipis = products
    .filter((item) => item.isActive && item.stock <= 5)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5);

  return (
    <section className="overflow-hidden rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            Stok Menipis (&le; 5 Unit)
          </h2>
        </div>

        <Link
          href="/admin/produk"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#171717] hover:underline"
        >
          <span>Lihat Semua</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {sedangMemuat ? (
        <div className="space-y-2 p-5">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="h-12 animate-pulse bg-[#F4F5F7]" />
          ))}
        </div>
      ) : produkMenipis.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <IkonZugocam nama="produkAsli" ukuran={96} className="mx-auto" />
          <p className="mt-3 text-xs font-black uppercase text-[#171717]">
            Semua Stok Aman
          </p>
          <p className="mt-1 text-xs text-[#737373]">
            Tidak ada produk aktif dengan stok &le; 5 unit saat ini.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[10px] font-black uppercase tracking-wider text-[#525252]">
                <th className="px-5 py-3">Produk</th>
                <th className="px-4 py-3 text-center">Stok</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {produkMenipis.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAFAFA]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative flex size-9 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB]">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="36px"
                            unoptimized
                            className="object-contain p-0.5"
                          />
                        ) : (
                          <Package className="size-4 text-[#9CA3AF]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-52 truncate font-bold text-[#171717]">
                          {item.name}
                        </p>
                        <p className="font-mono text-[10px] text-[#737373]">
                          {item.sku}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-black tabular-nums ${
                        item.stock === 0
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      <AlertTriangle className="size-3" />
                      {item.stock}
                    </span>
                  </td>

                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/produk/${encodeURIComponent(item.id)}/edit`}
                      className="inline-flex h-7 items-center rounded-none border border-[#171717] bg-white px-2.5 text-[10px] font-black uppercase text-[#171717] transition hover:bg-[#FFD400]"
                    >
                      Restok
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
