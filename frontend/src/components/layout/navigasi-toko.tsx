"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChevronDown, Grid2X2, Percent } from "lucide-react";

const navigasiUtama = [
  { label: "Beranda", href: "/" },
  { label: "Produk", href: "/produk" },
  { label: "Tentang Kami", href: "/tentang-kami" },
  { label: "FAQ", href: "/faq" },
  { label: "Artikel", href: "/artikel" },
  { label: "Kontak", href: "/kontak" },
];

const daftarKategori = [
  { label: "Kamera Mirrorless", slug: "kamera-mirrorless" },
  { label: "Kamera DSLR", slug: "kamera-dslr" },
  { label: "Kamera Pocket", slug: "kamera-pocket" },
  { label: "Lensa Kamera", slug: "lensa" },
  { label: "Drone", slug: "drone" },
  { label: "Action Camera", slug: "action-camera" },
  { label: "Aksesori Kamera", slug: "aksesori" },
];

export function NavigasiToko() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="sticky top-0 z-40 bg-[#FFD400] shadow-sm"
    >
      <div className="container-zugocam flex min-h-16 items-center gap-6">
        <details className="group relative shrink-0">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-xl bg-[#171717] px-5 text-sm font-bold text-white transition-colors hover:bg-[#303030] [&::-webkit-details-marker]:hidden">
            <Grid2X2 size={19} />
            <span className="hidden sm:inline">Semua Kategori</span>
            <ChevronDown
              size={17}
              className="transition-transform group-open:rotate-180"
            />
          </summary>

          <div className="absolute left-0 top-full mt-3 min-w-64 rounded-2xl border border-[#E5E7EB] bg-white p-3 shadow-xl">
            <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#858B96]">
              Kategori Produk
            </p>

            {daftarKategori.map((kategori) => (
              <Link
                key={kategori.slug}
                href={`/kategori?slug=${kategori.slug}`}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#171717] transition-colors hover:bg-[#FFFBDB] hover:text-[#927500]"
              >
                {kategori.label}
              </Link>
            ))}
          </div>
        </details>

        <div className="scrollbar-hidden flex min-w-0 flex-1 items-center gap-7 overflow-x-auto">
          {navigasiUtama.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-16 shrink-0 items-center text-sm font-bold transition-colors hover:text-[#6B5600] after:absolute after:bottom-3 after:left-0 after:h-[3px] after:w-0 after:bg-[#171717] after:transition-all hover:after:w-full ${
                  active ? "text-[#171717] after:w-full" : "text-[#171717]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <Link
          href="/flash-sale"
          className="hidden shrink-0 items-center gap-2 rounded-full bg-[#171717] px-5 py-2.5 text-sm font-bold text-white transition-all hover:scale-[1.03] hover:bg-[#303030] hover:text-[#FFD400] lg:flex"
        >
          <Percent size={16} />
          Flash Sale
        </Link>
      </div>
    </nav>
  );
}
