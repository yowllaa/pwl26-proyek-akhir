import express from 'express';
import * as ctrl from '../controllers/item.controller.js';
import { butuhLogin, butuhRole } from '../middleware/auth.js';
import { cekId } from '../middleware/cekId.js';
import { uploadFoto } from '../middleware/uploadFoto.js';
import { validasi } from '../middleware/validasi.js';
import { skemaBarang } from '../validators/item.validator.js';

const router = express.Router();
router.param('id', cekId);

// Publik
router.get('/', ctrl.katalog);
router.get('/:id', ctrl.detail);
router.get('/:id/availability', ctrl.ketersediaan);

// Pemilik barang
router.post('/', butuhLogin, butuhRole('USER'), uploadFoto, validasi(skemaBarang), ctrl.ajukan);
router.put('/:id', butuhLogin, butuhRole('USER'), uploadFoto, validasi(skemaBarang), ctrl.perbaiki);
router.patch('/:id/withdraw', butuhLogin, butuhRole('USER'), ctrl.tarik);

export default router;
