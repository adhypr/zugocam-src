"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuMobile = [
  { label: "Beranda", href: "/" },
  { label: "Produk", href: "/produk" },
  { label: "Kategori", href: "/kategori" },
  { label: "Promo", href: "/promo" },
  { label: "Artikel", href: "/artikel" },
  { label: "Pusat Bantuan", href: "/pusat-bantuan" },
  { label: "FAQ", href: "/faq" },
] as const;

export function NavigasiToko() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi seluler"
      className="border-b border-[#E5E7EB] bg-[#FAFAFB] lg:hidden"
    >
      <div className="container-zugocam flex items-center gap-2 overflow-x-auto py-2 scrollbar-hidden">
        {menuMobile.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-none px-3.5 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? "bg-[#FFD400] text-[#171717]"
                  : "border border-[#E5E7EB] bg-white text-[#525866]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
