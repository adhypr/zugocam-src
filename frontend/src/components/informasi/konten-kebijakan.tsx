"use client";
import { T } from "@/i18n/text";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import {
  ArrowLeft,
  ChevronRight,
  CreditCard,
  FileCheck2,
  Home,
  RotateCcw,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { KebijakanTabId } from "@/features/informasi/bantuan.data";

import { InformasiPembayaran } from "./informasi-pembayaran";
import { InformasiPengiriman } from "./informasi-pengiriman";
import { KebijakanPrivasi } from "./kebijakan-privasi";
import { SyaratKetentuan } from "./syarat-ketentuan";

interface TabMeta {
  readonly id: KebijakanTabId;
  readonly label: string;
  readonly icon: LucideIcon;
}

const DAFTAR_TAB_KEBIJAKAN: readonly TabMeta[] = [
  { id: "syarat-ketentuan", label: "Syarat & Ketentuan", icon: FileCheck2 },
  { id: "privasi", label: "Kebijakan Privasi", icon: ShieldCheck },
  { id: "pengiriman", label: "Pengiriman", icon: Truck },
  { id: "pembayaran", label: "Pembayaran", icon: CreditCard },
  { id: "garansi-retur", label: "Garansi & Retur", icon: RotateCcw },
];

const VALID_TABS = new Set<KebijakanTabId>(
  DAFTAR_TAB_KEBIJAKAN.map((tab) => tab.id),
);

function parseTabParam(raw: string | null): KebijakanTabId {
  if (raw && VALID_TABS.has(raw as KebijakanTabId)) {
    return raw as KebijakanTabId;
  }
  return "syarat-ketentuan";
}

function KebijakanGaransiRetur() {
  const poinGaransi = [
    {
      title: "Garansi Tukar Unit 7 Hari (Cacat Awal)",
      points: [
        "Berlaku maksimal 7 hari kalender sejak paket diterima berdasarkan status kurir.",
        "Wajib melampirkan video unboxing utuh tanpa terpotong dari awal paket masih tersegel.",
        "Mencakup produk salah kirim, kerusakan akibat pengiriman, atau cacat fungsi awal pabrik.",
      ],
    },
    {
      title: "Garansi Resmi Distributor & Brand",
      points: [
        "Seluruh kamera, lensa, drone, dan perangkat resmi ZUGOCAM dilindungi garansi resmi distributor Indonesia.",
        "Simpan invoice/nomor pesanan ZUGOCAM beserta kartu garansi dan kemasan asli produk.",
        "Tim support ZUGOCAM siap membantu mengarahkan proses klaim ke service center resmi terdekat.",
      ],
    },
    {
      title: "Prosedur Pengajuan Retur",
      points: [
        "Siapkan nomor referensi pesanan (ZGO-...), foto kondisi fisik, serta video unboxing.",
        "Hubungi tim support melalui halaman Kontak atau WhatsApp resmi ZUGOCAM.",
        "Setelah diverifikasi oleh tim kami, ikuti instruksi pengiriman balik unit untuk pemeriksaan atau penukaran.",
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-none border border-[#E5E7EB] bg-[#171717] p-6 text-white sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
          <RotateCcw className="size-6" />
        </div>

        <h2 className="mt-5 text-2xl font-extrabold">
          <T>{"Kebijakan garansi & retur"}</T>
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-neutral-300">
          <T>
            {
              "Perlindungan purnajual untuk setiap pembelian kamera, lensa, drone, dan aksesori resmi di ZUGOCAM — transparan, aman, dan bergaransi resmi."
            }
          </T>
        </p>
      </section>

      <div className="space-y-6">
        {poinGaransi.map((item, index) => (
          <section
            key={item.title}
            className="border-b border-[#E5E7EB] pb-6 last:border-0"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              <T>{"Bagian "}</T>
              {index + 1}
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#171717]">
              <T>{item.title}</T>
            </h3>
            <ul className="mt-3 space-y-2.5">
              {item.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-7 text-[#525866]"
                >
                  <span className="mt-2.5 size-1.5 shrink-0 bg-[#FFD400]" />
                  <span>
                    <T>{point}</T>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="rounded-none border border-[#FFD400] bg-[#FFFBEB] p-5">
        <h3 className="text-sm font-extrabold text-[#171717]">
          <T>{"Butuh bantuan klaim garansi atau retur sekarang?"}</T>
        </h3>
        <p className="mt-1.5 text-xs leading-6 text-[#525866]">
          <T>
            {
              "Sertakan nomor pesanan Anda dan hubungi tim kami agar penanganan berjalan lebih cepat."
            }
          </T>
        </p>
        <Link
          href="/kontak"
          className="mt-4 inline-flex items-center gap-2 rounded-none bg-[#171717] px-4 py-2 text-xs font-black uppercase tracking-wider text-[#FFD400] transition-colors hover:bg-[#2c2c2c]"
        >
          <span>
            <T>{"Hubungi Tim Support"}</T>
          </span>
        </Link>
      </section>
    </div>
  );
}

/**
 * Halaman Kebijakan Resmi ZUGOCAM berbasis tab yang menghubungkan
 * Syarat & Ketentuan, Kebijakan Privasi, Pengiriman, Pembayaran, dan Garansi & Retur.
 */
export function KontenKebijakan() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = parseTabParam(searchParams.get("tab"));
  const [tabAktif, setTabAktif] = useState<KebijakanTabId>(tabParam);

  useEffect(() => {
    setTabAktif(tabParam);
  }, [tabParam]);

  function pilihTab(tabId: KebijakanTabId) {
    setTabAktif(tabId);
    router.replace(`/kebijakan?tab=${encodeURIComponent(tabId)}`, {
      scroll: false,
    });
  }

  return (
    <div className="w-full bg-white pb-12">
      <section className="border-b border-[#E5E7EB] bg-[#F7F8FA] py-10">
        <div className="container-zugocam">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs text-[#737987]"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#171717]"
            >
              <Home size={13} />
              <span>
                <T>{"Beranda"}</T>
              </span>
            </Link>
            <ChevronRight size={13} />
            <Link
              href="/pusat-bantuan"
              className="transition-colors hover:text-[#171717]"
            >
              <T>{"Pusat Bantuan"}</T>
            </Link>
            <ChevronRight size={13} />
            <span className="font-bold text-[#171717]">
              <T>{"Kebijakan Resmi"}</T>
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2">
                <span className="h-4 w-1 rounded-none bg-[#FFD400]" />
                <span className="text-[11px] font-black uppercase tracking-widest text-[#171717]">
                  <T>{"Informasi Legal & Layanan"}</T>
                </span>
              </div>
              <h1 className="mt-2 text-3xl font-black uppercase tracking-tight text-[#171717] sm:text-4xl">
                <T>{"Kebijakan Resmi ZUGOCAM"}</T>
              </h1>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#525866] sm:text-sm">
                <T>
                  {
                    "Pelajari ketentuan layanan, perlindungan privasi data, panduan pembayaran, pengiriman, serta garansi resmi ZUGOCAM."
                  }
                </T>
              </p>
            </div>

            <Link
              href="/pusat-bantuan"
              className="inline-flex items-center gap-1.5 rounded-none border border-[#171717] bg-white px-4 py-2 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#FFD400]"
            >
              <ArrowLeft size={14} />
              <span>
                <T>{"Kembali ke Pusat Bantuan"}</T>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="container-zugocam mt-8">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Sidebar Tab Kebijakan */}
          <aside className="rounded-none border border-[#E5E7EB] bg-white lg:sticky lg:top-24 lg:col-span-4">
            {DAFTAR_TAB_KEBIJAKAN.map((tab) => {
              const Icon = tab.icon;
              const aktif = tabAktif === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => pilihTab(tab.id)}
                  className={`flex w-full items-center justify-between gap-3 border-b border-[#E5E7EB] px-4 py-3.5 text-left text-xs transition-colors last:border-b-0 ${
                    aktif
                      ? "bg-[#FFD400] font-black text-[#171717]"
                      : "bg-white font-bold text-[#171717] hover:bg-[#F7F8FA]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={15} />
                    <span>
                      <T>{tab.label}</T>
                    </span>
                  </span>
                  <ChevronRight size={14} />
                </button>
              );
            })}
          </aside>

          {/* Konten Tab Aktif */}
          <div className="rounded-none border border-[#E5E7EB] bg-white p-6 sm:p-8 lg:col-span-8">
            {tabAktif === "syarat-ketentuan" && <SyaratKetentuan />}
            {tabAktif === "privasi" && <KebijakanPrivasi />}
            {tabAktif === "pengiriman" && <InformasiPengiriman />}
            {tabAktif === "pembayaran" && <InformasiPembayaran />}
            {tabAktif === "garansi-retur" && <KebijakanGaransiRetur />}
          </div>
        </div>
      </section>
    </div>
  );
}
