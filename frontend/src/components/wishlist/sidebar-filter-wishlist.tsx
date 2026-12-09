"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export type FilterKetersediaan = "semua" | "tersedia" | "terbatas" | "habis";

export interface StateFilterWishlist {
  kategori: string;
  brand: string;
  ketersediaan: FilterKetersediaan;
  minHarga: string;
  maxHarga: string;
}

export interface OpsiFilterCount {
  readonly label: string;
  readonly count: number;
}

interface SidebarFilterWishlistProps {
  readonly filter: StateFilterWishlist;
  readonly opsiKategori: OpsiFilterCount[];
  readonly opsiBrand: OpsiFilterCount[];
  readonly hitungKetersediaan: {
    semua: number;
    tersedia: number;
    terbatas: number;
    habis: number;
  };
  readonly onUbahFilter: (next: StateFilterWishlist) => void;
  readonly onReset: () => void;
}

export function SidebarFilterWishlist({
  filter,
  opsiKategori,
  opsiBrand,
  hitungKetersediaan,
  onUbahFilter,
  onReset,
}: SidebarFilterWishlistProps) {
  const { t } = useBahasa();

  const [bukaKategori, setBukaKategori] = useState(true);
  const [bukaBrand, setBukaBrand] = useState(true);
  const [bukaStok, setBukaStok] = useState(true);
  const [bukaHarga, setBukaHarga] = useState(true);

  const [draftMinHarga, setDraftMinHarga] = useState(filter.minHarga);
  const [draftMaxHarga, setDraftMaxHarga] = useState(filter.maxHarga);

  function terapkanRentangHarga() {
    onUbahFilter({
      ...filter,
      minHarga: draftMinHarga.replace(/[^\d]/g, ""),
      maxHarga: draftMaxHarga.replace(/[^\d]/g, ""),
    });
  }

  function handleResetSemua() {
    setDraftMinHarga("");
    setDraftMaxHarga("");
    onReset();
  }

  const adaFilterAktif =
    filter.kategori !== "semua" ||
    filter.brand !== "semua" ||
    filter.ketersediaan !== "semua" ||
    filter.minHarga !== "" ||
    filter.maxHarga !== "";

  return (
    <aside className="rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]">
      {/* Header Hitam */}
      <div className="bg-[#171717] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white">
        <T>{"Filter Favorit"}</T>
      </div>

      <div className="divide-y divide-[#E5E7EB]">
        {/* Kategori */}
        <div className="p-3.5">
          <button
            type="button"
            onClick={() => setBukaKategori((prev) => !prev)}
            className="flex w-full items-center justify-between text-xs font-black text-[#171717]"
          >
            <span>
              <T>{"Kategori"}</T>
            </span>
            {bukaKategori ? (
              <ChevronUp className="size-3.5 text-[#525252]" />
            ) : (
              <ChevronDown className="size-3.5 text-[#525252]" />
            )}
          </button>

          {bukaKategori && (
            <div className="mt-2.5 space-y-1.5 text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-[#171717]">
                <input
                  type="radio"
                  name="wishlist-kategori"
                  checked={filter.kategori === "semua"}
                  onChange={() =>
                    onUbahFilter({ ...filter, kategori: "semua" })
                  }
                  className="size-3.5 accent-[#171717]"
                />
                <span className="font-semibold">
                  <T>{"Semua Kategori ("}</T>
                  {hitungKetersediaan.semua})
                </span>
              </label>

              {opsiKategori.map((opsi) => (
                <label
                  key={opsi.label}
                  className="flex cursor-pointer items-center gap-2 text-[#404040] hover:text-[#171717]"
                >
                  <input
                    type="radio"
                    name="wishlist-kategori"
                    checked={filter.kategori === opsi.label}
                    onChange={() =>
                      onUbahFilter({ ...filter, kategori: opsi.label })
                    }
                    className="size-3.5 accent-[#171717]"
                  />
                  <span className="truncate">
                    <T>{opsi.label}</T> ({opsi.count})
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Brand */}
        <div className="p-3.5">
          <button
            type="button"
            onClick={() => setBukaBrand((prev) => !prev)}
            className="flex w-full items-center justify-between text-xs font-black text-[#171717]"
          >
            <span>Brand</span>
            {bukaBrand ? (
              <ChevronUp className="size-3.5 text-[#525252]" />
            ) : (
              <ChevronDown className="size-3.5 text-[#525252]" />
            )}
          </button>

          {bukaBrand && (
            <div className="mt-2.5 space-y-1.5 text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-[#171717]">
                <input
                  type="radio"
                  name="wishlist-brand"
                  checked={filter.brand === "semua"}
                  onChange={() => onUbahFilter({ ...filter, brand: "semua" })}
                  className="size-3.5 accent-[#171717]"
                />
                <span className="font-semibold">
                  <T>{"Semua Brand ("}</T>
                  {hitungKetersediaan.semua})
                </span>
              </label>

              {opsiBrand.map((opsi) => (
                <label
                  key={opsi.label}
                  className="flex cursor-pointer items-center gap-2 text-[#404040] hover:text-[#171717]"
                >
                  <input
                    type="radio"
                    name="wishlist-brand"
                    checked={filter.brand === opsi.label}
                    onChange={() =>
                      onUbahFilter({ ...filter, brand: opsi.label })
                    }
                    className="size-3.5 accent-[#171717]"
                  />
                  <span className="truncate">
                    <T>{opsi.label}</T> ({opsi.count})
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Ketersediaan (Tanpa Pre-Order) */}
        <div className="p-3.5">
          <button
            type="button"
            onClick={() => setBukaStok((prev) => !prev)}
            className="flex w-full items-center justify-between text-xs font-black text-[#171717]"
          >
            <span>
              <T>{"Ketersediaan"}</T>
            </span>
            {bukaStok ? (
              <ChevronUp className="size-3.5 text-[#525252]" />
            ) : (
              <ChevronDown className="size-3.5 text-[#525252]" />
            )}
          </button>

          {bukaStok && (
            <div className="mt-2.5 space-y-1.5 text-xs">
              {(
                [
                  {
                    id: "semua",
                    label: "Semua",
                    count: hitungKetersediaan.semua,
                  },
                  {
                    id: "tersedia",
                    label: "Tersedia",
                    count: hitungKetersediaan.tersedia,
                  },
                  {
                    id: "terbatas",
                    label: "Stok Terbatas",
                    count: hitungKetersediaan.terbatas,
                  },
                  {
                    id: "habis",
                    label: "Stok Habis",
                    count: hitungKetersediaan.habis,
                  },
                ] as const
              ).map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-2 text-[#404040] hover:text-[#171717]"
                >
                  <input
                    type="radio"
                    name="wishlist-stok"
                    checked={filter.ketersediaan === item.id}
                    onChange={() =>
                      onUbahFilter({ ...filter, ketersediaan: item.id })
                    }
                    className="size-3.5 accent-[#171717]"
                  />
                  <span>
                    <T>{item.label}</T> ({item.count})
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Rentang Harga */}
        <div className="p-3.5">
          <button
            type="button"
            onClick={() => setBukaHarga((prev) => !prev)}
            className="flex w-full items-center justify-between text-xs font-black text-[#171717]"
          >
            <span>
              <T>{"Rentang Harga"}</T>
            </span>
            {bukaHarga ? (
              <ChevronUp className="size-3.5 text-[#525252]" />
            ) : (
              <ChevronDown className="size-3.5 text-[#525252]" />
            )}
          </button>

          {bukaHarga && (
            <div className="mt-2.5 space-y-2.5">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Rp 0"
                  value={draftMinHarga}
                  onChange={(event) => setDraftMinHarga(event.target.value)}
                  className="h-8 w-full min-w-0 rounded-none border border-[#D4D4D4] px-2 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                />
                <span className="text-xs text-[#737373]">-</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder={t("Rp Maks")}
                  value={draftMaxHarga}
                  onChange={(event) => setDraftMaxHarga(event.target.value)}
                  className="h-8 w-full min-w-0 rounded-none border border-[#D4D4D4] px-2 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={terapkanRentangHarga}
                className="h-9 w-full rounded-none bg-[#FFD400] text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00]"
              >
                <T>{"Terapkan Filter"}</T>
              </button>

              {adaFilterAktif && (
                <button
                  type="button"
                  onClick={handleResetSemua}
                  className="h-8 w-full rounded-none border border-[#D4D4D4] bg-white text-[11px] font-bold uppercase text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
                >
                  <T>{"Reset Filter"}</T>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
