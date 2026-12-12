import type { FastifyPluginAsync } from "fastify";
import { Prisma } from "../../generated/prisma/client.js";
import { z } from "zod";
import { authenticate } from "../../shared/hooks/authenticate.js";
import { authorize } from "../../shared/hooks/authorize.js";
import { AppError } from "../../shared/errors/app-error.js";

export const resiPurnajualSchema = z.strictObject({
  courier: z.string().trim().min(2).max(100),
  trackingNumber: z.string().trim().min(3).max(191),
});
const halamanSchema = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
});
const idSchema = z.object({ reference: z.string().trim().min(1).max(40) });
const purnajualRoutes: FastifyPluginAsync = async (app) => {
  app.get(
    "/admin/warranty-units/eligible-items",
    { preHandler: [authenticate, authorize("ADMIN")] },
    async (request) => {
      const { page } = halamanSchema.parse(request.query);
      const where = { order: { status: "COMPLETED" as const } };
      const [items, total] = await Promise.all([
        app.prisma.orderItem.findMany({
          where,
          skip: (page - 1) * 50,
          take: 50,
          orderBy: { id: "asc" },
          select: {
            id: true,
            orderId: true,
            productName: true,
            quantity: true,
            warrantyDurationDays: true,
            order: { select: { orderNumber: true } },
            _count: { select: { warrantyUnits: true } },
          },
        }),
        app.prisma.orderItem.count({ where }),
      ]);
      return {
        data: items.map((v) => ({
          id: v.id,
          orderId: v.orderId,
          label: `${v.order.orderNumber} — ${v.productName} (${v._count.warrantyUnits}/${v.quantity} unit terdaftar)`,
          quantity: v.quantity,
        })),
        meta: { totalPages: Math.ceil(total / 50) },
      };
    },
  );
  app.post(
    "/admin/warranty-units",
    { preHandler: [authenticate, authorize("ADMIN")] },
    async (request) => {
      const input = z
        .strictObject({
          orderItemId: z.string().min(1).max(30),
          serialNumber: z.string().trim().min(1).max(100),
          startsAt: z.iso.date(),
          durationDays: z.number().int().min(1).max(36500),
        })
        .parse(request.body);
      const startsAt = new Date(`${input.startsAt}T00:00:00.000Z`);
      if (startsAt.getTime() > Date.now())
        throw new AppError(
          "Tanggal mulai garansi tidak boleh di masa depan.",
          422,
          "WARRANTY_START_INVALID",
        );
      const result = await app.prisma
        .$transaction(
          async (tx) => {
            const item = await tx.orderItem.findFirst({
              where: { id: input.orderItemId, order: { status: "COMPLETED" } },
              include: { warrantyUnits: true },
            });
            if (!item)
              throw new AppError(
                "Barang pesanan selesai tidak ditemukan.",
                404,
                "ORDER_ITEM_NOT_FOUND",
              );
            if (
              item.warrantyDurationDays !== null &&
              item.warrantyDurationDays !== input.durationDays
            )
              throw new AppError(
                `Masa garansi harus sesuai pesanan: ${item.warrantyDurationDays} hari.`,
                422,
                "WARRANTY_DURATION_MISMATCH",
              );
            const endsAt = new Date(
              startsAt.getTime() + input.durationDays * 86400000,
            );
            const data = {
              serialNumber: input.serialNumber,
              status: "ACTIVE" as const,
              warrantyStartsAt: startsAt,
              warrantyEndsAt: endsAt,
              registeredAt: new Date(),
            };
            const pending = item.warrantyUnits.find(
              (v) => v.status === "PENDING_REGISTRATION",
            );
            if (pending)
              return tx.warrantyUnit.update({
                where: { id: pending.id },
                data,
              });
            if (item.warrantyUnits.length >= item.quantity)
              throw new AppError(
                "Seluruh unit pesanan sudah terdaftar.",
                409,
                "WARRANTY_UNITS_FULL",
              );
            return tx.warrantyUnit.create({
              data: { ...data, orderItemId: item.id },
            });
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        )
        .catch((error: unknown) => {
          if (typeof error === "object" && error !== null && "code" in error) {
            if (error.code === "P2002")
              throw new AppError(
                "Nomor seri sudah terdaftar.",
                409,
                "WARRANTY_SERIAL_EXISTS",
              );
            if (error.code === "P2034")
              throw new AppError(
                "Data unit berubah. Muat ulang lalu coba lagi.",
                409,
                "WARRANTY_UNIT_CHANGED",
              );
          }
          throw error;
        });
      request.log.info(
        { adminId: request.user.sub, unitId: result.id },
        "Admin mendaftarkan unit garansi",
      );
      return { data: { id: result.id } };
    },
  );

  app.get(
    "/warranty-claims/eligible-units",
    { preHandler: [authenticate] },
    async (request) => {
      const { page } = halamanSchema.parse(request.query);
      const now = new Date();
      const where = {
        status: "ACTIVE" as const,
        serialNumber: { not: null },
        registeredAt: { not: null },
        warrantyStartsAt: { lte: now },
        warrantyEndsAt: { gte: now },
        orderItem: { order: { userId: request.user.sub } },
        claims: {
          none: {
            status: {
              in: [
                "SUBMITTED",
                "UNDER_REVIEW",
                "APPROVED",
                "WAITING_FOR_PRODUCT",
                "PRODUCT_RECEIVED",
                "IN_REPAIR",
              ] as (
                | "SUBMITTED"
                | "UNDER_REVIEW"
                | "APPROVED"
                | "WAITING_FOR_PRODUCT"
                | "PRODUCT_RECEIVED"
                | "IN_REPAIR"
              )[],
            },
          },
        },
      };
      const [items, total] = await Promise.all([
        app.prisma.warrantyUnit.findMany({
          where,
          skip: (page - 1) * 50,
          take: 50,
          orderBy: { id: "asc" },
          select: {
            id: true,
            serialNumber: true,
            warrantyEndsAt: true,
            orderItem: {
              select: {
                productName: true,
                orderId: true,
                order: { select: { orderNumber: true } },
              },
            },
          },
        }),
        app.prisma.warrantyUnit.count({ where }),
      ]);
      return {
        data: items.map((item) => ({
          id: item.id,
          orderId: item.orderItem.orderId,
          label: `${item.orderItem.order.orderNumber} — ${item.orderItem.productName} — ${item.serialNumber}`,
          warrantyEndsAt: item.warrantyEndsAt,
        })),
        meta: { totalPages: Math.ceil(total / 50) },
      };
    },
  );
  app.get(
    "/returns/eligible-items",
    { preHandler: [authenticate] },
    async (request) => {
      const { page } = halamanSchema.parse(request.query);
      const where = {
        order: {
          userId: request.user.sub,
          status: "COMPLETED" as const,
          payments: {
            some: {
              status: {
                in: ["PAID", "PARTIALLY_REFUNDED"] as (
                  "PAID" | "PARTIALLY_REFUNDED"
                )[],
              },
            },
          },
        },
      };
      const [items, total] = await Promise.all([
        app.prisma.orderItem.findMany({
          where,
          skip: (page - 1) * 50,
          take: 50,
          orderBy: { id: "asc" },
          select: {
            id: true,
            productName: true,
            orderId: true,
            quantity: true,
            order: { select: { orderNumber: true } },
          },
        }),
        app.prisma.orderItem.count({ where }),
      ]);
      return {
        data: items.map((item) => ({
          id: item.id,
          orderId: item.orderId,
          quantity: item.quantity,
          label: `${item.order.orderNumber} — ${item.productName}`,
        })),
        meta: { totalPages: Math.ceil(total / 50) },
      };
    },
  );
  app.patch(
    "/admin/warranty-claims/:reference/shipping",
    { preHandler: [authenticate, authorize("ADMIN")] },
    async (request) => {
      const { reference } = idSchema.parse(request.params);
      const input = resiPurnajualSchema.parse(request.body);
      const claim = await app.prisma.warrantyClaim.findUnique({
        where: { id: reference },
        select: { status: true, updatedAt: true },
      });
      if (!claim)
        throw new AppError(
          "Klaim tidak ditemukan.",
          404,
          "WARRANTY_CLAIM_NOT_FOUND",
        );
      if (
        ![
          "APPROVED",
          "WAITING_FOR_PRODUCT",
          "PRODUCT_RECEIVED",
          "IN_REPAIR",
          "COMPLETED",
        ].includes(claim.status)
      )
        throw new AppError(
          "Resi hanya dapat diperbarui setelah klaim disetujui.",
          409,
          "WARRANTY_SHIPPING_NOT_ALLOWED",
        );
      const result = await app.prisma.warrantyClaim.updateMany({
        where: {
          id: reference,
          status: claim.status,
          updatedAt: claim.updatedAt,
        },
        data: {
          shippingCourier: input.courier,
          shippingTrackingNumber: input.trackingNumber,
        },
      });
      if (result.count !== 1)
        throw new AppError(
          "Data berubah. Muat ulang klaim.",
          409,
          "WARRANTY_CLAIM_STATUS_CHANGED",
        );
      request.log.info(
        { claimId: reference, adminId: request.user.sub },
        "Admin memperbarui resi garansi",
      );
      return { success: true };
    },
  );
  app.patch(
    "/admin/returns/:reference/shipping",
    { preHandler: [authenticate, authorize("ADMIN")] },
    async (request) => {
      const { reference } = idSchema.parse(request.params);
      const input = resiPurnajualSchema.parse(request.body);
      await app.prisma.$transaction(async (tx) => {
        const record = await tx.returnRequest.findUnique({
          where: { returnNumber: reference },
        });
        if (!record)
          throw new AppError(
            "Retur tidak ditemukan.",
            404,
            "RETURN_REQUEST_NOT_FOUND",
          );
        if (
          record.requestType !== "RETURN_AND_REFUND" ||
          !["APPROVED", "WAITING_FOR_ITEM"].includes(record.status)
        )
          throw new AppError(
            "Resi retur hanya dapat diperbarui setelah persetujuan dan sebelum barang diterima.",
            409,
            "RETURN_SHIPPING_NOT_ALLOWED",
          );
        const result = await tx.returnRequest.updateMany({
          where: {
            id: record.id,
            status: record.status,
            updatedAt: record.updatedAt,
          },
          data: {
            status: "WAITING_FOR_ITEM",
            returnCourier: input.courier,
            returnTrackingNumber: input.trackingNumber,
          },
        });
        if (result.count !== 1)
          throw new AppError(
            "Data retur berubah. Muat ulang.",
            409,
            "RETURN_STATUS_CHANGED",
          );
        await tx.returnRequestHistory.create({
          data: {
            returnRequestId: record.id,
            changedById: request.user.sub,
            fromStatus: record.status,
            toStatus: "WAITING_FOR_ITEM",
            note: "Admin memperbarui resi pengembalian barang.",
          },
        });
      });
      return { success: true };
    },
  );
};
export default purnajualRoutes;
