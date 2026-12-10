"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  Loader2,
  MapPin,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Truck,
} from "lucide-react";

import type {
  BankVirtualAccount,
  KurirPengiriman,
  VoucherTerpilih,
} from "@/features/checkout/checkout-draft.store";
import { useCariAreaPengiriman } from "@/features/pengiriman/pengiriman.hooks";
import type { AreaPengiriman } from "@/features/pengiriman/pengiriman.types";
import type { AlamatPengguna } from "@/features/pengguna/pengguna.types";
import type {
  AlamatPesanan,
  MetodePembayaran,
} from "@/features/pesanan/pesanan.types";
import { formatRupiah } from "@/lib/format-rupiah";

export interface InfoPelangganCheckout {
  name: string;
  email: string;
  phone: string;
}

interface TahapPengirimanProps {
  readonly pelanggan: InfoPelangganCheckout;
  readonly onUbahPelanggan: (next: InfoPelangganCheckout) => void;

  readonly daftarAlamat: AlamatPengguna[];
  readonly modeAlamat: "tersimpan" | "baru";
  readonly onUbahModeAlamat: (mode: "tersimpan" | "baru") => void;
  readonly alamatTersimpanId: string | null;
  readonly onPilihAlamatTersimpan: (alamat: AlamatPengguna) => void;

  readonly alamat: AlamatPesanan;
  readonly onUbahAlamat: (next: AlamatPesanan) => void;
  readonly gunakanInfoPelanggan: boolean;
  readonly onToggleGunakanInfoPelanggan: (checked: boolean) => void;
  readonly simpanAlamatBaru: boolean;
  readonly onToggleSimpanAlamatBaru: (value: boolean) => void;

  readonly catatan: string;
  readonly onUbahCatatan: (value: string) => void;

  readonly daftarKurir: readonly KurirPengiriman[];
  readonly kurirAktif: KurirPengiriman;
  readonly onPilihKurir: (kurir: KurirPengiriman) => void;
  readonly biteshipReady: boolean;
  readonly sedangHitungOngkir: boolean;
  readonly errorOngkir: string | null;
  readonly onMuatUlangOngkir?: () => void;
  readonly destinationAreaId: string | null;
  readonly onPilihAreaBiteship: (area: AreaPengiriman) => void;

  readonly metodePembayaran: MetodePembayaran;
  readonly onPilihMetodePembayaran: (metode: MetodePembayaran) => void;
  readonly bankVa: BankVirtualAccount;
  readonly onPilihBankVa: (bank: BankVirtualAccount) => void;

  readonly totalQty: number;
  readonly subtotal: number;
  readonly voucher: VoucherTerpilih | null;
  readonly onLanjutKonfirmasi: () => void;
}

const DAFTAR_BANK_VA: readonly BankVirtualAccount[] = [
  "BCA",
  "MANDIRI",
  "BNI",
  "BRI",
];

export function TahapPengiriman({
  pelanggan,
  onUbahPelanggan,
  daftarAlamat,
  modeAlamat,
  onUbahModeAlamat,
  alamatTersimpanId,
  onPilihAlamatTersimpan,
  alamat,
  onUbahAlamat,
  gunakanInfoPelanggan,
  onToggleGunakanInfoPelanggan,
  simpanAlamatBaru,
  onToggleSimpanAlamatBaru,
  catatan,
  onUbahCatatan,
  daftarKurir,
  kurirAktif,
  onPilihKurir,
  biteshipReady,
  sedangHitungOngkir,
  errorOngkir,
  onMuatUlangOngkir,
  destinationAreaId,
  onPilihAreaBiteship,
  metodePembayaran,
  onPilihMetodePembayaran,
  bankVa,
  onPilihBankVa,
  totalQty,
  subtotal,
  voucher,
  onLanjutKonfirmasi,
}: TahapPengirimanProps) {
  const { t } = useBahasa();
  const [cariAreaKeyword, setCariAreaKeyword] = useState("");
  const areaQuery = useCariAreaPengiriman(
    cariAreaKeyword,
    biteshipReady && modeAlamat === "baru",
  );

  const diskonVoucher = voucher
    ? Math.min(voucher.discountAmount, subtotal)
    : 0;
  const totalTagihan =
    Math.max(0, subtotal - diskonVoucher) + kurirAktif.ongkir;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_0.85fr]">
      {/* Kiri: 1. Pelanggan, 2. Alamat, 3. Pengiriman */}
      <div className="space-y-6">
        {/* 1. Informasi Pelanggan */}
        <section className="rounded-none border border-[#E5E7EB] bg-white p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex size-6 items-center justify-center bg-[#FFD400] text-xs font-black text-[#171717]">
              1
            </span>
            <h2 className="text-xs font-black uppercase tracking-wider text-[#171717]">
              <T>{"Informasi Pelanggan"}</T>
            </h2>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="checkout-nama"
                className="mb-1 block text-[11px] font-bold text-[#525252]"
              >
                <T>{"Nama Lengkap "}</T>
                <span className="text-red-500">*</span>
              </label>
              <input
                id="checkout-nama"
                type="text"
                value={pelanggan.name}
                onChange={(event) =>
                  onUbahPelanggan({ ...pelanggan, name: event.target.value })
                }
                placeholder={t("Nama lengkap Anda")}
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-email"
                className="mb-1 block text-[11px] font-bold text-[#525252]"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="checkout-email"
                type="email"
                value={pelanggan.email}
                onChange={(event) =>
                  onUbahPelanggan({ ...pelanggan, email: event.target.value })
                }
                placeholder={t("nama@email.com")}
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-telepon"
                className="mb-1 block text-[11px] font-bold text-[#525252]"
              >
                <T>{"Nomor Telepon "}</T>
                <span className="text-red-500">*</span>
              </label>
              <input
                id="checkout-telepon"
                type="tel"
                value={pelanggan.phone}
                onChange={(event) =>
                  onUbahPelanggan({ ...pelanggan, phone: event.target.value })
                }
                placeholder="0812xxxxxxxx"
                className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* 2. Alamat Pengiriman */}
        <section className="rounded-none border border-[#E5E7EB] bg-white p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-6 items-center justify-center bg-[#FFD400] text-xs font-black text-[#171717]">
                2
              </span>
              <h2 className="text-xs font-black uppercase tracking-wider text-[#171717]">
                <T>{"Alamat Pengiriman"}</T>
              </h2>
            </div>

            {daftarAlamat.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onUbahModeAlamat(
                    modeAlamat === "tersimpan" ? "baru" : "tersimpan",
                  )
                }
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#171717] hover:underline"
              >
                {modeAlamat === "tersimpan" ? (
                  <>
                    <Plus className="size-3.5" />
                    <span>
                      <T>{"Tambah Alamat Baru"}</T>
                    </span>
                  </>
                ) : (
                  <>
                    <MapPin className="size-3.5" />
                    <span>
                      <T>{"Gunakan Alamat Tersimpan"}</T>
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          {daftarAlamat.length > 0 && modeAlamat === "tersimpan" ? (
            <div className="space-y-3">
              {daftarAlamat.map((item) => {
                const aktif = item.id === alamatTersimpanId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPilihAlamatTersimpan(item)}
                    className={`block w-full rounded-none border p-3.5 text-left transition ${
                      aktif
                        ? "border-[#171717] bg-[#FFFDF2] ring-1 ring-[#FFD400]"
                        : "border-[#E5E7EB] bg-white hover:border-[#171717]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {item.isDefault && (
                          <span className="bg-[#FFD400] px-2 py-0.5 text-[10px] font-black uppercase text-[#171717]">
                            <T>{"Utama"}</T>
                          </span>
                        )}
                        <span className="text-xs font-black text-[#171717]">
                          {item.recipientName}
                        </span>
                        <span className="text-xs text-[#737373]">|</span>
                        <span className="text-xs font-semibold text-[#525252]">
                          {item.phone}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold uppercase text-[#737373]">
                        <T>{item.label}</T>
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                      {item.addressLine}
                      <T>{item.district ? `, Kec. ${item.district}` : ""}</T>,
                      <T> </T>
                      {item.city}, {item.province} {item.postalCode}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3.5">
              {/* Checklist autofill dari Informasi Pelanggan */}
              <label className="flex cursor-pointer items-center gap-2.5 border border-[#E5E7EB] bg-[#FFFDF2] px-3.5 py-2.5 text-xs font-bold text-[#171717]">
                <input
                  type="checkbox"
                  checked={gunakanInfoPelanggan}
                  onChange={(event) =>
                    onToggleGunakanInfoPelanggan(event.target.checked)
                  }
                  className="size-4 cursor-pointer accent-[#171717]"
                />
                <span>
                  <T>
                    {
                      "Gunakan informasi pelanggan saat ini (autofill Nama & Nomor HP Penerima)"
                    }
                  </T>
                </span>
              </label>

              {biteshipReady && (
                <div className="space-y-2 border border-[#171717]/15 bg-[#F9FAFB] p-3">
                  <label
                    htmlFor="checkout-cari-area"
                    className="flex items-center justify-between text-[11px] font-bold text-[#171717]"
                  >
                    <span>
                      <T>{"Cari Kecamatan / Kode Pos (Biteship)"}</T>
                    </span>
                    {destinationAreaId && (
                      <span className="bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                        <T>{"Area Biteship Terpilih"}</T>
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#737373]" />
                    <input
                      id="checkout-cari-area"
                      type="search"
                      value={cariAreaKeyword}
                      onChange={(event) =>
                        setCariAreaKeyword(event.target.value)
                      }
                      placeholder={t(
                        "Ketik min. 3 huruf, misal: Denpasar Selatan / 80227",
                      )}
                      className="h-9 w-full rounded-none border border-[#D4D4D4] bg-white pr-3 pl-8 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                    />
                  </div>
                  {areaQuery.isFetching && (
                    <p className="text-[11px] text-[#737373]">
                      <T>{"Mencari area pengiriman..."}</T>
                    </p>
                  )}
                  {areaQuery.data && areaQuery.data.length > 0 && (
                    <div className="max-h-40 divide-y divide-[#E5E7EB] overflow-y-auto border border-[#E5E7EB] bg-white">
                      {areaQuery.data.map((area) => (
                        <button
                          key={area.id}
                          type="button"
                          onClick={() => {
                            onPilihAreaBiteship(area);
                            setCariAreaKeyword("");
                          }}
                          className="block w-full px-3 py-2 text-left text-xs transition hover:bg-[#FFFDF2]"
                        >
                          <p className="font-bold text-[#171717]">
                            {area.nama}
                          </p>
                          <p className="text-[10px] text-[#737373]">
                            {[
                              area.kecamatan,
                              area.kota,
                              area.provinsi,
                              area.kodePos ? String(area.kodePos) : null,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="alamat-penerima"
                    className="mb-1 block text-[11px] font-bold text-[#525252]"
                  >
                    <T>{"Nama Penerima "}</T>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="alamat-penerima"
                    type="text"
                    value={alamat.recipientName}
                    onChange={(event) => {
                      if (gunakanInfoPelanggan) {
                        onToggleGunakanInfoPelanggan(false);
                      }
                      onUbahAlamat({
                        ...alamat,
                        recipientName: event.target.value,
                      });
                    }}
                    placeholder={t("Nama penerima paket")}
                    className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="alamat-hp"
                    className="mb-1 block text-[11px] font-bold text-[#525252]"
                  >
                    <T>{"Nomor HP Penerima "}</T>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="alamat-hp"
                    type="tel"
                    value={alamat.phone}
                    onChange={(event) => {
                      if (gunakanInfoPelanggan) {
                        onToggleGunakanInfoPelanggan(false);
                      }
                      onUbahAlamat({ ...alamat, phone: event.target.value });
                    }}
                    placeholder={t("0812xxxxxxxx (min. 8 digit)")}
                    className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="alamat-provinsi"
                    className="mb-1 block text-[11px] font-bold text-[#525252]"
                  >
                    <T>{"Provinsi "}</T>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="alamat-provinsi"
                    type="text"
                    value={alamat.province}
                    onChange={(event) =>
                      onUbahAlamat({ ...alamat, province: event.target.value })
                    }
                    placeholder={t("Contoh: Jawa Barat")}
                    className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="alamat-kota"
                    className="mb-1 block text-[11px] font-bold text-[#525252]"
                  >
                    <T>{"Kota / Kabupaten "}</T>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="alamat-kota"
                    type="text"
                    value={alamat.city}
                    onChange={(event) =>
                      onUbahAlamat({ ...alamat, city: event.target.value })
                    }
                    placeholder={t("Contoh: Kota Depok")}
                    className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="alamat-kecamatan"
                    className="mb-1 block text-[11px] font-bold text-[#525252]"
                  >
                    <T>{"Kecamatan "}</T>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="alamat-kecamatan"
                    type="text"
                    value={alamat.district}
                    onChange={(event) =>
                      onUbahAlamat({ ...alamat, district: event.target.value })
                    }
                    placeholder={t("Contoh: Cimanggis")}
                    className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="alamat-kodepos"
                    className="mb-1 block text-[11px] font-bold text-[#525252]"
                  >
                    <T>{"Kode Pos "}</T>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="alamat-kodepos"
                    type="text"
                    value={alamat.postalCode}
                    onChange={(event) =>
                      onUbahAlamat({
                        ...alamat,
                        postalCode: event.target.value,
                      })
                    }
                    placeholder={t("Contoh: 16452")}
                    className="h-10 w-full rounded-none border border-[#D4D4D4] px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="alamat-jalan"
                  className="mb-1 block text-[11px] font-bold text-[#525252]"
                >
                  <T>{"Alamat Lengkap "}</T>
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="alamat-jalan"
                  rows={2}
                  value={alamat.streetAddress}
                  onChange={(event) =>
                    onUbahAlamat({
                      ...alamat,
                      streetAddress: event.target.value,
                    })
                  }
                  placeholder={t("Nama jalan, nomor rumah, RT/RW, patokan...")}
                  className="w-full rounded-none border border-[#D4D4D4] px-3 py-2 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#525252]">
                <input
                  type="checkbox"
                  checked={simpanAlamatBaru}
                  onChange={(event) =>
                    onToggleSimpanAlamatBaru(event.target.checked)
                  }
                  className="size-3.5 accent-[#171717]"
                />
                <span>
                  <T>{"Simpan alamat ini ke daftar alamat akun saya"}</T>
                </span>
              </label>
            </div>
          )}

          {/* Catatan Opsional */}
          <div className="mt-4 border-t border-[#E5E7EB] pt-3.5">
            <label
              htmlFor="checkout-catatan"
              className="mb-1 block text-[11px] font-bold text-[#525252]"
            >
              <T>{"Catatan Pesanan (Opsional)"}</T>
            </label>
            <input
              id="checkout-catatan"
              type="text"
              value={catatan}
              onChange={(event) => onUbahCatatan(event.target.value)}
              placeholder={t("Contoh: Packing kayu / titip di pos satpam")}
              className="h-9 w-full rounded-none border border-[#D4D4D4] px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
            />
          </div>
        </section>

        {/* 3. Metode Pengiriman */}
        <section className="rounded-none border border-[#E5E7EB] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-6 items-center justify-center bg-[#FFD400] text-xs font-black text-[#171717]">
                3
              </span>
              <h2 className="text-xs font-black uppercase tracking-wider text-[#171717]">
                <T>{"Metode Pengiriman"}</T>
              </h2>
            </div>

            {biteshipReady ? (
              <div className="flex items-center gap-2">
                <span className="border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <T>{"Tarif Live Biteship · Asal Denpasar"}</T>
                </span>
                {onMuatUlangOngkir && (
                  <button
                    type="button"
                    disabled={sedangHitungOngkir}
                    onClick={onMuatUlangOngkir}
                    aria-label={t("Hitung ulang ongkos kirim")}
                    className="inline-flex size-6 items-center justify-center border border-[#D4D4D4] text-[#525252] transition hover:border-[#171717] hover:text-[#171717] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`size-3 ${sedangHitungOngkir ? "animate-spin" : ""}`}
                    />
                  </button>
                )}
              </div>
            ) : (
              <span className="border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 text-[10px] font-semibold text-[#737373]">
                <T>{"Mode Kurir Standar"}</T>
              </span>
            )}
          </div>

          {biteshipReady && sedangHitungOngkir && (
            <div className="mb-3 flex items-center gap-2 border border-[#E5E7EB] bg-[#FFFDF2] px-3 py-2 text-xs text-[#525252]">
              <Loader2 className="size-3.5 animate-spin text-[#171717]" />
              <span>
                <T>
                  {"Menghitung tarif pengiriman real-time dari Biteship..."}
                </T>
              </span>
            </div>
          )}

          {biteshipReady && errorOngkir && !sedangHitungOngkir && (
            <p className="mb-3 border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
              {errorOngkir}
            </p>
          )}

          <div className="space-y-2.5">
            {daftarKurir.map((kurir) => {
              const aktif = kurir.id === kurirAktif.id;
              return (
                <label
                  key={kurir.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-none border p-3.5 transition ${
                    aktif
                      ? "border-[#171717] bg-[#FFFDF2] ring-1 ring-[#FFD400]"
                      : "border-[#E5E7EB] bg-white hover:border-[#171717]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="kurir-pengiriman"
                      checked={aktif}
                      onChange={() => onPilihKurir(kurir)}
                      className="size-4 accent-[#171717]"
                    />
                    <span className="flex h-8 min-w-14 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB] px-2 text-[11px] font-black text-[#171717]">
                      {kurir.kodeSingkat}
                    </span>
                    <div>
                      <p className="text-xs font-black text-[#171717]">
                        {kurir.nama}
                      </p>
                      <p className="text-[11px] text-[#737373]">
                        <T>{kurir.estimasi}</T>
                      </p>
                    </div>
                  </div>

                  <span className="flex shrink-0 items-center gap-1 text-xs font-black text-emerald-700">
                    <Truck className="size-3.5" />
                    <span>
                      {kurir.ongkir === 0 ? (
                        <T>{"Rp0 (Gratis)"}</T>
                      ) : (
                        formatRupiah(kurir.ongkir)
                      )}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* Kanan: 4. Metode Pembayaran + Ringkasan Pesanan */}
      <aside className="space-y-5 lg:sticky lg:top-24">
        {/* 4. Metode Pembayaran */}
        <section className="rounded-none border border-[#E5E7EB] bg-white p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex size-6 items-center justify-center bg-[#FFD400] text-xs font-black text-[#171717]">
              4
            </span>
            <h2 className="text-xs font-black uppercase tracking-wider text-[#171717]">
              <T>{"Metode Pembayaran"}</T>
            </h2>
          </div>

          <div className="space-y-2.5">
            {/* Virtual Account / Transfer Bank */}
            <div
              className={`rounded-none border transition ${
                metodePembayaran === "TRANSFER_MANUAL"
                  ? "border-[#171717] bg-[#FFFDF2] ring-1 ring-[#FFD400]"
                  : "border-[#E5E7EB] bg-white hover:border-[#171717]"
              }`}
            >
              <label className="flex cursor-pointer items-start gap-3 p-3.5">
                <input
                  type="radio"
                  name="metode-pembayaran"
                  checked={metodePembayaran === "TRANSFER_MANUAL"}
                  onChange={() => onPilihMetodePembayaran("TRANSFER_MANUAL")}
                  className="mt-0.5 size-4 accent-[#171717]"
                />
                <Building2 className="mt-0.5 size-4 shrink-0 text-[#171717]" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-[#171717]">
                    Virtual Account / Transfer Bank
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#737373]">
                    <T>
                      {
                        "Transfer melalui Virtual Account (BCA, Mandiri, BNI, BRI)"
                      }
                    </T>
                  </p>
                </div>
              </label>

              {metodePembayaran === "TRANSFER_MANUAL" && (
                <div className="border-t border-[#E5E7EB] px-3.5 py-2.5">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#525252]">
                    <T>{"Pilih Bank Virtual Account:"}</T>
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {DAFTAR_BANK_VA.map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => onPilihBankVa(bank)}
                        className={`h-8 rounded-none border text-[11px] font-black transition ${
                          bankVa === bank
                            ? "border-[#171717] bg-[#FFD400] text-[#171717]"
                            : "border-[#D4D4D4] bg-white text-[#525252] hover:border-[#171717]"
                        }`}
                      >
                        <T>{bank}</T>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* QRIS */}
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-none border p-3.5 transition ${
                metodePembayaran === "QRIS_MANUAL"
                  ? "border-[#171717] bg-[#FFFDF2] ring-1 ring-[#FFD400]"
                  : "border-[#E5E7EB] bg-white hover:border-[#171717]"
              }`}
            >
              <input
                type="radio"
                name="metode-pembayaran"
                checked={metodePembayaran === "QRIS_MANUAL"}
                onChange={() => onPilihMetodePembayaran("QRIS_MANUAL")}
                className="mt-0.5 size-4 accent-[#171717]"
              />
              <QrCode className="mt-0.5 size-4 shrink-0 text-[#171717]" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-[#171717]">
                  QRIS &amp; E-Wallet
                </p>
                <p className="mt-0.5 text-[11px] text-[#737373]">
                  <T>
                    {
                      "Scan QRIS resmi via OVO, DANA, GoPay, ShopeePay, atau m-Banking"
                    }
                  </T>
                </p>
              </div>
            </label>

            {/* COD */}
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-none border p-3.5 transition ${
                metodePembayaran === "COD"
                  ? "border-[#171717] bg-[#FFFDF2] ring-1 ring-[#FFD400]"
                  : "border-[#E5E7EB] bg-white hover:border-[#171717]"
              }`}
            >
              <input
                type="radio"
                name="metode-pembayaran"
                checked={metodePembayaran === "COD"}
                onChange={() => onPilihMetodePembayaran("COD")}
                className="mt-0.5 size-4 accent-[#171717]"
              />
              <Banknote className="mt-0.5 size-4 shrink-0 text-[#171717]" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black text-[#171717]">
                  <T>{"Bayar di Tempat (COD)"}</T>
                </p>
                <p className="mt-0.5 text-[11px] text-[#737373]">
                  <T>{"Bayar tunai langsung saat paket tiba di alamat Anda"}</T>
                </p>
              </div>
            </label>
          </div>
        </section>

        {/* Ringkasan Pesanan */}
        <section className="rounded-none border border-[#E5E7EB] bg-white p-5">
          <h2 className="border-b border-[#E5E7EB] pb-3 text-xs font-black uppercase tracking-wider text-[#171717]">
            <T>{"Ringkasan Pesanan"}</T>
          </h2>

          <div className="space-y-2.5 py-3 text-xs">
            <div className="flex items-center justify-between text-[#525252]">
              <span>
                <T>{"Subtotal Produk ("}</T>
                {totalQty} item)
              </span>
              <span className="font-bold text-[#171717]">
                {formatRupiah(subtotal)}
              </span>
            </div>

            {voucher && (
              <div className="flex items-center justify-between text-[#525252]">
                <span>
                  <T>{"Kode Voucher ("}</T>
                  {voucher.code})
                </span>
                <span className="font-bold text-[#DC2626]">
                  -{formatRupiah(diskonVoucher)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-[#525252]">
              <span>
                <T>{"Ongkos Kirim ("}</T>
                <T>{kurirAktif.nama}</T>)
              </span>
              <span className="font-bold text-emerald-700">
                <T>
                  {kurirAktif.ongkir === 0
                    ? "Rp0 (Gratis)"
                    : formatRupiah(kurirAktif.ongkir)}
                </T>
              </span>
            </div>

            <div className="flex items-center justify-between text-[#525252]">
              <span>
                <T>{"Biaya Tambahan"}</T>
              </span>
              <span className="font-bold text-[#171717]">Rp0</span>
            </div>
          </div>

          <div className="flex items-center justify-between bg-[#FFD400] px-3.5 py-2.5">
            <span className="text-xs font-black uppercase tracking-wide text-[#171717]">
              <T>{"Total Pembayaran"}</T>
            </span>
            <span className="text-base font-black text-[#171717]">
              {formatRupiah(totalTagihan)}
            </span>
          </div>

          <button
            type="button"
            onClick={onLanjutKonfirmasi}
            className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#E5BE00]"
          >
            <span>
              <T>{"Lanjut ke Review Pesanan"}</T>
            </span>
            <ArrowRight className="size-4" />
          </button>

          <Link
            href="/keranjang"
            className="mt-2.5 flex h-10 w-full items-center justify-center gap-2 rounded-none border border-[#D4D4D4] bg-white px-4 text-xs font-bold uppercase tracking-wide text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
          >
            <ArrowLeft className="size-3.5" />
            <span>
              <T>{"Kembali ke Keranjang"}</T>
            </span>
          </Link>
        </section>
      </aside>
    </div>
  );
}
