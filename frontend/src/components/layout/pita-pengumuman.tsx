import { T } from "@/i18n/text";

import Link from "next/link";

import {
  Award,
  Headphones,
  Percent,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";

const keunggulanAtas = [
  {
    label: "Gratis Ongkir Pembelian Tertentu",
    href: "/promo",
    icon: Truck,
  },
  {
    label: "Produk Original & Garansi Resmi",
    href: "/tentang-kami",
    icon: ShieldCheck,
  },
  {
    label: "Layanan Pelanggan Responsif",
    href: "/kontak",
    icon: Headphones,
  },
  {
    label: "Promo Khusus & Diskon Menarik",
    href: "/promo",
    icon: Percent,
  },
  {
    label: "Kamera & Lensa Pilihan Terbaru",
    href: "/produk",
    icon: Sparkles,
  },
] as const;

export function PitaPengumuman() {
  return (
    <div className="border-b border-white/10 bg-[#171717] text-white">
      <div className="container-zugocam flex min-h-10 items-center justify-between gap-4 py-1.5 text-[11px] font-semibold">
        <div className="flex w-full items-center justify-between gap-4 overflow-x-auto scrollbar-hidden">
          {keunggulanAtas.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex shrink-0 items-center gap-2 text-gray-200 transition-colors hover:text-[#FFD400]"
              >
                <Icon size={14} className="shrink-0 text-[#FFD400]" />
                <span>
                  <T>{item.label}</T>
                </span>
              </Link>
            );
          })}
        </div>

        <Link
          href="/lacak-pesanan"
          className="hidden shrink-0 items-center gap-1.5 rounded-none border border-white/15 px-3 py-1 text-[10px] font-bold text-[#FFD400] transition-colors hover:border-[#FFD400] xl:inline-flex"
        >
          <Award size={12} />
          <span>
            <T>{"Lacak Pesanan"}</T>
          </span>
        </Link>
      </div>
    </div>
  );
}
