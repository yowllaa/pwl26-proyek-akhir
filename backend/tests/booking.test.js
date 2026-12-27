// PENGUJIAN ATURAN SEWA: dari booking sampai barang dikembalikan, memakai database.
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { hariIni } from '../src/utils/tanggal.js';
import { bersihkan, buatBarang, buatUser, hari } from './bantuan.js';

let ani, bayu, pemilik, admin;

beforeAll(async () => {
    [ani, bayu, pemilik] = [await buatUser('ani'), await buatUser('bayu'), await buatUser('pemilik')];
    admin = await buatUser('admin', 'ADMIN');
});
afterAll(bersihkan);

const pesan = (user, itemIds, startDate, endDate, quantity = 1) =>
    request(app).post('/api/bookings').set('Authorization', user.auth)
        .send({ items: itemIds.map((itemId) => ({ itemId, quantity })), startDate, endDate });
const bayar = (user, id) =>
    request(app).post(`/api/bookings/${id}/payment`).set('Authorization', user.auth).send({ method: 'QRIS' });
const status = async (user, id) =>
    (await request(app).get(`/api/bookings/${id}`).set('Authorization', user.auth)).body.data.status;

describe('Membuat booking', () => {
    it('menghitung total dari semua barang dikali lama sewa', async () => {
        const a = await buatBarang(pemilik.id, { pricePerDay: 20000 });
        const b = await buatBarang(pemilik.id, { pricePerDay: 5000 });
        const res = await pesan(ani, [a.id, b.id], hari(3), hari(5));
        expect(res.status).toBe(201);
        expect(res.body.data.durationDays).toBe(3);
        expect(Number(res.body.data.totalAmount)).toBe(75000);
        expect(res.body.data.bookingItems).toHaveLength(2);
    });
    it('menolak barang milik sendiri, tanggal lewat, dan tanggal terbalik', async () => {
        const barang = await buatBarang(ani.id);
        expect((await pesan(ani, [barang.id], hari(3), hari(4))).status).toBe(409);
        expect((await pesan(bayu, [barang.id], hari(-3), hari(4))).status).toBe(422);
        expect((await pesan(bayu, [barang.id], hari(4), hari(3))).status).toBe(422);
    });
    it('menolak barang yang belum diterima Admin', async () => {
        const barang = await buatBarang(pemilik.id, { status: 'APPROVED' });
        expect((await pesan(ani, [barang.id], hari(3), hari(4))).status).toBe(409);
    });
});

describe('Membayar', () => {
    it('stok terkunci setelah dibayar', async () => {
        const barang = await buatBarang(pemilik.id);
        const satu = await pesan(ani, [barang.id], hari(3), hari(5));
        expect((await bayar(ani, satu.body.data.id)).status).toBe(201);
        expect((await pesan(bayu, [barang.id], hari(5), hari(6))).status).toBe(409); // tepat di hari kembali
        expect((await pesan(bayu, [barang.id], hari(6), hari(7))).status).toBe(201);
    });
    it('dua orang membayar bersamaan: satu berhasil, satu lagi dibatalkan otomatis', async () => {
        const barang = await buatBarang(pemilik.id);
        const milikAni = (await pesan(ani, [barang.id], hari(3), hari(5))).body.data.id;
        const milikBayu = (await pesan(bayu, [barang.id], hari(4), hari(6))).body.data.id;
        const hasil = await Promise.all([bayar(ani, milikAni), bayar(bayu, milikBayu)]);
        expect(hasil.map((r) => r.status).sort()).toEqual([201, 409]);
        const akhir = [await status(ani, milikAni), await status(bayu, milikBayu)];
        expect(akhir.sort()).toEqual(['CANCELLED', 'CONFIRMED']);
    });
    it('booking yang sama tidak bisa dibayar dua kali', async () => {
        const barang = await buatBarang(pemilik.id);
        const { id } = (await pesan(ani, [barang.id], hari(3), hari(5))).body.data;
        const hasil = await Promise.all([bayar(ani, id), bayar(ani, id)]);
        expect(hasil.map((r) => r.status).sort()).toEqual([201, 409]);
        expect(await status(ani, id)).toBe('CONFIRMED');
    });
});

describe('Pengambilan dan pengembalian', () => {
    it('barang rusak masuk perawatan dan booking selesai', async () => {
        const barang = await buatBarang(pemilik.id);
        const { id } = (await pesan(ani, [barang.id], hariIni(), hari(2))).body.data;
        await bayar(ani, id);

        const ambil = await request(app).patch(`/api/admin/bookings/${id}/pickup`).set('Authorization', admin.auth);
        expect(ambil.body.data.status).toBe('ONGOING');

        const kembali = await request(app).patch(`/api/admin/bookings/${id}/return`).set('Authorization', admin.auth)
            .send({ items: [{ itemId: barang.id, damagedQuantity: 1, condition: 'Rangka patah' }] });
        expect(kembali.body.data.status).toBe('COMPLETED');
        expect(kembali.body.data.bookingItems[0].returnCondition).toBe('Rangka patah');
        expect(kembali.body.data.bookingItems[0].item.status).toBe('MAINTENANCE');
    });
});

describe('Stok lebih dari satu unit', () => {
    const sisa = async (id, mulai, selesai) =>
        (await request(app).get(`/api/items/${id}/availability?startDate=${mulai}&endDate=${selesai}`)).body.data.remaining;

    it('total dikali jumlah unit, dan sisa stok berkurang setelah dibayar', async () => {
        const barang = await buatBarang(pemilik.id, { stock: 5, pricePerDay: 10000 });
        const res = await pesan(ani, [barang.id], hari(3), hari(4), 3);
        expect(Number(res.body.data.totalAmount)).toBe(60000); // 10.000 x 3 unit x 2 hari
        expect(await sisa(barang.id, hari(3), hari(4))).toBe(5); // belum dibayar, stok belum berkurang
        await bayar(ani, res.body.data.id);
        expect(await sisa(barang.id, hari(3), hari(4))).toBe(2);
        expect((await pesan(bayu, [barang.id], hari(4), hari(5), 3)).status).toBe(409);
        expect((await pesan(bayu, [barang.id], hari(4), hari(5), 2)).status).toBe(201);
    });
    it('dua orang bersamaan memesan melebihi stok: hanya satu yang berhasil', async () => {
        const barang = await buatBarang(pemilik.id, { stock: 3 });
        const milikAni = (await pesan(ani, [barang.id], hari(3), hari(5), 2)).body.data.id;
        const milikBayu = (await pesan(bayu, [barang.id], hari(4), hari(6), 2)).body.data.id;
        const hasil = await Promise.all([bayar(ani, milikAni), bayar(bayu, milikBayu)]);
        expect(hasil.map((r) => r.status).sort()).toEqual([201, 409]);
    });
    it('hanya unit yang rusak yang masuk perawatan', async () => {
        const barang = await buatBarang(pemilik.id, { stock: 3 });
        const { id } = (await pesan(ani, [barang.id], hariIni(), hari(2), 2)).body.data;
        await bayar(ani, id);
        await request(app).patch(`/api/admin/bookings/${id}/pickup`).set('Authorization', admin.auth);
        const kembali = (jumlah) => request(app).patch(`/api/admin/bookings/${id}/return`).set('Authorization', admin.auth)
            .send({ items: [{ itemId: barang.id, damagedQuantity: jumlah, condition: 'Satu ritsleting rusak' }] });

        expect((await kembali(3)).status).toBe(422); // yang disewa hanya 2 unit
        const { item } = (await kembali(1)).body.data.bookingItems[0];
        expect([item.status, item.maintenanceStock]).toEqual(['AVAILABLE', 1]);
        expect(await sisa(barang.id, hari(3), hari(4))).toBe(2);
    });
});
