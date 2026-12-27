import * as service from '../services/item.service.js';

// Publik
export async function katalog(req, res) {
    res.json(await service.katalog(req.query)); // sudah berisi { data, meta }
}

export async function detail(req, res) {
    res.json({ data: await service.detail(Number(req.params.id)) });
}

export async function ketersediaan(req, res) {
    res.json({ data: await service.ketersediaan(Number(req.params.id), req.query) });
}

// Pemilik
export async function barangSaya(req, res) {
    res.json({ data: await service.barangSaya(req.user.id) });
}

export async function ajukan(req, res) {
    res.status(201).json({ data: await service.ajukan(req.user.id, req.body, req.file) });
}

export async function perbaiki(req, res) {
    res.json({ data: await service.perbaiki(Number(req.params.id), req.user.id, req.body, req.file) });
}

export async function tarik(req, res) {
    res.json({ data: await service.tarik(Number(req.params.id), req.user.id) });
}

// Admin
export async function semua(req, res) {
    res.json({ data: await service.semua(req.query) });
}

export async function tambah(req, res) {
    res.status(201).json({ data: await service.tambah(req.user.id, req.body, req.file) });
}

export async function ubah(req, res) {
    res.json({ data: await service.ubah(Number(req.params.id), req.body, req.file) });
}

export async function tinjau(req, res) {
    res.json({ data: await service.tinjau(Number(req.params.id), req.body) });
}

export async function terima(req, res) {
    res.json({ data: await service.terima(Number(req.params.id), req.body) });
}

export async function ubahStatus(req, res) {
    res.json({ data: await service.ubahStatus(Number(req.params.id), req.body.status) });
}
