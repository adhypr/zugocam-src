"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { useAkunData } from "@/components/akun/akun-context";
import { getBadgeStatusPesanan } from "@/components/akun/tab-dashboard-akun";
import { formatRupiah } from "@/lib/format-rupiah";

export default function HalamanLacakPesananAkun() {
  const { t } = useBahasa();

  const router = useRouter();
  const { pesananList } = useAkunData();
  const [nomorPesanan, setNomorPesanan] = useState("");

  function handleCari(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ref = nomorPesanan.trim();
    if (!ref) {
      toast.error(t("Masukkan nomor pesanan terlebih dahulu."));
      return;
    }
    if (ref.length > 40) {
      toast.error(t("Nomor pesanan tidak valid."));
      return;
    }
    router.push(`/pesanan/${encodeURIComponent(ref)}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-1.5 bg-[#FFD400]" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
              <T>{"Lacak Pesanan"}</T>
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#525252] sm:text-sm">
            <T>
              {
                "Masukkan nomor pesanan untuk melihat status pengiriman terkini, atau pilih dari pesanan terbaru Anda."
              }
            </T>
          </p>
        </div>

        <Link
          href="/akun"
          className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-white px-3.5 text-xs font-bold text-[#171717] transition hover:border-[#171717]"
        >
          <ArrowLeft className="size-3.5" />
          <span>
            <T>{"Kembali ke Dashboard"}</T>
          </span>
        </Link>
      </div>

      {/* Form Pencarian Nomor Pesanan */}
      <div className="rounded-none border border-[#D4D4D4] bg-white p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center bg-[#FFD400] text-[#171717]">
            <Search className="size-4" />
          </span>
          <h2 className="text-xs font-black uppercase tracking-wider text-[#171717]">
            <T>{"Cari Berdasarkan Nomor Pesanan"}</T>
          </h2>
        </div>

        <form
          onSubmit={handleCari}
          className="flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={nomorPesanan}
            onChange={(event) => setNomorPesanan(event.target.value)}
            maxLength={40}
            placeholder={t("Contoh: ZGO-20261207...")}
            className="h-11 min-w-0 flex-1 rounded-none border border-[#D4D4D4] px-3.5 font-mono text-xs font-semibold text-[#171717] placeholder:font-sans placeholder:text-[#9CA3AF] focus:border-[#171717] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-none bg-[#FFD400] px-6 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#E5BE00]"
          >
            <span>
              <T>{"Lacak Sekarang"}</T>
            </span>
            <ArrowRight className="size-4" />
          </button>
        </form>

        <div className="mt-4 flex items-start gap-2 border-t border-[#E5E7EB] pt-3 text-[11px] text-[#737373]">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
          <span>
            <T>
              {
                "Anda juga dapat langsung memilih salah satu pesanan akun Anda di bawah ini tanpa mengetik ulang nomor pesanan."
              }
            </T>
          </span>
        </div>
      </div>

      {/* Daftar Pesanan Cepat Lacak */}
      {pesananList.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-sm font-black text-[#171717]">
              <T>{"Pilih dari Pesanan Anda"}</T>
            </h2>
          </div>

          <div className="divide-y divide-[#E5E7EB] rounded-none border border-[#D4D4D4] bg-white">
            {pesananList.slice(0, 6).map((order) => {
              const badge = getBadgeStatusPesanan(order.status);
              return (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-[#FAFAFA]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB] text-[#171717]">
                      <Truck className="size-4" />
                    </span>
                    <div>
                      <p className="font-mono text-xs font-black text-[#171717]">
                        #{order.orderNumber}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#525252]">
                        <T>{order.items[0]?.productName ?? "Produk ZUGOCAM"}</T>{" "}
                        •<T> </T>
                        <strong>{formatRupiah(order.grandTotal)}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-1 text-[11px] font-bold ${badge.pesananClass}`}
                    >
                      {badge.pesananLabel}
                    </span>
                    <Link
                      href={`/pesanan/${encodeURIComponent(order.orderNumber)}`}
                      className="inline-flex h-8 items-center gap-1 rounded-none border border-[#171717] bg-white px-3 text-[11px] font-bold text-[#171717] transition hover:bg-[#171717] hover:text-white"
                    >
                      <span>
                        <T>{"Lacak"}</T>
                      </span>
                      <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
