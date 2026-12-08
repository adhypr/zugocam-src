import type { FastifyPluginAsync, FastifySchema } from "fastify";

import { authenticate } from "../../shared/hooks/authenticate.js";
import { authorize } from "../../shared/hooks/authorize.js";

import {
  daftarPenggunaAdminQuerySchema,
  idPenggunaAdminParamsSchema,
  ubahStatusPenggunaAdminSchema,
} from "./pengguna.admin.schema.js";
import { PenggunaAdminService } from "./pengguna.admin.service.js";

type SchemaDokumentasi = FastifySchema & {
  tags?: string[];
  summary?: string;
  description?: string;
};

const TAG_PENGGUNA_ADMIN = ["Admin - Pengguna"];

const schemaDaftarPenggunaAdmin: SchemaDokumentasi = {
  tags: TAG_PENGGUNA_ADMIN,
  summary: "Mengambil daftar pelanggan/pengguna administrator",
  description:
    "Mengambil daftar seluruh akun pengguna dengan filter peran, status aktif, pencarian, dan pagination.",
};

const schemaDetailPenggunaAdmin: SchemaDokumentasi = {
  tags: TAG_PENGGUNA_ADMIN,
  summary: "Mengambil detail pelanggan/pengguna",
  description:
    "Mengambil profil lengkap pengguna beserta daftar alamat dan riwayat pesanan terbaru.",
};

const schemaUbahStatusPenggunaAdmin: SchemaDokumentasi = {
  tags: TAG_PENGGUNA_ADMIN,
  summary: "Mengaktifkan atau menonaktifkan akun pengguna",
  description:
    "Mengubah status isActive pengguna tertentu. Administrator tidak dapat menonaktifkan akunnya sendiri.",
};

export const penggunaAdminRoutesPlugin: FastifyPluginAsync = async (
  fastify,
) => {
  const service = new PenggunaAdminService(fastify.prisma);
  const preHandler = [authenticate, authorize("ADMIN")];

  // GET /admin/users
  fastify.get(
    "/",
    {
      preHandler,
      schema: schemaDaftarPenggunaAdmin,
    },
    async (request, reply) => {
      const query = daftarPenggunaAdminQuerySchema.parse(request.query);
      const data = await service.daftar(query);

      return reply.code(200).send({
        success: true,
        message: "Daftar pengguna berhasil diambil.",
        data,
        requestId: request.id,
      });
    },
  );

  // GET /admin/users/:userId
  fastify.get(
    "/:userId",
    {
      preHandler,
      schema: schemaDetailPenggunaAdmin,
    },
    async (request, reply) => {
      const { userId } = idPenggunaAdminParamsSchema.parse(request.params);
      const data = await service.detail(userId);

      return reply.code(200).send({
        success: true,
        message: "Detail pengguna berhasil diambil.",
        data,
        requestId: request.id,
      });
    },
  );

  // PATCH /admin/users/:userId/status
  fastify.patch(
    "/:userId/status",
    {
      preHandler,
      schema: schemaUbahStatusPenggunaAdmin,
    },
    async (request, reply) => {
      const { userId } = idPenggunaAdminParamsSchema.parse(request.params);
      const { isActive } = ubahStatusPenggunaAdminSchema.parse(request.body);
      const data = await service.ubahStatus(userId, isActive, request.user.sub);

      return reply.code(200).send({
        success: true,
        message: isActive
          ? "Akun pengguna berhasil diaktifkan."
          : "Akun pengguna berhasil dinonaktifkan.",
        data,
        requestId: request.id,
      });
    },
  );

  fastify.log.info("Route pengguna administrator berhasil didaftarkan.");
};

export default penggunaAdminRoutesPlugin;
