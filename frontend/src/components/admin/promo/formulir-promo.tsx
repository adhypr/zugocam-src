"use client";

import { zodResolver } from "@hookform/resolvers/zod";

import { useEffect, useMemo, useState } from "react";

import { useForm } from "react-hook-form";

import { z } from "zod";

import { ImagePlus, LoaderCircle, Save, Search, X } from "lucide-react";

import { TombolUnggahGambar } from "@/components/admin/tombol-unggah-gambar";
import { useDaftarProdukAdmin } from "../../../features/produk/produk.hooks";
import { formatRupiah } from "../../../lib/format-rupiah";

import type {
  CreatePromoPayload,
  PromoAdmin,
  PromoDiscountType,
} from "../../../features/promo/promo.types";

const promoFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, "Kode promo minimal 3 karakter.")
      .max(50, "Kode promo maksimal 50 karakter.")
      .regex(
        /^[A-Z0-9][A-Z0-9_-]*$/,
        "Kode promo hanya boleh berisi huruf, angka, garis bawah, dan tanda hubung.",
      ),

    name: z
      .string()
      .trim()
      .min(2, "Nama promo minimal 2 karakter.")
      .max(100, "Nama promo maksimal 100 karakter."),

    description: z
      .string()
      .trim()
      .max(2000, "Deskripsi maksimal 2000 karakter."),

    discountType: z.enum(["PERCENTAGE", "FIXED"]),

    discountValue: z
      .string()
      .trim()
      .min(1, "Nilai diskon wajib diisi.")
      .refine(
        (value) => Number.isFinite(Number(value)) && Number(value) > 0,
        "Nilai diskon harus lebih besar dari nol.",
      ),

    minPurchase: z
      .string()
      .trim()
      .refine(
        (value) =>
          value !== "" && Number.isFinite(Number(value)) && Number(value) >= 0,
        "Minimum belanja tidak valid.",
      ),

    maxDiscount: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" || (Number.isFinite(Number(value)) && Number(value) > 0),
        "Maksimum diskon harus lebih besar dari nol.",
      ),

    maxUsage: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" ||
          (Number.isSafeInteger(Number(value)) && Number(value) > 0),
        "Kuota harus berupa bilangan bulat positif.",
      ),

    startsAt: z.string().min(1, "Tanggal mulai wajib diisi."),

    endsAt: z.string().min(1, "Tanggal berakhir wajib diisi."),

    imageUrl: z
      .string()
      .trim()
      .max(500, "URL gambar maksimal 500 karakter.")
      .refine(
        (value) =>
          value === "" ||
          value.startsWith("/uploads/") ||
          /^https?:\/\/[^/]+/i.test(value),
        "Masukkan URL gambar HTTP(S) atau path /uploads/.",
      ),

    isActive: z.boolean(),

    appliesToAllProducts: z.boolean(),

    productIds: z.array(z.string()),
  })
  .superRefine((data, context) => {
    const nilaiDiskon = Number(data.discountValue);

    if (data.discountType === "PERCENTAGE" && nilaiDiskon > 100) {
      context.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "Diskon persentase maksimal 100%.",
      });
    }

    if (data.discountType === "FIXED" && data.maxDiscount !== "") {
      context.addIssue({
        code: "custom",
        path: ["maxDiscount"],
        message: "Maksimum diskon tidak digunakan untuk diskon nominal tetap.",
      });
    }

    const mulai = new Date(data.startsAt);
    const berakhir = new Date(data.endsAt);

    if (
      !Number.isFinite(mulai.getTime()) ||
      !Number.isFinite(berakhir.getTime()) ||
      mulai >= berakhir
    ) {
      context.addIssue({
        code: "custom",
        path: ["endsAt"],
        message: "Tanggal berakhir harus setelah tanggal mulai.",
      });
    }

    if (!data.appliesToAllProducts && data.productIds.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["productIds"],
        message:
          "Pilih minimal satu produk apabila promo hanya berlaku untuk produk tertentu.",
      });
    }
  });

type PromoFormValues = z.infer<typeof promoFormSchema>;

interface FormulirPromoProps {
  promo?: PromoAdmin | null;
  isSubmitting?: boolean;
  onSubmit: (payload: CreatePromoPayload) => Promise<void>;
  onCancel: () => void;
}

function formatTanggalInput(value?: string): string {
  const tanggal = value ? new Date(value) : new Date();

  if (!Number.isFinite(tanggal.getTime())) {
    return "";
  }

  const lokal = new Date(
    tanggal.getTime() - tanggal.getTimezoneOffset() * 60_000,
  );

  return lokal.toISOString().slice(0, 16);
}

function buatNilaiAwal(promo?: PromoAdmin | null): PromoFormValues {
  const tanggalMulai = promo ? promo.startsAt : new Date().toISOString();

  const tanggalBerakhir = promo
    ? promo.endsAt
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  return {
    code: promo?.code ?? "",
    name: promo?.name ?? "",
    description: promo?.description ?? "",
    discountType: promo?.discountType ?? "PERCENTAGE",
    discountValue: promo?.discountValue ?? "",
    minPurchase: promo?.minPurchase ?? "0",
    maxDiscount: promo?.maxDiscount ?? "",
    maxUsage:
      promo?.maxUsage === null || promo?.maxUsage === undefined
        ? ""
        : String(promo.maxUsage),
    startsAt: formatTanggalInput(tanggalMulai),
    endsAt: formatTanggalInput(tanggalBerakhir),
    imageUrl: promo?.imageUrl ?? "",
    isActive: promo?.isActive ?? true,
    appliesToAllProducts: promo?.appliesToAllProducts ?? true,
    productIds: promo?.productIds ?? [],
  };
}

export function FormulirPromo({
  promo = null,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: FormulirPromoProps) {
  const form = useForm<PromoFormValues>({
    resolver: zodResolver(promoFormSchema),
    defaultValues: buatNilaiAwal(promo),
  });

  const [cariProduk, setCariProduk] = useState("");
  const discountType = form.watch("discountType");
  const appliesToAllProducts = form.watch("appliesToAllProducts");
  const selectedProductIds = form.watch("productIds");
  const imageUrlValue = form.watch("imageUrl").trim();

  const produkAdminQuery = useDaftarProdukAdmin({
    page: 1,
    limit: 100,
  });

  const daftarProdukTersaring = useMemo(() => {
    const semua = produkAdminQuery.data?.data ?? [];
    const q = cariProduk.trim().toLowerCase();
    if (!q) return semua;
    return semua.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q),
    );
  }, [produkAdminQuery.data?.data, cariProduk]);

  useEffect(() => {
    form.reset(buatNilaiAwal(promo));
  }, [promo, form]);

  function toggleProdukTarget(productId: string): void {
    const saatIni = form.getValues("productIds");
    const sudahAda = saatIni.includes(productId);
    const berikutnya = sudahAda
      ? saatIni.filter((id) => id !== productId)
      : [...saatIni, productId];
    form.setValue("productIds", berikutnya, { shouldValidate: true });
  }

  function terapkanUrlGambar(urls: string[]): void {
    const uploadedUrl = urls[0];
    if (!uploadedUrl) return;
    form.setValue("imageUrl", uploadedUrl, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  async function handleSubmit(values: PromoFormValues): Promise<void> {
    const payload: CreatePromoPayload = {
      code: values.code.trim().toUpperCase(),
      name: values.name.trim(),
      description: values.description.trim() || null,
      discountType: values.discountType as PromoDiscountType,
      discountValue: Number(values.discountValue),
      minPurchase: Number(values.minPurchase),
      maxDiscount:
        values.discountType === "PERCENTAGE" && values.maxDiscount !== ""
          ? Number(values.maxDiscount)
          : null,
      maxUsage: values.maxUsage !== "" ? Number(values.maxUsage) : null,
      startsAt: new Date(values.startsAt).toISOString(),
      endsAt: new Date(values.endsAt).toISOString(),
      imageUrl: values.imageUrl.trim() || null,
      isActive: values.isActive,
      appliesToAllProducts: values.appliesToAllProducts,
      productIds: values.appliesToAllProducts ? [] : values.productIds,
    };

    await onSubmit(payload);
  }

  const errorClass = "mt-1 text-xs font-semibold text-red-600";

  const inputClass =
    "mt-1 w-full rounded-none border border-[#171717] bg-white px-3 py-2 text-xs text-[#171717] outline-none transition placeholder:text-[#9CA3AF] focus:ring-2 focus:ring-[#FFD400]";

  const labelClass = "text-xs font-black uppercase text-[#171717]";

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="promo-code" className={labelClass}>
            Kode promo
          </label>

          <input
            id="promo-code"
            {...form.register("code")}
            placeholder="CONTOH: ZUGO20"
            maxLength={50}
            className={inputClass}
          />

          {form.formState.errors.code && (
            <p className={errorClass}>{form.formState.errors.code.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="promo-name" className={labelClass}>
            Nama promo
          </label>

          <input
            id="promo-name"
            {...form.register("name")}
            placeholder="Diskon spesial ZUGOCAM"
            maxLength={100}
            className={inputClass}
          />

          {form.formState.errors.name && (
            <p className={errorClass}>{form.formState.errors.name.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="promo-description" className={labelClass}>
          Deskripsi
        </label>

        <textarea
          id="promo-description"
          {...form.register("description")}
          rows={3}
          maxLength={2000}
          placeholder="Jelaskan ketentuan dan keuntungan promo."
          className={inputClass}
        />

        {form.formState.errors.description && (
          <p className={errorClass}>
            {form.formState.errors.description.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="promo-discount-type" className={labelClass}>
            Jenis diskon
          </label>

          <select
            id="promo-discount-type"
            {...form.register("discountType")}
            className={inputClass}
          >
            <option value="PERCENTAGE">Persentase</option>

            <option value="FIXED">Nominal tetap</option>
          </select>
        </div>

        <div>
          <label htmlFor="promo-discount-value" className={labelClass}>
            Nilai diskon
            {discountType === "PERCENTAGE" ? " (%)" : " (Rp)"}
          </label>

          <input
            id="promo-discount-value"
            type="number"
            min="0.01"
            max={discountType === "PERCENTAGE" ? 100 : undefined}
            step="0.01"
            {...form.register("discountValue")}
            placeholder={discountType === "PERCENTAGE" ? "20" : "50000"}
            className={inputClass}
          />

          {form.formState.errors.discountValue && (
            <p className={errorClass}>
              {form.formState.errors.discountValue.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="promo-min-purchase" className={labelClass}>
            Minimum belanja (Rp)
          </label>

          <input
            id="promo-min-purchase"
            type="number"
            min="0"
            step="1"
            {...form.register("minPurchase")}
            className={inputClass}
          />

          {form.formState.errors.minPurchase && (
            <p className={errorClass}>
              {form.formState.errors.minPurchase.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="promo-max-discount" className={labelClass}>
            Maksimum diskon (Rp)
          </label>

          <input
            id="promo-max-discount"
            type="number"
            min="0.01"
            step="1"
            disabled={discountType === "FIXED"}
            {...form.register("maxDiscount")}
            placeholder="Tanpa batas"
            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:opacity-60`}
          />

          {form.formState.errors.maxDiscount && (
            <p className={errorClass}>
              {form.formState.errors.maxDiscount.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="promo-max-usage" className={labelClass}>
            Kuota penggunaan
          </label>

          <input
            id="promo-max-usage"
            type="number"
            min="1"
            step="1"
            {...form.register("maxUsage")}
            placeholder="Tidak terbatas"
            className={inputClass}
          />

          {form.formState.errors.maxUsage && (
            <p className={errorClass}>
              {form.formState.errors.maxUsage.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="promo-starts-at" className={labelClass}>
            Tanggal mulai
          </label>

          <input
            id="promo-starts-at"
            type="datetime-local"
            {...form.register("startsAt")}
            className={inputClass}
          />

          {form.formState.errors.startsAt && (
            <p className={errorClass}>
              {form.formState.errors.startsAt.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="promo-ends-at" className={labelClass}>
            Tanggal berakhir
          </label>

          <input
            id="promo-ends-at"
            type="datetime-local"
            {...form.register("endsAt")}
            className={inputClass}
          />

          {form.formState.errors.endsAt && (
            <p className={errorClass}>{form.formState.errors.endsAt.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-3 rounded-none border border-[#171717] bg-[#F9FAFB] p-4">
        <div>
          <label htmlFor="promo-image-url" className={labelClass}>
            Gambar Banner Promo (Opsional)
          </label>
          <p className="mt-0.5 text-xs text-[#525252]">
            Unggah gambar banner untuk ditampilkan pada halaman Promo dan Popup
            Beranda, atau tempel URL gambar secara manual.
          </p>
        </div>

        {imageUrlValue ? (
          <div className="flex flex-col gap-4 border border-[#171717] bg-white p-3.5 sm:flex-row sm:items-center">
            <img
              src={imageUrlValue}
              alt="Preview banner promo"
              className="h-24 w-36 shrink-0 border border-[#E5E7EB] bg-[#171717] object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black uppercase text-[#171717]">
                Banner Promo Terpasang
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#525252]">
                {imageUrlValue}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <TombolUnggahGambar
                  label="Ganti Gambar"
                  disabled={isSubmitting}
                  onUploaded={terapkanUrlGambar}
                />
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    form.setValue("imageUrl", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-[#171717]/40 bg-white px-4 py-5 text-center">
            <span className="flex h-10 w-10 items-center justify-center bg-[#FFD400]/20 text-[#9A7D00]">
              <ImagePlus className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-[#171717]">
                Belum ada gambar banner promo
              </p>
              <p className="mt-0.5 text-[11px] text-[#737373]">
                Format JPG, JPEG, PNG, WebP, atau AVIF · Maks. 5 MB
              </p>
            </div>
            <TombolUnggahGambar
              label="Upload Gambar Promo"
              disabled={isSubmitting}
              onUploaded={terapkanUrlGambar}
            />
          </div>
        )}

        <div>
          <label
            htmlFor="promo-image-url"
            className="block text-[11px] font-bold text-[#525252]"
          >
            Atau masukkan URL gambar promo secara manual
          </label>
          <input
            id="promo-image-url"
            type="text"
            {...form.register("imageUrl")}
            placeholder="/uploads/promo/gambar.jpg atau https://..."
            maxLength={500}
            className={inputClass}
          />
          {form.formState.errors.imageUrl && (
            <p className={errorClass}>
              {form.formState.errors.imageUrl.message}
            </p>
          )}
        </div>
      </div>

      {/* Syarat & Ketentuan Cakupan Produk */}
      <div className="space-y-3 rounded-none border border-[#171717] bg-[#F9FAFB] p-4">
        <div>
          <p className={labelClass}>Cakupan Produk Promo (SNK)</p>
          <p className="mt-0.5 text-xs text-[#525252]">
            Tentukan apakah kode voucher berlaku untuk semua produk atau hanya
            produk pilihan tertentu.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              form.setValue("appliesToAllProducts", true, {
                shouldValidate: true,
              })
            }
            className={`border p-3 text-left transition ${
              appliesToAllProducts
                ? "border-[#171717] bg-[#FFD400] text-[#171717]"
                : "border-[#D4D4D4] bg-white text-[#525252] hover:border-[#171717]"
            }`}
          >
            <span className="block text-xs font-black uppercase">
              Semua Produk
            </span>
            <span className="mt-0.5 block text-[11px]">
              Berlaku untuk seluruh katalog produk ZUGOCAM.
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              form.setValue("appliesToAllProducts", false, {
                shouldValidate: true,
              })
            }
            className={`border p-3 text-left transition ${
              !appliesToAllProducts
                ? "border-[#171717] bg-[#FFD400] text-[#171717]"
                : "border-[#D4D4D4] bg-white text-[#525252] hover:border-[#171717]"
            }`}
          >
            <span className="block text-xs font-black uppercase">
              Produk Tertentu
            </span>
            <span className="mt-0.5 block text-[11px]">
              Hanya memotong harga produk yang dicentang di bawah.
            </span>
          </button>
        </div>

        {!appliesToAllProducts && (
          <div className="space-y-2 border border-[#E5E7EB] bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative min-w-48 flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-[#737373]" />
                <input
                  type="search"
                  value={cariProduk}
                  onChange={(event) => setCariProduk(event.target.value)}
                  placeholder="Cari nama produk atau SKU..."
                  className="h-8 w-full rounded-none border border-[#D4D4D4] bg-white pl-8 pr-3 text-xs text-[#171717] outline-none focus:border-[#171717]"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px]">
                <span className="border border-[#171717] bg-[#FFFBEB] px-2 py-1 font-bold text-[#171717]">
                  {selectedProductIds.length} dipilih
                </span>
                {selectedProductIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      form.setValue("productIds", [], { shouldValidate: true })
                    }
                    className="font-bold text-red-600 underline hover:text-red-700"
                  >
                    Kosongkan
                  </button>
                )}
              </div>
            </div>

            {produkAdminQuery.isLoading ? (
              <p className="py-4 text-center text-xs text-[#737373]">
                Memuat daftar produk...
              </p>
            ) : daftarProdukTersaring.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#737373]">
                Tidak ada produk yang cocok dengan pencarian.
              </p>
            ) : (
              <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
                {daftarProdukTersaring.map((produk) => {
                  const terpilih = selectedProductIds.includes(produk.id);
                  return (
                    <label
                      key={produk.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 border px-2.5 py-2 text-xs transition ${
                        terpilih
                          ? "border-[#171717] bg-[#FFFDF2]"
                          : "border-transparent hover:border-[#E5E7EB] hover:bg-[#F9FAFB]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={terpilih}
                          onChange={() => toggleProdukTarget(produk.id)}
                          className="h-4 w-4 shrink-0 rounded-none border-[#171717] accent-[#171717]"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#171717]">
                            {produk.name}
                          </p>
                          <p className="text-[10px] text-[#737373]">
                            SKU: {produk.sku}
                            {!produk.isActive ? " • Nonaktif" : ""}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] font-bold text-[#404040]">
                        {formatRupiah(produk.price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {form.formState.errors.productIds && (
              <p className={errorClass}>
                {form.formState.errors.productIds.message}
              </p>
            )}
          </div>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-none border border-[#171717] bg-[#F9FAFB] p-3">
        <input
          type="checkbox"
          {...form.register("isActive")}
          className="h-4 w-4 rounded-none border-[#171717] accent-[#171717]"
        />

        <span>
          <span className="block text-xs font-black uppercase text-[#171717]">
            Aktifkan promo
          </span>

          <span className="block text-xs text-[#525252]">
            Promo dapat digunakan selama periode dan kuotanya masih berlaku.
          </span>
        </span>
      </label>

      <div className="flex flex-wrap justify-end gap-3 border-t border-[#E5E7EB] pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-none border border-[#171717] bg-white px-4 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#F4F5F7] disabled:opacity-50"
        >
          <X className="h-4 w-4" />
          Batal
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-none border border-[#171717] bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {isSubmitting
            ? "Menyimpan..."
            : promo
              ? "Simpan Perubahan"
              : "Buat Promo"}
        </button>
      </div>
    </form>
  );
}

export default FormulirPromo;
