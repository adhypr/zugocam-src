import argon2 from "argon2";
import { Prisma } from "../../generated/prisma/client.js";
import { daftarSlideHeroSchema, type SlideHero } from "./banner.schema.js";
import { fontScaleSchema } from "./tipografi.schema.js";

import type {
  PrismaClient,
  StoreSetting,
} from "../../generated/prisma/client.js";

import { env } from "../../config/environment.js";
import { AppError } from "../../shared/errors/app-error.js";
import { PromoRepository } from "../promo/promo.repository.js";
import { PromoService } from "../promo/promo.service.js";

import type {
  UbahPasswordAdminInput,
  UbahPengaturanTokoInput,
} from "./pengaturan.schema.js";

const DEFAULT_STORE_SETTING_ID = "default";

const OPSI_ARGON2ID = {
  type: argon2.argon2id,
  memoryCost: 19 * 1024,
  timeCost: 2,
  parallelism: 1,
} as const;

export interface PengaturanToko {
  fontScale: number;
  heroSlides: SlideHero[] | null;
  storeName: string;
  storeTagline: string;
  announcementText: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  storeAddress: string;
  operatingHours: string;
  defaultShippingCost: number;
  freeShippingMinOrder: number;
  promoPopupEnabled: boolean;
  promoPopupPromoId: string | null;
}

const DEFAULT_PENGATURAN_TOKO: PengaturanToko = {
  fontScale: 100,
  heroSlides: null,
  storeName: "ZUGOCAM",
  storeTagline: "Solusi Kamera, Lensa, dan Perlengkapan Kreator",
  announcementText:
    "Gratis ongkir untuk pesanan tertentu & garansi resmi distributor Indonesia.",
  contactEmail: "halo@zugocam.id",
  contactPhone: "+62 812-3456-7890",
  whatsappNumber: "+62 812-3456-7890",
  storeAddress: "Denpasar, Bali (https://maps.app.goo.gl/YCwhbS392CFqF7gU7)",
  operatingHours: "Senin - Sabtu, 09.00 - 20.00 WITA",
  defaultShippingCost: 25000,
  freeShippingMinOrder: 2500000,
  promoPopupEnabled: true,
  promoPopupPromoId: null,
};

function serialisasiPengaturanToko(
  setting: StoreSetting | null,
): PengaturanToko {
  if (!setting) {
    return { ...DEFAULT_PENGATURAN_TOKO };
  }

  return {
    fontScale: fontScaleSchema.safeParse(setting.fontScale).data ?? 100,
    heroSlides:
      daftarSlideHeroSchema.safeParse(setting.heroSlides).data ?? null,
    storeName: setting.storeName,
    storeTagline: setting.storeTagline,
    announcementText: setting.announcementText,
    contactEmail: setting.contactEmail,
    contactPhone: setting.contactPhone,
    whatsappNumber: setting.whatsappNumber,
    storeAddress: setting.storeAddress,
    operatingHours: setting.operatingHours,
    defaultShippingCost: setting.defaultShippingCost,
    freeShippingMinOrder: setting.freeShippingMinOrder,
    promoPopupEnabled: setting.promoPopupEnabled,
    promoPopupPromoId: setting.promoPopupPromoId,
  };
}

/**
 * Mengelola pengaturan toko, status sistem backend, dan perubahan password administrator.
 */
export class PengaturanAdminService {
  constructor(private readonly prisma: PrismaClient) {}

  private async cekKoneksiDatabase(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  async ambilPengaturan() {
    const [
      storeSetting,
      databaseConnected,
      categoriesCount,
      activePromosCount,
      totalPromosCount,
      activeSubscribersCount,
      totalSubscribersCount,
    ] = await Promise.all([
      this.prisma.storeSetting.findUnique({
        where: { id: DEFAULT_STORE_SETTING_ID },
      }),
      this.cekKoneksiDatabase(),
      this.prisma.category.count(),
      this.prisma.promo.count({ where: { isActive: true } }),
      this.prisma.promo.count(),
      this.prisma.newsletterSubscriber.count({ where: { isActive: true } }),
      this.prisma.newsletterSubscriber.count(),
    ]);

    return {
      store: serialisasiPengaturanToko(storeSetting),
      system: {
        nodeEnv: env.NODE_ENV,
        databaseConnected,
        frontendUrl: env.FRONTEND_URL,
        corsOrigins: env.CORS_ORIGIN,
        midtrans: {
          configured: Boolean(
            env.MIDTRANS_SERVER_KEY && env.MIDTRANS_CLIENT_KEY,
          ),
          isProduction: env.MIDTRANS_IS_PRODUCTION,
        },
        gemini: {
          configured: Boolean(env.GEMINI_API_KEY),
          model: env.GEMINI_MODEL,
        },
        storage: {
          directory: env.STORAGE_LOCAL_DIRECTORY,
          publicBaseUrl: env.STORAGE_PUBLIC_BASE_URL,
          maxFileSizeBytes: env.STORAGE_MAX_FILE_SIZE,
        },
        security: {
          jwtExpiresIn: env.JWT_EXPIRES_IN,
          cookieSecure: env.COOKIE_SECURE,
          cookieSameSite: env.COOKIE_SAME_SITE,
        },
      },
      summary: {
        categoriesCount,
        activePromosCount,
        totalPromosCount,
        activeSubscribersCount,
        totalSubscribersCount,
      },
    };
  }

  /**
   * Mengambil pengaturan toko publik yang aman untuk tampilan storefront,
   * termasuk status dan promo popup banner beranda bila diaktifkan.
   */
  async ambilPengaturanPublik() {
    const storeSetting = await this.prisma.storeSetting.findUnique({
      where: { id: DEFAULT_STORE_SETTING_ID },
    });

    const store = serialisasiPengaturanToko(storeSetting);
    let promoPopup:
      Awaited<ReturnType<PromoService["daftarPublik"]>>[number] | null = null;

    if (store.promoPopupEnabled) {
      const promoService = new PromoService(new PromoRepository(this.prisma));
      const promosAktif = await promoService.daftarPublik();

      if (store.promoPopupPromoId) {
        promoPopup =
          promosAktif.find((item) => item.id === store.promoPopupPromoId) ??
          null;
      } else {
        promoPopup =
          promosAktif.find((item) => Boolean(item.imageUrl?.trim())) ??
          promosAktif[0] ??
          null;
      }
    }

    return {
      fontScale: store.fontScale,
      storeName: store.storeName,
      storeTagline: store.storeTagline,
      announcementText: store.announcementText,
      promoPopupEnabled: store.promoPopupEnabled,
      promoPopupPromoId: store.promoPopupPromoId,
      promoPopup,
      heroSlides: store.heroSlides?.filter((slide) => slide.isActive) ?? null,
      midtransEnabled: Boolean(
        env.MIDTRANS_SERVER_KEY && env.MIDTRANS_CLIENT_KEY,
      ),
      midtransIsProduction: env.MIDTRANS_IS_PRODUCTION,
    };
  }

  async perbaruiToko(input: UbahPengaturanTokoInput): Promise<PengaturanToko> {
    if (input.promoPopupPromoId) {
      const promoTerpilih = await this.prisma.promo.findUnique({
        where: { id: input.promoPopupPromoId },
        select: { id: true },
      });

      if (!promoTerpilih) {
        throw new AppError(
          "Promo yang dipilih untuk popup beranda tidak ditemukan.",
          404,
          "PROMO_NOT_FOUND",
        );
      }
    }

    const existing = await this.prisma.storeSetting.findUnique({
      where: { id: DEFAULT_STORE_SETTING_ID },
    });

    const base = serialisasiPengaturanToko(existing);
    const merged: PengaturanToko = {
      fontScale: input.fontScale ?? base.fontScale,
      heroSlides:
        input.heroSlides !== undefined ? input.heroSlides : base.heroSlides,
      storeName: input.storeName ?? base.storeName,
      storeTagline: input.storeTagline ?? base.storeTagline,
      announcementText: input.announcementText ?? base.announcementText,
      contactEmail: input.contactEmail ?? base.contactEmail,
      contactPhone: input.contactPhone ?? base.contactPhone,
      whatsappNumber: input.whatsappNumber ?? base.whatsappNumber,
      storeAddress: input.storeAddress ?? base.storeAddress,
      operatingHours: input.operatingHours ?? base.operatingHours,
      defaultShippingCost:
        input.defaultShippingCost ?? base.defaultShippingCost,
      freeShippingMinOrder:
        input.freeShippingMinOrder ?? base.freeShippingMinOrder,
      promoPopupEnabled: input.promoPopupEnabled ?? base.promoPopupEnabled,
      promoPopupPromoId:
        input.promoPopupPromoId !== undefined
          ? input.promoPopupPromoId
          : base.promoPopupPromoId,
    };

    const data = {
      ...merged,
      heroSlides:
        merged.heroSlides === null ? Prisma.DbNull : merged.heroSlides,
    };
    const saved = await this.prisma.storeSetting.upsert({
      where: { id: DEFAULT_STORE_SETTING_ID },
      create: {
        id: DEFAULT_STORE_SETTING_ID,
        ...data,
      },
      update: data,
    });

    return serialisasiPengaturanToko(saved);
  }

  async ubahPassword(adminUserId: string, input: UbahPasswordAdminInput) {
    const user = await this.prisma.user.findUnique({
      where: { id: adminUserId },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!user) {
      throw new AppError(
        "Akun administrator tidak ditemukan.",
        404,
        "USER_NOT_FOUND",
      );
    }

    const valid = await argon2.verify(user.passwordHash, input.currentPassword);

    if (!valid) {
      throw new AppError(
        "Password saat ini tidak sesuai.",
        400,
        "INVALID_CURRENT_PASSWORD",
      );
    }

    const newPasswordHash = await argon2.hash(input.newPassword, OPSI_ARGON2ID);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newPasswordHash },
    });

    return { updated: true };
  }
}
