"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { ChevronDown, Search, X } from "lucide-react";

import { PanelEza } from "@/components/ai-chat/panel-eza";
import { usePanelPencarianEza } from "@/features/ai-chat/panel-pencarian.store";
import { useDaftarKategori } from "@/features/kategori/kategori.hooks";

export function PencarianGlobal() {
  const { t } = useBahasa();

  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const ezaTriggerRef = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();

  const { data: kategoriData } = useDaftarKategori({
    page: 1,
    limit: 100,
    sort: "name_asc",
  });

  const kategoriPencarian = [
    { value: "semua", label: "All" },
    ...(kategoriData?.data ?? []).map((item) => ({
      value: item.slug,
      label: item.name,
    })),
  ];

  const [query, setQuery] = useState("");
  const [kategori, setKategori] = useState("semua");
  const isEzaOpen = usePanelPencarianEza((state) => state.isOpen);
  const toggleEza = usePanelPencarianEza((state) => state.toggle);
  const tutupEza = usePanelPencarianEza((state) => state.tutup);

  useEffect(() => {
    if (!isEzaOpen) return;

    function sesuaikanTinggiPanel() {
      const container = containerRef.current;
      if (!container) return;

      const viewport = window.visualViewport;
      const batasBawah = viewport
        ? viewport.offsetTop + viewport.height
        : window.innerHeight;
      const tinggi = Math.max(
        0,
        batasBawah - container.getBoundingClientRect().bottom - 12,
      );
      container.style.setProperty("--eza-available-height", `${tinggi}px`);
      container.style.setProperty(
        "--eza-panel-top",
        `${Math.max(0, container.getBoundingClientRect().bottom)}px`,
      );
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        tutupEza();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        tutupEza();
        ezaTriggerRef.current?.focus({ preventScroll: true });
      }
    }

    sesuaikanTinggiPanel();
    const observer = new ResizeObserver(sesuaikanTinggiPanel);
    if (containerRef.current) observer.observe(containerRef.current);
    window.addEventListener("resize", sesuaikanTinggiPanel);
    window.addEventListener("scroll", sesuaikanTinggiPanel, { passive: true });
    window.visualViewport?.addEventListener("resize", sesuaikanTinggiPanel);
    window.visualViewport?.addEventListener("scroll", sesuaikanTinggiPanel);
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sesuaikanTinggiPanel);
      window.removeEventListener("scroll", sesuaikanTinggiPanel);
      window.visualViewport?.removeEventListener(
        "resize",
        sesuaikanTinggiPanel,
      );
      window.visualViewport?.removeEventListener(
        "scroll",
        sesuaikanTinggiPanel,
      );
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isEzaOpen, tutupEza]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    const keyword = query.trim();

    if (keyword) {
      params.set("q", keyword);
    }

    if (kategori !== "semua") {
      params.set("kategori", kategori);
    }

    const qs = params.toString();
    tutupEza();
    router.push(qs ? `/pencarian?${qs}` : "/pencarian");
  }

  function handleClearQuery() {
    setQuery("");
    inputRef.current?.focus();
  }

  const hasQuery = query.trim().length > 0;

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full min-w-0 max-w-2xl"
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`flex items-center rounded-none p-1 transition-all ${
          isEzaOpen
            ? "border-2 border-[#FFD400] bg-white shadow-sm ring-2 ring-[#FFD400]/20"
            : "border border-[#D1D5DB] bg-white focus-within:border-[#171717]"
        }`}
      >
        {/* Dropdown Kategori */}
        <div className="relative hidden shrink-0 items-center border-r border-[#E5E7EB] pl-2.5 pr-2 sm:flex">
          <label htmlFor="pencarian-kategori" className="sr-only">
            <T>{"Kategori pencarian"}</T>
          </label>
          <select
            id="pencarian-kategori"
            value={kategori}
            onChange={(event) => setKategori(event.target.value)}
            className="cursor-pointer appearance-none bg-transparent pr-4 text-xs font-semibold text-[#171717] focus:outline-none"
          >
            {kategoriPencarian.map((item) => (
              <option key={item.value} value={item.value}>
                <T>{item.label}</T>
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-2 text-[#737987]"
          />
        </div>

        {/* Input Pencarian */}
        <label htmlFor="pencarian-input" className="sr-only">
          <T>{"Cari kamera dan perlengkapan fotografi"}</T>
        </label>
        <input
          id="pencarian-input"
          ref={inputRef}
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("Cari produk, brand, atau kategori kamera...")}
          className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-[#171717] sm:px-3 sm:py-1.5 sm:text-xs placeholder:text-[#858B96] focus:outline-none"
        />

        {/* Tombol Clear */}
        {hasQuery && (
          <button
            type="button"
            onClick={handleClearQuery}
            aria-label={t("Bersihkan pencarian")}
            className="shrink-0 p-1.5 text-[#858B96] transition-colors hover:text-[#171717]"
          >
            <X size={14} />
          </button>
        )}

        {/* Tombol Eza AI + Search Menyatu */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            ref={ezaTriggerRef}
            type="button"
            onClick={toggleEza}
            aria-expanded={isEzaOpen}
            aria-controls={isEzaOpen ? panelId : undefined}
            aria-haspopup="dialog"
            title={t(
              "Tanya asisten AI Eza untuk rekomendasi & pencarian kamera",
            )}
            className={`flex shrink-0 items-center min-h-10 gap-1.5 rounded-none border px-2 py-1.5 sm:min-h-0 sm:px-2.5 text-[11px] font-extrabold transition-all ${
              isEzaOpen
                ? "border-[#FFD400] bg-[#FFF5B8] text-[#171717]"
                : "border-[#E5E7EB] bg-[#FAFAFB] text-[#171717] hover:border-[#FFD400] hover:bg-[#FFFBDB]"
            }`}
          >
            <IkonZugocam nama="eza" ukuran={22} />
            <span className="sr-only sm:not-sr-only">
              <T>{"Tanya Eza"}</T>
            </span>
          </button>

          <button
            type="submit"
            aria-label={t("Cari produk")}
            className="flex h-10 w-10 shrink-0 sm:h-8 sm:w-auto items-center justify-center gap-1.5 rounded-none bg-[#FFD400] px-3 text-xs font-bold text-[#171717] transition-colors hover:bg-[#E9BD00]"
          >
            <Search size={15} strokeWidth={2.5} />
            <span className="hidden xl:inline">
              <T>{"Cari"}</T>
            </span>
          </button>
        </div>
      </form>

      {isEzaOpen && (
        <PanelEza
          id={panelId}
          mode="pencarian"
          placement="searchbar"
          onClose={() => {
            tutupEza();
            ezaTriggerRef.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}
