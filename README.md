# ZUGOCAM

Monorepo aplikasi e-commerce **ZUGOCAM** (`backend/` & `frontend/`).

## Struktur Branch
- `main` — branch utama hasil integrasi
- `frontend` — pengembangan antarmuka Next.js (`frontend/`)
- `backend` — pengembangan REST API Fastify & Prisma (`backend/`)

## Backlog Fitur

Dicatat 11 Desember 2026 (WITA), berdasarkan laporan pemilik. Status implementasi:

- [x] Editor FAQ pada dashboard admin di `/admin/pengaturan`, untuk mengedit FAQ yang ditampilkan kepada pembeli. Diimplementasikan di kode lokal; belum di-deploy. FAQ di `/faq` dan pusat bantuan membaca data dari API publik.
- [x] Klaim garansi pembeli: keluhan, foto, status, persetujuan admin, registrasi unit dan resi hasil servis. Implementasi lokal di `/akun/klaim-garansi` dan `/admin/klaim-garansi`; perlu deployment backend dan migrasi kolom resi.
- [x] Retur/refund pembeli: pengajuan, foto, resi retur, peninjauan, pemeriksaan barang dan pencatatan refund admin. Implementasi lokal di `/akun/pengembalian-refund` dan `/admin/retur-refund`. Transfer refund diproses admin melalui provider, tidak otomatis dari aplikasi.
