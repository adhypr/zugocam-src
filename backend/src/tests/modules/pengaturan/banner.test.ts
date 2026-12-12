import Fastify from "fastify";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import { Prisma } from "../../../generated/prisma/client.js";
import {
  daftarSlideHeroSchema,
  type SlideHero,
} from "../../../modules/pengaturan/banner.schema.js";
import { PengaturanAdminService } from "../../../modules/pengaturan/pengaturan.service.js";
import { pengaturanAdminRoutesPlugin } from "../../../modules/pengaturan/pengaturan.routes.js";
import { AppError } from "../../../shared/errors/app-error.js";

vi.mock("../../../config/environment.js", () => ({ env: {} }));
vi.mock("../../../shared/hooks/authenticate.js", () => ({
  authenticate: async (request: {
    user: unknown;
    headers: Record<string, string>;
  }) => {
    if (!request.headers["x-role"])
      throw new AppError("Login diperlukan", 401, "AUTHENTICATION_REQUIRED");
    request.user = { sub: "session-user", role: request.headers["x-role"] };
  },
}));

const slide: SlideHero = {
  id: "hero-1",
  isActive: true,
  eyebrow: "ZUGOCAM",
  judul: "Kamera pilihan",
  deskripsi: "Koleksi kamera",
  labelCta: "Belanja",
  hrefCta: "/produk?brand=sony",
  labelEza: "Tanya Eza",
  labelBadge: "Original",
  judulShowcase: "Kamera",
  subShowcase: "Garansi resmi",
  icon: "camera",
  backgroundImageUrl: null,
  imageUrl: "https://cdn.example.com/camera.webp",
  overlayOpacity: 0.6,
};

function setup(heroSlides: unknown = null) {
  let stored = {
    id: "default",
    storeName: "Toko semula",
    storeTagline: "Tagline",
    announcementText: "Promo",
    contactEmail: "toko@example.com",
    contactPhone: "08123456789",
    whatsappNumber: "628123456789",
    storeAddress: "Alamat toko",
    operatingHours: "09.00–17.00",
    defaultShippingCost: 25000,
    freeShippingMinOrder: 2500000,
    promoPopupEnabled: false,
    promoPopupPromoId: null,
    heroSlides,
  };
  const db = {
    storeSetting: {
      findUnique: vi.fn().mockImplementation(async () => stored),
      upsert: vi
        .fn()
        .mockImplementation(async ({ update }: { update: typeof stored }) => {
          stored = {
            ...stored,
            ...update,
            heroSlides:
              update.heroSlides === Prisma.DbNull ? null : update.heroSlides,
          };
          return stored;
        }),
    },
  };
  return {
    db,
    service: new PengaturanAdminService(db as unknown as PrismaClient),
  };
}

describe("validasi banner", () => {
  it("menerima gambar lokal/HTTP(S), tautan internal, dan daftar kosong", () => {
    expect(
      daftarSlideHeroSchema.parse([
        slide,
        { ...slide, id: "hero-2", imageUrl: "/uploads/camera.png" },
      ]),
    ).toHaveLength(2);
    expect(daftarSlideHeroSchema.parse([])).toEqual([]);
  });
  it.each([
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "javascript:alert(1)",
    "/produk\nnext",
  ])("menolak tautan tidak aman %s", (hrefCta) => {
    expect(
      daftarSlideHeroSchema.safeParse([{ ...slide, hrefCta }]).success,
    ).toBe(false);
  });
  it.each([
    "javascript:alert(1)",
    "//example.com/a.png",
    "data:image/svg+xml,test",
    "https://user:pass@example.com/a.png",
  ])("menolak URL gambar tidak aman %s", (imageUrl) => {
    expect(
      daftarSlideHeroSchema.safeParse([{ ...slide, imageUrl }]).success,
    ).toBe(false);
  });
  it("menolak judul kosong, ID duplikat, lebih dari 10 slide, dan overlay di luar batas", () => {
    expect(
      daftarSlideHeroSchema.safeParse([{ ...slide, judul: " " }]).success,
    ).toBe(false);
    expect(daftarSlideHeroSchema.safeParse([slide, slide]).success).toBe(false);
    expect(
      daftarSlideHeroSchema.safeParse(
        Array.from({ length: 11 }, (_, i) => ({ ...slide, id: String(i) })),
      ).success,
    ).toBe(false);
    expect(
      daftarSlideHeroSchema.safeParse([{ ...slide, overlayOpacity: 0.1 }])
        .success,
    ).toBe(false);
  });
});

describe("penyimpanan dan publikasi banner", () => {
  it("menyimpan banner tanpa mengubah profil toko dan mempertahankan urutan slide aktif", async () => {
    const { db, service } = setup();
    const slides = [
      { ...slide, id: "urutan-2" },
      { ...slide, id: "draft", isActive: false },
      slide,
    ];
    const saved = await service.perbaruiToko({ heroSlides: slides });
    expect(saved.heroSlides).toEqual(slides);
    expect(saved.storeName).toBe("Toko semula");
    expect(db.storeSetting.upsert).toHaveBeenCalledOnce();
    expect(
      (await service.ambilPengaturanPublik()).heroSlides?.map((s) => s.id),
    ).toEqual(["urutan-2", "hero-1"]);
  });
  it("tidak menghapus banner ketika hanya profil toko yang diubah", async () => {
    const { service } = setup([slide]);
    const saved = await service.perbaruiToko({ storeName: "Toko baru" });
    expect(saved.heroSlides).toEqual([slide]);
    expect(saved.storeName).toBe("Toko baru");
  });
  it("membedakan belum dikonfigurasi (null), sengaja dikosongkan, dan semua slide nonaktif", async () => {
    const { service } = setup();
    expect((await service.ambilPengaturanPublik()).heroSlides).toBeNull();
    await service.perbaruiToko({ heroSlides: [] });
    expect((await service.ambilPengaturanPublik()).heroSlides).toEqual([]);
    await service.perbaruiToko({ heroSlides: [{ ...slide, isActive: false }] });
    expect((await service.ambilPengaturanPublik()).heroSlides).toEqual([]);
    await service.perbaruiToko({ heroSlides: null });
    expect((await service.ambilPengaturanPublik()).heroSlides).toBeNull();
  });
});

const apps: ReturnType<typeof Fastify>[] = [];
afterEach(async () => {
  await Promise.all(apps.map((app) => app.close()));
  apps.length = 0;
});

describe("izin pengaturan banner", () => {
  it.each([
    [undefined, 401],
    ["CUSTOMER", 403],
    ["ADMIN", 200],
  ] as const)("role %s memperoleh status %s", async (role, status) => {
    const { db } = setup();
    const app = Fastify();
    apps.push(app);
    app.decorate("prisma", db as unknown as PrismaClient);
    app.register(pengaturanAdminRoutesPlugin, { prefix: "/admin/settings" });
    const response = await app.inject({
      method: "PATCH",
      url: "/admin/settings/store",
      headers: role ? { "x-role": role } : {},
      payload: { heroSlides: [slide] },
    });
    expect(response.statusCode).toBe(status);
    expect(db.storeSetting.upsert).toHaveBeenCalledTimes(
      role === "ADMIN" ? 1 : 0,
    );
  });
});
