import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

// Kolom yang boleh dikirim ke front end. Password tidak ikut.
const kolomAman = { id: true, name: true, email: true, phone: true, role: true };

export async function register({ name, email, phone, password }) {
    const sudahAda = await prisma.user.findUnique({ where: { email } });
    if (sudahAda) {
        throw new AppError(409, 'Email sudah terdaftar', 'EMAIL_DUPLIKAT', { email: 'Email sudah terdaftar' });
    }
    const hash = await bcrypt.hash(password, 10);
    return prisma.user.create({
        data: { name, email, phone: phone || null, password: hash },
        select: kolomAman,
    });
}

export async function login({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });
    const cocok = user && (await bcrypt.compare(password, user.password));
    if (!cocok) {
        // Pesannya sengaja sama, supaya orang tidak bisa menebak email mana yang terdaftar.
        throw new AppError(401, 'Email atau password salah', 'LOGIN_GAGAL');
    }
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '2h' });
    return { token, user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } };
}

export async function profil(id) {
    const user = await prisma.user.findUnique({ where: { id }, select: kolomAman });
    if (!user) throw new AppError(401, 'Akun tidak ditemukan', 'TOKEN_TIDAK_VALID');
    return user;
}
