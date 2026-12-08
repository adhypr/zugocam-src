import type { FastifyPluginAsync, FastifySchema } from "fastify";

import { authenticate } from "../../shared/hooks/authenticate.js";
import { authorize } from "../../shared/hooks/authorize.js";

import {
  buatArtikelAdminSchema,
  daftarArtikelAdminQuerySchema,
  idArtikelAdminParamsSchema,
  ubahArtikelAdminSchema,
} from "./artikel.admin.schema.js";
import { ArtikelAdminService } from "./artikel.admin.service.js";

type SchemaDokumentasi = FastifySchema & {
  tags?: string[];
  summary?: string;
  description?: string;
};

const TAG_ARTIKEL_ADMIN = ["Admin - Artikel"];

const schemaDaftarArtikelAdmin: SchemaDokumentasi = {
  tags: TAG_ARTIKEL_ADMIN,
  summary: "Mengambil daftar artikel administrator",
  description:
    "Mengambil seluruh artikel (draft dan terbit) beserta statistik dan pagination.",
};

const schemaBuatArtikelAdmin: SchemaDokumentasi = {
  tags: TAG_ARTIKEL_ADMIN,
  summary: "Membuat artikel baru",
  description: "Membuat artikel blog/panduan baru oleh administrator.",
};

const schemaUbahArtikelAdmin: SchemaDokumentasi = {
  tags: TAG_ARTIKEL_ADMIN,
  summary: "Memperbarui artikel",
  description: "Memperbarui isi, status, atau metadata artikel berdasarkan ID.",
};

const schemaHapusArtikelAdmin: SchemaDokumentasi = {
  tags: TAG_ARTIKEL_ADMIN,
  summary: "Menghapus artikel",
  description: "Menghapus artikel secara permanen berdasarkan ID.",
};

export const artikelAdminRoutesPlugin: FastifyPluginAsync = async (fastify) => {
  const service = new ArtikelAdminService(fastify.prisma);
  const preHandler = [authenticate, authorize("ADMIN")];

  // GET /admin/articles
  fastify.get(
    "/",
    {
      preHandler,
      schema: schemaDaftarArtikelAdmin,
    },
    async (request, reply) => {
      const query = daftarArtikelAdminQuerySchema.parse(request.query);
      const hasil = await service.daftar(query);

      return reply.code(200).send({
        success: true,
        message: "Daftar artikel admin berhasil diambil.",
        data: hasil.data,
        meta: hasil.meta,
        stats: hasil.stats,
        requestId: request.id,
      });
    },
  );

  // POST /admin/articles
  fastify.post(
    "/",
    {
      preHandler,
      schema: schemaBuatArtikelAdmin,
    },
    async (request, reply) => {
      const body = buatArtikelAdminSchema.parse(request.body);
      const created = await service.buat(body);

      return reply.code(201).send({
        success: true,
        message: "Artikel berhasil dibuat.",
        data: created,
        requestId: request.id,
      });
    },
  );

  // PATCH /admin/articles/:id
  fastify.patch(
    "/:id",
    {
      preHandler,
      schema: schemaUbahArtikelAdmin,
    },
    async (request, reply) => {
      const { id } = idArtikelAdminParamsSchema.parse(request.params);
      const body = ubahArtikelAdminSchema.parse(request.body);
      const updated = await service.ubah(id, body);

      return reply.code(200).send({
        success: true,
        message: "Artikel berhasil diperbarui.",
        data: updated,
        requestId: request.id,
      });
    },
  );

  // DELETE /admin/articles/:id
  fastify.delete(
    "/:id",
    {
      preHandler,
      schema: schemaHapusArtikelAdmin,
    },
    async (request, reply) => {
      const { id } = idArtikelAdminParamsSchema.parse(request.params);
      await service.hapus(id);

      return reply.code(200).send({
        success: true,
        message: "Artikel berhasil dihapus.",
        requestId: request.id,
      });
    },
  );

  fastify.log.info("Route artikel administrator berhasil didaftarkan.");
};

export default artikelAdminRoutesPlugin;
