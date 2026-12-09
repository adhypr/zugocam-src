"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useState, type FormEvent } from "react";

import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";

import type { Kategori } from "@/features/kategori/kategori.types";

export type FilterStok = "semua" | "tersedia" | "terbatas";

interface SidebarFilterProdukProps {
  readonly kategoriList: readonly Kategori[];
  readonly kategoriAktif: string;
  readonly brandAktif: string;
  readonly minPriceAktif?: number;
  readonly maxPriceAktif?: number;
  readonly stokAktif: FilterStok;
  readonly onPilihKategori: (slug: string) => void;
  readonly onPilihBrand: (brand: string) => void;
  readonly onTerapkanHarga: (minPrice?: number, maxPrice?: number) => void;
  readonly onPilihStok: (stok: FilterStok) => void;
  readonly onReset: () => void;
  readonly onTutup?: () => void;
}

const daftarBrandDefault = [
  "Sony",
  "Canon",
  "Fujifilm",
  "Nikon",
  "DJI",
  "Sigma",
  "Tamron",
  "Godox",
] as const;

const presetHarga = [
  { label: "Semua Harga", min: undefined, max: undefined },
  { label: "Di bawah Rp1.000.000", min: undefined, max: 1_000_000 },
  { label: "Rp1.000.000 – Rp5.000.000", min: 1_000_000, max: 5_000_000 },
  { label: "Rp5.000.000 – Rp15.000.000", min: 5_000_000, max: 15_000_000 },
  { label: "Di atas Rp15.000.000", min: 15_000_000, max: undefined },
] as const;

export function SidebarFilterProduk({
  kategoriList,
  kategoriAktif,
  brandAktif,
  minPriceAktif,
  maxPriceAktif,
  stokAktif,
  onPilihKategori,
  onPilihBrand,
  onTerapkanHarga,
  onPilihStok,
  onReset,
  onTutup,
}: SidebarFilterProdukProps) {
  const { t } = useBahasa();

  const [cariBrand, setCariBrand] = useState("");
  const [minInput, setMinInput] = useState(
    minPriceAktif !== undefined ? String(minPriceAktif) : "",
  );
  const [maxInput, setMaxInput] = useState(
    maxPriceAktif !== undefined ? String(maxPriceAktif) : "",
  );

  const [bukaKategori, setBukaKategori] = useState(true);
  const [bukaBrand, setBukaBrand] = useState(true);
  const [bukaHarga, setBukaHarga] = useState(true);
  const [bukaStok, setBukaStok] = useState(true);

  useEffect(() => {
    setMinInput(minPriceAktif !== undefined ? String(minPriceAktif) : "");
  }, [minPriceAktif]);

  useEffect(() => {
    setMaxInput(maxPriceAktif !== undefined ? String(maxPriceAktif) : "");
  }, [maxPriceAktif]);

  const daftarBrand = (() => {
    const semua = new Set<string>(daftarBrandDefault);
    if (brandAktif.trim()) {
      semua.add(brandAktif.trim());
    }
    return Array.from(semua).filter((brand) =>
      brand.toLowerCase().includes(cariBrand.trim().toLowerCase()),
    );
  })();

  function handleSubmitHarga(event?: FormEvent<HTMLFormElement>) {
    if (event) event.preventDefault();

    const parsedMin = minInput.trim() ? Number(minInput.trim()) : undefined;
    const parsedMax = maxInput.trim() ? Number(maxInput.trim()) : undefined;

    const minValid =
      parsedMin !== undefined && Number.isFinite(parsedMin) && parsedMin >= 0
        ? Math.floor(parsedMin)
        : undefined;
    const maxValid =
      parsedMax !== undefined && Number.isFinite(parsedMax) && parsedMax >= 0
        ? Math.floor(parsedMax)
        : undefined;

    if (
      minValid !== undefined &&
      maxValid !== undefined &&
      minValid > maxValid
    ) {
      onTerapkanHarga(maxValid, minValid);
      return;
    }

    onTerapkanHarga(minValid, maxValid);
  }

  return (
    <aside className="rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]">
      {/* Header Sidebar */}
      <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#171717]">
          <SlidersHorizontal size={14} />
          <span>
            <T>{"Filter Produk"}</T>
          </span>
        </div>

        {onTutup && (
          <button
            type="button"
            onClick={onTutup}
            aria-label={t("Sembunyikan panel filter")}
            className="flex size-6 items-center justify-center rounded-none text-[#525866] transition-colors hover:bg-[#F4F5F7] hover:text-[#171717]"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Bagian Kategori */}
      <div className="border-b border-[#E5E7EB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => setBukaKategori((prev) => !prev)}
          className="flex w-full items-center justify-between text-left text-xs font-extrabold text-[#171717]"
        >
          <span>
            <T>{"Kategori"}</T>
          </span>
          <ChevronDown
            size={14}
            className={`transition-transform ${bukaKategori ? "rotate-180" : ""}`}
          />
        </button>

        {bukaKategori && (
          <div className="mt-3 space-y-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#525866] hover:text-[#171717]">
              <input
                type="radio"
                name="sidebar-kategori"
                checked={kategoriAktif === ""}
                onChange={() => onPilihKategori("")}
                className="size-3.5 cursor-pointer accent-[#FFD400]"
              />
              <span
                className={
                  kategoriAktif === "" ? "font-bold text-[#171717]" : ""
                }
              >
                <T>{"Semua Kategori"}</T>
              </span>
            </label>

            {kategoriList.map((kat) => {
              const aktif = kategoriAktif === kat.slug;
              return (
                <label
                  key={kat.id}
                  className="flex cursor-pointer items-center justify-between gap-2 text-xs text-[#525866] hover:text-[#171717]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <input
                      type="radio"
                      name="sidebar-kategori"
                      checked={aktif}
                      onChange={() => onPilihKategori(kat.slug)}
                      className="size-3.5 shrink-0 cursor-pointer accent-[#FFD400]"
                    />
                    <span
                      className={`truncate ${
                        aktif ? "font-bold text-[#171717]" : ""
                      }`}
                    >
                      {kat.name}
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] text-[#858B96]">
                    ({kat.productsCount})
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Bagian Brand */}
      <div className="border-b border-[#E5E7EB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => setBukaBrand((prev) => !prev)}
          className="flex w-full items-center justify-between text-left text-xs font-extrabold text-[#171717]"
        >
          <span>Brand</span>
          <ChevronDown
            size={14}
            className={`transition-transform ${bukaBrand ? "rotate-180" : ""}`}
          />
        </button>

        {bukaBrand && (
          <div className="mt-3 space-y-2.5">
            <div className="relative">
              <Search
                size={13}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#858B96]"
              />
              <input
                type="text"
                value={cariBrand}
                onChange={(event) => setCariBrand(event.target.value)}
                placeholder={t("Cari brand...")}
                className="h-8 w-full rounded-none border border-[#E5E7EB] bg-[#FAFAFB] pl-8 pr-2.5 text-xs text-[#171717] placeholder:text-[#858B96] focus:border-[#171717] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#525866] hover:text-[#171717]">
                <input
                  type="radio"
                  name="sidebar-brand"
                  checked={brandAktif === ""}
                  onChange={() => onPilihBrand("")}
                  className="size-3.5 cursor-pointer accent-[#FFD400]"
                />
                <span
                  className={
                    brandAktif === "" ? "font-bold text-[#171717]" : ""
                  }
                >
                  <T>{"Semua Brand"}</T>
                </span>
              </label>

              {daftarBrand.map((brand) => {
                const aktif = brandAktif.toLowerCase() === brand.toLowerCase();
                return (
                  <label
                    key={brand}
                    className="flex cursor-pointer items-center gap-2 text-xs text-[#525866] hover:text-[#171717]"
                  >
                    <input
                      type="radio"
                      name="sidebar-brand"
                      checked={aktif}
                      onChange={() => onPilihBrand(brand)}
                      className="size-3.5 cursor-pointer accent-[#FFD400]"
                    />
                    <span className={aktif ? "font-bold text-[#171717]" : ""}>
                      {brand}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bagian Rentang Harga */}
      <div className="border-b border-[#E5E7EB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => setBukaHarga((prev) => !prev)}
          className="flex w-full items-center justify-between text-left text-xs font-extrabold text-[#171717]"
        >
          <span>
            <T>{"Rentang Harga"}</T>
          </span>
          <ChevronDown
            size={14}
            className={`transition-transform ${bukaHarga ? "rotate-180" : ""}`}
          />
        </button>

        {bukaHarga && (
          <div className="mt-3 space-y-3">
            <form onSubmit={handleSubmitHarga} className="space-y-2">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  value={minInput}
                  onChange={(event) => setMinInput(event.target.value)}
                  placeholder="Rp Min"
                  className="h-8 w-full min-w-0 rounded-none border border-[#E5E7EB] bg-white px-2 text-[11px] text-[#171717] placeholder:text-[#858B96] focus:border-[#171717] focus:outline-none"
                />
                <span className="text-xs text-[#858B96]">—</span>
                <input
                  type="number"
                  min={0}
                  value={maxInput}
                  onChange={(event) => setMaxInput(event.target.value)}
                  placeholder="Rp Max"
                  className="h-8 w-full min-w-0 rounded-none border border-[#E5E7EB] bg-white px-2 text-[11px] text-[#171717] placeholder:text-[#858B96] focus:border-[#171717] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="h-8 w-full rounded-none bg-[#FFD400] text-[11px] font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
              >
                <T>{"Terapkan"}</T>
              </button>
            </form>

            <div className="space-y-2 pt-1">
              {presetHarga.map((preset) => {
                const aktif =
                  minPriceAktif === preset.min && maxPriceAktif === preset.max;
                return (
                  <label
                    key={preset.label}
                    className="flex cursor-pointer items-center gap-2 text-xs text-[#525866] hover:text-[#171717]"
                  >
                    <input
                      type="radio"
                      name="sidebar-preset-harga"
                      checked={aktif}
                      onChange={() => onTerapkanHarga(preset.min, preset.max)}
                      className="size-3.5 cursor-pointer accent-[#FFD400]"
                    />
                    <span className={aktif ? "font-bold text-[#171717]" : ""}>
                      <T>{preset.label}</T>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bagian Ketersediaan (Tanpa Pre-Order) */}
      <div className="border-b border-[#E5E7EB] px-4 py-3.5">
        <button
          type="button"
          onClick={() => setBukaStok((prev) => !prev)}
          className="flex w-full items-center justify-between text-left text-xs font-extrabold text-[#171717]"
        >
          <span>
            <T>{"Ketersediaan"}</T>
          </span>
          <ChevronDown
            size={14}
            className={`transition-transform ${bukaStok ? "rotate-180" : ""}`}
          />
        </button>

        {bukaStok && (
          <div className="mt-3 space-y-2">
            {(
              [
                { value: "semua", label: "Semua Produk" },
                { value: "tersedia", label: "Ready Stock" },
                { value: "terbatas", label: "Stok Terbatas (1–5)" },
              ] as const
            ).map((opsi) => {
              const aktif = stokAktif === opsi.value;
              return (
                <label
                  key={opsi.value}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#525866] hover:text-[#171717]"
                >
                  <input
                    type="radio"
                    name="sidebar-stok"
                    checked={aktif}
                    onChange={() => onPilihStok(opsi.value)}
                    className="size-3.5 cursor-pointer accent-[#FFD400]"
                  />
                  <span className={aktif ? "font-bold text-[#171717]" : ""}>
                    <T>{opsi.label}</T>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Tombol Bawah */}
      <div className="space-y-2 p-4">
        <button
          type="button"
          onClick={() => handleSubmitHarga()}
          className="h-9 w-full rounded-none bg-[#FFD400] text-[11px] font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
        >
          <T>{"Terapkan Filter"}</T>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="h-9 w-full rounded-none border border-[#D1D5DB] bg-white text-[11px] font-extrabold uppercase tracking-wider text-[#171717] transition-colors hover:border-[#171717]"
        >
          <T>{"Reset Semua"}</T>
        </button>
      </div>
    </aside>
  );
}
