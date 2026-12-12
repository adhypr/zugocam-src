"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowRight, Camera, ChevronDown, Loader2, Search, X } from "lucide-react";

import { PanelEza } from "@/components/ai-chat/panel-eza";
import { usePanelPencarianEza } from "@/features/ai-chat/panel-pencarian.store";
import { useDaftarKategori } from "@/features/kategori/kategori.hooks";
import { useDaftarProduk } from "@/features/produk/produk.hooks";
import { formatRupiah } from "@/lib/format-rupiah";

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
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [saranTerbuka, setSaranTerbuka] = useState(false);
  const [kategori, setKategori] = useState("semua");
  const isEzaOpen = usePanelPencarianEza((state) => state.isOpen);
  const toggleEza = usePanelPencarianEza((state) => state.toggle);
  const tutupEza = usePanelPencarianEza((state) => state.tutup);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 220);

    return () => window.clearTimeout(timer);
  }, [query]);

  const tampilkanSaran =
    !isEzaOpen && saranTerbuka && query.trim().length >= 2;
  const saranProdukQuery = useDaftarProduk(
    {
      q: debouncedQuery,
      ...(kategori !== "semua" ? { kategori } : {}),
      limit: 6,
    },
    tampilkanSaran && debouncedQuery.length >= 2,
  );
  const daftarSaran = saranProdukQuery.data?.data ?? [];

  useEffect(() => {
    if (!saranTerbuka) return;

    function handleClickOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setSaranTerbuka(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSaranTerbuka(false);
      }
    }

    document.addEventListener("pointerdown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [saranTerbuka]);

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
    setSaranTerbuka(false);
    tutupEza();
    router.push(qs ? `/pencarian?${qs}` : "/pencarian");
  }

  function handleClearQuery() {
    setQuery("");
    setDebouncedQuery("");
    setSaranTerbuka(false);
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
          autoComplete="off"
          value={query}
          onFocus={() => {
            if (!isEzaOpen && query.trim().length >= 2) {
              setSaranTerbuka(true);
            }
          }}
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            setSaranTerbuka(!isEzaOpen && next.trim().length >= 2);
          }}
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
            onClick={() => {
              setSaranTerbuka(false);
              toggleEza();
            }}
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

      {tampilkanSaran && (
        <div
          role="region"
          aria-label={t("Saran produk")}
          className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-[70vh] overflow-y-auto rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]"
        >
          {saranProdukQuery.isFetching && daftarSaran.length === 0 ? (
            <div className="flex items-center gap-2 px-4 py-4 text-xs font-semibold text-[#525252]">
              <Loader2 className="size-4 animate-spin text-[#171717]" />
              <span>
                <T>{"Mencari produk..."}</T>
              </span>
            </div>
          ) : daftarSaran.length === 0 ? (
            <div className="px-4 py-4 text-xs text-[#737373]">
              <T>{"Tidak ada produk yang cocok."}</T>
            </div>
          ) : (
            <>
              <div className="divide-y divide-[#E5E7EB]">
                {daftarSaran.map((item) => (
                  <Link
                    key={item.id}
                    href={`/produk/${encodeURIComponent(item.slug)}`}
                    onClick={() => setSaranTerbuka(false)}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-[#FFFDF2]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden border border-[#E5E7EB] bg-[#F9FAFB]">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="44px"
                            unoptimized
                            className="object-contain p-1"
                          />
                        ) : (
                          <Camera size={16} className="text-[#C6CAD2]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#171717]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] font-medium text-[#737373]">
                          {item.category.name}
                          {item.brand ? ` · ${item.brand}` : ""}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-xs font-black text-[#171717]">
                      {formatRupiah(item.price)}
                    </span>
                  </Link>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const params = new URLSearchParams();
                  const keyword = query.trim();
                  if (keyword) params.set("q", keyword);
                  if (kategori !== "semua") params.set("kategori", kategori);
                  setSaranTerbuka(false);
                  router.push(`/pencarian?${params.toString()}`);
                }}
                className="flex w-full items-center justify-between border-t border-[#171717] bg-[#F9FAFB] px-4 py-2.5 text-xs font-black text-[#171717] transition-colors hover:bg-[#FFD400]"
              >
                <span>
                  <T>{"Lihat semua hasil"}</T>
                </span>
                <ArrowRight className="size-3.5" />
              </button>
            </>
          )}
        </div>
      )}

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
