import * as service from '../services/auth.service.js';

export async function register(req, res) {
    res.status(201).json({ data: await service.register(req.body) });
}

export async function login(req, res) {
    res.json({ data: await service.login(req.body) });
}

export async function profil(req, res) {
    res.json({ data: await service.profil(req.user.id) });
}
