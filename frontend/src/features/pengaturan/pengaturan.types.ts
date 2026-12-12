import type { SlideHero } from "./banner-beranda";
import type { PromoPublic } from "@/features/promo/promo.types";

export interface PengaturanToko {
  fontScale?: number;
  heroSlides?: SlideHero[] | null;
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

export interface PengaturanTokoPublik {
  fontScale?: number;
  heroSlides?: SlideHero[] | null;
  storeName: string;
  storeTagline: string;
  announcementText: string;
  promoPopupEnabled: boolean;
  promoPopupPromoId: string | null;
  promoPopup: PromoPublic | null;
  midtransEnabled?: boolean;
  midtransIsProduction?: boolean;
}

export interface PengaturanTokoPublikResponse {
  success: boolean;
  message: string;
  data: PengaturanTokoPublik;
}

export interface StatusSistemBackend {
  nodeEnv: "development" | "test" | "production";
  databaseConnected: boolean;
  frontendUrl: string;
  corsOrigins: string[];
  midtrans: {
    configured: boolean;
    isProduction: boolean;
  };
  gemini: {
    configured: boolean;
    model: string;
  };
  storage: {
    directory: string;
    publicBaseUrl: string;
    maxFileSizeBytes: number;
  };
  security: {
    jwtExpiresIn: string;
    cookieSecure: boolean;
    cookieSameSite: "strict" | "lax" | "none";
  };
}

export interface RingkasanModulAdmin {
  categoriesCount: number;
  activePromosCount: number;
  totalPromosCount: number;
  activeSubscribersCount: number;
  totalSubscribersCount: number;
}

export interface PengaturanAdminData {
  store: PengaturanToko;
  system: StatusSistemBackend;
  summary: RingkasanModulAdmin;
}

export interface UbahPasswordAdminInput {
  currentPassword: string;
  newPassword: string;
}

export interface PengaturanAdminResponse {
  success: boolean;
  message: string;
  data: PengaturanAdminData;
}

export interface SimpanPengaturanTokoResponse {
  success: boolean;
  message: string;
  data: PengaturanToko;
}

export interface UbahPasswordAdminResponse {
  success: boolean;
  message: string;
  data: {
    updated: boolean;
  };
}
