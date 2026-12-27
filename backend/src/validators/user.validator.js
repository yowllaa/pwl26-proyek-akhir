import Joi from 'joi';
import { pesan } from './pesan.js';

export const skemaRole = Joi.object({
    role: Joi.string().valid('ADMIN', 'USER').required().label('Role'),
}).messages(pesan);
