"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";

import { ArrowLeftRight, X } from "lucide-react";

import { TabelPerbandinganProduk } from "@/components/produk/tabel-perbandingan-produk";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import { usePerbandinganStore } from "@/features/perbandingan/perbandingan.store";

/**
 * Bilah mengambang & modal perbandingan spesifikasi lengkap untuk produk yang dicentang "Bandingkan".
 */
export function BarPerbandingan() {
  const { t } = useBahasa();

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
                <T>{"Bandingkan Produk ("}</T>
                {items.length}/4)
              </p>
              <p className="text-[10px] text-gray-400">
                <T>
                  {items.length < 2
                    ? "Pilih minimal 2 produk untuk melihat perbandingan."
                    : "Siap dibandingkan berdampingan."}
                </T>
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
              <T>{"Lihat Perbandingan"}</T>
            </button>
          </div>
        </div>
      </div>

      {/* Modal Perbandingan Lengkap */}
      {modalTerbuka && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-2 backdrop-blur-[1px] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t("Perbandingan Produk")}
          onClick={() => setModalTerbuka(false)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-none border-2 border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717] sm:shadow-[6px_6px_0px_0px_#171717]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#171717] bg-[#171717] px-4 py-3 text-white sm:px-6 sm:py-4">
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#FFD400]">
                  ZUGOCAM COMPARE
                </p>
                <h2 className="text-base font-black leading-snug sm:text-lg">
                  <T>{"Perbandingan Produk & Spesifikasi ("}</T>
                  {items.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalTerbuka(false)}
                aria-label={t("Tutup modal perbandingan")}
                className="flex size-8 shrink-0 items-center justify-center rounded-none border border-white/20 text-white transition hover:border-[#FFD400] hover:bg-[#FFD400] hover:text-[#171717]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-6">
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
