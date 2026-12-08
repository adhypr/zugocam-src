import { z } from "zod";

const emptyToNull = (value: unknown): unknown => {
  if (typeof value === "string" && value.trim() === "") {
    return null;
  }

  return value;
};

const optionalNullableString = (maxLength: number, label: string) =>
  z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .max(maxLength, `${label} maksimal ${maxLength} karakter.`)
      .nullable()
      .optional(),
  );

const thumbnailUrlSchema = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .max(500, "URL thumbnail maksimal 500 karakter.")
    .refine((value) => {
      if (value.startsWith("/") && !value.startsWith("//")) {
        return true;
      }

      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }, "URL thumbnail harus berupa path lokal (/...) atau URL HTTP(S) yang valid.")
    .nullable()
    .optional(),
);

const publishedAtSchema = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      "Format tanggal publikasi tidak valid.",
    )
    .nullable()
    .optional(),
);

const slugInputSchema = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .max(191, "Slug artikel maksimal 191 karakter.")
    .nullable()
    .optional(),
);

export const statusFilterArtikelAdminSchema = z.enum([
  "ALL",
  "DRAFT",
  "PUBLISHED",
]);

export const statusArtikelSchema = z.enum(["DRAFT", "PUBLISHED"]);

export const daftarArtikelAdminQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: statusFilterArtikelAdminSchema.default("ALL"),
  search: z.string().trim().max(120).optional(),
});

export const idArtikelAdminParamsSchema = z.object({
  id: z.string().trim().min(1, "ID artikel wajib diisi.").max(30),
});

export const buatArtikelAdminSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul artikel minimal 3 karakter.")
    .max(191, "Judul artikel maksimal 191 karakter."),
  slug: slugInputSchema,
  excerpt: optionalNullableString(500, "Ringkasan artikel"),
  content: z.string().trim().min(10, "Konten artikel minimal 10 karakter."),
  category: optionalNullableString(100, "Kategori artikel"),
  author: optionalNullableString(100, "Nama penulis"),
  thumbnailUrl: thumbnailUrlSchema,
  status: statusArtikelSchema.default("DRAFT"),
  publishedAt: publishedAtSchema,
});

export const ubahArtikelAdminSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Judul artikel minimal 3 karakter.")
      .max(191, "Judul artikel maksimal 191 karakter.")
      .optional(),
    slug: slugInputSchema,
    excerpt: optionalNullableString(500, "Ringkasan artikel"),
    content: z
      .string()
      .trim()
      .min(10, "Konten artikel minimal 10 karakter.")
      .optional(),
    category: optionalNullableString(100, "Kategori artikel"),
    author: optionalNullableString(100, "Nama penulis"),
    thumbnailUrl: thumbnailUrlSchema,
    status: statusArtikelSchema.optional(),
    publishedAt: publishedAtSchema,
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "Minimal satu data artikel harus diperbarui.",
  );

export type DaftarArtikelAdminQuery = z.infer<
  typeof daftarArtikelAdminQuerySchema
>;
export type BuatArtikelAdminInput = z.infer<typeof buatArtikelAdminSchema>;
export type UbahArtikelAdminInput = z.infer<typeof ubahArtikelAdminSchema>;
