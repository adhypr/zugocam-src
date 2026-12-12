import Fastify from "fastify";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { Prisma, type PrismaClient } from "../../../generated/prisma/client.js";
import { fontScaleSchema } from "../../../modules/pengaturan/tipografi.schema.js";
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

function setup(fontScale: number | undefined = 100) {
  let stored = {
    id: "default",
    storeName: "ZUGOCAM",
    storeTagline: "Kamera pilihan",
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
    heroSlides: null as unknown,
    fontScale,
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

describe("skala font toko", () => {
  it("menerima semua posisi slider", () => {
    for (let value = 90; value <= 120; value += 5)
      expect(fontScaleSchema.parse(value)).toBe(value);
  });
  it.each([0, 89, 121, 200, 92, 100.5, "110", null])(
    "menolak skala tidak valid %s",
    (value) => {
      expect(fontScaleSchema.safeParse(value).success).toBe(false);
    },
  );
  it("menyimpan skala dan mengirim nilainya melalui API publik tanpa mengubah profil toko", async () => {
    const { service } = setup();
    const saved = await service.perbaruiToko({ fontScale: 120 });
    expect(saved.fontScale).toBe(120);
    expect(saved.storeName).toBe("ZUGOCAM");
    expect(saved.defaultShippingCost).toBe(25000);
    expect((await service.ambilPengaturanPublik()).fontScale).toBe(120);
  });
  it("perubahan profil dan banner mempertahankan ukuran font yang tersimpan", async () => {
    const { service } = setup(115);
    expect(
      (await service.perbaruiToko({ storeName: "Toko baru" })).fontScale,
    ).toBe(115);
    expect((await service.perbaruiToko({ heroSlides: [] })).fontScale).toBe(
      115,
    );
    expect((await service.ambilPengaturanPublik()).heroSlides).toEqual([]);
  });
  it("reset 100% disimpan dan nilai database tidak valid memakai default aman", async () => {
    const { service } = setup(120);
    expect((await service.perbaruiToko({ fontScale: 100 })).fontScale).toBe(
      100,
    );
    const invalid = setup(999);
    expect((await invalid.service.ambilPengaturanPublik()).fontScale).toBe(100);
  });
});

const apps: ReturnType<typeof Fastify>[] = [];
afterEach(async () => {
  await Promise.all(apps.map((app) => app.close()));
  apps.length = 0;
});
describe("akses dan validasi endpoint tipografi", () => {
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
      payload: { fontScale: 115 },
    });
    expect(response.statusCode).toBe(status);
    expect(db.storeSetting.upsert).toHaveBeenCalledTimes(
      role === "ADMIN" ? 1 : 0,
    );
  });
  it("request font di luar batas tidak mengubah database", async () => {
    const { db } = setup();
    const app = Fastify();
    apps.push(app);
    app.decorate("prisma", db as unknown as PrismaClient);
    app.setErrorHandler((error, _request, reply) =>
      reply
        .code(error instanceof ZodError ? 400 : 500)
        .send({ success: false }),
    );
    app.register(pengaturanAdminRoutesPlugin, { prefix: "/admin/settings" });
    const response = await app.inject({
      method: "PATCH",
      url: "/admin/settings/store",
      headers: { "x-role": "ADMIN" },
      payload: { fontScale: 150 },
    });
    expect(response.statusCode).toBe(400);
    expect(db.storeSetting.upsert).not.toHaveBeenCalled();
  });
});
