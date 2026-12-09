FROM node:22-slim

# Prisma membutuhkan OpenSSL untuk deteksi runtime Debian slim.
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependency terlebih dahulu agar layer cache Docker optimal.
COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund

# Salin konfigurasi, skema/migrasi Prisma, dan source code backend.
COPY prisma.config.js prisma.config.ts tsconfig.json tsconfig.build.json ./
COPY prisma ./prisma
COPY src ./src

# Generate Prisma Client (dengan dummy URL saat build) lalu compile TypeScript.
RUN DATABASE_URL="mysql://build:build@127.0.0.1:3306/zugocam" npm run db-generate && npm run build

# Pastikan direktori upload tersedia jika tanpa volume eksternal.
RUN mkdir -p /app/storage/uploads

EXPOSE 8080

# Jalankan migrasi Prisma lalu nyalakan server produksi.
CMD ["sh", "-c", "npm run db-deploy && npm start"]
