"use client";
import { useFaqPublik } from "@/features/faq/faq.hooks";
import { StatusFaq } from "./status-faq";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";

import {
  ArrowRight,
  Camera,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileText,
  Headphones,
  HelpCircle,
  Home,
  Info,
  Lightbulb,
  Mail,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";

import {
  DAFTAR_KEBIJAKAN_RINGKAS,
  KATEGORI_BANTUAN,
  STORE_CONTACT,
  TOPIK_POPULER,
  type IkonBantuanKey,
  type KategoriBantuanItem,
  type KebijakanTabId,
} from "@/features/informasi/bantuan.data";

const IKON_BANTUAN_MAP: Record<IkonBantuanKey, LucideIcon> = {
  shopping: ShoppingCart,
  payment: CreditCard,
  shipping: Truck,
  promo: Tag,
  order: ClipboardList,
  warranty: RotateCcw,
  camera: Camera,
  shield: ShieldCheck,
};

const IKON_KEBIJAKAN_MAP: Record<KebijakanTabId, LucideIcon> = {
  "syarat-ketentuan": FileText,
  privasi: ShieldCheck,
  pengiriman: Truck,
  pembayaran: CreditCard,
  "garansi-retur": RotateCcw,
};

type QuickNavItem =
  | {
      readonly id: string;
      readonly label: string;
      readonly icon: LucideIcon;
      readonly type: "anchor";
      readonly href: string;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly icon: LucideIcon;
      readonly type: "guide";
      readonly guideId: string;
    }
  | {
      readonly id: string;
      readonly label: string;
      readonly icon: LucideIcon;
      readonly type: "link";
      readonly href: string;
    };

const QUICK_NAV_ITEMS: readonly QuickNavItem[] = [
  {
    id: "hub",
    label: "Pusat Bantuan",
    icon: Headphones,
    type: "anchor",
    href: "#pusat-bantuan-top",
  },
  {
    id: "faq",
    label: "FAQ",
    icon: HelpCircle,
    type: "anchor",
    href: "#bagian-faq",
  },
  {
    id: "cara-belanja",
    label: "Cara Belanja",
    icon: ShoppingCart,
    type: "guide",
    guideId: "cara-belanja",
  },
  {
    id: "pembayaran",
    label: "Pembayaran",
    icon: CreditCard,
    type: "guide",
    guideId: "pembayaran",
  },
  {
    id: "pengiriman",
    label: "Pengiriman",
    icon: Truck,
    type: "guide",
    guideId: "pengiriman",
  },
  {
    id: "promo",
    label: "Promo & Voucher",
    icon: Tag,
    type: "link",
    href: "/promo",
  },
  {
    id: "retur",
    label: "Garansi & Retur",
    icon: RotateCcw,
    type: "guide",
    guideId: "retur-garansi",
  },
  {
    id: "kontak",
    label: "Hubungi Kami",
    icon: Mail,
    type: "anchor",
    href: "#bagian-kontak",
  },
  {
    id: "kebijakan",
    label: "Kebijakan",
    icon: FileText,
    type: "anchor",
    href: "#bagian-kebijakan",
  },
];

function scrollToSection(hashHref: string) {
  const targetId = hashHref.replace(/^#/, "");
  const element = document.getElementById(targetId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function SectionHeading({
  title,
  actionLabel,
  actionHref,
}: {
  readonly title: string;
  readonly actionLabel?: string;
  readonly actionHref?: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="h-5 w-1.5 rounded-none bg-[#FFD400]" />
        <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
          <T>{title}</T>
        </h2>
      </div>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] transition-colors hover:text-[#9A7D00]"
        >
          <span>
            <T>{actionLabel}</T>
          </span>
          <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

/**
 * Halaman hub Pusat Bantuan ZUGOCAM dengan pencarian bantuan langsung,
 * topik populer, panduan kategori interaktif, preview FAQ, kanal kontak, dan ringkasan kebijakan.
 */
export function PusatBantuanHub() {
  const { t, bahasa } = useBahasa();
  const {
    query: faqQuery,
    daftar: DAFTAR_FAQ,
    kategori: FAQ_KATEGORI,
    labelMap: FAQ_LABEL_MAP,
  } = useFaqPublik();

  const [inputCari, setInputCari] = useState("");
  const [kataKunci, setKataKunci] = useState("");
  const [navAktif, setNavAktif] = useState("hub");
  const [panduanAktif, setPanduanAktif] = useState<KategoriBantuanItem | null>(
    null,
  );

  const [faqKategoriAktif, setFaqKategoriAktif] = useState<string>("UMUM");
  const [faqTerbukaId, setFaqTerbukaId] = useState<string | null>(
    "apa-itu-zugocam",
  );
  const [searchFaqTerbukaId, setSearchFaqTerbukaId] = useState<string | null>(
    null,
  );

  const hasilPanduan = useMemo(() => {
    const q = kataKunci.trim().toLowerCase();
    if (!q) return [];
    return KATEGORI_BANTUAN.filter(
      (item) =>
        t(item.title).toLowerCase().includes(q) ||
        t(item.description).toLowerCase().includes(q) ||
        item.steps.some((step) => t(step).toLowerCase().includes(q)),
    );
  }, [kataKunci, bahasa, t]);

  const kategoriTerpilih = FAQ_KATEGORI.some(
    (item) => item.value === faqKategoriAktif,
  )
    ? faqKategoriAktif
    : (FAQ_KATEGORI[0]?.value ?? "UMUM");
  const hasilFaq = useMemo(() => {
    const q = kataKunci.trim().toLowerCase();
    if (!q) return [];
    return DAFTAR_FAQ.filter(
      (item) =>
        t(item.question).toLowerCase().includes(q) ||
        t(item.answer).toLowerCase().includes(q) ||
        t(FAQ_LABEL_MAP[item.category] ?? item.category)
          .toLowerCase()
          .includes(q),
    );
  }, [kataKunci, bahasa, t, DAFTAR_FAQ, FAQ_LABEL_MAP]);

  const daftarFaqKategori = useMemo(
    () => DAFTAR_FAQ.filter((item) => item.category === kategoriTerpilih),
    [kategoriTerpilih, DAFTAR_FAQ],
  );

  useEffect(() => {
    if (!panduanAktif) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPanduanAktif(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [panduanAktif]);

  function bukaPanduanById(id: string) {
    const ditemukan = KATEGORI_BANTUAN.find((item) => item.id === id);
    if (ditemukan) {
      setPanduanAktif(ditemukan);
    }
  }

  function pilihKategoriFaq(kategori: string) {
    setFaqKategoriAktif(kategori);
    const pertanyaanPertama = DAFTAR_FAQ.find(
      (item) => item.category === kategori,
    );
    setFaqTerbukaId(pertanyaanPertama?.id ?? null);
  }

  function handleCariSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setKataKunci(inputCari.trim());
    setSearchFaqTerbukaId(null);
  }

  function resetPencarian() {
    setInputCari("");
    setKataKunci("");
    setSearchFaqTerbukaId(null);
  }

  const sedangMencari = kataKunci.trim().length > 0;

  return (
    <div id="pusat-bantuan-top" className="w-full bg-white pb-6">
      {/* Breadcrumb */}
      <div className="container-zugocam pt-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#737987]"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#171717]"
          >
            <Home size={13} />
            <span>
              <T>{"Beranda"}</T>
            </span>
          </Link>
          <ChevronRight size={13} />
          <span className="font-bold text-[#171717]">
            <T>{"Pusat Bantuan"}</T>
          </span>
        </nav>
      </div>

      {/* Hero Banner Pusat Bantuan */}
      <section className="container-zugocam mt-4">
        <div className="relative overflow-hidden rounded-none border border-[#E5E7EB] bg-linear-to-r from-[#F4F5F7] via-white to-[#EEF0F4] px-6 py-8 sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute -right-12 -top-12 size-64 rounded-none bg-[#FFD400]/20 blur-2xl" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.35fr_0.65fr]">
            <div>
              <div className="inline-flex items-center gap-2">
                <span className="h-4 w-1 rounded-none bg-[#FFD400]" />
                <span className="text-[11px] font-black uppercase tracking-widest text-[#171717]">
                  <T>{"Pusat Bantuan ZUGOCAM"}</T>
                </span>
              </div>

              <h1 className="mt-2.5 text-3xl font-black uppercase tracking-tight text-[#171717] sm:text-4xl">
                <T>{"Butuh Bantuan?"}</T>
              </h1>

              <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#525866] sm:text-sm">
                <T>
                  {
                    "Kami siap membantu Anda menemukan informasi belanja kamera & lensa, panduan pembayaran, pengiriman, hingga klaim garansi resmi di ZUGOCAM."
                  }
                </T>
              </p>

              <form
                onSubmit={handleCariSubmit}
                className="mt-5 flex max-w-xl flex-col gap-2 sm:flex-row sm:gap-0"
              >
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737987]"
                  />
                  <label htmlFor="help-search-input" className="sr-only">
                    <T>{"Cari topik bantuan atau pertanyaan"}</T>
                  </label>
                  <input
                    id="help-search-input"
                    type="text"
                    value={inputCari}
                    onChange={(event) => {
                      const next = event.target.value;
                      setInputCari(next);
                      setKataKunci(next);
                      setSearchFaqTerbukaId(null);
                    }}
                    placeholder={t(
                      "Cari bantuan, pembayaran, pengiriman, garansi, pesanan...",
                    )}
                    className="h-11 w-full rounded-none border border-[#E5E7EB] bg-white pl-10 pr-9 text-xs text-[#171717] placeholder:text-[#858B96] focus:border-[#171717] focus:outline-none sm:border-r-0"
                  />
                  {inputCari && (
                    <button
                      type="button"
                      onClick={resetPencarian}
                      aria-label={t("Hapus pencarian")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#737987] hover:text-[#171717]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-none border border-[#171717] bg-[#FFD400] px-7 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
                >
                  <T>{"Cari"}</T>
                </button>
              </form>
            </div>

            {/* Visual Showcase Kanan */}
            <div className="hidden lg:flex lg:justify-end">
              <div className="relative flex w-full max-w-xs flex-col justify-between overflow-hidden rounded-none border border-[#E5E7EB] bg-[#171717] p-6 text-white shadow-sm">
                <div className="pointer-events-none absolute -right-5 -top-5 opacity-15">
                  <Camera
                    size={130}
                    strokeWidth={1.2}
                    className="text-[#FFD400]"
                  />
                </div>

                <div className="relative flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-none bg-[#FFD400] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#171717]">
                    <Headphones size={12} />
                    <span>
                      <T>{"Support Resmi"}</T>
                    </span>
                  </span>
                  <Camera size={24} className="text-[#FFD400]" />
                </div>

                <div className="relative mt-6">
                  <p className="text-xl font-black uppercase leading-tight tracking-tight text-white">
                    ZUGOCAM
                    <span className="block text-[#FFD400]">HELP CENTER</span>
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-gray-300">
                    <T>
                      {
                        "Panduan lengkap gear kamera, status pesanan & layanan purna jual resmi."
                      }
                    </T>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hasil Pencarian Bantuan (Muncul saat user mengetik) */}
      {sedangMencari && (
        <section className="container-zugocam mt-6">
          <div className="rounded-none border-2 border-[#FFD400] bg-[#FFFDF2] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
              <div>
                <p className="text-[11px] font-black uppercase tracking-wider text-[#9A7D00]">
                  <T>{"Hasil Pencarian Bantuan"}</T>
                </p>
                <p className="mt-0.5 text-xs text-[#525866]">
                  <T>{"Ditemukan"}</T>
                  <T> </T>
                  <strong className="text-[#171717]">
                    {hasilPanduan.length}
                    <T>{" panduan"}</T>
                  </strong>
                  <T> </T>
                  <T>{"dan"}</T>
                  <T> </T>
                  <strong className="text-[#171717]">
                    {hasilFaq.length} FAQ
                  </strong>
                  <T> </T>
                  <T>{"untuk “"}</T>
                  {kataKunci}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={resetPencarian}
                className="inline-flex items-center gap-1.5 rounded-none border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-bold text-[#171717] transition-colors hover:border-[#171717]"
              >
                <X size={13} />
                <span>
                  <T>{"Reset Pencarian"}</T>
                </span>
              </button>
            </div>

            {hasilPanduan.length === 0 && hasilFaq.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-xs font-bold text-[#171717]">
                  <T>
                    {
                      "Tidak ada panduan atau FAQ yang cocok dengan kata kunci tersebut."
                    }
                  </T>
                </p>
                <p className="mt-1 text-xs text-[#525866]">
                  <T>
                    {
                      "Coba kata kunci lain seperti “garansi”, “qris”, “ongkir”, atau hubungi tim kami langsung."
                    }
                  </T>
                </p>
                <Link
                  href="/kontak"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-none bg-[#FFD400] px-4 py-2 text-xs font-black uppercase tracking-wider text-[#171717] hover:bg-[#E9BD00]"
                >
                  <span>
                    <T>{"Hubungi Support"}</T>
                  </span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div className="mt-4 grid gap-6 lg:grid-cols-2">
                {hasilPanduan.length > 0 && (
                  <div>
                    <h3 className="mb-2.5 text-xs font-black uppercase tracking-wider text-[#171717]">
                      <T>{"Panduan Terkait"}</T>
                    </h3>
                    <div className="space-y-2">
                      {hasilPanduan.map((item) => {
                        const Icon = IKON_BANTUAN_MAP[item.icon];
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setPanduanAktif(item)}
                            className="flex w-full items-center justify-between gap-3 rounded-none border border-[#E5E7EB] bg-white px-4 py-3 text-left transition-colors hover:border-[#FFD400] hover:bg-[#FFFBEB]"
                          >
                            <div className="flex items-center gap-3">
                              <Icon
                                size={18}
                                className="shrink-0 text-[#171717]"
                              />
                              <div>
                                <p className="text-xs font-extrabold text-[#171717]">
                                  <T>{item.title}</T>
                                </p>
                                <p className="text-[11px] text-[#525866]">
                                  <T>{item.description}</T>
                                </p>
                              </div>
                            </div>
                            <ArrowRight
                              size={14}
                              className="shrink-0 text-[#171717]"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {hasilFaq.length > 0 && (
                  <div>
                    <h3 className="mb-2.5 text-xs font-black uppercase tracking-wider text-[#171717]">
                      <T>{"Pertanyaan FAQ Terkait"}</T>
                    </h3>
                    <div className="space-y-2">
                      {hasilFaq.map((item) => {
                        const terbuka = searchFaqTerbukaId === item.id;
                        return (
                          <div
                            key={item.id}
                            className="rounded-none border border-[#E5E7EB] bg-white"
                          >
                            <button
                              type="button"
                              aria-expanded={terbuka}
                              onClick={() =>
                                setSearchFaqTerbukaId((prev) =>
                                  prev === item.id ? null : item.id,
                                )
                              }
                              className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-extrabold transition-colors ${
                                terbuka
                                  ? "bg-[#FFD400] text-[#171717]"
                                  : "text-[#171717] hover:bg-[#F7F8FA]"
                              }`}
                            >
                              <span>
                                <T>{item.question}</T>
                              </span>
                              {terbuka ? (
                                <Minus size={14} className="shrink-0" />
                              ) : (
                                <Plus size={14} className="shrink-0" />
                              )}
                            </button>
                            {terbuka && (
                              <div className="border-t border-[#E5E7EB] px-4 py-3 text-xs leading-relaxed text-[#525866]">
                                <T>{item.answer}</T>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Quick Tab Bar Navigasi Bantuan */}
      <section className="container-zugocam mt-5">
        <div className="flex items-center gap-1 overflow-x-auto rounded-none border border-[#E5E7EB] bg-white p-1.5 scrollbar-hidden">
          {QUICK_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const aktif = navAktif === item.id;
            const baseClass = `inline-flex shrink-0 items-center gap-1.5 rounded-none px-3.5 py-2 text-xs font-extrabold transition-colors ${
              aktif
                ? "bg-[#FFD400] text-[#171717]"
                : "text-[#171717] hover:bg-[#F4F5F7]"
            }`;

            if (item.type === "link") {
              return (
                <Link key={item.id} href={item.href} className={baseClass}>
                  <Icon size={14} />
                  <span>
                    <T>{item.label}</T>
                  </span>
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setNavAktif(item.id);
                  if (item.type === "anchor") {
                    scrollToSection(item.href);
                  } else {
                    bukaPanduanById(item.guideId);
                  }
                }}
                className={baseClass}
              >
                <Icon size={14} />
                <span>
                  <T>{item.label}</T>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Topik Bantuan Populer */}
      <section className="container-zugocam mt-8">
        <SectionHeading
          title={t("Topik Bantuan Populer")}
          actionLabel={t("Lihat Semua Panduan")}
          actionHref="#panduan-bantuan"
        />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {TOPIK_POPULER.map((topik) => {
            const Icon = IKON_BANTUAN_MAP[topik.icon];
            return (
              <button
                key={topik.id}
                type="button"
                onClick={() => bukaPanduanById(topik.kategoriBantuanId)}
                className="group flex items-center gap-3 rounded-none border border-[#E5E7EB] bg-white px-4 py-3.5 text-left transition-colors hover:border-[#FFD400] hover:bg-[#FFFBEB]"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] transition-colors group-hover:border-[#FFD400] group-hover:bg-[#FFD400]">
                  <Icon size={17} strokeWidth={1.8} />
                </span>
                <span className="text-xs font-extrabold leading-snug text-[#171717]">
                  <T>{topik.title}</T>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Jelajahi Kategori Bantuan */}
      <section id="panduan-bantuan" className="container-zugocam mt-10">
        <SectionHeading title={t("Jelajahi Kategori Bantuan")} />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {KATEGORI_BANTUAN.map((kategori) => {
            const Icon = IKON_BANTUAN_MAP[kategori.icon];
            return (
              <article
                key={kategori.id}
                className="flex flex-col justify-between rounded-none border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#FFD400]"
              >
                <div className="flex items-start gap-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#F7F8FA] text-[#171717]">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>

                  <div>
                    <h3 className="text-xs font-black uppercase tracking-wide text-[#171717]">
                      <T>{kategori.title}</T>
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
                      <T>{kategori.description}</T>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPanduanAktif(kategori)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-none bg-[#FFD400] px-4 py-2 text-[11px] font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
                >
                  <span>
                    <T>{"Lihat Panduan"}</T>
                  </span>
                  <ArrowRight size={13} />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Pertanyaan yang Sering Diajukan (FAQ) - 2 Kolom */}
      <section id="bagian-faq" className="container-zugocam mt-10">
        <StatusFaq
          isPending={faqQuery.isPending}
          error={faqQuery.error}
          kosong={DAFTAR_FAQ.length === 0}
          onRetry={() => void faqQuery.refetch()}
        />
        <SectionHeading
          title={t("Pertanyaan yang Sering Diajukan (FAQ)")}
          actionLabel={t("Lihat Semua FAQ")}
          actionHref="/faq"
        />

        <div className="grid items-start gap-4 lg:grid-cols-12">
          {/* Sidebar Kategori FAQ */}
          <div className="rounded-none border border-[#E5E7EB] bg-white lg:col-span-4">
            {FAQ_KATEGORI.map((kat) => {
              const aktif = kategoriTerpilih === kat.value;
              return (
                <button
                  key={kat.value}
                  type="button"
                  onClick={() => pilihKategoriFaq(kat.value)}
                  className={`flex w-full items-center justify-between border-b border-[#E5E7EB] px-4 py-3 text-left text-xs transition-colors last:border-b-0 ${
                    aktif
                      ? "bg-[#FFD400] font-black text-[#171717]"
                      : "bg-white font-bold text-[#171717] hover:bg-[#F7F8FA]"
                  }`}
                >
                  <span>
                    <T>{kat.label}</T>
                  </span>
                  <ChevronRight size={14} />
                </button>
              );
            })}
          </div>

          {/* Akordeon Pertanyaan */}
          <div className="space-y-2.5 lg:col-span-8">
            {daftarFaqKategori.map((item) => {
              const terbuka = faqTerbukaId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-none border border-[#E5E7EB] bg-white"
                >
                  <button
                    type="button"
                    aria-expanded={terbuka}
                    onClick={() =>
                      setFaqTerbukaId((prev) =>
                        prev === item.id ? null : item.id,
                      )
                    }
                    className={`flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-xs font-extrabold transition-colors sm:text-[13px] ${
                      terbuka
                        ? "bg-[#FFD400] text-[#171717]"
                        : "bg-white text-[#171717] hover:bg-[#F7F8FA]"
                    }`}
                  >
                    <span>
                      <T>{item.question}</T>
                    </span>
                    {terbuka ? (
                      <Minus size={15} className="shrink-0" />
                    ) : (
                      <Plus size={15} className="shrink-0" />
                    )}
                  </button>

                  {terbuka && (
                    <div className="border-t border-[#E5E7EB] px-5 py-4 text-xs leading-relaxed text-[#525866]">
                      <T>{item.answer}</T>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hubungi Kami & Permintaan Bantuan */}
      <section id="bagian-kontak" className="container-zugocam mt-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Kiri: Hubungi Kami */}
          <div className="lg:col-span-7">
            <SectionHeading title={t("Hubungi Kami")} />
            <p className="-mt-2 mb-4 text-xs text-[#525866]">
              <T>
                {
                  "Tim ZUGOCAM siap membantu pertanyaan produk, konsultasi lensa, maupun kendala transaksi Anda ("
                }
              </T>
              <T>{STORE_CONTACT.hours}</T>).
            </p>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {/* Email */}
              <div className="flex flex-col justify-between rounded-none border border-[#E5E7EB] bg-white p-4 text-center">
                <div>
                  <span className="mx-auto flex size-9 items-center justify-center rounded-none bg-[#F7F8FA] text-[#171717]">
                    <Mail size={17} />
                  </span>
                  <p className="mt-2.5 text-xs font-extrabold text-[#171717]">
                    Email
                  </p>
                  <p className="mt-1 truncate text-[11px] text-[#525866]">
                    <T>{STORE_CONTACT.email}</T>
                  </p>
                </div>
                <a
                  href={`mailto:${STORE_CONTACT.email}`}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-none bg-[#FFD400] px-2.5 py-2 text-[11px] font-black text-[#171717] transition-colors hover:bg-[#E9BD00]"
                >
                  <span>
                    <T>{"Kirim Email"}</T>
                  </span>
                  <ArrowRight size={12} />
                </a>
              </div>

              {/* WhatsApp */}
              <div className="flex flex-col justify-between rounded-none border border-[#E5E7EB] bg-white p-4 text-center">
                <div>
                  <span className="mx-auto flex size-9 items-center justify-center rounded-none bg-[#F7F8FA] text-[#171717]">
                    <MessageCircle size={17} />
                  </span>
                  <p className="mt-2.5 text-xs font-extrabold text-[#171717]">
                    WhatsApp
                  </p>
                  <p className="mt-1 truncate text-[11px] text-[#525866]">
                    <T>{STORE_CONTACT.whatsappDisplay}</T>
                  </p>
                </div>
                {STORE_CONTACT.whatsappValid ? (
                  <a
                    href={`https://wa.me/${STORE_CONTACT.whatsappRaw}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-none bg-[#FFD400] px-2.5 py-2 text-[11px] font-black text-[#171717] transition-colors hover:bg-[#E9BD00]"
                  >
                    <span>
                      <T>{"Chat Sekarang"}</T>
                    </span>
                    <ArrowRight size={12} />
                  </a>
                ) : (
                  <Link
                    href="/kontak"
                    className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-none bg-[#FFD400] px-2.5 py-2 text-[11px] font-black text-[#171717] transition-colors hover:bg-[#E9BD00]"
                  >
                    <span>
                      <T>{"Chat Sekarang"}</T>
                    </span>
                    <ArrowRight size={12} />
                  </Link>
                )}
              </div>

              {/* Telepon */}
              <div className="flex flex-col justify-between rounded-none border border-[#E5E7EB] bg-white p-4 text-center">
                <div>
                  <span className="mx-auto flex size-9 items-center justify-center rounded-none bg-[#F7F8FA] text-[#171717]">
                    <Phone size={17} />
                  </span>
                  <p className="mt-2.5 text-xs font-extrabold text-[#171717]">
                    <T>{"Telepon"}</T>
                  </p>
                  <p className="mt-1 truncate text-[11px] text-[#525866]">
                    <T>{STORE_CONTACT.phoneDisplay}</T>
                  </p>
                </div>
                {STORE_CONTACT.phoneValid ? (
                  <a
                    href={`tel:+${STORE_CONTACT.phoneRaw}`}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-none bg-[#FFD400] px-2.5 py-2 text-[11px] font-black text-[#171717] transition-colors hover:bg-[#E9BD00]"
                  >
                    <span>
                      <T>{"Hubungi Kami"}</T>
                    </span>
                    <ArrowRight size={12} />
                  </a>
                ) : (
                  <Link
                    href="/kontak"
                    className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-none bg-[#FFD400] px-2.5 py-2 text-[11px] font-black text-[#171717] transition-colors hover:bg-[#E9BD00]"
                  >
                    <span>
                      <T>{"Hubungi Kami"}</T>
                    </span>
                    <ArrowRight size={12} />
                  </Link>
                )}
              </div>

              {/* Media Sosial / Tentang */}
              <div className="flex flex-col justify-between rounded-none border border-[#E5E7EB] bg-white p-4 text-center">
                <div>
                  <span className="mx-auto flex size-9 items-center justify-center rounded-none bg-[#F7F8FA] text-[#171717]">
                    <Share2 size={17} />
                  </span>
                  <p className="mt-2.5 text-xs font-extrabold text-[#171717]">
                    <T>{"Media Sosial"}</T>
                  </p>
                  <p className="mt-1 truncate text-[11px] text-[#525866]">
                    <T>{STORE_CONTACT.socialHandle}</T>
                  </p>
                </div>
                <Link
                  href="/kontak"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-none bg-[#FFD400] px-2.5 py-2 text-[11px] font-black text-[#171717] transition-colors hover:bg-[#E9BD00]"
                >
                  <span>
                    <T>{"Lihat Kontak"}</T>
                  </span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </div>

          {/* Kanan: Ajukan Permintaan Bantuan */}
          <div className="lg:col-span-5">
            <SectionHeading title={t("Ajukan Permintaan Bantuan")} />
            <p className="-mt-2 mb-4 text-xs text-[#525866]">
              <T>
                {
                  "Tidak menemukan jawaban yang Anda cari? Kirim pesan langsung ke tim support kami atau pantau status pesanan Anda."
                }
              </T>
            </p>

            <div className="space-y-3 rounded-none border border-[#E5E7EB] bg-[#FAFAFB] p-5">
              <Link
                href="/kontak"
                className="flex w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-5 py-3 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
              >
                <MessageCircle size={15} />
                <span>
                  <T>{"Hubungi Tim Support"}</T>
                </span>
                <ArrowRight size={14} />
              </Link>

              <Link
                href="/lacak-pesanan"
                className="flex w-full items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-5 py-3 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#171717] hover:text-white"
              >
                <Search size={15} />
                <span>
                  <T>{"Lacak Status Pesanan"}</T>
                </span>
                <ArrowRight size={14} />
              </Link>

              <Link
                href="/tentang-kami"
                className="flex w-full items-center justify-center gap-2 pt-1 text-[11px] font-bold text-[#525866] transition-colors hover:text-[#171717]"
              >
                <Info size={13} />
                <span>
                  <T>{"Kenali Jaminan & Profil ZUGOCAM →"}</T>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Kebijakan Resmi ZUGOCAM */}
      <section id="bagian-kebijakan" className="container-zugocam mt-10">
        <SectionHeading
          title={t("Kebijakan Resmi ZUGOCAM")}
          actionLabel={t("Lihat Semua Kebijakan")}
          actionHref="/kebijakan"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DAFTAR_KEBIJAKAN_RINGKAS.map((kebijakan) => {
            const Icon = IKON_KEBIJAKAN_MAP[kebijakan.id];
            return (
              <Link
                key={kebijakan.id}
                href={kebijakan.href}
                className="group flex items-start gap-3.5 rounded-none border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#FFD400] hover:bg-[#FFFBEB]"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] transition-colors group-hover:border-[#FFD400] group-hover:bg-[#FFD400]">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-black text-[#171717]">
                    <T>{kebijakan.title}</T>
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#525866]">
                    <T>{kebijakan.description}</T>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Modal Detail Panduan Kategori */}
      {panduanAktif && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="panduan-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={() => setPanduanAktif(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-none border-2 border-[#171717] bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#9A7D00]">
                  <T>{"Panduan Bantuan ZUGOCAM"}</T>
                </p>
                <h3
                  id="panduan-modal-title"
                  className="mt-1 text-lg font-black uppercase text-[#171717]"
                >
                  <T>{panduanAktif.title}</T>
                </h3>
                <p className="mt-1 text-xs text-[#525866]">
                  <T>{panduanAktif.description}</T>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPanduanAktif(null)}
                aria-label={t("Tutup panduan")}
                className="flex size-8 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#FFD400]"
              >
                <X size={16} />
              </button>
            </div>

            <ol className="mt-5 space-y-3">
              {panduanAktif.steps.map((step, index) => (
                <li
                  key={step}
                  className="flex items-start gap-3 text-xs leading-relaxed text-[#171717]"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-none bg-[#171717] text-[11px] font-black text-[#FFD400]">
                    {index + 1}
                  </span>
                  <span className="pt-0.5 text-[#525866]">
                    <T>{step}</T>
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex items-start gap-2.5 rounded-none border border-[#FFD400] bg-[#FFFBEB] p-3.5 text-xs text-[#171717]">
              <Lightbulb size={16} className="mt-0.5 shrink-0 text-[#9A7D00]" />
              <p className="leading-relaxed">
                <T>{panduanAktif.tip}</T>
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href={panduanAktif.actionHref}
                onClick={() => setPanduanAktif(null)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-none bg-[#FFD400] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
              >
                <span>
                  <T>{panduanAktif.actionLabel}</T>
                </span>
                <ArrowRight size={14} />
              </Link>

              <button
                type="button"
                onClick={() => {
                  const targetCat = panduanAktif.faqCategory;
                  setPanduanAktif(null);
                  pilihKategoriFaq(targetCat);
                  scrollToSection("#bagian-faq");
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-none border border-[#171717] bg-white px-4 py-2.5 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#F4F5F7]"
              >
                <HelpCircle size={14} />
                <span>
                  <T>{"Lihat FAQ Terkait"}</T>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
