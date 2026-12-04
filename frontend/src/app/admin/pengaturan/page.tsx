"use client";

import { useState } from "react";

import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Server,
  Shield,
  Store,
} from "lucide-react";

import { TabAkunAdmin } from "@/components/admin/pengaturan/tab-akun-admin";
import { TabPengaturanToko } from "@/components/admin/pengaturan/tab-pengaturan-toko";
import { TabSistemModul } from "@/components/admin/pengaturan/tab-sistem-modul";
import { usePengaturanAdmin } from "@/features/pengaturan/pengaturan.hooks";

type TabAktif = "toko" | "akun" | "sistem";

export default function AdminPengaturanPage() {
  const [tabAktif, setTabAktif] = useState<TabAktif>("toko");
  const pengaturanQuery = usePengaturanAdmin();

  const data = pengaturanQuery.data?.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A7D00]">
          KONFIGURASI WORKSPACE · /API/V1/ADMIN/SETTINGS
        </p>
        <h1 className="mt-1 text-2xl font-black tracking-tight text-[#171717]">
          Pengaturan Toko &amp; Sistem
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Kelola informasi toko ZUGOCAM, keamanan akun admin, serta pantau
          status integrasi backend.
        </p>
      </div>

      {/* Tab Navigasi */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-gray-200/80 bg-white p-1.5 shadow-2xs">
        <button
          type="button"
          onClick={() => setTabAktif("toko")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tabAktif === "toko"
              ? "bg-[#171717] text-white"
              : "text-gray-600 hover:bg-gray-100 hover:text-[#171717]"
          }`}
        >
          <Store className="h-4 w-4" />
          Pengaturan Toko
        </button>

        <button
          type="button"
          onClick={() => setTabAktif("akun")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tabAktif === "akun"
              ? "bg-[#171717] text-white"
              : "text-gray-600 hover:bg-gray-100 hover:text-[#171717]"
          }`}
        >
          <Shield className="h-4 w-4" />
          Profil &amp; Keamanan Admin
        </button>

        <button
          type="button"
          onClick={() => setTabAktif("sistem")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tabAktif === "sistem"
              ? "bg-[#171717] text-white"
              : "text-gray-600 hover:bg-gray-100 hover:text-[#171717]"
          }`}
        >
          <Server className="h-4 w-4" />
          Sistem &amp; Integrasi
        </button>
      </div>

      {/* Error State */}
      {pengaturanQuery.isError && tabAktif !== "akun" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {pengaturanQuery.error instanceof Error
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
      {tabAktif === "akun" ? (
        <TabAkunAdmin />
      ) : pengaturanQuery.isLoading ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-200/80 bg-white py-16 text-sm text-gray-500">
          <Loader2 className="h-6 w-6 animate-spin text-[#9A7D00]" />
          <span>Memuat konfigurasi toko &amp; sistem...</span>
        </div>
      ) : data ? (
        tabAktif === "toko" ? (
          <TabPengaturanToko initialStore={data.store} />
        ) : (
          <TabSistemModul system={data.system} summary={data.summary} />
        )
      ) : null}
    </div>
  );
}
