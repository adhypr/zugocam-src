"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

interface KategoriArtikelProps {
  readonly categories: readonly string[];
  readonly selected: string | null;
  readonly totalCount: number;
  readonly onSelect: (category: string | null) => void;
  readonly disabled?: boolean;
}

/**
 * Filter pill kategori artikel bergaya toolbar BliKamera.
 */
export function KategoriArtikel({
  categories,
  selected,
  totalCount,
  onSelect,
  disabled = false,
}: KategoriArtikelProps) {
  const { t } = useBahasa();

  const semuaKategori = [null, ...categories];

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      aria-label={t("Filter kategori artikel")}
    >
      {semuaKategori.map((category) => {
        const aktif = selected === category;

        return (
          <button
            key={category ?? "semua"}
            type="button"
            disabled={disabled}
            aria-pressed={aktif}
            onClick={() => onSelect(category)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              aktif
                ? "bg-[#171717] text-[#FFD400]"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <T>{category === null ? `Semua (${totalCount})` : category}</T>
          </button>
        );
      })}
    </div>
  );
}
