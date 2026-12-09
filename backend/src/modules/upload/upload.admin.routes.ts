import type { FastifyPluginAsync, FastifySchema } from "fastify";

import { env } from "../../config/environment.js";
import type { StoredFile } from "../../integrations/storage/storage-provider.js";
import { AppError } from "../../shared/errors/app-error.js";
import { authenticate } from "../../shared/hooks/authenticate.js";
import { authorize } from "../../shared/hooks/authorize.js";

type SchemaDokumentasi = FastifySchema & {
  tags?: string[];
  summary?: string;
  description?: string;
};

const TIPE_GAMBAR_DIIZINKAN = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAKSIMUM_FILE_PER_REQUEST = 10;

const schemaUnggahGambarAdmin: SchemaDokumentasi = {
  tags: ["Admin - Upload"],
  summary: "Mengunggah satu atau beberapa file gambar",
  description:
    "Mengunggah gambar produk, kategori, promo, atau artikel ke local storage dan mengembalikan metadata serta publicUrl.",
};

export const uploadAdminRoutesPlugin: FastifyPluginAsync = async (fastify) => {
  const preHandler = [authenticate, authorize("ADMIN")];

  // POST /admin/uploads
  fastify.post(
    "/",
    {
      preHandler,
      schema: schemaUnggahGambarAdmin,
    },
    async (request, reply) => {
      if (!request.isMultipart()) {
        throw new AppError(
          "Permintaan unggah file harus menggunakan multipart/form-data.",
          400,
          "INVALID_MULTIPART_REQUEST",
        );
      }

      const uploadedFiles: StoredFile[] = [];

      const parts = request.parts({
        limits: {
          files: MAKSIMUM_FILE_PER_REQUEST,
          parts: MAKSIMUM_FILE_PER_REQUEST,
          fileSize: env.STORAGE_MAX_FILE_SIZE,
        },
      });

      for await (const part of parts) {
        if (part.type !== "file") {
          continue;
        }

        if (!TIPE_GAMBAR_DIIZINKAN.has(part.mimetype)) {
          part.file.resume();
          throw new AppError(
            "Format file tidak didukung. Gunakan JPG, JPEG, PNG, WebP, atau AVIF.",
            400,
            "UNSUPPORTED_FILE_TYPE",
          );
        }

        const buffer = await part.toBuffer();
        if (buffer.length === 0) {
          throw new AppError(
            "File gambar tidak boleh kosong.",
            400,
            "EMPTY_FILE",
          );
        }

        const stored = await fastify.storage.upload({
          buffer,
          originalName: part.filename,
          mimetype: part.mimetype,
        });

        uploadedFiles.push(stored);
      }

      const primaryFile = uploadedFiles[0];
      if (!primaryFile) {
        throw new AppError(
          "Minimal satu file gambar wajib diunggah.",
          400,
          "FILE_REQUIRED",
        );
      }

      return reply.code(201).send({
        success: true,
        message:
          uploadedFiles.length === 1
            ? "Gambar berhasil diunggah."
            : `${uploadedFiles.length} gambar berhasil diunggah.`,
        data: {
          file: primaryFile,
          files: uploadedFiles,
        },
        requestId: request.id,
      });
    },
  );

  fastify.log.info("Route unggah file administrator berhasil didaftarkan.");
};

export default uploadAdminRoutesPlugin;
