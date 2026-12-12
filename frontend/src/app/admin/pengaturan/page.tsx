"use client";

import { IkonZugocam } from "@/components/ui/ikon-zugocam";
import { useState } from "react";

import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

import { TabFaqAdmin } from "@/components/admin/pengaturan/tab-faq-admin";
import { TabAkunAdmin } from "@/components/admin/pengaturan/tab-akun-admin";
import { TabPengaturanToko } from "@/components/admin/pengaturan/tab-pengaturan-toko";
import { TabSistemModul } from "@/components/admin/pengaturan/tab-sistem-modul";
import { usePengaturanAdmin } from "@/features/pengaturan/pengaturan.hooks";
import { ApiError } from "@/lib/api-client";

import { TabBannerBeranda } from "@/components/admin/pengaturan/tab-banner-beranda";
import { TabTipografi } from "@/components/admin/pengaturan/tab-tipografi";

type TabAktif = "toko" | "akun" | "sistem" | "faq" | "banner" | "tipografi";

export default function AdminPengaturanPage() {
  const [tabAktif, setTabAktif] = useState<TabAktif>("toko");
  const pengaturanQuery = usePengaturanAdmin();

  const data = pengaturanQuery.data?.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-1.5 bg-[#FFD400]" />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            Pengaturan Toko &amp; Sistem
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          Kelola profil utama toko ZUGOCAM, keamanan akun admin, serta pantau
          status integrasi backend.
        </p>
      </div>

      {/* Tab Navigasi */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTabAktif("toko")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-none border border-[#171717] px-4 text-xs font-black uppercase transition ${
            tabAktif === "toko"
              ? "bg-[#FFD400] text-[#171717] shadow-[3px_3px_0px_0px_#171717]"
              : "bg-white text-[#525252] hover:bg-[#F4F5F7] hover:text-[#171717]"
          }`}
        >
          <IkonZugocam nama="toko" ukuran={28} />
          Profil Toko
        </button>

        <button
          type="button"
          onClick={() => setTabAktif("akun")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-none border border-[#171717] px-4 text-xs font-black uppercase transition ${
            tabAktif === "akun"
              ? "bg-[#FFD400] text-[#171717] shadow-[3px_3px_0px_0px_#171717]"
              : "bg-white text-[#525252] hover:bg-[#F4F5F7] hover:text-[#171717]"
          }`}
        >
          <IkonZugocam nama="garansi" ukuran={28} />
          Pengguna &amp; Keamanan
        </button>

        <button
          type="button"
          onClick={() => setTabAktif("sistem")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-none border border-[#171717] px-4 text-xs font-black uppercase transition ${
            tabAktif === "sistem"
              ? "bg-[#FFD400] text-[#171717] shadow-[3px_3px_0px_0px_#171717]"
              : "bg-white text-[#525252] hover:bg-[#F4F5F7] hover:text-[#171717]"
          }`}
        >
          <IkonZugocam nama="sistem" ukuran={28} />
          Sistem &amp; Integrasi
        </button>
        <button
          type="button"
          onClick={() => setTabAktif("faq")}
          className={`inline-flex min-h-11 items-center gap-2 border border-[#171717] px-4 text-xs font-black uppercase ${tabAktif === "faq" ? "bg-[#FFD400] text-[#171717] shadow-[3px_3px_0px_0px_#171717]" : "bg-white text-[#525252]"}`}
        >
          <IkonZugocam nama="artikel" ukuran={28} /> FAQ Pembeli
        </button>
        <button
          type="button"
          onClick={() => setTabAktif("banner")}
          className={`min-h-11 border border-black px-4 text-xs font-black uppercase ${tabAktif === "banner" ? "bg-[#FFD400]" : "bg-white"}`}
        >
          Banner Beranda
        </button>
        <button
          type="button"
          onClick={() => setTabAktif("tipografi")}
          className={`min-h-11 border border-black px-4 text-xs font-black uppercase ${tabAktif === "tipografi" ? "bg-[#FFD400]" : "bg-white"}`}
        >
          Ukuran Font
        </button>
      </div>

      {/* Error State */}
      {pengaturanQuery.isError &&
        (tabAktif === "toko" ||
          tabAktif === "sistem" ||
          tabAktif === "banner" ||
          tabAktif === "tipografi") && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {pengaturanQuery.error instanceof ApiError &&
                pengaturanQuery.error.status === 404
                  ? 'Endpoint /api/v1/admin/settings belum tersedia di server backend (404). Tab "Pengguna & Keamanan" tetap dapat digunakan.'
                  : pengaturanQuery.error instanceof Error
                    ? pengaturanQuery.error.message
                    : "Gagal memuat data pengaturan dari server."}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void pengaturanQuery.refetch()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
          </div>
        )}

      {/* Konten Tab */}
      {tabAktif === "faq" ? (
        <TabFaqAdmin />
      ) : tabAktif === "akun" ? (
        <TabAkunAdmin />
      ) : pengaturanQuery.isLoading ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-200/80 bg-white py-16 text-sm text-gray-500">
          <Loader2 className="h-6 w-6 animate-spin text-[#9A7D00]" />
          <span>Memuat konfigurasi toko &amp; sistem...</span>
        </div>
      ) : data ? (
        tabAktif === "tipografi" ? (
          <TabTipografi initialScale={data.store.fontScale} />
        ) : tabAktif === "banner" ? (
          <TabBannerBeranda initialSlides={data.store.heroSlides} />
        ) : tabAktif === "toko" ? (
          <TabPengaturanToko initialStore={data.store} />
        ) : (
          <TabSistemModul system={data.system} summary={data.summary} />
        )
      ) : null}
    </div>
  );
}
