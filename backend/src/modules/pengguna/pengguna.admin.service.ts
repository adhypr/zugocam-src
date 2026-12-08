import type { Prisma, PrismaClient } from "../../generated/prisma/client.js";

import { AppError } from "../../shared/errors/app-error.js";

import type { DaftarPenggunaAdminQuery } from "./pengguna.admin.schema.js";

const PILIHAN_PENGGUNA_ADMIN = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      orders: true,
      addresses: true,
    },
  },
} satisfies Prisma.UserSelect;

type PenggunaAdminRow = Prisma.UserGetPayload<{
  select: typeof PILIHAN_PENGGUNA_ADMIN;
}>;

export interface PenggunaAdminItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  orderCount: number;
  addressCount: number;
}

function serialisasiPenggunaAdmin(user: PenggunaAdminRow): PenggunaAdminItem {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    orderCount: user._count.orders,
    addressCount: user._count.addresses,
  };
}

/**
 * Mengelola daftar, detail, dan status akun pelanggan/pengguna oleh administrator.
 */
export class PenggunaAdminService {
  constructor(private readonly prisma: PrismaClient) {}

  async daftar(query: DaftarPenggunaAdminQuery) {
    const skip = (query.page - 1) * query.limit;

    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.status ? { isActive: query.status === "ACTIVE" } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search } },
              { email: { contains: query.search } },
              { phone: { contains: query.search } },
            ],
          }
        : {}),
    };

    const [users, totalItems] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: PILIHAN_PENGGUNA_ADMIN,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take: query.limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    const totalPages =
      totalItems === 0 ? 1 : Math.ceil(totalItems / query.limit);

    return {
      items: users.map(serialisasiPenggunaAdmin),
      pagination: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
      },
    };
  }

  async detail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        ...PILIHAN_PENGGUNA_ADMIN,
        addresses: {
          orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
          select: {
            id: true,
            label: true,
            recipientName: true,
            phone: true,
            province: true,
            city: true,
            district: true,
            postalCode: true,
            addressLine: true,
            isDefault: true,
          },
        },
        orders: {
          orderBy: [{ createdAt: "desc" }],
          take: 10,
          select: {
            id: true,
            orderNumber: true,
            status: true,
            total: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError("Pengguna tidak ditemukan.", 404, "USER_NOT_FOUND");
    }

    return {
      ...serialisasiPenggunaAdmin(user),
      addresses: user.addresses,
      recentOrders: user.orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        total: Number(order.total),
        createdAt: order.createdAt.toISOString(),
      })),
    };
  }

  async ubahStatus(
    userId: string,
    isActive: boolean,
    actorUserId: string,
  ): Promise<PenggunaAdminItem> {
    if (userId === actorUserId && !isActive) {
      throw new AppError(
        "Kamu tidak dapat menonaktifkan akunmu sendiri.",
        400,
        "SELF_DEACTIVATION_NOT_ALLOWED",
      );
    }

    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!existing) {
      throw new AppError("Pengguna tidak ditemukan.", 404, "USER_NOT_FOUND");
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: PILIHAN_PENGGUNA_ADMIN,
    });

    return serialisasiPenggunaAdmin(updated);
  }
}
