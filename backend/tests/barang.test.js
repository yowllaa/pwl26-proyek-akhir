// PENGUJIAN BARANG: upload foto, barang milik Admin, dan perubahan harga.
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { bersihkan, buatBarang, buatUser, hari } from './bantuan.js';

let admin, ani, kategoriId;
const foto = Buffer.from('isi foto pura-pura');

beforeAll(async () => {
    admin = await buatUser('admin', 'ADMIN');
    ani = await buatUser('ani');
    kategoriId = (await buatBarang(admin.id)).categoryId;
});
afterAll(bersihkan);

// Mengirim form berisi file. Kalau namaFile kosong, fotonya tidak ikut dikirim.
function kirim(user, method, alamat, { harga = 20000, stok = 1, dirawat, namaFile, isiFile = foto } = {}) {
    const req = request(app)[method](alamat).set('Authorization', user.auth)
        .field('name', 'Tenda Uji').field('categoryId', kategoriId).field('condition', 'Baik')
        .field('description', 'Tenda untuk pengujian').field('pricePerDay', harga).field('stock', stok);
    if (dirawat !== undefined) req.field('maintenanceStock', dirawat); // hanya ada di form ubah barang
    return namaFile ? req.attach('foto', isiFile, namaFile) : req;
}

describe('Upload foto', () => {
    it('foto dari User tersimpan dan bisa dibuka', async () => {
        const res = await kirim(ani, 'post', '/api/items', { namaFile: 'tenda.jpg' });
        expect(res.status).toBe(201);
        expect(res.body.data.status).toBe('PENDING');
        expect(res.body.data.imageUrl).toMatch(/^\/uploads\/.+\.jpg$/);
        expect((await request(app).get(res.body.data.imageUrl)).status).toBe(200);
    });
    it('menolak barang tanpa foto, file selain foto, dan foto lebih dari 5 MB', async () => {
        const tanpaFoto = await kirim(ani, 'post', '/api/items');
        const bukanFoto = await kirim(ani, 'post', '/api/items', { namaFile: 'virus.html' });
        const terlaluBesar = await kirim(ani, 'post', '/api/items', { namaFile: 'besar.png', isiFile: Buffer.alloc(6 * 1024 * 1024) });
        expect([tanpaFoto.status, bukanFoto.status, terlaluBesar.status]).toEqual([422, 422, 422]);
        expect(terlaluBesar.body.error.detail.foto).toBe('Ukuran foto maksimal 5 MB');
    });
});

describe('Barang milik Admin', () => {
    it('langsung tersedia tanpa proses peninjauan', async () => {
        const res = await kirim(admin, 'post', '/api/admin/items', { namaFile: 'tenda.png' });
        expect(res.status).toBe(201);
        expect(res.body.data.status).toBe('AVAILABLE');
    });
    it('User biasa tidak bisa menambah atau mengubah lewat rute Admin', async () => {
        const barang = await buatBarang(admin.id);
        const tambah = await kirim(ani, 'post', '/api/admin/items', { namaFile: 'tenda.png' });
        const ubah = await kirim(ani, 'put', `/api/admin/items/${barang.id}`);
        expect([tambah.status, ubah.status]).toEqual([403, 403]);
    });
    it('perubahan harga tidak mengubah booking yang sudah dibuat', async () => {
        const barang = await buatBarang(admin.id, { pricePerDay: 10000 });
        const booking = (await request(app).post('/api/bookings').set('Authorization', ani.auth)
            .send({ items: [{ itemId: barang.id, quantity: 1 }], startDate: hari(3), endDate: hari(4) })).body.data;

        const ubah = await kirim(admin, 'put', `/api/admin/items/${barang.id}`, { harga: 50000, dirawat: 0 });
        expect(Number(ubah.body.data.pricePerDay)).toBe(50000);
        expect(ubah.body.data.imageUrl).toBe(barang.imageUrl); // foto tetap kalau tidak diganti

        const sesudah = await request(app).get(`/api/bookings/${booking.id}`).set('Authorization', ani.auth);
        expect(Number(sesudah.body.data.totalAmount)).toBe(20000);
    });
    it('stok tidak bisa dikurangi di bawah jumlah yang sudah dibayar', async () => {
        const barang = await buatBarang(admin.id, { stock: 5 });
        const booking = (await request(app).post('/api/bookings').set('Authorization', ani.auth)
            .send({ items: [{ itemId: barang.id, quantity: 3 }], startDate: hari(3), endDate: hari(4) })).body.data;
        await request(app).post(`/api/bookings/${booking.id}/payment`).set('Authorization', ani.auth).send({ method: 'QRIS' });

        const ubah = (isi) => kirim(admin, 'put', `/api/admin/items/${barang.id}`, isi);
        expect((await ubah({ stok: 2, dirawat: 0 })).status).toBe(409);
        expect((await ubah({ stok: 5, dirawat: 3 })).status).toBe(409);
        expect((await ubah({ stok: 2, dirawat: 3 })).body.error.pesan).toBe('Unit dirawat tidak boleh melebihi jumlah stok');
        expect((await ubah({ stok: 4, dirawat: 1 })).body.data.stock).toBe(4);
    });
    it('barang titipan tidak bisa dihentikan oleh Admin, barang sendiri bisa', async () => {
        const hentikan = (id) => request(app).patch(`/api/admin/items/${id}/status`)
            .set('Authorization', admin.auth).send({ status: 'INACTIVE' });
        expect((await hentikan((await buatBarang(ani.id)).id)).status).toBe(409);
        expect((await hentikan((await buatBarang(admin.id)).id)).status).toBe(200);
    });
});
