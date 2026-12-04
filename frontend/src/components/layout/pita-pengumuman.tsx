import Link from "next/link";
import { Headphones, MapPin, PackageSearch } from "lucide-react";

export function PitaPengumuman() {
  return (
    <div className="overflow-hidden bg-[#171717] text-white">
      <div className="container-zugocam flex min-h-11 items-center justify-between gap-8">
        <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-24px),transparent)]">
          <div className="promo-marquee gap-12 whitespace-nowrap text-sm font-semibold">
            {Array.from({ length: 4 }).map((_, index) => (
              <span
                key={index}
                className="flex items-center gap-3 text-[#FFD400]"
                aria-hidden={index > 1}
              >
                <span className="text-lg">✳</span>
                Temukan kamera dan perlengkapan fotografi pilihan bersama
                ZUGOCAM.
              </span>
            ))}
          </div>
        </div>

        <div className="ml-auto hidden shrink-0 items-center justify-end gap-6 text-xs text-gray-200 lg:flex">
          <Link
            href="/lacak-pesanan"
            className="flex items-center gap-2 transition-colors hover:text-[#FFD400]"
          >
            <PackageSearch size={16} />
            Lacak Pesanan
          </Link>

          <Link
            href="/lokasi-toko"
            className="flex items-center gap-2 transition-colors hover:text-[#FFD400]"
          >
            <MapPin size={16} />
            Lokasi Toko
          </Link>

          <Link
            href="/kontak"
            className="flex items-center gap-2 transition-colors hover:text-[#FFD400]"
          >
            <Headphones size={16} />
            Hubungi Kami
          </Link>
        </div>
      </div>
    </div>
  );
}
