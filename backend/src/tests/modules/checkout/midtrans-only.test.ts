import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PrismaClient } from "../../../generated/prisma/client.js";
import { buatCheckoutSchema } from "../../../modules/checkout/checkout.schema.js";
import { CheckoutService } from "../../../modules/checkout/checkout.service.js";
import { buatPesananSchema } from "../../../modules/pesanan/pesanan.schema.js";
import { PesananService } from "../../../modules/pesanan/pesanan.service.js";
import type { StokService } from "../../../modules/stok/stok.service.js";
import { pastikanMidtransTersedia } from "../../../shared/payments/midtrans-checkout.js";

const konfigurasi = vi.hoisted(() => ({
  MIDTRANS_SERVER_KEY: "server-key-test",
  MIDTRANS_CLIENT_KEY: "client-key-test",
}));

vi.mock("../../../config/environment.js", () => ({ env: konfigurasi }));

const checkoutInput = {
  addressId: "alamat-uji",
  courierCode: "jne",
  serviceCode: "reg",
  paymentMethod: "MIDTRANS",
};

const pesananInput = {
  items: [{ productId: "kamera-uji", quantity: 1 }],
  customerName: "Pelanggan Uji",
  customerEmail: "pelanggan@example.com",
  customerPhone: "081234567890",
  shippingAddress: {
    recipientName: "Pelanggan Uji",
    phone: "081234567890",
    province: "Bali",
    city: "Denpasar",
    district: "Denpasar Selatan",
    postalCode: "80222",
    streetAddress: "Jalan Pengujian Nomor 1",
  },
  paymentMethod: "MIDTRANS",
};

beforeEach(() => {
  konfigurasi.MIDTRANS_SERVER_KEY = "server-key-test";
  konfigurasi.MIDTRANS_CLIENT_KEY = "client-key-test";
});

describe.each([
  ["POST /checkout", buatCheckoutSchema, checkoutInput],
  ["POST /orders", buatPesananSchema, pesananInput],
])("metode pembayaran pesanan baru: %s", (_route, schema, input) => {
  it("menerima pembayaran Midtrans", () => {
    expect(schema.safeParse(input).success).toBe(true);
  });

  it.each(["COD", "TRANSFER_MANUAL", "QRIS_MANUAL", "", undefined])(
    "menolak metode lama atau tidak valid: %s",
    (paymentMethod) => {
      const hasil = schema.safeParse({ ...input, paymentMethod });
      expect(hasil.success).toBe(false);
      if (!hasil.success) {
        expect(
          hasil.error.issues.some((issue) => issue.path[0] === "paymentMethod"),
        ).toBe(true);
      }
    },
  );
});

describe("checkout tanpa konfigurasi Midtrans", () => {
  it.each(["MIDTRANS_SERVER_KEY", "MIDTRANS_CLIENT_KEY"] as const)(
    "menolak kedua jalur sebelum mengakses stok, pesanan, atau provider ketika %s kosong",
    async (key) => {
      konfigurasi[key] = "";
      // Semua akses ke database atau dependency lain akan menggagalkan test.
      const dependency = new Proxy(
        {},
        {
          get: () => {
            throw new Error("Dependency tidak boleh diakses");
          },
        },
      );
      const database = dependency as PrismaClient;
      const pesanan = new PesananService(database);
      const checkout = new CheckoutService(
        database,
        null,
        dependency as StokService,
      );

      for (const action of [
        () =>
          pesanan.buat("pengguna-uji", buatPesananSchema.parse(pesananInput)),
        () =>
          checkout.buat(
            "pengguna-uji",
            buatCheckoutSchema.parse(checkoutInput),
          ),
      ]) {
        await expect(action()).rejects.toMatchObject({
          statusCode: 503,
          code: "MIDTRANS_NOT_CONFIGURED",
        });
      }
    },
  );

  it("mengizinkan checkout ketika konfigurasi Midtrans lengkap", () => {
    expect(() => pastikanMidtransTersedia()).not.toThrow();
  });
});
