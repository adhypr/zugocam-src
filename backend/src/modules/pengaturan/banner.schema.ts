import { z } from "zod";

const imageUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((value) => {
    if (
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\")
    )
      return true;
    try {
      const url = new URL(value);
      return (
        ["http:", "https:"].includes(url.protocol) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "Gambar harus berupa URL HTTP(S) atau path lokal.")
  .nullable();

export const slideHeroSchema = z.object({
  id: z.string().trim().min(1).max(80),
  eyebrow: z.string().trim().max(100),
  judul: z.string().trim().min(1).max(180),
  deskripsi: z.string().trim().max(600),
  labelCta: z.string().trim().min(1).max(60),
  hrefCta: z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => /^\/(?!\/)/.test(value) && !/[\\\s\p{Cc}]/u.test(value),
      "Tautan harus menuju halaman internal toko, misalnya /produk.",
    ),
  labelBadge: z.string().trim().max(60),
  judulShowcase: z.string().trim().max(120),
  subShowcase: z.string().trim().max(200),
  labelEza: z.string().trim().max(60),
  icon: z.enum(["camera", "lens", "drone"]),
  isActive: z.boolean(),
  backgroundImageUrl: imageUrl,
  imageUrl,
  overlayOpacity: z.number().min(0.3).max(0.9),
});

export const daftarSlideHeroSchema = z
  .array(slideHeroSchema)
  .max(10, "Maksimal 10 slide.")
  .refine(
    (slides) => new Set(slides.map((s) => s.id)).size === slides.length,
    "ID slide harus unik.",
  );
export type SlideHero = z.infer<typeof slideHeroSchema>;
