import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

const kolomAman = { id: true, name: true, email: true, phone: true, role: true, createdAt: true };

export function daftar() {
    return prisma.user.findMany({ select: kolomAman, orderBy: { id: 'asc' } });
}

export async function ubahRole(id, role, idAdmin) {
    if (id === idAdmin) {
        throw new AppError(409, 'Kamu tidak bisa mengubah role milikmu sendiri', 'ROLE_SENDIRI');
    }
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new AppError(404, 'Pengguna tidak ditemukan', 'NOT_FOUND');
    return prisma.user.update({ where: { id }, data: { role }, select: kolomAman });
}
