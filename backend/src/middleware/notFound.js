import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
    next(new AppError(404, `Rute ${req.method} ${req.path} tidak ada`, 'ROUTE_NOT_FOUND'));
}
