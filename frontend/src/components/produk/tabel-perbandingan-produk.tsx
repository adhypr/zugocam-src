"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  ArrowUpRight,
  Camera,
  Check,
  ShoppingCart,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import { toProdukKeranjang } from "@/features/keranjang/keranjang.utils";
import type { ProdukKeranjang } from "@/features/keranjang/keranjang.types";
import type { Produk } from "@/features/produk/produk.types";
import { formatRupiah } from "@/lib/format-rupiah";
import {
  ambilNilaiSpecProduk,
  apakahBarisBerbeda,
  ekstrakDaftarKunciSpec,
} from "@/lib/spesifikasi-produk";

interface TabelPerbandinganProdukProps {
  readonly items: readonly Produk[];
  readonly onHapusItem: (productId: string) => void;
  readonly onTambahKeranjang?: (produk: ProdukKeranjang) => boolean | void;
  readonly onNavigasiDetail?: () => void;
}

interface BarisRingkasan {
  readonly key: string;
  readonly label: string;
  readonly values: readonly string[];
  readonly isDifferent: boolean;
}

function getHargaTermurah(items: readonly Produk[]): number | null {
  if (items.length < 2) return null;

  const daftarHarga = items
    .map((item) => Number(item.price))
    .filter((harga) => Number.isFinite(harga) && harga > 0);

  if (daftarHarga.length < 2) return null;

  const min = Math.min(...daftarHarga);
  const max = Math.max(...daftarHarga);

  return min < max ? min : null;
}

function KartuPerbandinganBaris({
  baris,
  items,
}: {
  readonly baris: BarisRingkasan;
  readonly items: readonly Produk[];
}) {
  return (
    <div
      className={`rounded-none border border-[#E5E7EB] p-3 ${
        baris.isDifferent && items.length >= 2 ? "bg-[#FFFBEB]/60" : "bg-white"
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E5E7EB]/80 pb-1.5">
        <span className="text-[11px] font-bold text-[#525252]">
          <T>{baris.label}</T>
        </span>
        {baris.isDifferent && items.length >= 2 ? (
          <span className="shrink-0 bg-[#FFD400] px-1.5 py-0.5 text-[9px] font-black uppercase text-[#171717]">
            <T>{"Beda"}</T>
          </span>
        ) : null}
      </div>

      <div
        className={`grid gap-2 ${
          items.length <= 1 ? "grid-cols-1" : "grid-cols-2"
        }`}
      >
        {baris.values.map((nilai, idx) => {
          const item = items[idx];
          const isStokHabis =
            baris.key === "stok" && item !== undefined && item.stock <= 0;
          const isStokAda =
            baris.key === "stok" && item !== undefined && item.stock > 0;

          return (
            <div
              key={`${baris.key}-mobile-${item?.id ?? idx}`}
              className="min-w-0 rounded-none border border-[#E5E7EB] bg-[#F9FAFB]/70 p-2"
            >
              <p className="truncate text-[10px] font-bold uppercase text-[#737373]">
                {item?.name ?? `#${idx + 1}`}
              </p>
              <p
                className={`mt-0.5 break-words text-xs leading-snug ${
                  baris.key === "sku"
                    ? "font-mono text-[#525252]"
                    : isStokHabis
                      ? "font-bold text-red-600"
                      : isStokAda
                        ? "font-bold text-emerald-700"
                        : nilai === "-"
                          ? "text-[#A3A3A3]"
                          : "font-semibold text-[#171717]"
                }`}
              >
                {baris.key === "stok" ? <T>{nilai}</T> : nilai}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TabelPerbandinganProduk({
  items,
  onHapusItem,
  onTambahKeranjang,
  onNavigasiDetail,
}: TabelPerbandinganProdukProps) {
  const { t } = useBahasa();

  const [hanyaPerbedaan, setHanyaPerbedaan] = useState(false);

  const daftarKunciSpec = ekstrakDaftarKunciSpec(items);
  const hargaTermurah = getHargaTermurah(items);

  const barisRingkasanDasar: BarisRingkasan[] = [
    {
      key: "kategori",
      label: "Kategori",
      values: items.map((item) => item.category.name || "-"),
      isDifferent: apakahBarisBerbeda(
        items.map((item) => item.category.name || "-"),
      ),
    },
    {
      key: "brand",
      label: "Brand",
      values: items.map((item) => item.brand?.trim() || "-"),
      isDifferent: apakahBarisBerbeda(
        items.map((item) => item.brand?.trim() || "-"),
      ),
    },
    {
      key: "sku",
      label: "Kode SKU",
      values: items.map((item) => item.sku || "-"),
      isDifferent: apakahBarisBerbeda(items.map((item) => item.sku || "-")),
    },
    {
      key: "stok",
      label: "Ketersediaan Stok",
      values: items.map((item) =>
        item.stock > 0 ? `Tersedia (${item.stock} unit)` : "Stok Habis",
      ),
      isDifferent: apakahBarisBerbeda(
        items.map((item) => (item.stock > 0 ? "tersedia" : "habis")),
      ),
    },
  ];

  const barisSpecTeknis = daftarKunciSpec.map((entri) => {
    const values = items.map((item) =>
      ambilNilaiSpecProduk(item, entri.normalizedKey),
    );
    return {
      key: entri.normalizedKey,
      label: entri.label,
      values,
      isDifferent: apakahBarisBerbeda(values),
    };
  });

  const barisRingkasanTampil = hanyaPerbedaan
    ? barisRingkasanDasar.filter((baris) => baris.isDifferent)
    : barisRingkasanDasar;

  const barisSpecTampil = hanyaPerbedaan
    ? barisSpecTeknis.filter((baris) => baris.isDifferent)
    : barisSpecTeknis;

  const totalBarisBerbeda =
    barisRingkasanDasar.filter((b) => b.isDifferent).length +
    barisSpecTeknis.filter((b) => b.isDifferent).length;

  const adaDeskripsi = items.some((item) => Boolean(item.description?.trim()));

  return (
    <div className="space-y-6">
      {/* Toolbar Kontrol Filter Perbedaan */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#171717] bg-[#F9FAFB] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
          <SlidersHorizontal className="size-4 text-[#171717]" />
          <span>
            <strong className="font-black text-[#171717]">
              {daftarKunciSpec.length}
            </strong>
            <T> </T>
            <T>{"parameter spesifikasi teknis dibandingkan"}</T>
          </span>
          {items.length >= 2 ? (
            <span className="border border-[#171717] bg-[#FFD400] px-2 py-0.5 text-[10px] font-black uppercase text-[#171717]">
              {totalBarisBerbeda}
              <T>{" Atribut Berbeda"}</T>
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setHanyaPerbedaan((prev) => !prev)}
          aria-pressed={hanyaPerbedaan}
          className={`inline-flex items-center gap-2 rounded-none border px-3 py-1.5 text-[11px] font-black uppercase transition ${
            hanyaPerbedaan
              ? "border-[#171717] bg-[#171717] text-[#FFD400]"
              : "border-[#171717] bg-white text-[#171717] hover:bg-[#FFD400]"
          }`}
        >
          <span
            className={`flex size-3.5 items-center justify-center border ${
              hanyaPerbedaan
                ? "border-[#FFD400] bg-[#FFD400] text-[#171717]"
                : "border-[#171717] bg-white"
            }`}
          >
            {hanyaPerbedaan ? <Check className="size-2.5 stroke-[3]" /> : null}
          </span>
          <T>{"Tampilkan Perbedaan Saja"}</T>
        </button>
      </div>

      {/* TABEL 1: RINGKASAN PRODUK & HARGA */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h3 className="text-xs font-black uppercase tracking-wider text-[#171717]">
            <T>{"1. Ringkasan & Informasi Umum"}</T>
          </h3>
        </div>

        {/* Tampilan Mobile (< md): Kartu Ringkas Tanpa Potongan Horizontal */}
        <div className="space-y-3 md:hidden">
          <div
            className={`grid gap-2.5 ${
              items.length <= 1
                ? "grid-cols-1"
                : "grid-cols-1 min-[360px]:grid-cols-2"
            }`}
          >
            {items.map((item) => {
              const hargaAngka = Number(item.price);
              const isTermurah =
                hargaTermurah !== null && hargaAngka === hargaTermurah;

              return (
                <div
                  key={`mobile-card-${item.id}`}
                  className="flex min-w-0 flex-col justify-between rounded-none border border-[#171717] bg-white p-3 shadow-[3px_3px_0px_0px_#171717]"
                >
                  <div>
                    <div className="relative mb-2.5 flex h-24 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-2">
                      <button
                        type="button"
                        onClick={() => onHapusItem(item.id)}
                        aria-label={t(`Hapus ${item.name} dari perbandingan`)}
                        title={t("Hapus dari perbandingan")}
                        className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-red-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-3" />
                      </button>

                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          width={80}
                          height={80}
                          unoptimized
                          className="h-20 w-auto object-contain"
                        />
                      ) : (
                        <Camera size={28} className="text-[#C6CAD2]" />
                      )}
                    </div>

                    <div className="mb-1.5 flex flex-wrap items-center gap-1">
                      <span className="bg-[#171717] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                        {item.category.name}
                      </span>
                      {isTermurah ? (
                        <span className="bg-[#FFD400] px-1.5 py-0.5 text-[9px] font-black uppercase text-[#171717]">
                          <T>{"Terhemat"}</T>
                        </span>
                      ) : null}
                    </div>

                    <Link
                      href={`/produk/${encodeURIComponent(item.slug)}`}
                      {...(onNavigasiDetail
                        ? { onClick: onNavigasiDetail }
                        : {})}
                      className="line-clamp-2 break-words text-xs font-black uppercase leading-snug text-[#171717] hover:underline"
                    >
                      {item.name}
                    </Link>

                    <p className="mt-1.5 text-sm font-black text-[#171717]">
                      {formatRupiah(item.price)}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-col gap-1.5">
                    {onTambahKeranjang ? (
                      <button
                        type="button"
                        disabled={item.stock < 1}
                        onClick={() =>
                          onTambahKeranjang(toProdukKeranjang(item))
                        }
                        className="flex min-h-8 w-full items-center justify-center gap-1 rounded-none border border-[#171717] bg-[#FFD400] px-2 py-1 text-[10px] font-black uppercase text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ShoppingCart className="size-3 shrink-0" />
                        <span className="truncate">
                          <T>
                            {item.stock > 0
                              ? "Tambah ke Keranjang"
                              : "Stok Habis"}
                          </T>
                        </span>
                      </button>
                    ) : null}

                    <Link
                      href={`/produk/${encodeURIComponent(item.slug)}`}
                      {...(onNavigasiDetail
                        ? { onClick: onNavigasiDetail }
                        : {})}
                      className="flex min-h-8 w-full items-center justify-center gap-1 rounded-none border border-[#171717] bg-white px-2 py-1 text-[10px] font-bold uppercase text-[#171717] transition hover:bg-[#171717] hover:text-white"
                    >
                      <span className="truncate">
                        <T>{"Lihat Detail"}</T>
                      </span>
                      <ArrowUpRight className="size-3 shrink-0" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            {barisRingkasanTampil.map((baris) => (
              <KartuPerbandinganBaris
                key={`mobile-ringkas-${baris.key}`}
                baris={baris}
                items={items}
              />
            ))}
          </div>
        </div>

        {/* Tampilan Tablet & Desktop (md+) */}
        <div className="hidden overflow-x-auto rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717] md:block">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#171717] bg-[#F9FAFB]">
                <th className="sticky left-0 z-10 w-44 min-w-[160px] border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-4 align-top text-[11px] font-black uppercase tracking-wider text-[#525252]">
                  <T>{"Produk"}</T>
                </th>
                {items.map((item) => {
                  const hargaAngka = Number(item.price);
                  const isTermurah =
                    hargaTermurah !== null && hargaAngka === hargaTermurah;

                  return (
                    <th
                      key={item.id}
                      className="min-w-48 border-r border-[#E5E7EB] px-4 py-4 align-top last:border-r-0"
                    >
                      <div className="relative mb-3 flex h-28 items-center justify-center rounded-none border border-[#E5E7EB] bg-white p-2">
                        <button
                          type="button"
                          onClick={() => onHapusItem(item.id)}
                          aria-label={t(`Hapus ${item.name} dari perbandingan`)}
                          title={t("Hapus dari perbandingan")}
                          className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-red-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="size-3" />
                        </button>

                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            width={96}
                            height={96}
                            unoptimized
                            className="h-24 w-auto object-contain"
                          />
                        ) : (
                          <Camera size={32} className="text-[#C6CAD2]" />
                        )}
                      </div>

                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="bg-[#171717] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          {item.category.name}
                        </span>
                        {isTermurah ? (
                          <span className="bg-[#FFD400] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#171717]">
                            <T>{"Terhemat"}</T>
                          </span>
                        ) : null}
                      </div>

                      <Link
                        href={`/produk/${encodeURIComponent(item.slug)}`}
                        {...(onNavigasiDetail
                          ? { onClick: onNavigasiDetail }
                          : {})}
                        className="line-clamp-2 text-xs font-black uppercase leading-snug text-[#171717] hover:underline"
                      >
                        {item.name}
                      </Link>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E7EB]">
              {/* Baris Harga */}
              <tr className="bg-[#FFFBEB]/60">
                <th className="sticky left-0 z-10 border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 font-bold text-[#525252]">
                  <T>{"Harga"}</T>
                </th>
                {items.map((item) => {
                  const isTermurah =
                    hargaTermurah !== null &&
                    Number(item.price) === hargaTermurah;

                  return (
                    <td
                      key={item.id}
                      className="border-r border-[#E5E7EB] px-4 py-3 last:border-r-0"
                    >
                      <span className="text-sm font-black text-[#171717]">
                        {formatRupiah(item.price)}
                      </span>
                      {isTermurah ? (
                        <span className="ml-2 inline-block bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-bold text-[#15803D]">
                          <T>{"Paling Terjangkau"}</T>
                        </span>
                      ) : null}
                    </td>
                  );
                })}
              </tr>

              {barisRingkasanTampil.map((baris, index) => (
                <tr
                  key={baris.key}
                  className={
                    baris.isDifferent && items.length >= 2
                      ? "bg-[#FFFBEB]/40"
                      : index % 2 === 0
                        ? "bg-white"
                        : "bg-[#F9FAFB]/60"
                  }
                >
                  <th className="sticky left-0 z-10 border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5 font-semibold text-[#525252]">
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        <T>{baris.label}</T>
                      </span>
                      {baris.isDifferent && items.length >= 2 ? (
                        <span className="bg-[#FFD400] px-1.5 py-0.5 text-[9px] font-black uppercase text-[#171717]">
                          <T>{"Beda"}</T>
                        </span>
                      ) : null}
                    </div>
                  </th>
                  {baris.values.map((nilai, idx) => {
                    const item = items[idx];
                    const isStokHabis =
                      baris.key === "stok" &&
                      item !== undefined &&
                      item.stock <= 0;
                    const isStokAda =
                      baris.key === "stok" &&
                      item !== undefined &&
                      item.stock > 0;

                    return (
                      <td
                        key={`${baris.key}-${item?.id ?? idx}`}
                        className={`break-words border-r border-[#E5E7EB] px-4 py-2.5 last:border-r-0 ${
                          baris.key === "sku"
                            ? "font-mono text-[#525252]"
                            : isStokHabis
                              ? "font-bold text-red-600"
                              : isStokAda
                                ? "font-bold text-emerald-700"
                                : "font-medium text-[#171717]"
                        }`}
                      >
                        {nilai}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* TABEL 2: SPESIFIKASI TEKNIS */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h3 className="text-xs font-black uppercase tracking-wider text-[#171717]">
            <T>{"2. Spesifikasi Teknis Detail"}</T>
          </h3>
        </div>

        {/* Tampilan Mobile (< md) */}
        <div className="space-y-2 md:hidden">
          {barisSpecTampil.length === 0 ? (
            <div className="rounded-none border border-[#171717] bg-white px-4 py-6 text-center text-xs text-[#737373]">
              <T>
                {daftarKunciSpec.length === 0
                  ? "Belum ada data spesifikasi teknis detail pada produk yang dipilih."
                  : "Semua spesifikasi teknis produk yang dipilih memiliki nilai yang sama."}
              </T>
            </div>
          ) : (
            barisSpecTampil.map((baris) => (
              <KartuPerbandinganBaris
                key={`mobile-spec-${baris.key}`}
                baris={baris}
                items={items}
              />
            ))
          )}
        </div>

        {/* Tampilan Tablet & Desktop (md+) */}
        <div className="hidden overflow-x-auto rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717] md:block">
          {barisSpecTampil.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-[#737373]">
              <T>
                {daftarKunciSpec.length === 0
                  ? "Belum ada data spesifikasi teknis detail pada produk yang dipilih."
                  : "Semua spesifikasi teknis produk yang dipilih memiliki nilai yang sama."}
              </T>
            </div>
          ) : (
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#171717] bg-[#171717] text-white">
                  <th className="sticky left-0 z-10 w-44 min-w-[160px] border-r border-white/15 bg-[#171717] px-4 py-3 text-[11px] font-black uppercase tracking-wider">
                    <T>{"Parameter Spek"}</T>
                  </th>
                  {items.map((item) => (
                    <th
                      key={item.id}
                      className="min-w-48 border-r border-white/15 px-4 py-3 text-[11px] font-black uppercase tracking-wide last:border-r-0"
                    >
                      <span className="line-clamp-1">{item.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {barisSpecTampil.map((baris, index) => (
                  <tr
                    key={baris.key}
                    className={
                      baris.isDifferent && items.length >= 2
                        ? "bg-[#FFFBEB]/50"
                        : index % 2 === 0
                          ? "bg-white"
                          : "bg-[#F9FAFB]/60"
                    }
                  >
                    <th className="sticky left-0 z-10 border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-2.5 font-semibold text-[#525252]">
                      <div className="flex items-center justify-between gap-2">
                        <span>
                          <T>{baris.label}</T>
                        </span>
                        {baris.isDifferent && items.length >= 2 ? (
                          <span className="shrink-0 bg-[#FFD400] px-1.5 py-0.5 text-[9px] font-black uppercase text-[#171717]">
                            <T>{"Beda"}</T>
                          </span>
                        ) : null}
                      </div>
                    </th>
                    {baris.values.map((nilai, idx) => (
                      <td
                        key={`${baris.key}-${items[idx]?.id ?? idx}`}
                        className={`break-words border-r border-[#E5E7EB] px-4 py-2.5 last:border-r-0 ${
                          nilai === "-"
                            ? "text-[#A3A3A3]"
                            : "font-medium text-[#171717]"
                        }`}
                      >
                        {baris.key === "stok" ? <T>{nilai}</T> : nilai}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* TABEL 3: DESKRIPSI & AKSI CEPAT */}
      <section className={`space-y-2.5 ${adaDeskripsi ? "" : "hidden md:block"}`}>
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h3 className="text-xs font-black uppercase tracking-wider text-[#171717]">
            <T>{"3. Ringkasan Deskripsi & Aksi Cepat"}</T>
          </h3>
        </div>

        {/* Tampilan Mobile (< md) */}
        {adaDeskripsi ? (
          <div className="space-y-2 md:hidden">
            {items.map((item) => (
              <div
                key={`mobile-desc-${item.id}`}
                className="rounded-none border border-[#E5E7EB] bg-white p-3"
              >
                <p className="mb-1 text-[10px] font-black uppercase text-[#171717]">
                  {item.name}
                </p>
                {item.description?.trim() ? (
                  <p className="line-clamp-4 break-words text-xs leading-relaxed text-[#525252]">
                    {item.description}
                  </p>
                ) : (
                  <p className="text-xs text-[#A3A3A3]">
                    <T>{"Tidak ada deskripsi tambahan."}</T>
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : null}

        {/* Tampilan Tablet & Desktop (md+) */}
        <div className="hidden overflow-x-auto rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717] md:block">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <tbody className="divide-y divide-[#E5E7EB]">
              {adaDeskripsi ? (
                <tr>
                  <th className="sticky left-0 z-10 w-44 min-w-[160px] border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 align-top font-semibold text-[#525252]">
                    <T>{"Deskripsi Produk"}</T>
                  </th>
                  {items.map((item) => (
                    <td
                      key={item.id}
                      className="min-w-48 border-r border-[#E5E7EB] px-4 py-3 align-top leading-relaxed text-[#525252] last:border-r-0"
                    >
                      {item.description?.trim() ? (
                        <p className="line-clamp-4">{item.description}</p>
                      ) : (
                        <span className="text-[#A3A3A3]">
                          <T>{"Tidak ada deskripsi tambahan."}</T>
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ) : null}

              <tr>
                <th className="sticky left-0 z-10 w-44 min-w-[160px] border-r border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 font-semibold text-[#525252]">
                  <T>{"Tindakan"}</T>
                </th>
                {items.map((item) => (
                  <td
                    key={item.id}
                    className="min-w-48 border-r border-[#E5E7EB] px-4 py-3 last:border-r-0"
                  >
                    <div className="flex flex-col gap-2">
                      {onTambahKeranjang ? (
                        <button
                          type="button"
                          disabled={item.stock < 1}
                          onClick={() =>
                            onTambahKeranjang(toProdukKeranjang(item))
                          }
                          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-none border border-[#171717] bg-[#FFD400] px-3 text-[11px] font-black uppercase text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ShoppingCart className="size-3.5" />
                          <span>
                            <T>
                              {item.stock > 0
                                ? "Tambah ke Keranjang"
                                : "Stok Habis"}
                            </T>
                          </span>
                        </button>
                      ) : null}

                      <Link
                        href={`/produk/${encodeURIComponent(item.slug)}`}
                        {...(onNavigasiDetail
                          ? { onClick: onNavigasiDetail }
                          : {})}
                        className="flex h-8 w-full items-center justify-center gap-1.5 rounded-none border border-[#171717] bg-white px-3 text-[11px] font-bold uppercase text-[#171717] transition hover:bg-[#171717] hover:text-white"
                      >
                        <span>
                          <T>{"Lihat Detail"}</T>
                        </span>
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
