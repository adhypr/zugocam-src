import { z } from "zod";

const emptyOrAllToUndefined = (value: unknown): unknown => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "" || trimmed.toUpperCase() === "ALL") {
      return undefined;
    }
  }

  return value;
};

const emptyToUndefined = (value: unknown): unknown => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }

  return value;
};

export const daftarPenggunaAdminQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
  search: z.preprocess(emptyToUndefined, z.string().trim().max(120).optional()),
  role: z.preprocess(
    emptyOrAllToUndefined,
    z.enum(["ADMIN", "CUSTOMER"]).optional(),
  ),
  status: z.preprocess(
    emptyOrAllToUndefined,
    z.enum(["ACTIVE", "INACTIVE"]).optional(),
  ),
});

export const idPenggunaAdminParamsSchema = z.object({
  userId: z.string().trim().min(1, "ID pengguna wajib diisi.").max(30),
});

export const ubahStatusPenggunaAdminSchema = z
  .object({
    isActive: z.boolean({
      error: "Status aktif pengguna harus berupa boolean.",
    }),
  })
  .strict();

export type DaftarPenggunaAdminQuery = z.infer<
  typeof daftarPenggunaAdminQuerySchema
>;
