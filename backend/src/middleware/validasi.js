import { AppError } from '../utils/AppError.js';

// Memeriksa req.body memakai skema Joi sebelum masuk ke controller.
export const validasi = (skema) => (req, res, next) => {
    const { error, value } = skema.validate(req.body ?? {}, {
        abortEarly: false, // laporkan semua kesalahan sekaligus
        errors: { wrap: { label: false } },
    });
    if (error) {
        const detail = {};
        for (const d of error.details) detail[d.path[0]] ??= d.message;
        const pesan = error.details.map((d) => d.message).join('; ');
        return next(new AppError(422, pesan, 'VALIDATION_ERROR', detail));
    }
    req.body = value;
    next();
};
