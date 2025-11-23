
# Mailer

Deskripsi singkat: Aplikasi sederhana berbasis Node.js untuk mengirim email. Menggunakan `express` sebagai server, `nodemailer` untuk pengiriman email, dan `mailgen` untuk membuat template email yang rapi.

**Fitur utama**
- Kirim email testing menggunakan layanan Ethereal (`POST /api/user/signup`).
- Kirim email tagihan/formatted email menggunakan Gmail + `mailgen` (`POST /api/product/getbill`).

## Prasyarat

- Node.js v14+ dan `npm`.
- Jika ingin mengirim email lewat Gmail, siapkan App Password (recommended) atau pastikan pengaturan akun mengizinkan akses SMTP.

## Instalasi

1. Buka terminal di folder `mailer`.
2. Install dependensi:

```powershell
npm install
```

3. Jalankan aplikasi:

```powershell
npm start
```

Server akan dijalankan dengan `nodemon` (sesuai `package.json`) dan mendengarkan di `process.env.PORT` atau `5000` secara default. Anda akan melihat pesan seperti:

```
Server is running on http://localhost:5000
```

## Konfigurasi environment


Project ini sekarang menggunakan `dotenv` untuk membaca kredensial dari file `.env` melalui `env.js`.

Contoh file `env.js` (sudah disertakan di repo):

```javascript
import 'dotenv/config';
export const EMAIL = process.env.EMAIL || '';
export const PASSWORD = process.env.PASSWORD || '';
  PASSWORD: process.env.PASSWORD || ''
};
```

Buat file `.env` di root folder `mailer` (lihat `.env.example`) dan isi variabel berikut:

```
EMAIL=your-email@gmail.com
PASSWORD=your-app-password
```

Peringatan keamanan:
- Jangan commit file `.env` ke repositori publik. Tambahkan `.env` ke `.gitignore` jika perlu.

## Endpoint & Contoh Penggunaan

Base URL setelah server berjalan: `http://localhost:5000/api`

- POST `/user/signup` — endpoint testing (menggunakan akun Ethereal yang dibuat secara otomatis). Tidak membutuhkan body request khusus.

Contoh menggunakan `curl`:

```bash
curl -X POST http://localhost:5000/api/user/signup
```

Response sukses contoh (201) mengandung `preview` URL jika menggunakan Ethereal. Gunakan URL preview tersebut untuk melihat email di browser (testing).

- POST `/product/getbill` — endpoint yang mengirim email nyata menggunakan konfigurasi `env.js`. Mengharapkan JSON body dengan properti `userEmail`.

Contoh `curl`:

```bash
curl -X POST http://localhost:5000/api/product/getbill \
  -H "Content-Type: application/json" \
  -d '{"userEmail":"penerima@example.com"}'
```

Response sukses (201) akan mengembalikan pesan bahwa email telah dikirim.

Catatan: Pastikan nilai `EMAIL` dan `PASSWORD` di `env.js` benar dan punya izin SMTP (untuk Gmail gunakan App Password).

## Struktur proyek (file penting)

- `server.js` — entry point; meng-mount route pada `/api`.
- `routes/route.js` — definisi route: `POST /user/signup` dan `POST /product/getbill`.
- `controller/appController.js` — logika pengiriman email (Ethereal dan Gmail/Mailgen).
- `env.js` — tempat kredensial (bisa diubah ke `.env`).

## Troubleshooting (Masalah umum)

- Error `MODULE_NOT_FOUND`: jalankan `npm install` lagi.
- SMTP/Auth error: periksa `EMAIL` dan `PASSWORD`, gunakan App Password untuk Gmail, dan pastikan tidak ada firewall/antivirus yang memblokir koneksi.
- Port sudah terpakai: set `PORT` environment variable atau hentikan proses yang memakai port.
- Jika menerima error saat mengirim lewat Ethereal, cek `nodemailer.getTestMessageUrl(info)` pada response untuk preview dan debugging.

## Tips & Rekomendasi

- Jangan simpan kredensial di repositori publik; gunakan `.env` dan jangan commit file tersebut.
- Untuk produksi, gunakan provider SMTP yang sesuai (SendGrid, Mailgun, dsb.) dan simpan kredensial pada secret manager.

## Kontribusi

Silakan buka issue atau pull request untuk perbaikan atau penambahan fitur.