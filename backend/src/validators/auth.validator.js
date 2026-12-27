import Joi from 'joi';
import { pesan } from './pesan.js';

// Kolom role sengaja tidak ada, jadi orang tidak bisa mendaftar sebagai Admin.
export const skemaDaftar = Joi.object({
    name: Joi.string().trim().min(3).max(100).required().label('Nama'),
    email: Joi.string().trim().lowercase().email({ tlds: false }).max(100).required().label('Email'),
    phone: Joi.string().trim().pattern(/^[0-9+\- ]{8,20}$/).allow('', null).label('Nomor telepon'),
    password: Joi.string().min(8).max(72).required().label('Password'),
}).messages(pesan);

export const skemaLogin = Joi.object({
    email: Joi.string().trim().lowercase().required().label('Email'),
    password: Joi.string().required().label('Password'),
}).messages(pesan);
