import express from 'express';
import * as booking from '../controllers/booking.controller.js';
import * as item from '../controllers/item.controller.js';
import * as user from '../controllers/user.controller.js';
import { butuhLogin, butuhRole } from '../middleware/auth.js';
import { cekId } from '../middleware/cekId.js';
import { uploadFoto } from '../middleware/uploadFoto.js';
import { validasi } from '../middleware/validasi.js';
import { skemaKembali } from '../validators/booking.validator.js';
import { skemaBarang, skemaStatus, skemaTerima, skemaTinjau, skemaUbahBarang } from '../validators/item.validator.js';
import { skemaRole } from '../validators/user.validator.js';

const router = express.Router();
router.param('id', cekId);
router.use(butuhLogin, butuhRole('ADMIN')); // satu baris ini menjaga semua rute di bawahnya

router.get('/users', user.daftar);
router.patch('/users/:id/role', validasi(skemaRole), user.ubahRole);

router.get('/items', item.semua);
router.post('/items', uploadFoto, validasi(skemaBarang), item.tambah);
router.put('/items/:id', uploadFoto, validasi(skemaUbahBarang), item.ubah);
router.patch('/items/:id/review', validasi(skemaTinjau), item.tinjau);
router.patch('/items/:id/receive', validasi(skemaTerima), item.terima);
router.patch('/items/:id/status', validasi(skemaStatus), item.ubahStatus);

router.get('/bookings', booking.semua);
router.patch('/bookings/:id/pickup', booking.ambil);
router.patch('/bookings/:id/return', validasi(skemaKembali), booking.kembali);

export default router;
