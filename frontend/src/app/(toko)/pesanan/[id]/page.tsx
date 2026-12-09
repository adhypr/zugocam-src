"use client";
import { T } from "@/i18n/text";

import Link from "next/link";

import { useParams } from "next/navigation";

import { ArrowLeft, ClipboardList } from "lucide-react";

import { DetailPesanan } from "@/components/pesanan/detail-pesanan";

// Halaman detail pesanan.
export default function HalamanDetailPesanan() {
  const params = useParams<{
    id: string;
  }>();

  const reference = params.id;

  return (
    <main className="min-h-screen bg-neutral-50">
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/akun/pesanan-saya"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft className="size-4" />
            <T>{"Kembali ke pesanan saya"}</T>
          </Link>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-400 text-neutral-950">
              <ClipboardList className="size-5" />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                Order information
              </p>

              <h1 className="mt-1 text-2xl font-extrabold text-neutral-950 sm:text-3xl">
                <T>{"Detail pesanan"}</T>
              </h1>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <DetailPesanan reference={reference} />
      </section>
    </main>
  );
}
