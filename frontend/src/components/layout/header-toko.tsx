"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Camera, ChevronDown } from "lucide-react";

import { AksiAkunToko } from "./aksi-akun-toko";
import { PencarianGlobal } from "./pencarian-global";

const daftarKategoriMenu = [
  { label: "Kamera Mirrorless", slug: "kamera-mirrorless" },
  { label: "Kamera DSLR", slug: "kamera-dslr" },
  { label: "Lensa Kamera", slug: "lensa" },
  { label: "Drone & Aerial", slug: "drone" },
  { label: "Action Camera", slug: "action-camera" },
  { label: "Aksesori Studio", slug: "aksesori" },
] as const;

const daftarBrandMenu = [
  "Sony",
  "Canon",
  "Fujifilm",
  "Nikon",
  "DJI",
  "Sigma",
] as const;

type DropdownAktif = "kategori" | "brand" | null;

export function HeaderToko() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement | null>(null);
  const [menuTerbuka, setMenuTerbuka] = useState<DropdownAktif>(null);

  const isBeranda = pathname === "/";
  const isProduk = pathname.startsWith("/produk");
  const isPromo = pathname.startsWith("/promo");

  useEffect(() => {
    setMenuTerbuka(null);
  }, [pathname]);

  useEffect(() => {
    if (!menuTerbuka) return;

    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setMenuTerbuka(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuTerbuka(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuTerbuka]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white shadow-2xs">
      <div className="container-zugocam flex min-h-16 flex-wrap items-center justify-between gap-x-5 gap-y-2.5 py-2.5 lg:flex-nowrap lg:py-0">
        {/* Brand Logo */}
        <Link
          href="/"
          aria-label="ZUGOCAM Beranda"
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="flex size-9 items-center justify-center rounded-none bg-[#171717] text-[#FFD400]">
            <Camera size={20} strokeWidth={2.3} />
          </span>

          <span className="flex flex-col leading-none">
            <span className="text-lg font-black italic tracking-tight text-[#171717]">
              ZUGO<span className="text-[#D6AC00]">CAM</span>
            </span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#737987]">
              Official Pro Gear
            </span>
          </span>
        </Link>

        {/* Inline Menu Navigasi (Desktop) */}
        <nav
          ref={navRef}
          aria-label="Navigasi utama"
          className="hidden shrink-0 items-center gap-1 lg:flex"
        >
          <Link
            href="/"
            className={`rounded-none px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              isBeranda
                ? "bg-[#FFD400] text-[#171717]"
                : "text-[#171717] hover:bg-[#F4F5F7]"
            }`}
          >
            Beranda
          </Link>

          <Link
            href="/produk"
            className={`inline-flex items-center gap-1 rounded-none px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              isProduk
                ? "bg-[#FFD400] text-[#171717]"
                : "text-[#171717] hover:bg-[#F4F5F7]"
            }`}
          >
            <span>Produk</span>
          </Link>

          {/* Dropdown Kategori */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={menuTerbuka === "kategori"}
              onClick={() =>
                setMenuTerbuka((prev) =>
                  prev === "kategori" ? null : "kategori",
                )
              }
              className={`inline-flex items-center gap-1 rounded-none px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                menuTerbuka === "kategori"
                  ? "bg-[#F4F5F7] text-[#171717]"
                  : "text-[#171717] hover:bg-[#F4F5F7]"
              }`}
            >
              <span>Kategori</span>
              <ChevronDown
                size={14}
                className={`transition-transform ${
                  menuTerbuka === "kategori" ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuTerbuka === "kategori" && (
              <div className="absolute left-0 top-full z-50 mt-2 w-56 rounded-none border border-[#E5E7EB] bg-white p-1.5 shadow-xl">
                <Link
                  href="/kategori"
                  onClick={() => setMenuTerbuka(null)}
                  className="block rounded-none px-3 py-2 text-xs font-extrabold text-[#171717] hover:bg-[#FFFBEB]"
                >
                  Semua Kategori
                </Link>
                <div className="my-1 border-t border-[#F1F3F5]" />
                {daftarKategoriMenu.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/produk?kategori=${encodeURIComponent(item.slug)}`}
                    onClick={() => setMenuTerbuka(null)}
                    className="block rounded-none px-3 py-2 text-xs font-semibold text-[#525866] transition-colors hover:bg-[#FFFBDB] hover:text-[#171717]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Dropdown Brand */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={menuTerbuka === "brand"}
              onClick={() =>
                setMenuTerbuka((prev) => (prev === "brand" ? null : "brand"))
              }
              className={`inline-flex items-center gap-1 rounded-none px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                menuTerbuka === "brand"
                  ? "bg-[#F4F5F7] text-[#171717]"
                  : "text-[#171717] hover:bg-[#F4F5F7]"
              }`}
            >
              <span>Brand</span>
              <ChevronDown
                size={14}
                className={`transition-transform ${
                  menuTerbuka === "brand" ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuTerbuka === "brand" && (
              <div className="absolute left-0 top-full z-50 mt-2 w-44 rounded-none border border-[#E5E7EB] bg-white p-1.5 shadow-xl">
                {daftarBrandMenu.map((brand) => (
                  <Link
                    key={brand}
                    href={`/produk?brand=${encodeURIComponent(brand)}`}
                    onClick={() => setMenuTerbuka(null)}
                    className="block rounded-none px-3 py-2 text-xs font-semibold text-[#525866] transition-colors hover:bg-[#FFFBDB] hover:text-[#171717]"
                  >
                    {brand}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/promo"
            className={`rounded-none px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              isPromo
                ? "bg-[#FFD400] text-[#171717]"
                : "text-[#171717] hover:bg-[#F4F5F7]"
            }`}
          >
            Promo
          </Link>
        </nav>

        {/* Search Bar */}
        <div className="order-3 w-full min-w-0 lg:order-none lg:flex-1">
          <PencarianGlobal />
        </div>

        {/* Wishlist, Akun, Keranjang */}
        <AksiAkunToko />
      </div>
    </header>
  );
}
