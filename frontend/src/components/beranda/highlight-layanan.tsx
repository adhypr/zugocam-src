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
    subjudul: "VA Bank, QRIS, E-Wallet & COD",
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
      <div className="grid grid-cols-1 gap-3 rounded-none border border-[#E5E7EB] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {daftarJaminan.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.judul}
              className="flex items-center gap-3 rounded-none px-2 py-1"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#FAFAFB] text-[#171717]">
                <Icon size={20} strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#171717]">
                  {item.judul}
                </p>
                <p className="truncate text-[11px] text-[#737987]">
                  {item.subjudul}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
