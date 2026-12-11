import { T } from "@/i18n/text";

import {
  CreditCard,
  Headphones,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";

const daftarJaminan = [
  {
    judul: "Produk Original",
    subjudul: "Jaminan keaslian & garansi resmi",
    icon: ShieldCheck,
  },
  {
    judul: "Pengiriman Aman",
    subjudul: "Packing rapi & berasuransi penuh",
    icon: PackageCheck,
  },
  {
    judul: "Pembayaran Mudah",
    subjudul: "VA Bank, QRIS & E-Wallet via Midtrans",
    icon: CreditCard,
  },
  {
    judul: "Layanan Pelanggan",
    subjudul: "Siap membantu konsultasi gear Anda",
    icon: Headphones,
  },
] as const;

export function HighlightLayanan() {
  return (
    <section className="container-zugocam mt-4">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {daftarJaminan.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.judul}
              className="flex items-center gap-3 rounded-none border border-[#171717] bg-white px-3.5 py-3 shadow-[3px_3px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#171717]"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-none border border-[#171717] bg-[#FFD400] text-[#171717]">
                <Icon size={20} strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#171717]">
                  <T>{item.judul}</T>
                </p>
                <p className="truncate text-[11px] text-[#525866]">
                  <T>{item.subjudul}</T>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
