// UJI REGRESI KEAMANAN: memastikan penjaga akses tidak hilang saat kode diubah.
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { bersihkan, buatBarang, buatUser, hari } from './bantuan.js';

let ani, bayu, booking, barang;

beforeAll(async () => {
    ani = await buatUser('ani');
    bayu = await buatUser('bayu');
    const pemilik = await buatUser('pemilik');
    barang = await buatBarang(pemilik.id);
    const res = await request(app).post('/api/bookings').set('Authorization', ani.auth)
        .send({ startDate: hari(3), endDate: hari(4), items: [{ itemId: barang.id, quantity: 1 }] });
    booking = res.body.data;
});
afterAll(bersihkan);

describe('Hak akses', () => {
    it('tanpa token ditolak dengan 401', async () => {
        const res = await request(app).get('/api/admin/items');
        expect(res.status).toBe(401);
    });
    it('token palsu ditolak dengan 401', async () => {
        const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer token.palsu.sekali');
        expect(res.status).toBe(401);
    });
    it('User biasa tidak bisa membuka halaman Admin', async () => {
        const res = await request(app).get('/api/admin/users').set('Authorization', ani.auth);
        expect(res.status).toBe(403);
    });
    it('User lain tidak bisa melihat booking yang bukan miliknya', async () => {
        const res = await request(app).get(`/api/bookings/${booking.id}`).set('Authorization', bayu.auth);
        expect(res.status).toBe(403);
    });
    it('User lain tidak bisa membayar atau membatalkan booking yang bukan miliknya', async () => {
        const bayar = await request(app).post(`/api/bookings/${booking.id}/payment`)
            .set('Authorization', bayu.auth).send({ method: 'QRIS' });
        const batal = await request(app).patch(`/api/bookings/${booking.id}/cancel`).set('Authorization', bayu.auth);
        expect([bayar.status, batal.status]).toEqual([403, 403]);
    });
    it('User tidak bisa menarik barang milik orang lain', async () => {
        const res = await request(app).patch(`/api/items/${barang.id}/withdraw`).set('Authorization', bayu.auth);
        expect(res.status).toBe(403);
    });
});

describe('Data masukan', () => {
    it('mendaftar sambil menyelipkan role ADMIN ditolak', async () => {
        const res = await request(app).post('/api/auth/register')
            .send({ name: 'Penyusup', email: 'penyusup@uji.test', password: 'rahasia123', role: 'ADMIN' });
        expect(res.status).toBe(422);
    });
    it('data pemilik di katalog tidak memuat email atau telepon', async () => {
        const res = await request(app).get(`/api/items/${barang.id}`);
        expect(res.body.data.owner).not.toHaveProperty('email');
        expect(res.body.data.owner).not.toHaveProperty('phone');
    });
});
