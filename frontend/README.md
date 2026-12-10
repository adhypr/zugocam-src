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
