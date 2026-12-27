// Aturan ketersediaan stok. Dipakai saat melihat detail barang, booking, membayar, dan mengubah stok.
import { hariIni, keTeks, puncakTerpakai } from '../utils/tanggal.js';

// Hanya booking yang sudah dibayar yang mengunci stok.
export const STATUS_MENGUNCI = ['CONFIRMED', 'ONGOING'];

// Unit yang bisa disewakan = semua unit dikurangi unit yang sedang dirawat.
export function stokSiap(item) {
    return item.stock - item.maintenanceStock;
}

// Jadwal sewa satu barang mulai hari ini. "db" bisa prisma biasa atau tx di dalam transaksi.
export async function cariJadwal(db, itemId) {
    const data = await db.bookingItem.findMany({
        where: {
            itemId,
            booking: { status: { in: STATUS_MENGUNCI }, endDate: { gte: new Date(hariIni()) } },
        },
        select: { quantity: true, booking: { select: { startDate: true, endDate: true } } },
        orderBy: { booking: { startDate: 'asc' } },
    });
    return data.map(({ quantity, booking }) => ({
        quantity,
        startDate: keTeks(booking.startDate),
        endDate: keTeks(booking.endDate),
    }));
}

// Sisa unit yang masih bisa disewa pada rentang tanggal itu.
export async function hitungSisa(db, item, startDate, endDate) {
    const jadwal = await cariJadwal(db, item.id);
    return Math.max(0, stokSiap(item) - puncakTerpakai(jadwal, startDate, endDate));
}
