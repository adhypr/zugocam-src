"use client";

import { useFaqPublik } from "@/features/faq/faq.hooks";
import { StatusFaq } from "./status-faq";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";
import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";

export function DaftarFaq() {
  const { t, bahasa } = useBahasa();
  const {
    query: faqQuery,
    daftar: DAFTAR_FAQ,
    kategori: FAQ_KATEGORI,
    labelMap: FAQ_LABEL_MAP,
  } = useFaqPublik();
  const [kategoriAktif, setKategoriAktif] = useState<string>("ALL");
  const [kataKunci, setKataKunci] = useState("");
  const [idTerbuka, setIdTerbuka] = useState<string | null>(null);

  const daftarTersaring = useMemo(() => {
    const query = kataKunci.trim().toLowerCase();
    return DAFTAR_FAQ.filter((item) => {
      if (kategoriAktif !== "ALL" && item.category !== kategoriAktif)
        return false;
      return (
        !query ||
        [
          item.question,
          item.answer,
          FAQ_LABEL_MAP[item.category] ?? item.category,
        ].some((teks) => t(teks).toLowerCase().includes(query))
      );
    });
  }, [kategoriAktif, kataKunci, bahasa, t, DAFTAR_FAQ, FAQ_LABEL_MAP]);

  function pilihKategori(kategori: string) {
    setKategoriAktif(kategori);
    setIdTerbuka(null);
  }

  return (
    <div className="space-y-7">
      <StatusFaq
        isPending={faqQuery.isPending}
        error={faqQuery.error}
        kosong={DAFTAR_FAQ.length === 0}
        onRetry={() => void faqQuery.refetch()}
      />
      <div className="border border-[#E5E7EB] bg-white p-4 sm:p-5">
        <label
          htmlFor="faq-search-input"
          className="mb-3 block text-sm font-bold text-[#171717]"
        >
          <T>{"Cari pertanyaan di FAQ"}</T>
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737987]"
          />
          <input
            id="faq-search-input"
            type="search"
            value={kataKunci}
            onChange={(event) => {
              setKataKunci(event.target.value);
              setIdTerbuka(null);
            }}
            placeholder={t(
              "Cari pertanyaan (mis. garansi, pre-order, qris, ongkir)...",
            )}
            className="h-12 w-full appearance-none border border-[#D4D4D4] bg-[#F7F8FA] pl-11 pr-11 text-sm text-[#171717] placeholder:text-[#858B96] focus:border-[#171717] focus:bg-white [&::-webkit-search-cancel-button]:appearance-none"
          />
          {kataKunci && (
            <button
              type="button"
              onClick={() => {
                setKataKunci("");
                setIdTerbuka(null);
              }}
              aria-label={t("Hapus pencarian FAQ")}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#737987] hover:text-[#171717]"
            >
              <X aria-hidden="true" size={16} />
            </button>
          )}
        </div>
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="group"
          aria-label={t("Kategori FAQ")}
        >
          {[
            {
              value: "ALL" as const,
              label: "Semua",
              jumlah: DAFTAR_FAQ.length,
            },
            ...FAQ_KATEGORI.map((kat) => ({
              ...kat,
              jumlah: DAFTAR_FAQ.filter((item) => item.category === kat.value)
                .length,
            })),
          ]
            .filter((kat) => kat.jumlah > 0)
            .map((kat) => (
              <button
                key={kat.value}
                type="button"
                onClick={() => pilihKategori(kat.value)}
                aria-pressed={kategoriAktif === kat.value}
                className={`inline-flex min-h-10 items-center gap-2 border px-3 py-2 text-xs font-semibold transition-colors ${kategoriAktif === kat.value ? "border-[#171717] bg-[#171717] text-white" : "border-[#E5E7EB] bg-white text-[#525866] hover:border-[#171717] hover:bg-[#FFFBEB]"}`}
              >
                <T>{kat.label}</T>
                <span
                  className={
                    kategoriAktif === kat.value
                      ? "text-[#FFD400]"
                      : "text-[#858B96]"
                  }
                >
                  {kat.jumlah}
                </span>
              </button>
            ))}
        </div>
      </div>

      {faqQuery.isPending ||
      faqQuery.isError ||
      DAFTAR_FAQ.length === 0 ? null : daftarTersaring.length === 0 ? (
        <div className="border border-dashed border-[#D4D4D4] bg-white px-5 py-12 text-center">
          <Search
            aria-hidden="true"
            className="mx-auto mb-3 size-7 text-[#858B96]"
          />
          <p className="text-sm font-bold text-[#171717]">
            <T>{"Pertanyaan yang cocok tidak ditemukan."}</T>
          </p>
          <button
            type="button"
            onClick={() => {
              pilihKategori("ALL");
              setKataKunci("");
            }}
            className="mt-5 border border-[#171717] bg-[#FFD400] px-4 py-2.5 text-xs font-bold text-[#171717] hover:bg-[#E9BD00]"
          >
            <T>{"Tampilkan Semua FAQ"}</T>
          </button>
        </div>
      ) : (
        <div className="space-y-7">
          {FAQ_KATEGORI.map((kategori) => {
            const items = daftarTersaring.filter(
              (item) => item.category === kategori.value,
            );
            if (items.length === 0) return null;
            return (
              <section
                key={kategori.value}
                aria-labelledby={`faq-kategori-${kategori.value}`}
              >
                <div className="mb-3 flex items-center gap-3">
                  <span aria-hidden="true" className="h-5 w-1 bg-[#FFD400]" />
                  <h2
                    id={`faq-kategori-${kategori.value}`}
                    className="text-sm font-bold text-[#171717]"
                  >
                    <T>{kategori.label}</T>
                  </h2>
                  <span className="text-xs text-[#737987]">{items.length}</span>
                </div>
                <div className="space-y-2.5">
                  {items.map((item) => {
                    const terbuka = idTerbuka === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`overflow-hidden border bg-white transition-colors ${terbuka ? "border-[#171717]" : "border-[#E5E7EB] hover:border-[#A3A3A3]"}`}
                      >
                        <h3>
                          <button
                            id={`faq-tombol-${item.id}`}
                            type="button"
                            onClick={() =>
                              setIdTerbuka(terbuka ? null : item.id)
                            }
                            aria-expanded={terbuka}
                            aria-controls={`faq-jawaban-${item.id}`}
                            className={`flex w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-5 ${terbuka ? "bg-[#FFFBEB]" : "hover:bg-[#FAFAFB]"}`}
                          >
                            <span className="text-sm font-semibold leading-relaxed text-[#171717]">
                              <T>{item.question}</T>
                            </span>
                            <span
                              aria-hidden="true"
                              className={`flex size-7 shrink-0 items-center justify-center border ${terbuka ? "border-[#171717] bg-[#FFD400]" : "border-[#E5E7EB] bg-[#F7F8FA]"}`}
                            >
                              <Plus
                                size={15}
                                className={`text-[#171717] transition-transform motion-reduce:transition-none ${terbuka ? "rotate-45" : ""}`}
                              />
                            </span>
                          </button>
                        </h3>
                        <div
                          id={`faq-jawaban-${item.id}`}
                          hidden={!terbuka}
                          aria-labelledby={`faq-tombol-${item.id}`}
                          className="whitespace-pre-wrap border-t border-[#E5E7EB] px-4 py-4 text-sm leading-7 text-[#525866] sm:px-5"
                        >
                          <T>{item.answer}</T>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
