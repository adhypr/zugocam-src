"use client";

import { useState } from "react";

import { ArrowLeftRight, X } from "lucide-react";

import { TabelPerbandinganProduk } from "@/components/produk/tabel-perbandingan-produk";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import { usePerbandinganStore } from "@/features/perbandingan/perbandingan.store";

/**
 * Bilah mengambang & modal perbandingan spesifikasi lengkap untuk produk yang dicentang "Bandingkan".
 */
export function BarPerbandingan() {
  const { items, hapusProduk, kosongkan } = usePerbandinganStore();
  const { tambahKeKeranjang } = useAksiBelanja();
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

      {/* Modal Perbandingan Lengkap */}
      {modalTerbuka && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Perbandingan Produk"
          onClick={() => setModalTerbuka(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-none border-2 border-[#171717] bg-white shadow-[6px_6px_0px_0px_#171717]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#171717] bg-[#171717] px-6 py-4 text-white">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#FFD400]">
                  ZUGOCAM COMPARE
                </p>
                <h2 className="text-lg font-black">
                  Perbandingan Produk &amp; Spesifikasi ({items.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalTerbuka(false)}
                aria-label="Tutup modal perbandingan"
                className="flex size-8 items-center justify-center rounded-none border border-white/20 text-white transition hover:border-[#FFD400] hover:bg-[#FFD400] hover:text-[#171717]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              <TabelPerbandinganProduk
                items={items}
                onHapusItem={hapusProduk}
                onNavigasiDetail={() => setModalTerbuka(false)}
                onTambahKeranjang={(produk) => tambahKeKeranjang(produk, 1)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
