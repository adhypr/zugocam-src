"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { ArrowLeftRight, Camera, X } from "lucide-react";

import { usePerbandinganStore } from "@/features/perbandingan/perbandingan.store";
import { formatRupiah } from "@/lib/format-rupiah";

/**
 * Bilah mengambang & modal perbandingan cepat untuk produk yang dicentang "Bandingkan".
 */
export function BarPerbandingan() {
  const { items, hapusProduk, kosongkan } = usePerbandinganStore();
  const [modalTerbuka, setModalTerbuka] = useState(false);

  if (items.length === 0) {
    return null;
  }

  return (
    <>
      {/* Bar Mengambang Bawah */}
      <div className="fixed bottom-4 left-1/2 z-40 w-[min(94vw,640px)] -translate-x-1/2 rounded-none border border-[#FFD400] bg-[#171717] px-4 py-3 text-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
              <ArrowLeftRight size={16} />
            </span>
            <div>
              <p className="text-xs font-extrabold">
                Bandingkan Produk ({items.length}/4)
              </p>
              <p className="text-[10px] text-gray-400">
                {items.length < 2
                  ? "Pilih minimal 2 produk untuk melihat perbandingan."
                  : "Siap dibandingkan berdampingan."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={kosongkan}
              className="rounded-none border border-white/20 px-3 py-1.5 text-[11px] font-bold text-gray-300 transition-colors hover:border-white hover:text-white"
            >
              Reset
            </button>

            <button
              type="button"
              disabled={items.length < 2}
              onClick={() => setModalTerbuka(true)}
              className="rounded-none bg-[#FFD400] px-4 py-1.5 text-[11px] font-black text-[#171717] transition-colors hover:bg-[#E9BD00] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Lihat Perbandingan
            </button>
          </div>
        </div>
      </div>

      {/* Modal Perbandingan */}
      {modalTerbuka && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Perbandingan Produk"
          onClick={() => setModalTerbuka(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-none border border-[#E5E7EB] bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5E7EB] bg-white px-6 py-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#9A7D00]">
                  ZUGOCAM COMPARE
                </p>
                <h2 className="text-lg font-black text-[#171717]">
                  Perbandingan Produk ({items.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalTerbuka(false)}
                aria-label="Tutup modal perbandingan"
                className="flex size-8 items-center justify-center rounded-none text-gray-500 hover:bg-gray-100 hover:text-[#171717]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-x-auto p-6">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB]">
                    <th className="w-36 pb-4 font-bold uppercase tracking-wider text-[#737987]">
                      Produk
                    </th>
                    {items.map((item) => (
                      <th
                        key={item.id}
                        className="min-w-44 px-3 pb-4 align-top"
                      >
                        <div className="relative mb-2 flex h-28 items-center justify-center rounded-none bg-[#F7F8FA] p-2">
                          <button
                            type="button"
                            onClick={() => hapusProduk(item.id)}
                            aria-label={`Hapus ${item.name} dari perbandingan`}
                            className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-none bg-white text-gray-500 shadow hover:text-red-600"
                          >
                            <X size={12} />
                          </button>

                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              width={96}
                              height={96}
                              unoptimized
                              className="h-24 w-auto object-contain"
                            />
                          ) : (
                            <Camera size={34} className="text-gray-300" />
                          )}
                        </div>

                        <Link
                          href={`/produk/${encodeURIComponent(item.slug)}`}
                          onClick={() => setModalTerbuka(false)}
                          className="line-clamp-2 font-extrabold text-[#171717] hover:text-[#9A7D00]"
                        >
                          {item.name}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F1F3F5]">
                  <tr>
                    <td className="py-3 font-bold text-[#737987]">Harga</td>
                    {items.map((item) => (
                      <td
                        key={item.id}
                        className="px-3 py-3 text-sm font-black text-[#171717]"
                      >
                        {formatRupiah(item.price)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#737987]">Kategori</td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 font-semibold">
                        {item.category.name}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#737987]">Brand</td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3">
                        {item.brand ?? "-"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#737987]">SKU</td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 font-mono">
                        {item.sku}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 font-bold text-[#737987]">Stok</td>
                    {items.map((item) => (
                      <td key={item.id} className="px-3 py-3 font-bold">
                        {item.stock > 0 ? `${item.stock} unit` : "Habis"}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
