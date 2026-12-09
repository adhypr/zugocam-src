"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useState, type SubmitEvent } from "react";

import { useRouter } from "next/navigation";

import { Search, X } from "lucide-react";

import { SaranPencarian } from "./saran-pencarian";

// Properti formulir pencarian.
interface FormulirPencarianProps {
  readonly initialQuery: string;
}

// Formulir pencarian dengan autocomplete.
export function FormulirPencarian({ initialQuery }: FormulirPencarianProps) {
  const { t } = useBahasa();

  const router = useRouter();

  const [query, setQuery] = useState(initialQuery);
  const [isFocused, setIsFocused] = useState(false);

  // Menyesuaikan input ketika parameter URL berubah.
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  // Mengarahkan pengguna ke halaman hasil pencarian.
  function lakukanPencarian(kataKunci: string) {
    const nilai = kataKunci.trim();

    setQuery(nilai);
    setIsFocused(false);

    if (nilai.length === 0) {
      router.push("/pencarian");
      return;
    }

    router.push(`/pencarian?q=${encodeURIComponent(nilai)}`);
  }

  // Menangani pengiriman formulir.
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    lakukanPencarian(query);
  }

  return (
    <div className="relative z-20 mx-auto w-full max-w-3xl">
      <form
        role="search"
        onSubmit={handleSubmit}
        className="relative flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-2 shadow-sm transition focus-within:border-yellow-400 focus-within:ring-4 focus-within:ring-yellow-400/10"
      >
        <Search className="ml-3 size-5 shrink-0 text-neutral-400" />

        <input
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder={t("Cari kamera, lensa, merek, atau model...")}
          autoComplete="off"
          aria-label={t("Cari produk")}
          className="h-12 min-w-0 flex-1 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
        />

        {query.length > 0 && (
          <button
            type="button"
            aria-label={t("Hapus kata kunci")}
            onClick={() => {
              setQuery("");
              setIsFocused(true);
            }}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900"
          >
            <X className="size-4" />
          </button>
        )}

        <button
          type="submit"
          className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-yellow-400 px-5 text-sm font-bold text-neutral-950 transition hover:bg-yellow-300"
        >
          <Search className="size-4" />
          <T>{"Cari"}</T>
        </button>
      </form>

      {isFocused && (
        <div
          onBlur={(event) => {
            const target = event.relatedTarget;

            if (
              !(target instanceof Node) ||
              !event.currentTarget.contains(target)
            ) {
              setIsFocused(false);
            }
          }}
          className="absolute left-0 right-0 top-full mt-3 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl"
        >
          <SaranPencarian query={query} onSelect={lakukanPencarian} />
        </div>
      )}
    </div>
  );
}
