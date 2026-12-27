import { rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

// Mencegah orang menebak password berkali-kali: maksimal 20 percobaan gagal per 15 menit.
export const batasLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    handler: (req, res, next) =>
        next(new AppError(429, 'Terlalu banyak percobaan login, coba lagi 15 menit lagi', 'TERLALU_BANYAK')),
});
