import express from 'express';
import * as ctrl from '../controllers/category.controller.js';
import { butuhLogin, butuhRole } from '../middleware/auth.js';
import { cekId } from '../middleware/cekId.js';
import { validasi } from '../middleware/validasi.js';
import { skemaKategori } from '../validators/category.validator.js';

const router = express.Router();
router.param('id', cekId);

router.get('/', ctrl.daftar);
router.post('/', butuhLogin, butuhRole('ADMIN'), validasi(skemaKategori), ctrl.tambah);
router.put('/:id', butuhLogin, butuhRole('ADMIN'), validasi(skemaKategori), ctrl.ubah);
router.delete('/:id', butuhLogin, butuhRole('ADMIN'), ctrl.hapus);

export default router;
