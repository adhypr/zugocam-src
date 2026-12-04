"use client";

import { useState } from "react";

import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

import {
  useDaftarPesanan,
} from "@/features/pesanan/pesanan.hooks";

import { KartuPesanan } from "./kartu-pesanan";

// Daftar pesanan pelanggan.
export function DaftarPesanan() {
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useDaftarPesanan(page, 10);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-48 animate-pulse rounded-2xl bg-neutral-100"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="text-sm font-semibold text-red-700">
          Riwayat pesanan belum dapat dimuat.
        </p>

        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-red-700"
        >
          <RefreshCw className="size-4" />
          Coba lagi
        </button>
      </div>
    );
  }

  const daftar = data?.data ?? [];
  const meta = data?.meta;

  if (daftar.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-800">
          <ClipboardList className="size-7" />
        </div>

        <h2 className="mt-5 text-lg font-extrabold text-neutral-950">
          Belum ada pesanan
        </h2>

        <p className="mt-2 text-sm text-neutral-500">
          Pesanan yang berhasil dibuat akan muncul di sini.
        </p>

        <Link
          href="/produk"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-yellow-400 px-5 text-sm font-bold text-neutral-950 transition hover:bg-yellow-300"
        >
          Mulai belanja
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isFetching && (
        <p className="text-xs text-neutral-400">
          Memperbarui riwayat pesanan...
        </p>
      )}

      {daftar.map((order) => (
        <KartuPesanan
          key={order.id}
          order={order}
        />
      ))}

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 border-t border-neutral-200 pt-6">
          <button
            type="button"
            disabled={page <= 1 || isFetching}
            onClick={() => {
              setPage((current) =>
                Math.max(1, current - 1),
              );
            }}
            className="flex h-10 items-center gap-2 rounded-xl border border-neutral-200 px-4 text-xs font-bold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
          >
            <ArrowLeft className="size-4" />
            Sebelumnya
          </button>

          <span className="text-xs font-semibold text-neutral-500">
            {meta.page} / {meta.totalPages}
          </span>

          <button
            type="button"
            disabled={
              page >= meta.totalPages ||
              isFetching
            }
            onClick={() => {
              setPage((current) =>
                Math.min(meta.totalPages, current + 1),
              );
            }}
            className="flex h-10 items-center gap-2 rounded-xl border border-neutral-200 px-4 text-xs font-bold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40"
          >
            Berikutnya
            <ArrowRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
