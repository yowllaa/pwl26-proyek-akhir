import Joi from 'joi';
import { pesan } from './pesan.js';

// Tanggal harus "YYYY-MM-DD" dan benar-benar ada di kalender (31 Februari ditolak).
const tanggal = Joi.string().required().custom((nilai, bantu) => {
    const d = new Date(nilai);
    const benar = /^\d{4}-\d{2}-\d{2}$/.test(nilai) && !isNaN(d) && d.toISOString().startsWith(nilai);
    return benar ? nilai : bantu.error('string.pattern.base');
});

export const skemaBooking = Joi.object({
    startDate: tanggal.label('Tanggal mulai'),
    endDate: tanggal.label('Tanggal selesai'),
    items: Joi.array().min(1).max(10).unique('itemId').required().label('Daftar barang').items(
        Joi.object({
            itemId: Joi.number().integer().required().label('Barang'),
            quantity: Joi.number().integer().min(1).max(100).required().label('Jumlah unit'),
        }),
    ),
}).messages(pesan);

export const skemaBayar = Joi.object({
    method: Joi.string().valid('Transfer Bank', 'E-Wallet', 'QRIS').required().label('Metode pembayaran'),
}).messages(pesan);

export const skemaKembali = Joi.object({
    items: Joi.array().min(1).required().label('Daftar barang').items(
        Joi.object({
            itemId: Joi.number().integer().required(),
            damagedQuantity: Joi.number().integer().min(0).max(100).required().label('Unit rusak'),
            condition: Joi.string().trim().min(3).max(200).required().label('Kondisi barang'),
        }),
    ),
}).messages(pesan);
