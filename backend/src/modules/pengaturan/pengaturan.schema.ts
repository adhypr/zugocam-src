import { z } from "zod";
import { daftarSlideHeroSchema } from "./banner.schema.js";
import { fontScaleSchema } from "./tipografi.schema.js";

export const ubahPengaturanTokoSchema = z
  .object({
    storeName: z
      .string()
      .trim()
      .min(2, "Nama toko minimal 2 karakter.")
      .max(120, "Nama toko maksimal 120 karakter.")
      .optional(),
    storeTagline: z
      .string()
      .trim()
      .min(2, "Tagline toko minimal 2 karakter.")
      .max(200, "Tagline toko maksimal 200 karakter.")
      .optional(),
    announcementText: z
      .string()
      .trim()
      .max(300, "Teks pengumuman maksimal 300 karakter.")
      .optional(),
    contactEmail: z
      .string()
      .trim()
      .email("Format email kontak tidak valid.")
      .max(191, "Email kontak maksimal 191 karakter.")
      .optional(),
    contactPhone: z
      .string()
      .trim()
      .min(6, "Nomor telepon kontak minimal 6 karakter.")
      .max(40, "Nomor telepon kontak maksimal 40 karakter.")
      .optional(),
    whatsappNumber: z
      .string()
      .trim()
      .min(6, "Nomor WhatsApp minimal 6 karakter.")
      .max(40, "Nomor WhatsApp maksimal 40 karakter.")
      .optional(),
    storeAddress: z
      .string()
      .trim()
      .min(5, "Alamat toko minimal 5 karakter.")
      .max(1000, "Alamat toko maksimal 1000 karakter.")
      .optional(),
    operatingHours: z
      .string()
      .trim()
      .min(3, "Jam operasional minimal 3 karakter.")
      .max(160, "Jam operasional maksimal 160 karakter.")
      .optional(),
    defaultShippingCost: z.coerce
      .number()
      .int("Biaya kirim default harus berupa bilangan bulat.")
      .min(0, "Biaya kirim default tidak boleh negatif.")
      .max(10_000_000, "Biaya kirim default terlalu besar.")
      .optional(),
    freeShippingMinOrder: z.coerce
      .number()
      .int("Minimal gratis ongkir harus berupa bilangan bulat.")
      .min(0, "Minimal gratis ongkir tidak boleh negatif.")
      .max(500_000_000, "Minimal gratis ongkir terlalu besar.")
      .optional(),
    heroSlides: daftarSlideHeroSchema.nullable().optional(),
    fontScale: fontScaleSchema.optional(),
    promoPopupEnabled: z.boolean().optional(),
    promoPopupPromoId: z
      .string()
      .trim()
      .min(1, "ID promo popup tidak boleh kosong.")
      .max(40, "ID promo popup maksimal 40 karakter.")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "Minimal satu pengaturan toko harus diperbarui.",
  );

export const ubahPasswordAdminSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Password saat ini wajib diisi.")
      .max(128, "Password terlalu panjang."),
    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .max(128, "Password baru maksimal 128 karakter."),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    path: ["newPassword"],
    message: "Password baru harus berbeda dari password saat ini.",
  });

export type UbahPengaturanTokoInput = z.infer<typeof ubahPengaturanTokoSchema>;
export type UbahPasswordAdminInput = z.infer<typeof ubahPasswordAdminSchema>;
