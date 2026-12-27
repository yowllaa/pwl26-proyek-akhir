import express from 'express';
import * as ctrl from '../controllers/booking.controller.js';
import { butuhLogin, butuhRole } from '../middleware/auth.js';
import { cekId } from '../middleware/cekId.js';
import { validasi } from '../middleware/validasi.js';
import { skemaBayar, skemaBooking } from '../validators/booking.validator.js';

const router = express.Router();
router.param('id', cekId);
router.use(butuhLogin); // semua rute booking wajib login

router.post('/', butuhRole('USER'), validasi(skemaBooking), ctrl.buat);
router.get('/me', butuhRole('USER'), ctrl.milikSaya); // harus di atas '/:id'
router.get('/:id', ctrl.detail);
router.patch('/:id/cancel', butuhRole('USER'), ctrl.batal);
router.post('/:id/payment', butuhRole('USER'), validasi(skemaBayar), ctrl.bayar);

export default router;
