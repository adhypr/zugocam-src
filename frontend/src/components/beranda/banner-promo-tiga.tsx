import { T } from "@/i18n/text";

import Link from "next/link";

import { ArrowRight, Camera, Sparkles, Truck } from "lucide-react";

export function BannerPromoTiga() {
  return (
    <section className="container-zugocam mt-6">
      <div className="grid gap-4 md:grid-cols-3">
        {/* Kartu Promo Kiri (Gelap) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-none border border-[#171717] bg-[#171717] p-5 text-white shadow-[4px_4px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717]">
          <div className="pointer-events-none absolute -right-4 -bottom-4 opacity-15">
            <Camera size={110} strokeWidth={1.2} className="text-[#FFD400]" />
          </div>

          <div className="relative">
            <span className="inline-block rounded-none bg-[#FFD400] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#171717]">
              <T>{"Promo Spesial"}</T>
            </span>
            <h3 className="mt-2 text-lg font-black uppercase leading-tight">
              <T>{"Diskon Kamera & Lensa Pilihan"}</T>
            </h3>
            <p className="mt-1 text-xs text-gray-300">
              <T>{"Cek kode voucher eksklusif untuk belanja lebih hemat."}</T>
            </p>
          </div>

          <Link
            href="/promo"
            className="relative mt-4 inline-flex w-fit items-center gap-1.5 rounded-none bg-[#FFD400] px-3.5 py-2 text-[11px] font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
          >
            <span>
              <T>{"Lihat Promo"}</T>
            </span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Kartu Tengah (Kuning) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-none border border-[#171717] bg-[#FFD400] p-5 text-[#171717] shadow-[4px_4px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717]">
          <div className="pointer-events-none absolute -right-3 bottom-1 opacity-15">
            <Truck size={105} strokeWidth={1.4} />
          </div>

          <div className="relative">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#715B00]">
              <T>{"Layanan Pengiriman"}</T>
            </p>
            <h3 className="mt-1 text-2xl font-black uppercase leading-none">
              <T>{"Gratis Ongkir"}</T>
            </h3>
            <p className="mt-1.5 text-xs font-bold text-[#171717]/80">
              <T>{"Minimal pembelian tertentu & packing aman berasuransi."}</T>
            </p>
          </div>

          <Link
            href="/produk"
            className="relative mt-4 inline-flex w-fit items-center gap-1.5 rounded-none bg-[#171717] px-3.5 py-2 text-[11px] font-black uppercase tracking-wider text-white transition-colors hover:bg-[#2c2c2c]"
          >
            <span>
              <T>{"Beli Sekarang"}</T>
            </span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Kartu Kanan (Gelap) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-none border border-[#171717] bg-linear-to-br from-[#1B2432] to-[#111317] p-5 text-white shadow-[4px_4px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717]">
          <div className="pointer-events-none absolute -right-3 -bottom-3 opacity-15">
            <Sparkles size={105} strokeWidth={1.3} className="text-[#FFD400]" />
          </div>

          <div className="relative">
            <span className="inline-block rounded-none border border-[#FFD400]/50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#FFD400]">
              Official Pro Gear
            </span>
            <h3 className="mt-2 text-lg font-black uppercase leading-tight">
              <T>{"Koleksi Pilihan & Flagship"}</T>
            </h3>
            <p className="mt-1 text-xs text-gray-300">
              <T>
                {"Gear terfavorit para fotografer dan videografer profesional."}
              </T>
            </p>
          </div>

          <Link
            href="/produk"
            className="relative mt-4 inline-flex w-fit items-center gap-1.5 rounded-none bg-[#FFD400] px-3.5 py-2 text-[11px] font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
          >
            <span>
              <T>{"Lihat Koleksi"}</T>
            </span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}
