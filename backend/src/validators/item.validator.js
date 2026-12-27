import Joi from 'joi';
import { pesan } from './pesan.js';

// Dipakai User saat menitipkan barang dan Admin saat menambah atau mengubah barang.
// Fotonya diperiksa terpisah di middleware/uploadFoto.js.
export const skemaBarang = Joi.object({
    name: Joi.string().trim().min(3).max(100).required().label('Nama barang'),
    categoryId: Joi.number().integer().required().label('Kategori'),
    description: Joi.string().trim().min(10).max(1000).required().label('Deskripsi'),
    condition: Joi.string().trim().min(3).max(100).required().label('Kondisi'),
    pricePerDay: Joi.number().integer().min(1000).max(10000000).required().label('Harga per hari'),
    stock: Joi.number().integer().min(1).max(100).required().label('Jumlah stok'),
}).messages(pesan);

// Saat mengubah barang, Admin juga mengisi berapa unit yang sedang dirawat.
export const skemaUbahBarang = skemaBarang.keys({
    maintenanceStock: Joi.number().integer().min(0).max(Joi.ref('stock')).required().label('Unit dirawat')
        .messages({ 'number.max': 'Unit dirawat tidak boleh melebihi jumlah stok' }),
});

// Alasan wajib diisi kalau Admin menolak.
const alasan = (kolom) =>
    Joi.string().trim().max(500).label('Alasan')
        .when(kolom, { is: false, then: Joi.required(), otherwise: Joi.string().trim().max(500).allow('', null) });

export const skemaTinjau = Joi.object({
    approved: Joi.boolean().required().label('Keputusan'),
    adminNotes: alasan('approved'),
}).messages(pesan);

export const skemaTerima = Joi.object({
    accepted: Joi.boolean().required().label('Keputusan'),
    condition: Joi.string().trim().min(3).max(100).label('Kondisi'),
    stock: Joi.number().integer().min(1).max(100).label('Jumlah unit'),
    adminNotes: alasan('accepted'),
}).messages(pesan);

export const skemaStatus = Joi.object({
    status: Joi.string().valid('AVAILABLE', 'MAINTENANCE', 'INACTIVE').required().label('Status'),
}).messages(pesan);
