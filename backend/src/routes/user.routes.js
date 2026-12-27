import express from 'express';
import * as ctrl from '../controllers/item.controller.js';
import { butuhLogin, butuhRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/me/items', butuhLogin, butuhRole('USER'), ctrl.barangSaya);

export default router;
