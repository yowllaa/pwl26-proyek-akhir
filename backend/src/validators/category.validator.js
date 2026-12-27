import Joi from 'joi';
import { pesan } from './pesan.js';

export const skemaKategori = Joi.object({
    name: Joi.string().trim().min(3).max(50).required().label('Nama kategori'),
    description: Joi.string().trim().max(200).allow('', null).label('Deskripsi'),
}).messages(pesan);
