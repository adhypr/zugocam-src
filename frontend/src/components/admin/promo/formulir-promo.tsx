"use client";

import {
  zodResolver,
} from "@hookform/resolvers/zod";

import {
  useEffect,
} from "react";

import {
  useForm,
} from "react-hook-form";

import { z } from "zod";

import {
  LoaderCircle,
  Save,
  X,
} from "lucide-react";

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

    discountType: z.enum([
      "PERCENTAGE",
      "FIXED",
    ]),

    discountValue: z
      .string()
      .trim()
      .min(1, "Nilai diskon wajib diisi.")
      .refine(
        (value) =>
          Number.isFinite(Number(value)) &&
          Number(value) > 0,
        "Nilai diskon harus lebih besar dari nol.",
      ),

    minPurchase: z
      .string()
      .trim()
      .refine(
        (value) =>
          value !== "" &&
          Number.isFinite(Number(value)) &&
          Number(value) >= 0,
        "Minimum belanja tidak valid.",
      ),

    maxDiscount: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" ||
          (Number.isFinite(Number(value)) &&
            Number(value) > 0),
        "Maksimum diskon harus lebih besar dari nol.",
      ),

    maxUsage: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" ||
          (Number.isSafeInteger(Number(value)) &&
            Number(value) > 0),
        "Kuota harus berupa bilangan bulat positif.",
      ),

    startsAt: z
      .string()
      .min(1, "Tanggal mulai wajib diisi."),

    endsAt: z
      .string()
      .min(1, "Tanggal berakhir wajib diisi."),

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
  })
  .superRefine((data, context) => {
    const nilaiDiskon = Number(data.discountValue);

    if (
      data.discountType === "PERCENTAGE" &&
      nilaiDiskon > 100
    ) {
      context.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "Diskon persentase maksimal 100%.",
      });
    }

    if (
      data.discountType === "FIXED" &&
      data.maxDiscount !== ""
    ) {
      context.addIssue({
        code: "custom",
        path: ["maxDiscount"],
        message:
          "Maksimum diskon tidak digunakan untuk diskon nominal tetap.",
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
        message:
          "Tanggal berakhir harus setelah tanggal mulai.",
      });
    }
  });

type PromoFormValues = z.infer<
  typeof promoFormSchema
>;

interface FormulirPromoProps {
  promo?: PromoAdmin | null;
  isSubmitting?: boolean;
  onSubmit: (
    payload: CreatePromoPayload,
  ) => Promise<void>;
  onCancel: () => void;
}

function formatTanggalInput(
  value?: string,
): string {
  const tanggal = value
    ? new Date(value)
    : new Date();

  if (!Number.isFinite(tanggal.getTime())) {
    return "";
  }

  const lokal = new Date(
    tanggal.getTime() -
      tanggal.getTimezoneOffset() * 60_000,
  );

  return lokal.toISOString().slice(0, 16);
}

function buatNilaiAwal(
  promo?: PromoAdmin | null,
): PromoFormValues {
  const tanggalMulai = promo
    ? promo.startsAt
    : new Date().toISOString();

  const tanggalBerakhir = promo
    ? promo.endsAt
    : new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000,
      ).toISOString();

  return {
    code: promo?.code ?? "",
    name: promo?.name ?? "",
    description: promo?.description ?? "",
    discountType: promo?.discountType ?? "PERCENTAGE",
    discountValue: promo?.discountValue ?? "",
    minPurchase: promo?.minPurchase ?? "0",
    maxDiscount: promo?.maxDiscount ?? "",
    maxUsage:
      promo?.maxUsage === null ||
      promo?.maxUsage === undefined
        ? ""
        : String(promo.maxUsage),
    startsAt: formatTanggalInput(tanggalMulai),
    endsAt: formatTanggalInput(tanggalBerakhir),
    imageUrl: promo?.imageUrl ?? "",
    isActive: promo?.isActive ?? true,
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

  const discountType = form.watch("discountType");

  useEffect(() => {
    form.reset(buatNilaiAwal(promo));
  }, [promo, form]);

  async function handleSubmit(
    values: PromoFormValues,
  ): Promise<void> {
    const payload: CreatePromoPayload = {
      code: values.code.trim().toUpperCase(),
      name: values.name.trim(),
      description: values.description.trim() || null,
      discountType: values.discountType as PromoDiscountType,
      discountValue: Number(values.discountValue),
      minPurchase: Number(values.minPurchase),
      maxDiscount:
        values.discountType === "PERCENTAGE" &&
        values.maxDiscount !== ""
          ? Number(values.maxDiscount)
          : null,
      maxUsage:
        values.maxUsage !== ""
          ? Number(values.maxUsage)
          : null,
      startsAt: new Date(values.startsAt).toISOString(),
      endsAt: new Date(values.endsAt).toISOString(),
      imageUrl: values.imageUrl.trim() || null,
      isActive: values.isActive,
    };

    await onSubmit(payload);
  }

  const errorClass =
    "mt-1 text-xs text-rose-600 dark:text-rose-400";

  const inputClass =
    "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:focus:ring-amber-950";

  const labelClass =
    "text-sm font-medium text-neutral-700 dark:text-neutral-300";

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      className="space-y-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="promo-code"
            className={labelClass}
          >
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
            <p className={errorClass}>
              {form.formState.errors.code.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="promo-name"
            className={labelClass}
          >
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
            <p className={errorClass}>
              {form.formState.errors.name.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="promo-description"
          className={labelClass}
        >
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
          <label
            htmlFor="promo-discount-type"
            className={labelClass}
          >
            Jenis diskon
          </label>

          <select
            id="promo-discount-type"
            {...form.register("discountType")}
            className={inputClass}
          >
            <option value="PERCENTAGE">
              Persentase
            </option>

            <option value="FIXED">
              Nominal tetap
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="promo-discount-value"
            className={labelClass}
          >
            Nilai diskon
            {discountType === "PERCENTAGE"
              ? " (%)"
              : " (Rp)"}
          </label>

          <input
            id="promo-discount-value"
            type="number"
            min="0.01"
            max={
              discountType === "PERCENTAGE"
                ? 100
                : undefined
            }
            step="0.01"
            {...form.register("discountValue")}
            placeholder={
              discountType === "PERCENTAGE"
                ? "20"
                : "50000"
            }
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
          <label
            htmlFor="promo-min-purchase"
            className={labelClass}
          >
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
          <label
            htmlFor="promo-max-discount"
            className={labelClass}
          >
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
            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:opacity-60 dark:disabled:bg-neutral-800`}
          />

          {form.formState.errors.maxDiscount && (
            <p className={errorClass}>
              {form.formState.errors.maxDiscount.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="promo-max-usage"
            className={labelClass}
          >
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
          <label
            htmlFor="promo-starts-at"
            className={labelClass}
          >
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
          <label
            htmlFor="promo-ends-at"
            className={labelClass}
          >
            Tanggal berakhir
          </label>

          <input
            id="promo-ends-at"
            type="datetime-local"
            {...form.register("endsAt")}
            className={inputClass}
          />

          {form.formState.errors.endsAt && (
            <p className={errorClass}>
              {form.formState.errors.endsAt.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="promo-image-url"
          className={labelClass}
        >
          URL gambar promo
        </label>

        <input
          id="promo-image-url"
          type="text"
          {...form.register("imageUrl")}
          placeholder="/uploads/promo/gambar.jpg"
          maxLength={500}
          className={inputClass}
        />

        {form.formState.errors.imageUrl && (
          <p className={errorClass}>
            {form.formState.errors.imageUrl.message}
          </p>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
        <input
          type="checkbox"
          {...form.register("isActive")}
          className="h-4 w-4 rounded border-neutral-300 accent-amber-500"
        />

        <span>
          <span className="block text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            Aktifkan promo
          </span>

          <span className="block text-xs text-neutral-500">
            Promo dapat digunakan selama periode dan kuotanya masih berlaku.
          </span>
        </span>
      </label>

      <div className="flex flex-wrap justify-end gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <X className="h-4 w-4" />
          Batal
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-neutral-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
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
