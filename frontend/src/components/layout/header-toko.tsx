"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Camera, ChevronDown } from "lucide-react";

import { useDaftarKategori } from "@/features/kategori/kategori.hooks";

import { AksiAkunToko } from "./aksi-akun-toko";
import { PencarianGlobal } from "./pencarian-global";
import { PilihanBahasa } from "./pilihan-bahasa";

const daftarBrandMenu = [
  "Sony",
  "Canon",
  "Fujifilm",
  "Nikon",
  "DJI",
  "Sigma",
] as const;

const MAKSIMAL_KATEGORI_DROPDOWN = 10;

type DropdownAktif = "kategori" | "brand" | null;

export function HeaderToko() {
  const { t } = useBahasa();

  const pathname = usePathname();
  const navRef = useRef<HTMLElement | null>(null);
  const [menuTerbuka, setMenuTerbuka] = useState<DropdownAktif>(null);

  const { data: kategoriData, isLoading: kategoriLoading } = useDaftarKategori({
    page: 1,
    limit: 100,
    sort: "name_asc",
  });

  const daftarKategoriDinamis = kategoriData?.data ?? [];
  const kategoriDropdown = daftarKategoriDinamis.slice(
    0,
    MAKSIMAL_KATEGORI_DROPDOWN,
  );
  const adaLebihBanyakKategori =
    daftarKategoriDinamis.length > MAKSIMAL_KATEGORI_DROPDOWN;

  const isBeranda = pathname === "/";
  const isProduk = pathname.startsWith("/produk");
  const isKategori = pathname.startsWith("/kategori");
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
      <div className="container-zugocam flex min-h-16 flex-wrap items-center justify-between gap-x-2 gap-y-2 sm:gap-x-5 py-2.5 2xl:flex-nowrap 2xl:py-0">
        {/* Brand Logo */}
        <Link
          href="/"
          aria-label={t("ZUGOCAM Beranda")}
          className="flex shrink-0 items-center gap-1.5 sm:gap-2.5"
        >
          <span className="flex size-8 items-center sm:size-9 justify-center rounded-none bg-[#171717] text-[#FFD400]">
            <Camera size={20} strokeWidth={2.3} />
          </span>

          <span className="flex flex-col leading-none">
            <span className="text-base font-black italic sm:text-lg tracking-tight text-[#171717]">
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
          aria-label={t("Navigasi utama")}
          className="hidden shrink-0 items-center gap-1 xl:flex"
        >
          <Link
            href="/"
            className={`rounded-none px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              isBeranda
                ? "bg-[#FFD400] text-[#171717]"
                : "text-[#171717] hover:bg-[#F4F5F7]"
            }`}
          >
            <T>{"Beranda"}</T>
          </Link>

          <Link
            href="/produk"
            className={`inline-flex items-center gap-1 rounded-none px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              isProduk
                ? "bg-[#FFD400] text-[#171717]"
                : "text-[#171717] hover:bg-[#F4F5F7]"
            }`}
          >
            <span>
              <T>{"Produk"}</T>
            </span>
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
                isKategori
                  ? "bg-[#FFD400] text-[#171717]"
                  : menuTerbuka === "kategori"
                    ? "bg-[#F4F5F7] text-[#171717]"
                    : "text-[#171717] hover:bg-[#F4F5F7]"
              }`}
            >
              <span>
                <T>{"Kategori"}</T>
              </span>
              <ChevronDown
                size={14}
                className={`transition-transform ${
                  menuTerbuka === "kategori" ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuTerbuka === "kategori" && (
              <div
                className={`absolute left-0 top-full z-50 mt-2 rounded-none border border-[#E5E7EB] bg-white p-1.5 shadow-xl ${
                  kategoriDropdown.length > 6 ? "w-80" : "w-60"
                }`}
              >
                <Link
                  href="/produk"
                  onClick={() => setMenuTerbuka(null)}
                  className="flex items-center justify-between rounded-none px-3 py-2 text-xs font-extrabold text-[#171717] hover:bg-[#FFFBEB]"
                >
                  <span>
                    <T>{"Semua Kategori"}</T>
                  </span>
                  <span className="text-[10px] font-bold text-[#9A7D00]">
                    <T>{"Katalog →"}</T>
                  </span>
                </Link>
                <div className="my-1 border-t border-[#F1F3F5]" />

                {kategoriLoading ? (
                  <p className="px-3 py-2 text-xs text-[#858B96]">
                    <T>{"Memuat kategori..."}</T>
                  </p>
                ) : kategoriDropdown.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-[#858B96]">
                    <T>{"Belum ada kategori aktif"}</T>
                  </p>
                ) : (
                  <div
                    className={
                      kategoriDropdown.length > 6
                        ? "grid grid-cols-2 gap-0.5"
                        : "space-y-0.5"
                    }
                  >
                    {kategoriDropdown.map((item) => (
                      <Link
                        key={item.id}
                        href={`/produk?kategori=${encodeURIComponent(item.slug)}`}
                        onClick={() => setMenuTerbuka(null)}
                        className="flex items-center justify-between gap-2 rounded-none px-3 py-2 text-xs font-semibold text-[#525866] transition-colors hover:bg-[#FFFBDB] hover:text-[#171717]"
                      >
                        <span className="truncate">{item.name}</span>
                        <span className="shrink-0 text-[10px] font-bold text-[#858B96]">
                          {item.productsCount}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {adaLebihBanyakKategori && (
                  <>
                    <div className="my-1 border-t border-[#F1F3F5]" />
                    <Link
                      href="/produk"
                      onClick={() => setMenuTerbuka(null)}
                      className="block rounded-none px-3 py-2 text-center text-[11px] font-black uppercase tracking-wide text-[#9A7D00] hover:bg-[#FFFBEB]"
                    >
                      +
                      {daftarKategoriDinamis.length -
                        MAKSIMAL_KATEGORI_DROPDOWN}
                      <T> </T>
                      <T>{"Kategori Lainnya →"}</T>
                    </Link>
                  </>
                )}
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
                    <T>{brand}</T>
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
            <T>{"Promo"}</T>
          </Link>
        </nav>

        {/* Search Bar */}
        <div className="order-3 flex w-full min-w-0 items-center gap-2 2xl:order-none 2xl:flex-1">
          <div className="shrink-0 sm:hidden">
            <PilihanBahasa />
          </div>
          <div className="min-w-0 flex-1">
            <PencarianGlobal />
          </div>
        </div>

        {/* Wishlist, Akun, Keranjang */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <PilihanBahasa />
          </div>
          <AksiAkunToko />
        </div>
      </div>
    </header>
  );
}
