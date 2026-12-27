# Rentify

Aplikasi web untuk menyewa dan menitipkan alat hiking. Sebagian besar barang adalah milik Rentify dan dikelola Admin. Pengguna juga bisa menitipkan alatnya sendiri. Admin memeriksa dan menyimpan barang titipan itu, lalu pengguna lain menyewanya berdasarkan tanggal.

Proyek Akhir Pemrograman Web Lanjut, Teknik Informatika, Universitas Mataram.

## Anggota

| Nama                | NIM         |
| ------------------- | ----------- |
| Fauzan Hari Ramdani | F1D02410047 |
| Baiq Erwina Yolanda | F1D02410039 |

## Link aplikasi

- Front end: https://pwl26-proyek-akhir-plum.vercel.app
- API: https://backend-production-d444f83b.up.railway.app/api

## Akun contoh

| Role  | Email              | Password |
| ----- | ------------------ | -------- |
| Admin | admin@rentify.test | admin123 |
| User  | budi@rentify.test  | user1234 |
| User  | sari@rentify.test  | user1234 |

## Fitur utama

- **User sebagai pemilik:** menitipkan barang beserta fotonya, memperbaiki pengajuan yang ditolak, menarik barang, dan melihat pendapatan.
- **User sebagai penyewa:** mencari barang, mengecek sisa stok per tanggal, menyewa beberapa barang dan beberapa unit sekaligus, membayar secara simulasi, dan membatalkan booking.
- **Admin sebagai pemilik usaha:** menambah barang sewaan milik Rentify, serta mengubah harga, stok, deskripsi, foto, dan status barang.
- **Admin sebagai pengelola:** meninjau pengajuan, menerima barang fisik, mencatat pengambilan dan pengembalian, serta mengelola kategori dan role pengguna.

## Teknologi

| Bagian    | Teknologi                                            |
| --------- | ---------------------------------------------------- |
| Front end | React, React Router, Vite, CSS biasa                 |
| Back end  | Node.js, Express, Prisma 7, Joi, Multer, bcrypt, JWT |
| Database  | MySQL                                                |
| Pengujian | Vitest, Supertest, Playwright, GitHub Actions        |

## Menjalankan di komputer sendiri

Yang diperlukan: **Node.js 24** (minimal 22.18) dan **MySQL** yang sudah menyala, misalnya lewat Laragon.

### 1. Database

Buat database kosong bernama `rentify` di phpMyAdmin dengan collation `utf8mb4_unicode_ci`. Tabelnya dibuat otomatis di langkah berikutnya.

### 2. Back end

```bash
cd backend
npm install
cp .env.example .env
```

Buka `.env`. Sesuaikan `DATABASE_URL` dengan MySQL di komputermu dan ganti `JWT_SECRET`. Setelah itu:

```bash
npm run migrate
npm run seed
npm run dev
```

`migrate` membuat tabel. `seed` mengisi data contoh dan **menghapus semua data lama**. API berjalan di `http://localhost:3000`.

### 3. Front end

Buka terminal kedua:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Buka `http://localhost:5173`.

Di Command Prompt Windows, ganti `cp` dengan `copy`.

Jangan menjalankan `npm audit fix --force` di folder `backend`, karena perintah itu menaikkan Prisma ke versi 8 yang tidak cocok dengan kode ini.

## Menjalankan pengujian

| Perintah                                                  | Dijalankan di | Yang diuji                                                                                    |
| --------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------- |
| `npm test`                                                | `backend`     | Hitungan tanggal dan stok, aturan sewa, upload foto, pengelolaan barang, dan regresi keamanan |
| `npx playwright install chromium` lalu `npm run test:e2e` | `frontend`    | Alur daftar akun sampai bayar. Back end harus menyala                                         |

## Rilis ke Railway

1. Buat project baru, lalu tambahkan database **MySQL**.
2. Buat service **Backend** dari repository ini. Root Directory: `/backend`. Pre-deploy Command: `npm run migrate`.
3. Isi variabel Backend: `DATABASE_URL=${{MySQL.MYSQL_URL}}`, `JWT_SECRET` (teks acak baru), `CORS_ORIGIN` (alamat front end tanpa garis miring di akhir), `RAILPACK_NODE_VERSION=24`.
4. Tambahkan **Volume** pada service Backend dengan Mount Path `/app/uploads`. Tanpa Volume, foto hasil upload hilang setiap kali back end di-deploy ulang.
5. Buat service **Frontend**. Root Directory: `/frontend`. Isi variabel `VITE_API_URL` dengan alamat Backend ditambah `/api`.
6. Isi data contoh satu kali dengan menjalankan `npm run seed` ke database Railway.

Setelah mengubah `VITE_API_URL`, front end harus di-deploy ulang karena nilainya ditanam saat build.

## Struktur kode back end

Setiap permintaan melewati urutan ini:

`routes` → `middleware` (login, role, upload foto, validasi) → `controllers` → `services` (aturan bisnis dan Prisma) → database

Semua error dijawab oleh satu file, yaitu `middleware/errorHandler.js`.

## Aturan penting

- Tanggal kembali ikut dihitung, jadi 10 sampai 12 Januari berarti 3 hari.
- Setiap barang punya jumlah stok. Sisa stok pada suatu tanggal adalah semua unit, dikurangi unit yang dirawat, dikurangi unit yang sudah dibayar penyewa lain di tanggal itu.
- Total sewa adalah harga per hari x jumlah unit x lama sewa.
- Hanya booking yang sudah dibayar yang mengunci stok. Stok dicek saat booking dan sekali lagi saat membayar.
- Kalau dua orang membayar bersamaan dan stoknya hanya cukup untuk satu orang, satu berhasil dan satu lagi dibatalkan otomatis.
- Saat pengembalian, Admin mencatat jumlah unit yang rusak. Hanya unit itu yang masuk perawatan, sisanya tetap bisa disewa.
- Stok tidak bisa dikurangi di bawah jumlah unit yang sudah dibayar penyewa.
- Barang milik Admin langsung tersedia. Barang titipan harus disetujui dan diterima Admin terlebih dahulu.
- Admin bisa mengubah data barang yang sudah diterima. Harga pada booking lama tidak ikut berubah karena `booking_items` menyimpan harga saat dipesan.
- Foto harus JPG, PNG, atau WebP dengan ukuran maksimal 5 MB. Filenya disimpan di `backend/uploads`, sedangkan database hanya menyimpan alamatnya.
- Ada tiga transaksi database di `services/booking.service.js`: `buat`, `bayar`, dan `kembali`.

## Batasan

- Pembayaran hanya simulasi dan tidak memotong uang.
- Booking yang sudah dibayar belum bisa dibatalkan.

## Rancangan

Arsitektur, ERD, daftar endpoint, use case, dan diagram alur ada di folder [`docs/diagram`](docs/diagram).

![ERD](docs/diagram/2-ERD.png)

## Gaya tampilan

Tampilan versi 3 terinspirasi dari contoh situs portofolio desainer: [ISI NAMA DESAINER DAN LINK]. Warna dan huruf diatur di bagian atas `frontend/src/index.css`.

## Foto barang

Foto barang contoh disimpan di [`frontend/public/asset`](frontend/public/asset), jadi tampil tanpa internet. Foto yang di-upload pengguna disimpan di `backend/uploads`.

Sumber foto contoh: [ISI SUMBER FOTO, misalnya nama toko atau situs mereknya]

## Pembagian tugas

Setiap anggota memegang bagian back end dan front end. Kode awal disusun dengan bantuan AI, seperti dijelaskan di bagian [Deklarasi penggunaan AI](#deklarasi-penggunaan-ai). Tabel ini menunjukkan bagian yang menjadi tanggung jawab masing-masing anggota untuk dipelajari, diuji, diperbaiki, dan dijelaskan.

|               | Fauzan Hari Ramdani                                                                      | Baiq Erwina Yolanda                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Fokus**     | Barang, titipan, stok, dan kategori                                                      | Akun, keamanan, booking, dan pembayaran                                                                   |
| **Endpoint**  | `/api/items`, `/api/categories`, `/api/users/me/items`, `/api/admin/items`               | `/api/auth`, `/api/bookings`, `/api/admin/bookings`, `/api/admin/users`                                   |
| **Back end**  | `item.service.js`, `jadwal.service.js`, `category.service.js`, `uploadFoto.js`           | `booking.service.js`, `auth.service.js`, `user.service.js`, `auth.js`, `batasLogin.js`                    |
| **Halaman**   | Katalog, Detail Barang, Titip Barang, Barang Saya, Kelola Barang, Tambah dan Ubah Barang | Masuk dan Daftar, Keranjang, Booking Saya, Kelola Booking, Kategori dan Pengguna, Halaman Tidak Ditemukan |
| **Pengujian** | `barang.test.js`, `tanggal.test.js`                                                      | `booking.test.js`, `keamanan.test.js`, `sewa.spec.js`                                                     |

Bagian yang dipegang bersama: rancangan database, gaya tampilan, rilis ke Railway dan Vercel, serta pengukuran kualitas.

## Hasil audit

Halaman yang diukur adalah katalog pada web yang sudah dirilis, tanggal 27 Desember 2026.

### Web Vitals

| Ukuran | Sebelum | Sesudah            | Batas baik      | Alat                        |
| ------ | ------- | ------------------ | --------------- | --------------------------- |
| LCP    | 0,9 s   | 0,9 s              | maksimal 2,5 s  | PageSpeed Insights, mode HP |
| CLS    | 0,142   | **0,08**           | maksimal 0,1    | PageSpeed Insights, mode HP |
| INP    | 32 ms   | belum diukur ulang | maksimal 200 ms | Chrome DevTools, di laptop  |

Nilai Performance naik dari 95 menjadi 99.

**Temuan:** CLS melewati batas baik karena huruf judul terlambat dimuat. Browser menampilkan huruf cadangan lebih dulu, lalu isi halaman bergeser saat huruf aslinya datang.

**Perbaikan:** dua huruf yang dipakai di bagian atas halaman dimuat lebih awal dengan `<link rel="preload">` di `frontend/index.html`.

| Sebelum                       | Sesudah                       |
| ----------------------------- | ----------------------------- |
| ![Hasil sebelum](sebelum.png) | ![Hasil sesudah](sesudah.png) |

### Aksesibilitas (WCAG 2.2)

| Pemeriksaan                                       | Hasil                                                                  |
| ------------------------------------------------- | ---------------------------------------------------------------------- |
| Lighthouse, halaman katalog                       | 100 sebelum dan sesudah perbaikan                                      |
| axe-core, halaman katalog dan detail barang       | Tidak ada temuan                                                       |
| axe-core, halaman masuk, daftar, keranjang kosong | Belum punya judul utama (`h1`). Termasuk saran, bukan pelanggaran WCAG |

Judul utama di tiga halaman itu belum diperbaiki. Pemeriksaan otomatis hanya menemukan sebagian masalah aksesibilitas, jadi hasil ini tidak menjamin seluruh kriteria WCAG 2.2 terpenuhi.

## Deklarasi penggunaan AI

Kami memakai Claude dari Anthropic. Sebagian besar kode awal ditulis oleh AI berdasarkan ide, ketentuan, dan revisi dari kami.

**Yang kami kerjakan dan putuskan:**

- Menentukan ide Rentify, yaitu sewa dan titip alat hiking, beserta ketentuan awalnya.
- Mengumpulkan foto barang contoh, menentukan referensi tampilan, dan memilih versi yang dipakai.
- Merilis back end dan database ke Railway serta front end ke Vercel, termasuk mengisi variabel environment dan memasang Volume.
- Mencoba login Admin dan upload foto di web yang sudah dirilis, serta mengukur LCP, CLS, dan INP.

**Yang dibantu AI:**

- Menulis kode back end, front end.
- Membuat diagram, README, dan panduan belajar.
- Memandu langkah rilis, mencari penyebab CLS, dan membantu perbaikannya.
