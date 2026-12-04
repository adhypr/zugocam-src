"use client";

import Link from "next/link";

import {
  ArrowUpRight,
  Bot,
  CreditCard,
  Database,
  FolderKanban,
  HardDrive,
  MailCheck,
  ShieldCheck,
  Tag,
} from "lucide-react";

import type {
  RingkasanModulAdmin,
  StatusSistemBackend,
} from "@/features/pengaturan/pengaturan.types";

interface TabSistemModulProps {
  readonly system: StatusSistemBackend;
  readonly summary: RingkasanModulAdmin;
}

function formatUkuranMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
}

export function TabSistemModul({ system, summary }: TabSistemModulProps) {
  return (
    <div className="space-y-6">
      {/* Status Integrasi & Sistem */}
      <div>
        <h2 className="text-sm font-black uppercase tracking-wide text-gray-500">
          Status Integrasi &amp; Backend
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Database */}
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <Database className="h-5 w-5" />
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  system.databaseConnected
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {system.databaseConnected ? "TERHUBUNG" : "TERPUTUS"}
              </span>
            </div>
            <h3 className="mt-3 text-sm font-black text-[#171717]">
              Database &amp; Environment
            </h3>
            <dl className="mt-2 space-y-1 text-xs text-gray-600">
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Mode Server</dt>
                <dd className="font-semibold uppercase text-[#171717]">
                  {system.nodeEnv}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Frontend URL</dt>
                <dd className="truncate font-mono text-[11px] text-[#171717]">
                  {system.frontendUrl}
                </dd>
              </div>
            </dl>
          </div>

          {/* Midtrans */}
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <CreditCard className="h-5 w-5" />
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  system.midtrans.configured
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                {system.midtrans.configured ? "AKTIF" : "MODE MANUAL"}
              </span>
            </div>
            <h3 className="mt-3 text-sm font-black text-[#171717]">
              Payment Gateway (Midtrans)
            </h3>
            <dl className="mt-2 space-y-1 text-xs text-gray-600">
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Environment</dt>
                <dd className="font-semibold text-[#171717]">
                  {system.midtrans.isProduction ? "Production" : "Sandbox"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Kunci API</dt>
                <dd className="font-semibold text-[#171717]">
                  {system.midtrans.configured
                    ? "Terkonfigurasi"
                    : "Belum diisi"}
                </dd>
              </div>
            </dl>
          </div>

          {/* Gemini AI Eza */}
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <Bot className="h-5 w-5" />
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  system.gemini.configured
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-gray-200 bg-gray-100 text-gray-600"
                }`}
              >
                {system.gemini.configured ? "AKTIF" : "NONAKTIF"}
              </span>
            </div>
            <h3 className="mt-3 text-sm font-black text-[#171717]">
              Asisten AI &ldquo;Eza&rdquo;
            </h3>
            <dl className="mt-2 space-y-1 text-xs text-gray-600">
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Model Aktif</dt>
                <dd className="font-mono text-[11px] font-semibold text-[#171717]">
                  {system.gemini.model}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Gemini API Key</dt>
                <dd className="font-semibold text-[#171717]">
                  {system.gemini.configured ? "Terpasang" : "Belum diisi"}
                </dd>
              </div>
            </dl>
          </div>

          {/* Storage Media */}
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <HardDrive className="h-5 w-5" />
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                LOKAL
              </span>
            </div>
            <h3 className="mt-3 text-sm font-black text-[#171717]">
              Storage Upload Media
            </h3>
            <dl className="mt-2 space-y-1 text-xs text-gray-600">
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Public Base</dt>
                <dd className="font-mono text-[11px] font-semibold text-[#171717]">
                  {system.storage.publicBaseUrl}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Batas File</dt>
                <dd className="font-semibold text-[#171717]">
                  {formatUkuranMb(system.storage.maxFileSizeBytes)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Direktori</dt>
                <dd className="truncate font-mono text-[11px] text-[#171717]">
                  {system.storage.directory}
                </dd>
              </div>
            </dl>
          </div>

          {/* Keamanan & Sesi */}
          <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs md:col-span-2">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                HTTPONLY JWT
              </span>
            </div>
            <h3 className="mt-3 text-sm font-black text-[#171717]">
              Keamanan &amp; Sesi Autentikasi
            </h3>
            <dl className="mt-2 grid gap-x-6 gap-y-1.5 text-xs text-gray-600 sm:grid-cols-2">
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Masa Aktif JWT</dt>
                <dd className="font-semibold text-[#171717]">
                  {system.security.jwtExpiresIn}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Cookie SameSite</dt>
                <dd className="font-semibold uppercase text-[#171717]">
                  {system.security.cookieSameSite}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">Cookie Secure</dt>
                <dd className="font-semibold text-[#171717]">
                  {system.security.cookieSecure ? "Aktif (HTTPS)" : "Lokal"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-400">CORS Origins</dt>
                <dd className="truncate font-mono text-[11px] text-[#171717]">
                  {system.corsOrigins.join(", ")}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Pintasan Modul & Ringkasan Master Data */}
      <div>
        <h2 className="text-sm font-black uppercase tracking-wide text-gray-500">
          Pintasan Modul &amp; Ringkasan Data
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          <Link
            href="/admin/kategori"
            className="group flex items-center justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-colors hover:border-[#FFD400]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <FolderKanban className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-gray-500">
                  Kelola Kategori
                </p>
                <p className="text-xl font-black text-[#171717]">
                  {summary.categoriesCount}{" "}
                  <span className="text-xs font-semibold text-gray-400">
                    kategori
                  </span>
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-gray-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#171717]" />
          </Link>

          <Link
            href="/admin/promo"
            className="group flex items-center justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-colors hover:border-[#FFD400]"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <Tag className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-gray-500">
                  Promo &amp; Voucher
                </p>
                <p className="text-xl font-black text-[#171717]">
                  {summary.activePromosCount}
                  <span className="text-xs font-semibold text-gray-400">
                    /{summary.totalPromosCount} aktif
                  </span>
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-gray-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#171717]" />
          </Link>

          <div className="flex items-center justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                <MailCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-gray-500">
                  Subscriber Newsletter
                </p>
                <p className="text-xl font-black text-[#171717]">
                  {summary.activeSubscribersCount}
                  <span className="text-xs font-semibold text-gray-400">
                    /{summary.totalSubscribersCount} aktif
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
