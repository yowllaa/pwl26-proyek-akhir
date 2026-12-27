# Rentify

Aplikasi web untuk menyewa dan menitipkan alat hiking. Sebagian besar barang adalah milik Rentify dan dikelola Admin. Pengguna juga bisa menitipkan alatnya sendiri. Admin memeriksa dan menyimpan barang titipan itu, lalu pengguna lain menyewanya berdasarkan tanggal.

Proyek Akhir Pemrograman Web Lanjut, Teknik Informatika, Universitas Mataram.

## Anggota

| Nama | NIM |
|---|---|
| Qomari Auliyah | F1D02410086 |
| [ISI NAMA ANGGOTA 2] | [ISI NIM] |

## Link aplikasi

- Front end: [ISI SETELAH DIRILIS]
- API: [ISI SETELAH DIRILIS]

## Akun contoh

| Role | Email | Password |
|---|---|---|
| Admin | admin@rentify.test | admin123 |
| User | budi@rentify.test | user1234 |
| User | sari@rentify.test | user1234 |

## Fitur utama

- **User sebagai pemilik:** menitipkan barang beserta fotonya, memperbaiki pengajuan yang ditolak, menarik barang, dan melihat pendapatan.
- **User sebagai penyewa:** mencari barang, mengecek sisa stok per tanggal, menyewa beberapa barang dan beberapa unit sekaligus, membayar secara simulasi, dan membatalkan booking.
- **Admin sebagai pemilik usaha:** menambah barang sewaan milik Rentify, serta mengubah harga, stok, deskripsi, foto, dan status barang.
- **Admin sebagai pengelola:** meninjau pengajuan, menerima barang fisik, mencatat pengambilan dan pengembalian, serta mengelola kategori dan role pengguna.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Front end | React, React Router, Vite, CSS biasa |
| Back end | Node.js, Express, Prisma 7, Joi, Multer, bcrypt, JWT |
| Database | MySQL |
| Pengujian | Vitest, Supertest, Playwright, GitHub Actions |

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

| Perintah | Dijalankan di | Yang diuji |
|---|---|---|
| `npm test` | `backend` | Hitungan tanggal dan stok, aturan sewa, upload foto, pengelolaan barang, dan regresi keamanan |
| `npx playwright install chromium` lalu `npm run test:e2e` | `frontend` | Alur daftar akun sampai bayar. Back end harus menyala |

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

| Anggota | Halaman | Back end |
|---|---|---|
| Qomari Auliyah | [SESUAIKAN] Login dan daftar, Titip Barang, Barang Saya, Kelola Barang, Tambah dan Ubah Barang, Kategori dan Pengguna | auth, category, user, item |
| [ISI NAMA ANGGOTA 2] | [SESUAIKAN] Katalog, Detail Barang, Keranjang, Booking Saya, Kelola Booking | katalog, booking, pembayaran |

## Deklarasi penggunaan AI

Kami memakai Claude (Anthropic) untuk membantu proyek ini:

- **Rancangan:** menyempurnakan ide awal, membuat ERD, dan membuat diagram lain.
- **Kode:** membuat versi awal back end, front end, ikon, data contoh, dan pengujian.
- **Dokumen:** menyusun README ini.

Cara kami memeriksa hasilnya: [TULIS SENDIRI DENGAN JUJUR, misalnya bagian yang kalian baca, coba, dan ubah]
