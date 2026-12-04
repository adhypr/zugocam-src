"use client";

import { useEffect, useState, type FormEvent } from "react";

import { Loader2, Megaphone, Save, Store, Truck } from "lucide-react";

import { useSimpanPengaturanToko } from "@/features/pengaturan/pengaturan.hooks";
import type { PengaturanToko } from "@/features/pengaturan/pengaturan.types";

interface TabPengaturanTokoProps {
  readonly initialStore: PengaturanToko;
}

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-sm text-[#171717] placeholder:text-gray-400 focus:border-[#FFD400] focus:outline-none";

const labelClass = "block text-xs font-bold text-[#171717]";

export function TabPengaturanToko({ initialStore }: TabPengaturanTokoProps) {
  const [form, setForm] = useState<PengaturanToko>(initialStore);
  const simpanMutation = useSimpanPengaturanToko();

  useEffect(() => {
    setForm(initialStore);
  }, [initialStore]);

  function tanganiSimpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    simpanMutation.mutate(form);
  }

  return (
    <form onSubmit={tanganiSimpan} className="space-y-5">
      {/* Identitas & Pengumuman */}
      <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs md:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
            <Store className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-black text-[#171717]">
              Identitas &amp; Kontak Toko
            </h2>
            <p className="text-xs text-gray-500">
              Informasi utama toko yang digunakan pada halaman kontak, footer,
              dan header.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="store-name" className={labelClass}>
              Nama Toko *
            </label>
            <input
              id="store-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={form.storeName}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, storeName: event.target.value }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="store-tagline" className={labelClass}>
              Tagline Toko
            </label>
            <input
              id="store-tagline"
              type="text"
              maxLength={200}
              value={form.storeTagline}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  storeTagline: event.target.value,
                }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="store-email" className={labelClass}>
              Email Customer Service *
            </label>
            <input
              id="store-email"
              type="email"
              required
              maxLength={191}
              value={form.contactEmail}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  contactEmail: event.target.value,
                }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="store-phone" className={labelClass}>
              Nomor Telepon Toko
            </label>
            <input
              id="store-phone"
              type="text"
              maxLength={40}
              value={form.contactPhone}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  contactPhone: event.target.value,
                }))
              }
              placeholder="+62 812-3456-7890"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="store-wa" className={labelClass}>
              Nomor WhatsApp (Format 62...)
            </label>
            <input
              id="store-wa"
              type="text"
              maxLength={30}
              value={form.whatsappNumber}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  whatsappNumber: event.target.value.replace(/[^0-9]/g, ""),
                }))
              }
              placeholder="6281234567890"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="store-hours" className={labelClass}>
              Jam Operasional
            </label>
            <input
              id="store-hours"
              type="text"
              maxLength={160}
              value={form.operatingHours}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  operatingHours: event.target.value,
                }))
              }
              placeholder="Senin – Minggu, 09.00 – 21.00 WIB"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="store-address" className={labelClass}>
              Alamat Toko Fisik
            </label>
            <textarea
              id="store-address"
              rows={2}
              maxLength={500}
              value={form.storeAddress}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  storeAddress: event.target.value,
                }))
              }
              className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-gray-400 focus:border-[#FFD400] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Pita Pengumuman & Pengiriman */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs md:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
              <Megaphone className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-black text-[#171717]">
                Pita Pengumuman Header
              </h2>
              <p className="text-xs text-gray-500">
                Teks info/promo yang tampil di bagian paling atas halaman toko.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="store-announcement" className={labelClass}>
              Teks Pengumuman
            </label>
            <textarea
              id="store-announcement"
              rows={3}
              maxLength={300}
              value={form.announcementText}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  announcementText: event.target.value,
                }))
              }
              className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-gray-400 focus:border-[#FFD400] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs md:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
              <Truck className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-black text-[#171717]">
                Pengiriman &amp; Ongkir
              </h2>
              <p className="text-xs text-gray-500">
                Atur biaya pengiriman standar dan batas minimal gratis ongkir.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="store-shipping-cost" className={labelClass}>
                Ongkos Kirim Default (Rp)
              </label>
              <input
                id="store-shipping-cost"
                type="number"
                min={0}
                step={1000}
                value={form.defaultShippingCost}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    defaultShippingCost: Math.max(
                      0,
                      Number(event.target.value) || 0,
                    ),
                  }))
                }
                className={inputClass}
              />
              <p className="mt-1 text-[11px] text-gray-400">
                Isi 0 jika pengiriman standar gratis.
              </p>
            </div>

            <div>
              <label htmlFor="store-free-shipping" className={labelClass}>
                Minimal Belanja Gratis Ongkir (Rp)
              </label>
              <input
                id="store-free-shipping"
                type="number"
                min={0}
                step={10000}
                value={form.freeShippingMinOrder}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    freeShippingMinOrder: Math.max(
                      0,
                      Number(event.target.value) || 0,
                    ),
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tombol Simpan */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={simpanMutation.isPending}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFD400] px-5 text-sm font-bold text-[#171717] shadow-2xs transition-colors hover:bg-[#f0c700] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {simpanMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Simpan Pengaturan Toko</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
