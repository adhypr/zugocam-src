export type PromoDiscountType = "PERCENTAGE" | "FIXED";

export type PromoStatusFilter =
  | "ALL"
  | "ACTIVE"
  | "INACTIVE";

export interface PromoPublic {
  id: string;
  code: string;
  name: string;
  description: string | null;
  discountType: PromoDiscountType;
  discountValue: string;
  minPurchase: string;
  maxDiscount: string | null;
  startsAt: string;
  endsAt: string;
  imageUrl: string | null;
}

export interface PromoAdmin {
  id: string;
  code: string;
  name: string;
  description: string | null;
  discountType: PromoDiscountType;
  discountValue: string;
  minPurchase: string;
  maxDiscount: string | null;
  maxUsage: number | null;
  usedCount: number;
  remainingQuota: number | null;
  startsAt: string;
  endsAt: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PromoCalculation {
  subtotal: number;
  discountAmount: number;
  payableAmount: number;
}

export interface PromoValidationResult {
  valid: true;
  promo: {
    id: string;
    code: string;
    name: string;
    discountType: PromoDiscountType;
    discountValue: string;
  };
  calculation: PromoCalculation;
}

export interface ValidatePromoPayload {
  code: string;
  subtotal: number;
}

export interface CreatePromoPayload {
  code: string;
  name: string;
  description: string | null;
  discountType: PromoDiscountType;
  discountValue: number;
  minPurchase: number;
  maxDiscount: number | null;
  maxUsage: number | null;
  startsAt: string;
  endsAt: string;
  imageUrl: string | null;
  isActive: boolean;
}

export type UpdatePromoPayload =
  Partial<CreatePromoPayload>;

export interface PromoListQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: PromoStatusFilter;
}

export interface PromoPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PromoAdminListResult {
  items: PromoAdmin[];
  pagination: PromoPagination;
}
