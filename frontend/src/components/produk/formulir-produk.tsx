"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { z } from "zod";

import { ArrowLeft, ImagePlus, Save, X } from "lucide-react";

import Link from "next/link";

import { TombolUnggahGambar } from "@/components/admin/tombol-unggah-gambar";
import { Button } from "@/components/ui/button";

import { useDaftarKategori } from "@/features/kategori/kategori.hooks";

import type { Produk, ProdukInput } from "@/features/produk/produk.types";

const urlValid = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.length > 500) return false;

  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.includes("..") &&
    !trimmed.includes("\\")
  ) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

function formatNilaiSpesifikasi(value: unknown): string {
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => formatNilaiSpesifikasi(item)).join(", ");
  }

  if (value && typeof value === "object") {
    return JSON.stringify(value);
  }

  return "";
}

function formatSpesifikasiKeTeks(
  specifications?: Record<string, unknown> | null,
): string {
  if (!specifications) return "";

  return Object.entries(specifications)
    .filter(([, value]) => value !== null && value !== undefined)
    .map(([key, value]) => {
      const nilai = formatNilaiSpesifikasi(value).trim();
      return nilai ? `${key}: ${nilai}` : key;
    })
    .join("\n");
}

function parseTeksKeSpesifikasi(raw: string): Record<string, unknown> {
  const hasil: Record<string, unknown> = {};
  let urutanTanpaLabel = 1;

  for (const barisMentah of raw.split("\n")) {
    const baris = barisMentah.trim();
    if (!baris) continue;

    const posisiPemisah = baris.indexOf(":");
    if (posisiPemisah > 0) {
      const label = baris.slice(0, posisiPemisah).trim();
      const nilai = baris.slice(posisiPemisah + 1).trim();

      if (label && nilai) {
        hasil[label] = nilai;
        continue;
      }
    }

    hasil[`Spesifikasi ${urutanTanpaLabel}`] = baris;
    urutanTanpaLabel += 1;
  }

  return hasil;
}

const daftarUrlValid = (value: string): boolean => {
  const items = value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  return items.length <= 10 && items.every(urlValid);
};

const formulirProdukSchema = z.object({
  name: z.string().trim().min(2).max(191),

  slug: z
    .string()
    .trim()
    .min(1)
    .max(191)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),

  sku: z.string().trim().min(2).max(100),

  categoryId: z.string().min(1, "Pilih kategori produk."),

  brand: z.string().max(100),

  description: z.string().max(10000),

  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Format harga tidak valid."),

  stock: z.string().regex(/^\d+$/, "Stok harus berupa bilangan bulat."),

  imageUrl: z.string().refine(urlValid, {
    message:
      "URL atau path gambar tidak valid (gunakan HTTP/HTTPS atau path /uploads/...).",
  }),

  galleryText: z.string().refine(daftarUrlValid, {
    message: "Pastikan seluruh URL/path galeri valid dan maksimal 10 gambar.",
  }),

  specificationsText: z.string().max(10000),

  isFeatured: z.boolean(),
});

type FormValues = z.infer<typeof formulirProdukSchema>;

interface FormulirProdukProps {
  initialValues?: Produk;
  isPending?: boolean;
  onSubmit: (input: ProdukInput) => Promise<void>;
}

const inputClass =
  "mt-2 min-h-12 w-full rounded-xl border border-[#E5E7EB] bg-white px-4 text-sm text-[#171717] outline-none transition-colors placeholder:text-[#A0A5AF] focus:border-[#D6AC00] focus:ring-2 focus:ring-[#FFD400]/20";

const labelClass = "block text-sm font-bold text-[#171717]";

export function FormulirProduk({
  initialValues,
  isPending = false,
  onSubmit,
}: FormulirProdukProps) {
  const kategoriQuery = useDaftarKategori({
    page: 1,
    limit: 100,
    sort: "name_asc",
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formulirProdukSchema),

    defaultValues: {
      name: initialValues?.name ?? "",
      slug: initialValues?.slug ?? "",
      sku: initialValues?.sku ?? "",
      categoryId: initialValues?.categoryId ?? "",
      brand: initialValues?.brand ?? "",
      description: initialValues?.description ?? "",
      price: initialValues?.price ?? "",
      stock: String(initialValues?.stock ?? 0),
      imageUrl: initialValues?.imageUrl ?? "",
      galleryText: (initialValues?.gallery ?? []).join("\n"),
      specificationsText: formatSpesifikasiKeTeks(
        initialValues?.specifications,
      ),
      isFeatured: initialValues?.isFeatured ?? false,
    },
  });

  const gambarUtamaUrl = watch("imageUrl").trim();
  const galleryTextValue = watch("galleryText");
  const daftarGaleriUrl = galleryTextValue
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  function tambahGambarGaleri(urlsBaru: string[]) {
    const gabungan = [...daftarGaleriUrl, ...urlsBaru].slice(0, 10);
    setValue("galleryText", gabungan.join("\n"), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function hapusGambarGaleri(indexHapus: number) {
    const tersisa = daftarGaleriUrl.filter((_, idx) => idx !== indexHapus);
    setValue("galleryText", tersisa.join("\n"), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  async function handleFormSubmit(values: FormValues) {
    const gallery = values.galleryText
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    const specifications = parseTeksKeSpesifikasi(values.specificationsText);

    await onSubmit({
      categoryId: values.categoryId,
      name: values.name,
      slug: values.slug,
      sku: values.sku.trim().toUpperCase(),
      brand: values.brand.trim() || null,
      description: values.description.trim() || null,
      price: Number(values.price),
      stock: Number(values.stock),
      imageUrl: values.imageUrl.trim() || null,
      gallery,
      specifications,
      isFeatured: values.isFeatured,
    });
  }

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="space-y-7"
    >
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 md:p-8">
        <div className="mb-7">
          <h2 className="text-lg font-black text-[#171717]">
            Informasi Produk
          </h2>

          <p className="mt-1 text-sm text-[#737987]">
            Data utama produk yang ditampilkan kepada pelanggan.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="name" className={labelClass}>
              Nama Produk
            </label>

            <input
              id="name"
              {...register("name")}
              placeholder="Contoh: Sony Alpha A6400"
              className={inputClass}
            />

            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="sku" className={labelClass}>
              SKU
            </label>

            <input
              id="sku"
              {...register("sku")}
              placeholder="ZGO-CAM-001"
              className={inputClass}
            />

            {errors.sku && (
              <p className="mt-1 text-xs text-red-600">{errors.sku.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="slug" className={labelClass}>
              Slug Produk
            </label>

            <input
              id="slug"
              {...register("slug")}
              placeholder="sony-alpha-a6400"
              className={inputClass}
            />

            {errors.slug && (
              <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="categoryId" className={labelClass}>
              Kategori
            </label>

            <select
              id="categoryId"
              {...register("categoryId")}
              className={inputClass}
            >
              <option value="">Pilih kategori</option>

              {(kategoriQuery.data?.data ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            {errors.categoryId && (
              <p className="mt-1 text-xs text-red-600">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="brand" className={labelClass}>
              Merek
            </label>

            <input
              id="brand"
              {...register("brand")}
              placeholder="Sony, Canon, Nikon..."
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className={labelClass}>
              Deskripsi Produk
            </label>

            <textarea
              id="description"
              {...register("description")}
              rows={5}
              placeholder="Tuliskan deskripsi produk..."
              className={`${inputClass} resize-y py-3`}
            />

            {errors.description && (
              <p className="mt-1 text-xs text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 md:p-8">
        <h2 className="text-lg font-black text-[#171717]">
          Harga dan Persediaan
        </h2>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="price" className={labelClass}>
              Harga (Rupiah)
            </label>

            <input
              id="price"
              type="number"
              min="0.01"
              step="0.01"
              {...register("price")}
              placeholder="8500000"
              className={inputClass}
            />

            {errors.price && (
              <p className="mt-1 text-xs text-red-600">
                {errors.price.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="stock" className={labelClass}>
              Jumlah Stok
            </label>

            <input
              id="stock"
              type="number"
              min="0"
              step="1"
              {...register("stock")}
              placeholder="10"
              className={inputClass}
            />

            {errors.stock && (
              <p className="mt-1 text-xs text-red-600">
                {errors.stock.message}
              </p>
            )}
          </div>
        </div>

        <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl bg-[#FFF9DB] p-4">
          <input
            type="checkbox"
            {...register("isFeatured")}
            className="size-5 accent-[#D6AC00]"
          />

          <span>
            <span className="block text-sm font-bold text-[#171717]">
              Produk Unggulan
            </span>

            <span className="mt-1 block text-xs text-[#737987]">
              Tandai produk sebagai pilihan unggulan ZUGOCAM.
            </span>
          </span>
        </label>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 md:p-8">
        <h2 className="text-lg font-black text-[#171717]">
          Media dan Spesifikasi
        </h2>

        <div className="mt-6 space-y-6">
          <div>
            <p className={labelClass}>Gambar Utama</p>

            {gambarUtamaUrl && urlValid(gambarUtamaUrl) ? (
              <div className="mt-2 flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-[#FAFAFB] p-3 sm:flex-row sm:items-center">
                <img
                  src={gambarUtamaUrl}
                  alt="Preview gambar utama produk"
                  className="h-24 w-24 shrink-0 rounded-xl border border-gray-200 bg-white object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#171717]">
                    Gambar utama terpasang
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#737987]">
                    {gambarUtamaUrl}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <TombolUnggahGambar
                      label="Ganti Gambar"
                      onUploaded={(urls) => {
                        const uploadedUrl = urls[0];
                        if (uploadedUrl) {
                          setValue("imageUrl", uploadedUrl, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setValue("imageUrl", "", {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#D1D5DB] bg-[#FAFAFB] px-4 py-6 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                  <ImagePlus className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#171717]">
                    Belum ada gambar utama
                  </p>
                  <p className="mt-0.5 text-xs text-[#858B96]">
                    Format JPG, JPEG, PNG, WebP, atau AVIF · Maks. 5 MB
                  </p>
                </div>
                <TombolUnggahGambar
                  label="Upload Gambar Utama"
                  onUploaded={(urls) => {
                    const uploadedUrl = urls[0];
                    if (uploadedUrl) {
                      setValue("imageUrl", uploadedUrl, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }
                  }}
                />
              </div>
            )}

            {errors.imageUrl && (
              <p className="mt-1 text-xs text-red-600">
                {errors.imageUrl.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className={labelClass}>
                  Galeri Produk ({daftarGaleriUrl.length}/10)
                </p>
                <p className="mt-0.5 text-xs text-[#858B96]">
                  Unggah foto tambahan produk (maksimal 10 gambar).
                </p>
              </div>

              <TombolUnggahGambar
                multiple
                maxFiles={Math.max(1, 10 - daftarGaleriUrl.length)}
                disabled={daftarGaleriUrl.length >= 10}
                label={
                  daftarGaleriUrl.length >= 10
                    ? "Maksimal 10 Gambar"
                    : "Upload Foto Galeri"
                }
                onUploaded={tambahGambarGaleri}
              />
            </div>

            {daftarGaleriUrl.length > 0 ? (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                {daftarGaleriUrl.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="group relative overflow-hidden rounded-xl border border-gray-200 bg-[#FAFAFB]"
                  >
                    <img
                      src={url}
                      alt={`Preview galeri ${index + 1}`}
                      className="h-24 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => hapusGambarGaleri(index)}
                      aria-label={`Hapus gambar galeri ${index + 1}`}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-[#D1D5DB] bg-[#FAFAFB] px-4 py-5 text-center text-xs text-[#858B96]">
                Belum ada foto galeri. Klik &ldquo;Upload Foto Galeri&rdquo; di
                atas untuk menambahkan foto.
              </div>
            )}

            {errors.galleryText && (
              <p className="mt-1 text-xs text-red-600">
                {errors.galleryText.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="specificationsText" className={labelClass}>
              Spesifikasi Produk
            </label>

            <textarea
              id="specificationsText"
              {...register("specificationsText")}
              rows={6}
              className={`${inputClass} resize-y py-3 leading-6`}
              placeholder={
                "Sensor: Full-Frame CMOS 33MP\nISO: 100 - 51200\nVideo: 4K 60fps 10-bit\nGaransi resmi 2 tahun"
              }
            />

            <p className="mt-2 text-xs text-[#858B96]">
              Tulis satu spesifikasi per baris. Pakai format{" "}
              <span className="font-semibold text-[#525866]">Label: Nilai</span>{" "}
              agar tampil rapi jadi tabel spesifikasi, atau tulis teks biasa.
            </p>

            {errors.specificationsText && (
              <p className="mt-1 text-xs text-red-600">
                {errors.specificationsText.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
        <Link
          href="/admin/produk"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] px-5 text-sm font-bold text-[#171717] hover:bg-[#F4F5F7]"
        >
          <ArrowLeft size={17} />
          Kembali
        </Link>

        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="min-w-48 rounded-xl"
        >
          <Save size={18} />

          {isPending ? "Menyimpan..." : "Simpan Produk"}
        </Button>
      </div>
    </form>
  );
}
