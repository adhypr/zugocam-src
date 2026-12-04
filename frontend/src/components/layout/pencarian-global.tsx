"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Bot, ChevronDown, Search, X } from "lucide-react";

import { PanelEza } from "@/components/ai-chat/panel-eza";

const kategoriPencarian = [
  { value: "semua", label: "All" },
  { value: "kamera", label: "Kamera" },
  { value: "lensa", label: "Lensa" },
  { value: "drone", label: "Drone" },
  { value: "aksesori", label: "Aksesori" },
];

export function PencarianGlobal() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState("");
  const [kategori, setKategori] = useState("semua");
  const [isEzaOpen, setIsEzaOpen] = useState(false);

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
    router.push(qs ? `/pencarian?${qs}` : "/pencarian");
  }

  function handleClearQuery() {
    setQuery("");
    inputRef.current?.focus();
  }

  const hasQuery = query.trim().length > 0;

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`flex items-center rounded-full p-1 transition-all ${
          isEzaOpen
            ? "border-2 border-[#FFD400] bg-white shadow-sm ring-4 ring-[#FFD400]/20"
            : "border border-[#E5E7EB] bg-[#F4F5F7] focus-within:border-[#FFD400] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#FFD400]/25"
        }`}
      >
        {/* Dropdown Kategori */}
        <div className="relative hidden shrink-0 items-center border-r border-[#E5E7EB] pl-3 pr-2 sm:flex">
          <label htmlFor="pencarian-kategori" className="sr-only">
            Kategori pencarian
          </label>
          <select
            id="pencarian-kategori"
            value={kategori}
            onChange={(event) => setKategori(event.target.value)}
            className="cursor-pointer appearance-none bg-transparent pr-4 text-xs font-semibold text-[#171717] focus:outline-none"
          >
            {kategoriPencarian.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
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
          Cari kamera dan perlengkapan fotografi
        </label>
        <input
          id="pencarian-input"
          ref={inputRef}
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari Mirrorless, DSLR, lensa, drone..."
          className="min-w-0 flex-1 bg-transparent px-3.5 py-1.5 text-xs text-[#171717] placeholder:text-[#858B96] focus:outline-none"
        />

        {/* Tombol Clear */}
        {hasQuery && (
          <button
            type="button"
            onClick={handleClearQuery}
            aria-label="Bersihkan pencarian"
            className="shrink-0 p-1.5 text-[#858B96] transition-colors hover:text-[#171717]"
          >
            <X size={14} />
          </button>
        )}

        {/* Tombol Eza AI + Search Menyatu */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsEzaOpen((prev) => !prev)}
            aria-expanded={isEzaOpen}
            title="Tanya asisten AI Eza untuk rekomendasi & pencarian kamera"
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-extrabold transition-all ${
              isEzaOpen
                ? "border-[#FFD400] bg-[#FFF5B8] text-[#171717]"
                : "border-[#E5E7EB] bg-white text-[#171717] hover:border-[#FFD400] hover:bg-[#FFFBDB]"
            }`}
          >
            <Bot size={15} className="text-[#D6AC00]" />
            <span>Tanya Eza</span>
          </button>

          <button
            type="submit"
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#FFD400] px-4 py-2 text-xs font-bold text-[#171717] transition-colors hover:bg-[#E9BD00] sm:px-5"
          >
            <Search size={14} strokeWidth={2.5} />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>
      </form>

      {isEzaOpen && (
        <PanelEza mode="pencarian" onClose={() => setIsEzaOpen(false)} />
      )}
    </div>
  );
}
