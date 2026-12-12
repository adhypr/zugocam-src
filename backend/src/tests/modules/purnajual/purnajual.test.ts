import Fastify from "fastify";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "../../../generated/prisma/client.js";
import klaimGaransiRoutes from "../../../modules/klaim-garansi/klaim-garansi.routes.js";
import purnajualRoutes from "../../../modules/purnajual/purnajual.routes.js";
import { prosesRefundSchema } from "../../../modules/retur-refund/retur-refund.schema.js";

vi.mock("../../../shared/hooks/authenticate.js", () => ({
  authenticate: async (req: {
    user: unknown;
    headers: Record<string, string>;
  }) => {
    req.user = {
      sub: "buyer-session",
      role: req.headers["x-role"] === "admin" ? "ADMIN" : "CUSTOMER",
    };
  },
}));
const apps: ReturnType<typeof Fastify>[] = [];
afterEach(async () => {
  await Promise.all(apps.map((app) => app.close()));
  apps.length = 0;
});
function setup(status = "APPROVED", count = 1) {
  const db = {
    orderItem: {
      findFirst: vi.fn().mockResolvedValue({
        id: "item-1",
        quantity: 1,
        warrantyDurationDays: 365,
        warrantyUnits: [],
      }),
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
    },
    warrantyUnit: {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
      create: vi.fn().mockResolvedValue({ id: "unit-new" }),
      update: vi.fn().mockResolvedValue({ id: "unit-pending" }),
    },
    warrantyClaim: {
      findUnique: vi.fn().mockResolvedValue({ status, updatedAt: new Date(0) }),
      updateMany: vi.fn().mockResolvedValue({ count }),
    },
    returnRequest: {
      findUnique: vi.fn().mockResolvedValue({
        id: "return-1",
        status,
        requestType: "RETURN_AND_REFUND",
        updatedAt: new Date(0),
      }),
      updateMany: vi.fn().mockResolvedValue({ count }),
    },
    returnRequestHistory: { create: vi.fn().mockResolvedValue({}) },
    $transaction: vi.fn(),
  };
  db.$transaction.mockImplementation((fn: (tx: unknown) => unknown) => fn(db));
  const app = Fastify();
  apps.push(app);
  app.decorate("prisma", db as unknown as PrismaClient);
  app.setErrorHandler((e, _req, reply) => {
    const err = e as { statusCode?: number; message: string };
    reply.code(err.statusCode ?? 500).send({ message: err.message });
  });
  app.register(purnajualRoutes);
  return { app, db };
}
const body = { courier: "JNE", trackingNumber: "TRACK-123" };
describe("kepemilikan dan resi purnajual", () => {
  it("eligible-units tidak dibaca sebagai ID klaim oleh route detail", async () => {
    const { app, db } = setup();
    app.register(klaimGaransiRoutes, { prefix: "/warranty-claims" });
    db.warrantyUnit.findMany.mockResolvedValue([
      {
        id: "unit-1",
        serialNumber: "SERIAL-1",
        warrantyEndsAt: new Date("2027-12-12"),
        orderItem: {
          orderId: "order-1",
          productName: "Kamera",
          order: { orderNumber: "ORDER-1" },
        },
      },
    ]);
    db.warrantyUnit.count.mockResolvedValue(1);
    const res = await app.inject({ url: "/warranty-claims/eligible-units" });
    expect(res.statusCode).toBe(200);
    expect(res.json().data[0]).toMatchObject({
      id: "unit-1",
      orderId: "order-1",
      label: "ORDER-1 — Kamera — SERIAL-1",
    });
    expect(db.warrantyClaim.findUnique).not.toHaveBeenCalled();
  });
  it("pilihan unit selalu menggunakan identitas sesi pembeli", async () => {
    const { app, db } = setup();
    expect(
      (
        await app.inject({
          url: "/warranty-claims/eligible-units?userId=korban",
        })
      ).statusCode,
    ).toBe(200);
    expect(
      db.warrantyUnit.findMany.mock.calls[0]?.[0].where.orderItem.order.userId,
    ).toBe("buyer-session");
  });
  it("pembeli tidak dapat mengubah resi lewat endpoint admin", async () => {
    const { app, db } = setup();
    const res = await app.inject({
      method: "PATCH",
      url: "/admin/warranty-claims/claim-1/shipping",
      payload: body,
    });
    expect(res.statusCode).toBe(403);
    expect(db.warrantyClaim.updateMany).not.toHaveBeenCalled();
  });
  it("admin belum boleh menyimpan resi sebelum klaim disetujui", async () => {
    const { app, db } = setup("SUBMITTED");
    expect(
      (
        await app.inject({
          method: "PATCH",
          url: "/admin/warranty-claims/claim-1/shipping",
          headers: { "x-role": "admin" },
          payload: body,
        })
      ).statusCode,
    ).toBe(409);
    expect(db.warrantyClaim.updateMany).not.toHaveBeenCalled();
  });
  it("admin menyimpan resi hasil servis tanpa mengubah status klaim", async () => {
    const { app, db } = setup();
    expect(
      (
        await app.inject({
          method: "PATCH",
          url: "/admin/warranty-claims/claim-1/shipping",
          headers: { "x-role": "admin" },
          payload: body,
        })
      ).statusCode,
    ).toBe(200);
    expect(db.warrantyClaim.updateMany.mock.calls[0]?.[0].data).toEqual({
      shippingCourier: "JNE",
      shippingTrackingNumber: "TRACK-123",
    });
  });
  it("perubahan bersamaan menghasilkan konflik", async () => {
    const { app } = setup("APPROVED", 0);
    expect(
      (
        await app.inject({
          method: "PATCH",
          url: "/admin/warranty-claims/claim-1/shipping",
          headers: { "x-role": "admin" },
          payload: body,
        })
      ).statusCode,
    ).toBe(409);
  });
  it("resi retur mencatat aktor admin dan riwayat status", async () => {
    const { app, db } = setup();
    expect(
      (
        await app.inject({
          method: "PATCH",
          url: "/admin/returns/RET-1/shipping",
          headers: { "x-role": "admin" },
          payload: body,
        })
      ).statusCode,
    ).toBe(200);
    expect(
      db.returnRequestHistory.create.mock.calls[0]?.[0].data,
    ).toMatchObject({
      changedById: "buyer-session",
      fromStatus: "APPROVED",
      toStatus: "WAITING_FOR_ITEM",
    });
  });
  it("retur yang ditolak tidak dapat dikirimi resi", async () => {
    const { app, db } = setup("REJECTED");
    expect(
      (
        await app.inject({
          method: "PATCH",
          url: "/admin/returns/RET-1/shipping",
          headers: { "x-role": "admin" },
          payload: body,
        })
      ).statusCode,
    ).toBe(409);
    expect(db.returnRequest.updateMany).not.toHaveBeenCalled();
  });
});
it("pencatatan refund berhasil wajib menyertakan referensi transaksi", () => {
  expect(prosesRefundSchema.safeParse({ status: "SUCCEEDED" }).success).toBe(
    false,
  );
  expect(
    prosesRefundSchema.safeParse({
      status: "SUCCEEDED",
      providerReference: "REF-123",
    }).success,
  ).toBe(true);
});

const registration = {
  orderItemId: "item-1",
  serialNumber: "SERIAL-123",
  startsAt: "2026-01-01",
  durationDays: 365,
};
it("pembeli tidak dapat mengaktifkan garansi sendiri", async () => {
  const { app, db } = setup();
  expect(
    (
      await app.inject({
        method: "POST",
        url: "/admin/warranty-units",
        payload: registration,
      })
    ).statusCode,
  ).toBe(403);
  expect(db.warrantyUnit.create).not.toHaveBeenCalled();
});
it("admin mendaftarkan unit memakai serial dan durasi sesuai snapshot", async () => {
  const { app, db } = setup();
  expect(
    (
      await app.inject({
        method: "POST",
        url: "/admin/warranty-units",
        headers: { "x-role": "admin" },
        payload: registration,
      })
    ).statusCode,
  ).toBe(200);
  expect(db.warrantyUnit.create.mock.calls[0]?.[0].data).toMatchObject({
    serialNumber: "SERIAL-123",
    status: "ACTIVE",
    orderItemId: "item-1",
  });
});
it("jumlah unit garansi tidak boleh melebihi jumlah barang dibeli", async () => {
  const { app, db } = setup();
  db.orderItem.findFirst.mockResolvedValue({
    id: "item-1",
    quantity: 1,
    warrantyDurationDays: 365,
    warrantyUnits: [{ id: "unit", status: "ACTIVE" }],
  });
  expect(
    (
      await app.inject({
        method: "POST",
        url: "/admin/warranty-units",
        headers: { "x-role": "admin" },
        payload: registration,
      })
    ).statusCode,
  ).toBe(409);
  expect(db.warrantyUnit.create).not.toHaveBeenCalled();
});
it("masa garansi tidak boleh diubah dari snapshot pesanan", async () => {
  const { app, db } = setup();
  expect(
    (
      await app.inject({
        method: "POST",
        url: "/admin/warranty-units",
        headers: { "x-role": "admin" },
        payload: { ...registration, durationDays: 730 },
      })
    ).statusCode,
  ).toBe(422);
  expect(db.warrantyUnit.create).not.toHaveBeenCalled();
});

it.each(["P2002", "P2034"])(
  "registrasi menangani konflik database %s tanpa sukses palsu",
  async (code) => {
    const { app, db } = setup();
    db.$transaction.mockRejectedValueOnce({ code });
    expect(
      (
        await app.inject({
          method: "POST",
          url: "/admin/warranty-units",
          headers: { "x-role": "admin" },
          payload: registration,
        })
      ).statusCode,
    ).toBe(409);
  },
);
