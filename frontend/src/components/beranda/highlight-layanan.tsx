import { T } from "@/i18n/text";

import { IkonZugocam } from "@/components/ui/ikon-zugocam";

const daftarJaminan = [
  {
    judul: "Produk Original",
    subjudul: "Jaminan keaslian & garansi resmi",
    icon: "produkAsli",
  },
  {
    judul: "Pengiriman Aman",
    subjudul: "Packing rapi & berasuransi penuh",
    icon: "pengiriman",
  },
  {
    judul: "Pembayaran Mudah",
    subjudul: "VA Bank, QRIS & E-Wallet via Midtrans",
    icon: "bank",
  },
  {
    judul: "Layanan Pelanggan",
    subjudul: "Siap membantu konsultasi gear Anda",
    icon: "layanan",
  },
] as const;

export function HighlightLayanan() {
  return (
    <section className="container-zugocam mt-4">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
        {daftarJaminan.map((item) => {
          return (
            <div
              key={item.judul}
              className="flex flex-col items-start gap-2 rounded-none sm:flex-row sm:items-center sm:gap-3 border border-[#171717] bg-white px-3 py-3 sm:px-3.5 shadow-[3px_3px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#171717]"
            >
              <span className="flex size-10 shrink-0 sm:size-16 items-center justify-center">
                <IkonZugocam nama={item.icon} ukuran={64} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#171717]">
                  <T>{item.judul}</T>
                </p>
                <p className="text-[11px] leading-relaxed text-[#525866]">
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
