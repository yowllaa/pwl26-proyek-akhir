import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';
import { hariIni, hitungDurasi, keTeks } from '../utils/tanggal.js';
import { hitungSisa, stokSiap } from './jadwal.service.js';

const MAKS_HARI = 30;

// Data yang selalu ikut ditampilkan bersama booking.
const relasi = {
    user: { select: { id: true, name: true, email: true, phone: true } },
    bookingItems: {
        include: { item: { select: { id: true, name: true, imageUrl: true, status: true, stock: true, maintenanceStock: true } } },
    },
    payment: true,
};

// Merapikan tanggal dan menambah tanda terlambat sebelum dikirim ke front end.
function rapikan(booking) {
    const endDate = keTeks(booking.endDate);
    return {
        ...booking,
        startDate: keTeks(booking.startDate),
        endDate,
        late: booking.status === 'ONGOING' && endDate < hariIni(),
    };
}

// ---------- PENYEWA ----------

// TRANSAKSI 1: mengisi tabel bookings dan booking_items sekaligus.
export async function buat(userId, { startDate, endDate, items: pesanan }) {
    if (startDate < hariIni()) {
        throw new AppError(422, 'Tanggal mulai sudah lewat', 'VALIDATION_ERROR', { startDate: 'Tanggal mulai sudah lewat' });
    }
    if (endDate < startDate) {
        throw new AppError(422, 'Tanggal selesai harus setelah tanggal mulai', 'VALIDATION_ERROR', {
            endDate: 'Tanggal selesai harus setelah tanggal mulai',
        });
    }
    const durationDays = hitungDurasi(startDate, endDate);
    if (durationDays > MAKS_HARI) {
        throw new AppError(422, `Lama sewa maksimal ${MAKS_HARI} hari`, 'VALIDATION_ERROR', {
            endDate: `Lama sewa maksimal ${MAKS_HARI} hari`,
        });
    }

    const itemIds = pesanan.map((p) => p.itemId);
    const booking = await prisma.$transaction(async (tx) => {
        const items = await tx.item.findMany({ where: { id: { in: itemIds }, status: 'AVAILABLE' } });
        if (items.length !== itemIds.length) {
            throw new AppError(409, 'Ada barang di keranjang yang sudah tidak tersedia', 'BARANG_TIDAK_TERSEDIA');
        }
        if (items.some((item) => item.ownerId === userId)) {
            throw new AppError(409, 'Kamu tidak bisa menyewa barang milikmu sendiri', 'BARANG_SENDIRI');
        }

        const isiBooking = []; // calon baris untuk tabel booking_items
        const kurang = [];
        for (const item of items) {
            const { quantity } = pesanan.find((p) => p.itemId === item.id);
            const sisa = await hitungSisa(tx, item, startDate, endDate);
            if (sisa < quantity) kurang.push(`${item.name} (sisa ${sisa})`);
            isiBooking.push({ itemId: item.id, quantity, pricePerDay: item.pricePerDay });
        }
        if (kurang.length > 0) {
            throw new AppError(409, `Stok tidak cukup di tanggal itu: ${kurang.join(', ')}`, 'STOK_TIDAK_CUKUP');
        }

        const hargaPerHari = isiBooking.reduce((jumlah, b) => jumlah + Number(b.pricePerDay) * b.quantity, 0);
        const baru = await tx.booking.create({
            data: {
                userId,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                durationDays,
                totalAmount: hargaPerHari * durationDays,
            },
        });
        await tx.bookingItem.createMany({
            data: isiBooking.map((b) => ({ ...b, bookingId: baru.id })),
        });
        return tx.booking.findUnique({ where: { id: baru.id }, include: relasi });
    });
    return rapikan(booking);
}

export async function milikSaya(userId) {
    const data = await prisma.booking.findMany({ where: { userId }, include: relasi, orderBy: { id: 'desc' } });
    return data.map(rapikan);
}

export async function detail(id, user) {
    const booking = await cari(id);
    if (booking.userId !== user.id && user.role !== 'ADMIN') {
        throw new AppError(403, 'Ini bukan booking milikmu', 'DILARANG');
    }
    return rapikan(booking);
}

export async function batal(id, userId) {
    await cariMilikSendiri(id, userId);
    // Status dicek dan diubah dalam satu perintah, jadi booking yang baru saja dibayar tidak ikut batal.
    const { count } = await prisma.booking.updateMany({
        where: { id, status: 'PENDING_PAYMENT' },
        data: { status: 'CANCELLED' },
    });
    if (count === 0) {
        throw new AppError(409, 'Hanya booking yang belum dibayar yang bisa dibatalkan', 'STATUS_TIDAK_SESUAI');
    }
    return rapikan(await cari(id));
}

// TRANSAKSI 2: mengecek stok lagi, mencatat payments, dan mengubah bookings.
export async function bayar(id, userId, method) {
    const milik = await cariMilikSendiri(id, userId);
    const itemIds = milik.bookingItems.map((b) => b.itemId);

    const hasil = await prisma.$transaction(async (tx) => {
        // FOR UPDATE mengunci baris booking dan barangnya. Kalau dua orang membayar barang
        // yang sama pada detik yang sama, orang kedua harus menunggu orang pertama selesai.
        await tx.$queryRaw`SELECT id FROM bookings WHERE id = ${id} FOR UPDATE`;
        for (const itemId of itemIds.sort((a, b) => a - b)) {
            await tx.$queryRaw`SELECT id FROM items WHERE id = ${itemId} FOR UPDATE`;
        }

        const booking = await tx.booking.findUnique({
            where: { id },
            include: { bookingItems: { include: { item: true } } },
        });
        if (booking.status !== 'PENDING_PAYMENT') {
            throw new AppError(409, 'Booking ini sudah dibayar atau dibatalkan', 'STATUS_TIDAK_SESUAI');
        }

        const mulai = keTeks(booking.startDate);
        let bisaDibayar = mulai >= hariIni();
        for (const b of booking.bookingItems) {
            const sisa = await hitungSisa(tx, b.item, mulai, keTeks(booking.endDate));
            if (b.item.status !== 'AVAILABLE' || sisa < b.quantity) bisaDibayar = false;
        }
        if (!bisaDibayar) {
            // Booking lama dibatalkan otomatis supaya tidak menggantung di riwayat.
            await tx.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
            return 'BATAL';
        }

        await tx.payment.create({ data: { bookingId: id, amount: booking.totalAmount, method } });
        await tx.booking.update({ where: { id }, data: { status: 'CONFIRMED' } });
        return 'BERHASIL';
    });

    // Error dilempar di luar transaksi, karena error di dalamnya akan membatalkan perubahan status tadi.
    if (hasil === 'BATAL') {
        throw new AppError(
            409,
            'Pembayaran gagal karena stok di tanggal itu sudah tidak cukup. Booking ini dibatalkan otomatis.',
            'STOK_TIDAK_CUKUP',
        );
    }
    return rapikan(await cari(id));
}

// ---------- ADMIN ----------

export async function semua({ status }) {
    const daftarStatus = ['PENDING_PAYMENT', 'CONFIRMED', 'ONGOING', 'COMPLETED', 'CANCELLED'];
    const data = await prisma.booking.findMany({
        where: daftarStatus.includes(status) ? { status } : {},
        include: relasi,
        orderBy: { id: 'desc' },
    });
    return data.map(rapikan);
}

export async function ambil(id) {
    const booking = await cari(id);
    if (booking.status !== 'CONFIRMED') {
        throw new AppError(409, 'Hanya booking yang sudah dibayar yang bisa diambil', 'STATUS_TIDAK_SESUAI');
    }
    if (keTeks(booking.startDate) > hariIni()) {
        throw new AppError(409, `Barang baru bisa diambil mulai ${keTeks(booking.startDate)}`, 'BELUM_WAKTUNYA');
    }
    // Unitnya bisa saja sedang dirawat atau belum dikembalikan penyewa sebelumnya.
    const belumSiap = [];
    for (const { itemId, quantity, item } of booking.bookingItems) {
        const dibawa = await prisma.bookingItem.aggregate({
            where: { itemId, booking: { status: 'ONGOING' } },
            _sum: { quantity: true },
        });
        const unitDiGudang = stokSiap(item) - (dibawa._sum.quantity ?? 0);
        if (unitDiGudang < quantity) belumSiap.push(item.name);
    }
    if (belumSiap.length > 0) {
        throw new AppError(409, `Barang belum siap diserahkan: ${belumSiap.join(', ')}`, 'BARANG_BELUM_SIAP');
    }
    await prisma.booking.update({ where: { id }, data: { status: 'ONGOING', pickedUpAt: new Date() } });
    return rapikan(await cari(id));
}

// TRANSAKSI 3: mengubah bookings, booking_items, dan items sekaligus.
export async function kembali(id, { items }) {
    const booking = await cari(id);
    if (booking.status !== 'ONGOING') {
        throw new AppError(409, 'Booking ini tidak sedang berjalan', 'STATUS_TIDAK_SESUAI');
    }
    const lengkap = booking.bookingItems.every((b) => items.some((i) => i.itemId === b.itemId));
    if (!lengkap || items.length !== booking.bookingItems.length) {
        throw new AppError(422, 'Kondisi semua barang harus dicatat', 'VALIDATION_ERROR');
    }
    const berlebihan = booking.bookingItems.some((b) => items.find((i) => i.itemId === b.itemId).damagedQuantity > b.quantity);
    if (berlebihan) {
        throw new AppError(422, 'Unit rusak tidak boleh melebihi unit yang disewa', 'VALIDATION_ERROR');
    }

    await prisma.$transaction(async (tx) => {
        for (const { itemId, condition, damagedQuantity } of items) {
            await tx.bookingItem.update({
                where: { bookingId_itemId: { bookingId: id, itemId } },
                data: { returnCondition: condition },
            });
            if (damagedQuantity === 0) continue;

            // Unit rusak dipindahkan ke perawatan. Unit lainnya tetap bisa disewa.
            const item = await tx.item.update({
                where: { id: itemId },
                data: { maintenanceStock: { increment: damagedQuantity } },
            });
            if (stokSiap(item) <= 0) {
                await tx.item.update({
                    where: { id: itemId },
                    data: { status: 'MAINTENANCE', maintenanceStock: item.stock, condition: condition.slice(0, 100) },
                });
            }
        }
        await tx.booking.update({ where: { id }, data: { status: 'COMPLETED', returnedAt: new Date() } });
    });
    return rapikan(await cari(id));
}

// ---------- FUNGSI BANTU ----------

async function cari(id) {
    const booking = await prisma.booking.findUnique({ where: { id }, include: relasi });
    if (!booking) throw new AppError(404, 'Booking tidak ditemukan', 'NOT_FOUND');
    return booking;
}

async function cariMilikSendiri(id, userId) {
    const booking = await cari(id);
    if (booking.userId !== userId) throw new AppError(403, 'Ini bukan booking milikmu', 'DILARANG');
    return booking;
}
