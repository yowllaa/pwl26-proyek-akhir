// Mengisi data contoh. PERHATIAN: semua data lama dihapus lebih dulu.
import bcrypt from 'bcrypt';
import { prisma } from '../src/lib/prisma.js';
import { hariIni, hitungDurasi } from '../src/utils/tanggal.js';
import { hapusFoto } from '../src/utils/foto.js';

// Tanggal sekian hari dari hari ini, supaya data contoh selalu terlihat baru.
function hari(selisih) {
    const d = new Date(hariIni());
    d.setUTCDate(d.getUTCDate() + selisih);
    return d.toISOString().slice(0, 10);
}

// Foto barang contoh ada di folder frontend/public/asset. Yang disimpan di database hanya alamatnya.
function foto(namaFile) {
    return `/asset/${namaFile}`;
}

async function main() {
    // Tabel anak dikosongkan sebelum tabel induk.
    for (const item of await prisma.item.findMany()) await hapusFoto(item.imageUrl); // foto hasil upload
    await prisma.payment.deleteMany();
    await prisma.bookingItem.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.item.deleteMany();
    await prisma.category.deleteMany();
    await prisma.user.deleteMany();

    const hashAdmin = await bcrypt.hash('admin123', 10);
    const hashUser = await bcrypt.hash('user1234', 10);
    await prisma.user.createMany({
        data: [
            { id: 1, name: 'Admin Rentify', email: 'admin@rentify.test', password: hashAdmin, phone: '081200000001', role: 'ADMIN' },
            { id: 2, name: 'Budi Santoso', email: 'budi@rentify.test', password: hashUser, phone: '081200000002' },
            { id: 3, name: 'Sari Lestari', email: 'sari@rentify.test', password: hashUser, phone: '081200000003' },
        ],
    });

    await prisma.category.createMany({
        data: [
            { id: 1, name: 'Tenda', description: 'Tempat berlindung saat bermalam' },
            { id: 2, name: 'Carrier', description: 'Tas gunung berbagai ukuran' },
            { id: 3, name: 'Sleeping Bag', description: 'Kantong tidur penahan dingin' },
            { id: 4, name: 'Alat Masak', description: 'Kompor dan nesting' },
            { id: 5, name: 'Penerangan', description: 'Senter dan lampu tenda' },
            { id: 6, name: 'Trekking Pole', description: 'Tongkat bantu saat mendaki' },
            { id: 7, name: 'Sepatu Gunung', description: 'Sepatu untuk jalur pendakian' },
        ],
    });

    // ownerId 1 berarti milik Rentify (14 barang). Sisanya titipan Budi dan Sari (6 barang).
    const diterima = { status: 'AVAILABLE', receivedAt: new Date() };
    await prisma.item.createMany({
        data: [
            { id: 1, ownerId: 1, categoryId: 1, name: 'Tenda Dome Merah', description: 'Tenda dome merah abu-abu dengan teras kecil di bagian depan. Sudah termasuk pasak, tali, dan tas penyimpanan.', condition: 'Baik', pricePerDay: 45000, stock: 3, imageUrl: foto('tenda-dome-merah.jpg'), ...diterima },
            { id: 2, ownerId: 3, categoryId: 1, name: 'Tenda Dome Kuning', description: 'Tenda kuning dengan dinding jaring sehingga udara di dalamnya tidak pengap.', condition: 'Seperti baru', pricePerDay: 40000, stock: 1, imageUrl: foto('tenda-dome-kuning.jpg'), ...diterima },
            { id: 3, ownerId: 1, categoryId: 2, name: 'Carrier Arei Summit 60L', description: 'Carrier merah berkapasitas 60 liter dengan sabuk pinggang. Cocok untuk pendakian beberapa hari.', condition: 'Baik', pricePerDay: 30000, stock: 4, imageUrl: foto('carrier-summit-60l.jpg'), ...diterima },
            { id: 4, ownerId: 1, categoryId: 2, name: 'Carrier Arei Tengger 45L', description: 'Carrier biru kehijauan berkapasitas 45 liter. Pas untuk pendakian dua hari satu malam.', condition: 'Baik, ada goresan kecil', pricePerDay: 25000, stock: 2, imageUrl: foto('carrier-tengger-45l.jpg'), ...diterima },
            { id: 5, ownerId: 2, categoryId: 3, name: 'Sleeping Bag Polar Bulu', description: 'Sleeping bag Antarestar dengan lapisan dalam berbulu dan penutup kepala. Dicuci setiap selesai disewa.', condition: 'Baik', pricePerDay: 15000, stock: 2, imageUrl: foto('sleeping-bag-polar-bulu.webp'), ...diterima },
            { id: 6, ownerId: 1, categoryId: 3, name: 'Sleeping Bag Polar', description: 'Sleeping bag model amplop berbahan polar. Tersedia beberapa warna dan mudah digulung.', condition: 'Baik', pricePerDay: 12000, stock: 5, imageUrl: foto('sleeping-bag-polar.webp'), maintenanceStock: 1, ...diterima },
            { id: 7, ownerId: 1, categoryId: 4, name: 'Kompor Kembang', description: 'Kompor gas kecil dengan pelindung angin yang bisa dilipat. Gas tidak termasuk.', condition: 'Baik', pricePerDay: 10000, stock: 3, imageUrl: foto('kompor-kembang.webp'), ...diterima },
            { id: 8, ownerId: 1, categoryId: 5, name: 'Lampu Tenda Lipat', description: 'Lampu LED yang bisa dipendekkan saat disimpan dan digantung di dalam tenda.', condition: 'Seperti baru', pricePerDay: 8000, stock: 6, imageUrl: foto('lampu-tenda-lipat.webp'), ...diterima },
            { id: 9, ownerId: 1, categoryId: 6, name: 'Trekking Pole Biru', description: 'Sepasang trekking pole biru yang panjangnya bisa diatur.', condition: 'Baik', pricePerDay: 15000, stock: 5, imageUrl: foto('trekking-pole-biru.jpg'), ...diterima },
            { id: 10, ownerId: 1, categoryId: 5, name: 'Lampu Gantung Oranye', description: 'Lampu bundar kecil dengan pengait, mudah digantung di tenda atau tas.', condition: 'Pengait longgar, sedang diperbaiki', pricePerDay: 7000, stock: 1, imageUrl: foto('lampu-gantung-oranye.jpg'), maintenanceStock: 1, status: 'MAINTENANCE', receivedAt: new Date() },
            { id: 11, ownerId: 3, categoryId: 4, name: 'Paket Kompor dan Nesting', description: 'Satu paket berisi kompor, panci susun, wajan, mangkuk, dan sendok. Gas tidak termasuk.', condition: 'Baik', pricePerDay: 25000, stock: 2, imageUrl: foto('paket-kompor-nesting.jpg'), status: 'PENDING' },
            { id: 12, ownerId: 2, categoryId: 6, name: 'Trekking Pole Antarestar', description: 'Trekking pole hitam dengan tali pergelangan. Panjangnya bisa diatur.', condition: 'Seperti baru', pricePerDay: 12000, stock: 1, imageUrl: foto('trekking-pole-antarestar.jpg'), status: 'APPROVED' },
            { id: 13, ownerId: 3, categoryId: 1, name: 'Tenda Otomatis 2 in 1', description: 'Tenda biru putih dengan lapisan luar yang bisa dipakai terpisah sebagai peneduh.', condition: 'Baik', pricePerDay: 55000, stock: 1, imageUrl: foto('tenda-otomatis.jpg'), status: 'REJECTED', adminNotes: 'Foto yang dikirim masih gambar katalog. Mohon upload foto barang aslinya.' },
            { id: 14, ownerId: 1, categoryId: 2, name: 'Carrier Arei Toba 60L', description: 'Carrier hitam kuning berkapasitas 60 liter dengan sabuk pinggang.', condition: 'Seperti baru', pricePerDay: 30000, stock: 3, imageUrl: foto('carrier-toba-60l.jpg'), ...diterima },
            { id: 15, ownerId: 1, categoryId: 4, name: 'Kompor Portable Advance', description: 'Kompor satu tungku yang stabil untuk memasak di tempat datar. Gas tidak termasuk.', condition: 'Baik', pricePerDay: 15000, stock: 2, imageUrl: foto('kompor-portable.webp'), ...diterima },
            { id: 16, ownerId: 1, categoryId: 5, name: 'Lampu Tenda Senter', description: 'Lampu tenda yang juga bisa dipakai sebagai senter. Cahayanya putih atau kuning.', condition: 'Baik', pricePerDay: 10000, stock: 4, imageUrl: foto('lampu-tenda-senter.jpg'), ...diterima },
            { id: 17, ownerId: 1, categoryId: 7, name: 'Sepatu Gunung Cokelat', description: 'Sepatu gunung Arei berwarna cokelat hitam dengan sol bergerigi. Ukuran 42.', condition: 'Baik', pricePerDay: 35000, stock: 2, imageUrl: foto('sepatu-gunung-cokelat.jpg'), ...diterima },
            { id: 18, ownerId: 2, categoryId: 7, name: 'Sepatu Gunung Krem', description: 'Sepatu gunung krem dengan aksen merah muda dan sol tebal. Ukuran 38.', condition: 'Seperti baru', pricePerDay: 30000, stock: 1, imageUrl: foto('sepatu-gunung-krem.jpg'), ...diterima },
            { id: 19, ownerId: 1, categoryId: 6, name: 'Trekking Pole Merah', description: 'Satu batang trekking pole bermotif merah hitam dengan pegangan empuk.', condition: 'Baik', pricePerDay: 8000, stock: 4, imageUrl: foto('trekking-pole-merah.jpg'), ...diterima },
            { id: 20, ownerId: 1, categoryId: 1, name: 'Tenda Dome Hijau', description: 'Tenda hijau dengan teras lebar yang bisa dipakai untuk memasak atau menaruh barang.', condition: 'Baik', pricePerDay: 50000, stock: 2, imageUrl: foto('tenda-dome-hijau.jpg'), ...diterima },
        ],
    });

    // Setiap contoh booking: penyewa, tanggal, barang, jumlah unit per barang, dan statusnya.
    await contohBooking({ id: 1, userId: 3, mulai: hari(-10), selesai: hari(-8), itemIds: [1, 5], status: 'COMPLETED' });
    await contohBooking({ id: 2, userId: 2, mulai: hari(-4), selesai: hari(-1), itemIds: [4], status: 'ONGOING' }); // terlambat
    await contohBooking({ id: 3, userId: 3, mulai: hari(0), selesai: hari(2), itemIds: [3, 7], quantity: 2, status: 'CONFIRMED' });
    await contohBooking({ id: 4, userId: 2, mulai: hari(5), selesai: hari(7), itemIds: [2, 8], status: 'CONFIRMED' });
    await contohBooking({ id: 5, userId: 3, mulai: hari(10), selesai: hari(12), itemIds: [1], status: 'PENDING_PAYMENT' });

    console.log('Seed selesai');
}

async function contohBooking({ id, userId, mulai, selesai, itemIds, quantity = 1, status }) {
    const items = await prisma.item.findMany({ where: { id: { in: itemIds } } });
    const durationDays = hitungDurasi(mulai, selesai);
    const totalAmount = items.reduce((jumlah, item) => jumlah + Number(item.pricePerDay) * quantity, 0) * durationDays;
    const sudahDibayar = status !== 'PENDING_PAYMENT';
    await prisma.booking.create({
        data: {
            id,
            userId,
            startDate: new Date(mulai),
            endDate: new Date(selesai),
            durationDays,
            totalAmount,
            status,
            pickedUpAt: ['ONGOING', 'COMPLETED'].includes(status) ? new Date(mulai) : null,
            returnedAt: status === 'COMPLETED' ? new Date(selesai) : null,
            bookingItems: {
                create: items.map((item) => ({
                    itemId: item.id,
                    quantity,
                    pricePerDay: item.pricePerDay,
                    returnCondition: status === 'COMPLETED' ? 'Baik' : null,
                })),
            },
            payment: sudahDibayar ? { create: { amount: totalAmount, method: 'QRIS' } } : undefined,
        },
    });
}

try {
    await main();
} finally {
    await prisma.$disconnect();
}
