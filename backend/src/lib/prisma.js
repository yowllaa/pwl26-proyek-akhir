// Satu koneksi Prisma yang dipakai bersama oleh semua service.
import './cekEnv.js';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../../generated/prisma/client.ts';

// MySQL 8 yang memakai password meminta izin ini supaya password bisa dikirim dalam bentuk terenkripsi.
const alamat = new URL(process.env.DATABASE_URL);
alamat.searchParams.set('allowPublicKeyRetrieval', 'true');

const adapter = new PrismaMariaDb(alamat.toString());

export const prisma = new PrismaClient({ adapter });
