# Sesi login

Browser mengakses API melalui `/api/v1` pada domain frontend. Rewrite Next.js
meneruskannya ke backend, sehingga cookie HttpOnly login disimpan pada domain web
dan tidak bergantung pada izin cookie pihak ketiga.

Di Vercel, isi `API_URL` (atau `NEXT_PUBLIC_API_URL` yang sudah ada) dengan URL
backend lengkap, misalnya `https://zugocam-src-production.up.railway.app/api/v1`.
Nilainya harus berupa URL absolut backend, bukan URL frontend atau `/api/v1`.
Deploy ulang frontend setelah mengubah konfigurasi atau memasang perbaikan ini.
Di Railway tetap gunakan `COOKIE_SECURE=true` untuk HTTPS; cookie tidak perlu
memiliki atribut `Domain`. Login ulang setelah deploy untuk membuat cookie pada
domain web.

Jalankan `npm run test:auth` untuk menguji verifikasi sesi, kegagalan cookie,
pemulihan profil setelah 401, serta pembersihan data saat berganti akun/logout.

## Editor FAQ

Buka `/admin/pengaturan` → **FAQ Pembeli** untuk menambah atau mengedit
pertanyaan, jawaban, kategori, urutan, dan status FAQ. Tab FAQ menggunakan
`/admin/faqs` dan tetap dapat dibuka jika endpoint pengaturan toko gagal.
Hak akses ADMIN tetap diperiksa oleh backend.

Halaman `/faq` dan pusat bantuan menggunakan `/faqs`, termasuk pagination.
Hanya FAQ yang diterbitkan oleh backend yang tampil kepada pembeli.
Draft dan arsip tetap tersedia dalam editor admin. FAQ statis lama tidak
digunakan sebagai pengganti jika API gagal atau database kosong; isi dan
publikasikan FAQ melalui editor. Tidak ada pemindahan data produksi otomatis.

Jalankan `npm run test:faq` untuk memeriksa kontrak API editor, pagination,
kegagalan akses/simpan, serta respons publik kosong atau gagal.

## Garansi, retur dan refund

- Pembeli: `/akun/klaim-garansi` dan `/akun/pengembalian-refund`.
- Admin: `/admin/klaim-garansi` dan `/admin/retur-refund`.
- Admin mendaftarkan serial unit dari pesanan selesai, beserta tanggal mulai dan
  masa garansi. Durasi harus sesuai snapshot pesanan bila tersedia. Jumlah unit
  tidak boleh melebihi jumlah barang dibeli.
- Pembeli memilih unit aktif atau item pesanan selesai yang sudah dibayar,
  menulis keluhan dan memilih 1–5 foto JPG/PNG/WebP/AVIF maksimal 5 MB/foto.
  API menghitung dan memvalidasi nominal refund, bukan angka dari browser.
- Pembuatan pengajuan dan unggahan foto dilakukan bertahap. Jika unggahan gagal,
  lanjutkan unggahan pada pengajuan yang sama, atau tambahkan foto di detailnya.
- Admin meninjau klaim dan mengisi resi hasil servis/penggantian. Resi ini berbeda
  dari resi pengiriman pesanan awal. Retur mempunyai resi pengembalian ke toko,
  yang dapat diisi pembeli setelah persetujuan dan diperbarui admin sebelum diterima.
- Untuk retur barang, admin menerima dan mencatat hasil pemeriksaan sebelum refund.
  Dana dikembalikan melalui dashboard/provider pembayaran terlebih dahulu; aplikasi
  hanya mencatat keberhasilannya dengan referensi transaksi. Persetujuan pengajuan
  sendiri tidak mengirim dana atau menandai refund telah berhasil.

Frontend dan backend perlu diperbarui bersama. Jalankan migrasi Prisma yang
menambahkan `shippingCourier` dan `shippingTrackingNumber` pada `warranty_claims`
sebelum memakai halaman klaim. Migrasi dan perubahan backend tersedia di `patches/purnajual-backend.patch`
pada root repository karena folder backend di-ignore Git pada branch frontend.
Tidak ada migrasi database produksi yang dijalankan otomatis oleh perubahan lokal ini.
Pastikan volume upload backend persisten; rewrite `/uploads/*` frontend meneruskan
permintaan bukti ke backend. Pengujian: `npm run test:purnajual` di frontend dan
`npm test -- src/tests/modules/purnajual/purnajual.test.ts` di backend.

Kode frontend purnajual dipisah berdasarkan tanggung jawab:

- `src/components/purnajual/panel-purnajual.tsx` menyusun halaman pembeli/admin.
- Komponen dalam folder yang sama menangani daftar, form pengajuan, detail,
  lampiran, tindakan admin, resi, pemeriksaan retur, dan registrasi garansi.
- `src/features/purnajual/use-*.ts` menangani state, query, dan mutation.
- `purnajual.api.ts` menangani request; tipe, label/transisi status, dan utilitas
  foto/tautan berada di file terpisah dalam `src/features/purnajual`.

Halaman klaim garansi menampilkan produk dari API pesanan milik pembeli,
terpisah dari daftar unit garansi aktif. Riwayat ini tidak otomatis membuat
barang memenuhi syarat klaim. Admin perlu mendaftarkan unit, serial, dan periode
sesuai garansi. Endpoint `/warranty-claims/eligible-units` harus tersedia pada
backend; pesan "Klaim garansi tidak ditemukan" untuk URL tersebut menandakan
request masuk ke route detail pada versi backend yang belum diperbarui.
Backend produksi berasal dari branch `backend` repo yang sama. Perubahan API
dan migrasi harus dikirim ke branch itu juga, bukan hanya ke branch `frontend`.
