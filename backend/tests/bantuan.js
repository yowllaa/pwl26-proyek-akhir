// Membuat akun dan barang khusus untuk pengujian, lalu menghapusnya setelah selesai.
import jwt from 'jsonwebtoken';
import { prisma } from '../src/lib/prisma.js';
import { hapusFoto } from '../src/utils/foto.js';

const kode = `uji-${Date.now()}`;
const userIds = [];

export async function buatUser(nama, role = 'USER') {
    const user = await prisma.user.create({
        data: { name: nama, email: `${nama}-${kode}@uji.test`, password: 'tidak-dipakai', role },
    });
    userIds.push(user.id);
    const token = jwt.sign({ id: user.id, role }, process.env.JWT_SECRET);
    return { ...user, auth: `Bearer ${token}` };
}

export async function buatBarang(ownerId, isi = {}) {
    const kategori = await prisma.category.upsert({
        where: { name: 'Kategori Uji' },
        update: {},
        create: { name: 'Kategori Uji' },
    });
    return prisma.item.create({
        data: {
            ownerId, categoryId: kategori.id, name: 'Barang Uji', description: 'Barang untuk pengujian',
            condition: 'Baik', pricePerDay: 10000, imageUrl: '/gambar/kosong.svg', status: 'AVAILABLE', ...isi,
        },
    });
}

export async function bersihkan() {
    const booking = { userId: { in: userIds } };
    await prisma.payment.deleteMany({ where: { booking } });
    await prisma.bookingItem.deleteMany({ where: { booking } });
    await prisma.booking.deleteMany({ where: booking });
    const items = await prisma.item.findMany({ where: { ownerId: { in: userIds } } });
    for (const item of items) await hapusFoto(item.imageUrl);
    await prisma.item.deleteMany({ where: { ownerId: { in: userIds } } });
    await prisma.category.deleteMany({ where: { name: 'Kategori Uji' } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    await prisma.$disconnect();
}

// Tanggal sekian hari dari sekarang, bentuknya "YYYY-MM-DD".
export function hari(selisih) {
    return new Date(Date.now() + selisih * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
