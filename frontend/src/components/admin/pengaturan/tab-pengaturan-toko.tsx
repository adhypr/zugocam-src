"use client";

import { IkonZugocam } from "@/components/ui/ikon-zugocam";
import { useEffect, useState, type FormEvent } from "react";

import { Eye, EyeOff, Loader2, Save, Sparkles } from "lucide-react";

import { useSimpanPengaturanToko } from "@/features/pengaturan/pengaturan.hooks";
import type { PengaturanToko } from "@/features/pengaturan/pengaturan.types";
import { useDaftarPromoAdmin } from "@/features/promo/promo.hooks";
import type { PromoAdmin } from "@/features/promo/promo.types";
import { formatRupiah } from "@/lib/format-rupiah";

interface TabPengaturanTokoProps {
  readonly initialStore: PengaturanToko;
}

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white px-3.5 text-sm text-[#171717] placeholder:text-gray-400 focus:border-[#FFD400] focus:outline-none";

const labelClass = "block text-xs font-bold text-[#171717]";

function normalisasiFormToko(store: PengaturanToko): PengaturanToko {
  return {
    ...store,
    promoPopupEnabled: store.promoPopupEnabled ?? true,
    promoPopupPromoId: store.promoPopupPromoId ?? null,
  };
}

function isPromoSedangBerlaku(promo: PromoAdmin): boolean {
  if (!promo.isActive) return false;
  const now = Date.now();
  const start = new Date(promo.startsAt).getTime();
  const end = new Date(promo.endsAt).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  if (now < start || now > end) return false;
  if (promo.remainingQuota !== null && promo.remainingQuota <= 0) {
    return false;
  }
  return true;
}

export function TabPengaturanToko({ initialStore }: TabPengaturanTokoProps) {
  const [form, setForm] = useState<PengaturanToko>(() =>
    normalisasiFormToko(initialStore),
  );
  const simpanMutation = useSimpanPengaturanToko();
  const promosQuery = useDaftarPromoAdmin({
    page: 1,
    limit: 50,
    status: "ALL",
  });

  useEffect(() => {
    setForm(normalisasiFormToko(initialStore));
  }, [initialStore]);

  const daftarPromo = promosQuery.data?.items ?? [];
  const promoBerlaku = daftarPromo.filter(isPromoSedangBerlaku);
  const promoDipilih = form.promoPopupPromoId
    ? (daftarPromo.find((item) => item.id === form.promoPopupPromoId) ?? null)
    : (promoBerlaku.find((item) => Boolean(item.imageUrl?.trim())) ??
      promoBerlaku[0] ??
      null);
  const popupAkanTampil =
    form.promoPopupEnabled &&
    promoDipilih !== null &&
    isPromoSedangBerlaku(promoDipilih);

  function tanganiSimpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Banner dan tipografi dikelola melalui tab tersendiri.
    const {
      heroSlides: _heroSlides,
      fontScale: _fontScale,
      ...profilToko
    } = form;
    simpanMutation.mutate(profilToko);
  }

  return (
    <form onSubmit={tanganiSimpan} className="space-y-5">
      {/* Identitas & Pengumuman */}
      <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs md:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
            <IkonZugocam nama="toko" ukuran={36} />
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
              <IkonZugocam nama="notifikasi" ukuran={36} />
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
              <IkonZugocam nama="pengiriman" ukuran={36} />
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

      {/* Popup Banner Promo Beranda */}
      <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
              <IkonZugocam nama="hadiah" ukuran={36} />
            </span>
            <div>
              <h2 className="text-base font-black text-[#171717]">
                Popup Banner Promo Beranda
              </h2>
              <p className="text-xs text-gray-500">
                Atur apakah popup promo muncul di tengah layar saat pengunjung
                membuka beranda toko.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
              form.promoPopupEnabled
                ? "bg-emerald-50 text-emerald-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {form.promoPopupEnabled ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Popup Aktif</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Popup Nonaktif</span>
              </>
            )}
          </span>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-[#FAFAFA] px-4 py-3.5">
              <div>
                <p className="text-xs font-bold text-[#171717]">
                  Munculkan Banner Promo Otomatis
                </p>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  Tampil 1x per sesi browser saat halaman beranda dibuka.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.promoPopupEnabled}
                aria-label="Aktifkan popup banner promo beranda"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    promoPopupEnabled: !prev.promoPopupEnabled,
                  }))
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                  form.promoPopupEnabled
                    ? "border-[#171717] bg-[#FFD400]"
                    : "border-gray-300 bg-gray-200"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-[#171717] transition-transform ${
                    form.promoPopupEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div>
              <label htmlFor="store-popup-promo" className={labelClass}>
                Promo yang Ditampilkan di Popup
              </label>
              <select
                id="store-popup-promo"
                value={form.promoPopupPromoId ?? ""}
                disabled={!form.promoPopupEnabled}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    promoPopupPromoId: event.target.value
                      ? event.target.value
                      : null,
                  }))
                }
                className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500`}
              >
                <option value="">
                  Otomatis (Prioritaskan promo aktif terbaru / bergambar)
                </option>
                {daftarPromo.map((promo) => (
                  <option key={promo.id} value={promo.id}>
                    {promo.code} — {promo.name} (
                    {isPromoSedangBerlaku(promo) ? "Berlaku" : "Tidak Aktif"})
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-gray-400">
                Pilih promo tertentu atau biarkan Otomatis agar sistem selalu
                menampilkan promo aktif terbaru.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[#171717]/15 bg-[#171717] p-4 text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 bg-[#FFD400] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#171717]">
                <Sparkles className="h-3 w-3" />
                <span>Pratinjau Status Popup</span>
              </span>
              <span className="text-[11px] font-semibold text-gray-400">
                {promosQuery.isLoading
                  ? "Memuat..."
                  : `${promoBerlaku.length} promo berlaku`}
              </span>
            </div>

            {!form.promoPopupEnabled ? (
              <p className="my-4 text-xs leading-relaxed text-gray-300">
                Popup sedang <strong className="text-white">dimatikan</strong>.
                Aktifkan toggle di sebelah kiri lalu simpan pengaturan agar
                banner promo kembali muncul saat toko dibuka.
              </p>
            ) : popupAkanTampil && promoDipilih ? (
              <div className="my-3 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFD400]">
                  {promoDipilih.discountType === "PERCENTAGE"
                    ? `DISKON ${Number(promoDipilih.discountValue)}%`
                    : `POTONGAN ${formatRupiah(promoDipilih.discountValue)}`}
                </p>
                <p className="text-sm font-black uppercase text-white">
                  {promoDipilih.name}
                </p>
                <p className="text-xs text-gray-300">
                  Kode voucher:{" "}
                  <span className="border border-[#FFD400]/50 bg-[#FFD400]/10 px-1.5 py-0.5 font-mono font-bold text-[#FFD400]">
                    {promoDipilih.code}
                  </span>
                </p>
              </div>
            ) : (
              <p className="my-4 text-xs leading-relaxed text-amber-300">
                {form.promoPopupPromoId
                  ? "Promo yang dipilih saat ini sedang tidak aktif, kedaluwarsa, atau kuotanya habis — popup tidak akan muncul sampai promo aktif atau diganti ke Otomatis."
                  : "Belum ada promo yang sedang aktif berlaku saat ini. Buat atau aktifkan promo di menu Promo & Voucher agar popup tampil di beranda."}
              </p>
            )}

            <p className="text-[10px] text-gray-400">
              Jangan lupa klik &ldquo;Simpan Pengaturan Toko&rdquo; setelah
              mengubah konfigurasi popup.
            </p>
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
