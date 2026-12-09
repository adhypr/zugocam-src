"use client";
import { T } from "@/i18n/text";

import Link from "next/link";
import { MessageSquare } from "lucide-react";

import { AsistenSpesifikasiEza } from "@/components/ai-chat/asisten-spesifikasi-eza";

interface TanyaJawabProdukProps {
  readonly productName: string;
  readonly productSlug: string;
  readonly categoryName: string;
}

export function TanyaJawabProduk({
  productName,
  productSlug,
  categoryName,
}: TanyaJawabProdukProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            <T>{"Tanya Jawab Produk"}</T>
          </h2>
        </div>

        <Link
          href="/faq"
          className="text-xs font-bold text-[#171717] transition hover:underline"
        >
          <T>{"Lihat Semua Pertanyaan →"}</T>
        </Link>
      </div>

      <div className="rounded-none border border-[#E5E7EB] bg-white p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center bg-[#FFD400] text-xs font-black text-[#171717]">
                Q
              </span>
              <div>
                <p className="text-xs font-bold text-[#171717]">
                  <T>{"Apakah "}</T>
                  {productName}
                  <T>{" bergaransi resmi dan unit baru?"}</T>
                </p>
                <p className="text-[11px] text-[#737373]">
                  <T>{"Kategori "}</T>
                  {categoryName} • ZUGOCAM Official Pro Gear
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pl-8">
              <span className="flex size-6 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-black text-[#171717]">
                A
              </span>
              <p className="text-xs leading-relaxed text-[#404040]">
                <T>
                  {
                    "Benar, seluruh produk yang dijual di ZUGOCAM adalah unit baru 100% original dan dilengkapi garansi resmi sesuai ketentuan distributor."
                  }
                </T>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5 border-t border-[#E5E7EB] pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
            <AsistenSpesifikasiEza
              productSlug={productSlug}
              productName={productName}
            />
            <Link
              href="/kontak"
              className="inline-flex items-center gap-1.5 rounded-none border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-bold text-[#171717] transition hover:border-[#171717]"
            >
              <MessageSquare className="size-3.5" />
              <T>{"Hubungi CS"}</T>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
