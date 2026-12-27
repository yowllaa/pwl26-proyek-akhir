import * as service from '../services/booking.service.js';

// Penyewa
export async function buat(req, res) {
    res.status(201).json({ data: await service.buat(req.user.id, req.body) });
}

export async function milikSaya(req, res) {
    res.json({ data: await service.milikSaya(req.user.id) });
}

export async function detail(req, res) {
    res.json({ data: await service.detail(Number(req.params.id), req.user) });
}

export async function batal(req, res) {
    res.json({ data: await service.batal(Number(req.params.id), req.user.id) });
}

export async function bayar(req, res) {
    res.status(201).json({ data: await service.bayar(Number(req.params.id), req.user.id, req.body.method) });
}

// Admin
export async function semua(req, res) {
    res.json({ data: await service.semua(req.query) });
}

export async function ambil(req, res) {
    res.json({ data: await service.ambil(Number(req.params.id)) });
}

export async function kembali(req, res) {
    res.json({ data: await service.kembali(Number(req.params.id), req.body) });
}
