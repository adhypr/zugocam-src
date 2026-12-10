import Fastify from "fastify";

import { env } from "./config/environment.js";

import { daftarkanErrorHandler } from "./shared/errors/error-handler.js";

// Plugin aplikasi.
import keamananPlugin from "./plugins/keamanan.plugin.js";
import databasePlugin from "./plugins/database.plugin.js";
import autentikasiPlugin from "./plugins/autentikasi.plugin.js";
import biteshipPlugin from "./plugins/biteship.plugin.js";
import { storagePlugin } from "./plugins/storage.plugin.js";

// Plugin tambahan.
import multipartPlugin from "./plugins/multipart.plugin.js";
import dokumentasiApiPlugin from "./plugins/dokumentasi-api.plugin.js";

// Routes.
import routes from "./routes/index.js";

export function buildApp() {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === "development" ? "debug" : "info",

      // Mengatur transport log khusus development.
      ...(env.NODE_ENV === "development"
        ? {
            transport: {
              target: "pino-pretty",
              options: {
                colorize: true,
                translateTime: "SYS:standard",
                ignore: "pid,hostname",
              },
            },
          }
        : {}),

      // Menyembunyikan informasi sensitif dari log.
      redact: {
        paths: [
          "req.headers.authorization",
          "req.headers.cookie",
          "req.headers.set-cookie",
          "res.headers.set-cookie",
        ],
        censor: "[REDACTED]",
      },
    },

    // Mengaktifkan pencatatan request Fastify.
    disableRequestLogging: false,
  });

  // Mendaftarkan error handler global.
  daftarkanErrorHandler(app);

  // Mendaftarkan plugin keamanan aplikasi.
  app.register(keamananPlugin);

  // Mengaktifkan dokumentasi OpenAPI dan Swagger UI.
  // Plugin ini harus didaftarkan sebelum seluruh routes.
  app.register(dokumentasiApiPlugin);

  // Mengaktifkan fasilitas penerimaan file multipart.
  // Plugin harus tersedia sebelum routes yang membutuhkan upload.
  app.register(multipartPlugin);

  // Menghubungkan aplikasi dengan database.
  app.register(databasePlugin);

  // Mengaktifkan autentikasi dan otorisasi.
  app.register(autentikasiPlugin);

  // Mengaktifkan integrasi Biteship apabila API key tersedia.
  app.register(biteshipPlugin);

  // Mengaktifkan layanan penyimpanan file.
  app.register(storagePlugin);

  // Menyajikan file statis hasil unggahan agar dapat diakses lintas origin.
  app.get<{ Params: { "*": string } }>("/uploads/*", async (request, reply) => {
    const key = request.params["*"];
    const stored = await app.storage.read(key);

    if (!stored) {
      return reply.code(404).send({
        success: false,
        message: "File tidak ditemukan.",
        requestId: request.id,
      });
    }

    reply.header("Content-Type", stored.mimeType);
    reply.header("Content-Length", String(stored.size));
    reply.header("Cache-Control", "public, max-age=31536000, immutable");
    reply.header("Cross-Origin-Resource-Policy", "cross-origin");

    return reply.code(200).send(stored.stream);
  });

  // Mendaftarkan seluruh endpoint API.
  app.register(routes, {
    prefix: "/api/v1",
  });

  return app;
}
