import type { FastifyPluginAsync, FastifySchema } from "fastify";

import { authenticate } from "../../shared/hooks/authenticate.js";
import { authorize } from "../../shared/hooks/authorize.js";

import {
  ubahPasswordAdminSchema,
  ubahPengaturanTokoSchema,
} from "./pengaturan.schema.js";
import { PengaturanAdminService } from "./pengaturan.service.js";

type SchemaDokumentasi = FastifySchema & {
  tags?: string[];
  summary?: string;
  description?: string;
};

const TAG_PENGATURAN_ADMIN = ["Admin - Pengaturan"];

const schemaAmbilPengaturan: SchemaDokumentasi = {
  tags: TAG_PENGATURAN_ADMIN,
  summary: "Mengambil pengaturan toko dan status sistem",
  description:
    "Mengambil profil/konfigurasi toko, status integrasi sistem backend, dan ringkasan modul administrator.",
};

const schemaPerbaruiPengaturanToko: SchemaDokumentasi = {
  tags: TAG_PENGATURAN_ADMIN,
  summary: "Memperbarui pengaturan toko",
  description:
    "Menyimpan atau memperbarui informasi toko, biaya kirim default, dan jam operasional.",
};

const schemaUbahPasswordAdmin: SchemaDokumentasi = {
  tags: TAG_PENGATURAN_ADMIN,
  summary: "Mengubah password administrator",
  description:
    "Memverifikasi password saat ini dan memperbarui password akun administrator yang sedang login.",
};

const schemaAmbilPengaturanPublik: SchemaDokumentasi = {
  tags: ["Pengaturan Toko"],
  summary: "Mengambil pengaturan toko publik dan promo popup beranda",
  description:
    "Mengambil informasi toko publik serta konfigurasi dan data promo aktif untuk popup banner beranda.",
};

export const pengaturanPublikRoutesPlugin: FastifyPluginAsync = async (
  fastify,
) => {
  const service = new PengaturanAdminService(fastify.prisma);

  // GET /settings/public
  fastify.get(
    "/public",
    {
      schema: schemaAmbilPengaturanPublik,
    },
    async (request, reply) => {
      const data = await service.ambilPengaturanPublik();

      return reply.code(200).send({
        success: true,
        message: "Pengaturan toko publik berhasil diambil.",
        data,
        requestId: request.id,
      });
    },
  );

  fastify.log.info("Route pengaturan toko publik berhasil didaftarkan.");
};

export const pengaturanAdminRoutesPlugin: FastifyPluginAsync = async (
  fastify,
) => {
  const service = new PengaturanAdminService(fastify.prisma);
  const preHandler = [authenticate, authorize("ADMIN")];

  // GET /admin/settings
  fastify.get(
    "/",
    {
      preHandler,
      schema: schemaAmbilPengaturan,
    },
    async (request, reply) => {
      const data = await service.ambilPengaturan();

      return reply.code(200).send({
        success: true,
        message: "Pengaturan admin berhasil diambil.",
        data,
        requestId: request.id,
      });
    },
  );

  // PATCH /admin/settings/store
  fastify.patch(
    "/store",
    {
      preHandler,
      schema: schemaPerbaruiPengaturanToko,
    },
    async (request, reply) => {
      const body = ubahPengaturanTokoSchema.parse(request.body);
      const data = await service.perbaruiToko(body);

      return reply.code(200).send({
        success: true,
        message: "Pengaturan toko berhasil disimpan.",
        data,
        requestId: request.id,
      });
    },
  );

  // PATCH /admin/settings/password
  fastify.patch(
    "/password",
    {
      preHandler,
      schema: schemaUbahPasswordAdmin,
    },
    async (request, reply) => {
      const body = ubahPasswordAdminSchema.parse(request.body);
      const data = await service.ubahPassword(request.user.sub, body);

      return reply.code(200).send({
        success: true,
        message: "Password admin berhasil diperbarui.",
        data,
        requestId: request.id,
      });
    },
  );

  fastify.log.info("Route pengaturan administrator berhasil didaftarkan.");
};

export default pengaturanAdminRoutesPlugin;
