import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';

// Autentikasi: "Siapa kamu?" Gagal berarti 401.
export function butuhLogin(req, res, next) {
    const header = req.headers.authorization; // "Bearer eyJhbGci..."
    if (!header?.startsWith('Bearer ')) {
        return next(new AppError(401, 'Silakan login terlebih dahulu', 'TOKEN_DIPERLUKAN'));
    }
    try {
        req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET); // { id, role, iat, exp }
        next();
    } catch (err) {
        next(new AppError(401, 'Sesi login sudah habis, silakan login lagi', 'TOKEN_TIDAK_VALID'));
    }
}

// Otorisasi: "Kamu boleh melakukan ini?" Gagal berarti 403.
export function butuhRole(...roleDiizinkan) {
    return (req, res, next) => {
        if (!roleDiizinkan.includes(req.user.role)) {
            return next(new AppError(403, 'Kamu tidak punya izin untuk aksi ini', 'DILARANG'));
        }
        next();
    };
}
