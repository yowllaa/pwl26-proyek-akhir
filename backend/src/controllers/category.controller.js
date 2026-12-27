import * as service from '../services/category.service.js';

export async function daftar(req, res) {
    res.json({ data: await service.daftar() });
}

export async function tambah(req, res) {
    res.status(201).json({ data: await service.tambah(req.body) });
}

export async function ubah(req, res) {
    res.json({ data: await service.ubah(Number(req.params.id), req.body) });
}

export async function hapus(req, res) {
    await service.hapus(Number(req.params.id));
    res.status(204).end();
}
