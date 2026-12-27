import * as service from '../services/user.service.js';

export async function daftar(req, res) {
    res.json({ data: await service.daftar() });
}

export async function ubahRole(req, res) {
    res.json({ data: await service.ubahRole(Number(req.params.id), req.body.role, req.user.id) });
}
