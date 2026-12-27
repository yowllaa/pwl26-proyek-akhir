import express from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { butuhLogin } from '../middleware/auth.js';
import { batasLogin } from '../middleware/batasLogin.js';
import { validasi } from '../middleware/validasi.js';
import { skemaDaftar, skemaLogin } from '../validators/auth.validator.js';

const router = express.Router();

router.post('/register', validasi(skemaDaftar), ctrl.register);
router.post('/login', batasLogin, validasi(skemaLogin), ctrl.login);
router.get('/me', butuhLogin, ctrl.profil);

export default router;
