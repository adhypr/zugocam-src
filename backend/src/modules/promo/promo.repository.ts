import type { Prisma, PrismaClient } from "../../generated/prisma/client.js";

import type { PromoQueryInput } from "./promo.schema.js";

// Field produk ringkas untuk tampilan target promo.
const PILIHAN_PROMO_PRODUCTS = {
  select: {
    productId: true,
    product: {
      select: {
        id: true,
        name: true,
        slug: true,
        imageUrl: true,
        isActive: true,
      },
    },
  },
  orderBy: {
    createdAt: "asc",
  },
} satisfies Prisma.Promo$promoProductsArgs;

// Field promo yang dapat ditampilkan kepada pelanggan.
const PILIHAN_PROMO_PUBLIK = {
  id: true,
  code: true,
  name: true,
  description: true,
  discountType: true,
  discountValue: true,
  minPurchase: true,
  maxDiscount: true,
  maxUsage: true,
  usedCount: true,
  startsAt: true,
  endsAt: true,
  imageUrl: true,
  appliesToAllProducts: true,
  promoProducts: PILIHAN_PROMO_PRODUCTS,
} satisfies Prisma.PromoSelect;

// Field lengkap promo untuk pengelolaan administrator.
const PILIHAN_PROMO_ADMIN = {
  id: true,
  code: true,
  name: true,
  description: true,
  discountType: true,
  discountValue: true,
  minPurchase: true,
  maxDiscount: true,
  maxUsage: true,
  usedCount: true,
  startsAt: true,
  endsAt: true,
  imageUrl: true,
  isActive: true,
  appliesToAllProducts: true,
  promoProducts: PILIHAN_PROMO_PRODUCTS,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PromoSelect;

// Field identitas administrator yang diperlukan.
const PILIHAN_ADMINISTRATOR = {
  role: true,
  isActive: true,
} satisfies Prisma.UserSelect;

// Repository pengelolaan promo.
export class PromoRepository {
  constructor(private readonly prisma: PrismaClient) {}

  getDbClient(): PrismaClient {
    return this.prisma;
  }

  // Mengambil promo publik yang sedang berada dalam periode aktif.
  daftarPublik(sekarang: Date) {
    return this.prisma.promo.findMany({
      where: {
        isActive: true,
        startsAt: {
          lte: sekarang,
        },
        endsAt: {
          gte: sekarang,
        },
      },
      select: PILIHAN_PROMO_PUBLIK,
      orderBy: [
        {
          endsAt: "asc",
        },
        {
          id: "asc",
        },
      ],
    });
  }

  // Menyusun filter daftar promo administrator.
  private buatFilterAdmin(query: PromoQueryInput): Prisma.PromoWhereInput {
    const where: Prisma.PromoWhereInput = {};

    if (query.status === "ACTIVE") {
      where.isActive = true;
    } else if (query.status === "INACTIVE") {
      where.isActive = false;
    }

    if (query.search) {
      where.OR = [
        {
          code: {
            contains: query.search,
          },
        },
        {
          name: {
            contains: query.search,
          },
        },
      ];
    }

    return where;
  }

  // Mengambil daftar promo untuk administrator.
  daftarAdmin(query: PromoQueryInput) {
    const where = this.buatFilterAdmin(query);

    const skip = (query.page - 1) * query.limit;

    const [items, total] = [
      this.prisma.promo.findMany({
        where,
        select: PILIHAN_PROMO_ADMIN,
        skip,
        take: query.limit,
        orderBy: [
          {
            createdAt: "desc",
          },
          {
            id: "desc",
          },
        ],
      }),

      this.prisma.promo.count({
        where,
      }),
    ];

    return Promise.all([items, total]).then(([daftar, jumlah]) => ({
      items: daftar,
      total: jumlah,
    }));
  }

  // Mencari promo berdasarkan ID.
  cariBerdasarkanId(promoId: string) {
    return this.prisma.promo.findUnique({
      where: {
        id: promoId,
      },
      select: PILIHAN_PROMO_ADMIN,
    });
  }

  // Mencari daftar ID produk yang valid di database.
  cariProdukByIds(productIds: readonly string[]) {
    if (productIds.length === 0) {
      return Promise.resolve([]);
    }

    return this.prisma.product.findMany({
      where: {
        id: {
          in: [...productIds],
        },
      },
      select: {
        id: true,
      },
    });
  }

  // Mengambil produk aktif beserta harga terbaru untuk kalkulasi promo.
  cariProdukAktifDenganHarga(productIds: readonly string[]) {
    if (productIds.length === 0) {
      return Promise.resolve([]);
    }

    return this.prisma.product.findMany({
      where: {
        id: {
          in: [...productIds],
        },
        isActive: true,
        category: {
          is: {
            isActive: true,
          },
        },
      },
      select: {
        id: true,
        name: true,
        price: true,
      },
    });
  }

  // Mencari promo berdasarkan kode unik.
  cariBerdasarkanKode(code: string) {
    return this.prisma.promo.findUnique({
      where: {
        code,
      },
    });
  }

  // Memeriksa status dan peran administrator.
  cekAdministrator(userId: string) {
    return this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: PILIHAN_ADMINISTRATOR,
    });
  }

  // Membuat promo baru beserta daftar produk targetnya.
  buat(data: Prisma.PromoUncheckedCreateInput, productIds: readonly string[]) {
    return this.prisma.promo.create({
      data: {
        ...data,
        ...(productIds.length > 0
          ? {
              promoProducts: {
                create: productIds.map((productId) => ({ productId })),
              },
            }
          : {}),
      },
      select: PILIHAN_PROMO_ADMIN,
    });
  }

  // Memperbarui data promo beserta daftar produk targetnya secara atomik.
  ubah(
    promoId: string,
    data: Prisma.PromoUncheckedUpdateInput,
    nextProductIds?: readonly string[],
  ) {
    return this.prisma.$transaction(async (tx) => {
      if (nextProductIds !== undefined) {
        await tx.promoProduct.deleteMany({
          where: { promoId },
        });

        if (nextProductIds.length > 0) {
          await tx.promoProduct.createMany({
            data: nextProductIds.map((productId) => ({
              promoId,
              productId,
            })),
          });
        }
      }

      return tx.promo.update({
        where: {
          id: promoId,
        },
        data,
        select: PILIHAN_PROMO_ADMIN,
      });
    });
  }

  // Menonaktifkan promo tanpa menghapus riwayatnya.
  nonaktifkan(promoId: string) {
    return this.prisma.promo.update({
      where: {
        id: promoId,
      },
      data: {
        isActive: false,
      },
      select: {
        id: true,
        code: true,
        isActive: true,
      },
    });
  }
}

export default PromoRepository;
