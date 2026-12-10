import { Prisma, type PrismaClient } from "../../generated/prisma/client.js";

import { AppError } from "../../shared/errors/app-error.js";

export interface ItemSubtotalPromo {
  readonly productId: string;
  readonly lineTotal: Prisma.Decimal;
}

export interface InputEvaluasiPromo {
  readonly kodePromo: string;
  readonly totalSubtotal: Prisma.Decimal;
  readonly items?: readonly ItemSubtotalPromo[] | undefined;
  readonly sekarang: Date;
}

export interface HasilEvaluasiPromo {
  readonly promoId: string;
  readonly kode: string;
  readonly name: string;
  readonly discountType: "PERCENTAGE" | "FIXED";
  readonly discountValue: Prisma.Decimal;
  readonly appliesToAllProducts: boolean;
  readonly eligibleSubtotal: Prisma.Decimal;
  readonly diskon: Prisma.Decimal;
  readonly promoUsedCount: number;
  readonly promoMaxUsage: number | null;
}

type DbClient = PrismaClient | Prisma.TransactionClient;

/**
 * Memvalidasi kelayakan promo (periode, kuota, target produk, min belanja)
 * dan menghitung nominal potongan tanpa mengubah database.
 */
export async function validasiDanHitungDiskonPromo(
  db: DbClient,
  input: InputEvaluasiPromo,
): Promise<HasilEvaluasiPromo> {
  const promo = await db.promo.findUnique({
    where: {
      code: input.kodePromo.trim().toUpperCase(),
    },
    select: {
      id: true,
      code: true,
      name: true,
      discountType: true,
      discountValue: true,
      minPurchase: true,
      maxDiscount: true,
      maxUsage: true,
      usedCount: true,
      startsAt: true,
      endsAt: true,
      isActive: true,
      appliesToAllProducts: true,
      promoProducts: {
        select: {
          productId: true,
        },
      },
    },
  });

  if (!promo) {
    throw new AppError("Kode promo tidak ditemukan.", 404, "PROMO_NOT_FOUND");
  }

  if (!promo.isActive) {
    throw new AppError("Promo sedang tidak aktif.", 422, "PROMO_INACTIVE");
  }

  if (input.sekarang < promo.startsAt) {
    throw new AppError("Promo belum mulai berlaku.", 422, "PROMO_NOT_STARTED");
  }

  if (input.sekarang > promo.endsAt) {
    throw new AppError(
      "Masa berlaku promo telah berakhir.",
      422,
      "PROMO_EXPIRED",
    );
  }

  if (promo.maxUsage !== null && promo.usedCount >= promo.maxUsage) {
    throw new AppError(
      "Kuota promo sudah habis.",
      422,
      "PROMO_QUOTA_EXHAUSTED",
    );
  }

  let eligibleSubtotal = new Prisma.Decimal(0);

  if (promo.appliesToAllProducts) {
    eligibleSubtotal = input.totalSubtotal;
  } else {
    if (!input.items || input.items.length === 0) {
      throw new AppError(
        "Daftar produk wajib disertakan untuk promo produk tertentu.",
        422,
        "PROMO_ITEMS_REQUIRED",
      );
    }

    const targetProductIds = new Set(
      promo.promoProducts.map((item) => item.productId),
    );

    const eligibleItems = input.items.filter((item) =>
      targetProductIds.has(item.productId),
    );

    if (eligibleItems.length === 0) {
      throw new AppError(
        "Kode promo ini tidak berlaku untuk produk yang dipilih.",
        422,
        "PROMO_PRODUCT_NOT_ELIGIBLE",
      );
    }

    for (const item of eligibleItems) {
      eligibleSubtotal = eligibleSubtotal.add(item.lineTotal);
    }
  }

  if (eligibleSubtotal.lessThan(promo.minPurchase)) {
    const minimumBelanja = Math.ceil(Number(promo.minPurchase));
    throw new AppError(
      promo.appliesToAllProducts
        ? `Minimum belanja untuk promo ini adalah ${minimumBelanja}.`
        : `Subtotal produk promo belum memenuhi minimum belanja (${minimumBelanja}).`,
      422,
      "PROMO_MINIMUM_PURCHASE_NOT_MET",
      {
        minimumPurchase: promo.minPurchase.toString(),
        subtotal: eligibleSubtotal.toString(),
      },
    );
  }

  let diskon =
    promo.discountType === "PERCENTAGE"
      ? eligibleSubtotal.mul(promo.discountValue).div(100).floor()
      : promo.discountValue.floor();

  if (promo.maxDiscount !== null && diskon.greaterThan(promo.maxDiscount)) {
    diskon = promo.maxDiscount.floor();
  }

  if (diskon.greaterThan(eligibleSubtotal)) {
    diskon = eligibleSubtotal.floor();
  }

  return {
    promoId: promo.id,
    kode: promo.code,
    name: promo.name,
    discountType: promo.discountType,
    discountValue: promo.discountValue,
    appliesToAllProducts: promo.appliesToAllProducts,
    eligibleSubtotal,
    diskon,
    promoUsedCount: promo.usedCount,
    promoMaxUsage: promo.maxUsage,
  };
}

/**
 * Memvalidasi promo sekaligus mengunci penambahan kuota terpakai dalam transaksi.
 */
export async function terapkanPromoDalamTransaksi(
  transaction: Prisma.TransactionClient,
  input: InputEvaluasiPromo,
): Promise<HasilEvaluasiPromo> {
  const hasil = await validasiDanHitungDiskonPromo(transaction, input);

  const hasilPembaruan = await transaction.promo.updateMany({
    where: {
      id: hasil.promoId,
      isActive: true,
      startsAt: { lte: input.sekarang },
      endsAt: { gte: input.sekarang },
      usedCount: hasil.promoUsedCount,
      maxUsage: hasil.promoMaxUsage,
    },
    data: {
      usedCount: {
        increment: 1,
      },
    },
  });

  if (hasilPembaruan.count !== 1) {
    throw new AppError(
      "Kuota promo berubah ketika checkout diproses. Silakan coba kembali.",
      409,
      "PROMO_CONCURRENT_UPDATE",
    );
  }

  return hasil;
}

/**
 * Mengembalikan kuota promo jika pesanan dibatalkan sebelum dibayar.
 */
export async function kembalikanKuotaPromoDalamTransaksi(
  transaction: Prisma.TransactionClient,
  promoId: string | null,
): Promise<void> {
  if (!promoId) {
    return;
  }

  await transaction.promo.updateMany({
    where: {
      id: promoId,
      usedCount: {
        gt: 0,
      },
    },
    data: {
      usedCount: {
        decrement: 1,
      },
    },
  });
}
