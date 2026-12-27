import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

export function daftar() {
    return prisma.category.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { items: true } } }, // jumlah barang di tiap kategori
    });
}

export async function tambah({ name, description }) {
    await pastikanNamaBelumDipakai(name);
    return prisma.category.create({ data: { name, description: description || null } });
}

export async function ubah(id, { name, description }) {
    await cari(id);
    await pastikanNamaBelumDipakai(name, id);
    return prisma.category.update({ where: { id }, data: { name, description: description || null } });
}

export async function hapus(id) {
    await cari(id);
    const dipakai = await prisma.item.count({ where: { categoryId: id } });
    if (dipakai > 0) {
        throw new AppError(409, `Kategori masih dipakai oleh ${dipakai} barang`, 'KATEGORI_DIPAKAI');
    }
    await prisma.category.delete({ where: { id } });
}

async function cari(id) {
    const kategori = await prisma.category.findUnique({ where: { id } });
    if (!kategori) throw new AppError(404, 'Kategori tidak ditemukan', 'NOT_FOUND');
    return kategori;
}

async function pastikanNamaBelumDipakai(name, idSendiri) {
    const sama = await prisma.category.findUnique({ where: { name } });
    if (sama && sama.id !== idSendiri) {
        throw new AppError(409, 'Nama kategori sudah ada', 'KATEGORI_DUPLIKAT', { name: 'Nama kategori sudah ada' });
    }
}
