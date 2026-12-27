import { AppError } from '../utils/AppError.js';

// Dipasang lewat router.param('id', cekId): menolak alamat seperti /items/abc.
export function cekId(req, res, next, id) {
    if (!/^\d{1,9}$/.test(id)) {
        return next(new AppError(404, 'Data tidak ditemukan', 'NOT_FOUND'));
    }
    next();
}
