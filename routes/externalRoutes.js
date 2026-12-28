import { Router } from 'express';
import { getExternalPrice } from '../controllers/externalController.js';

const router = Router();

router.get('/', getExternalPrice);

export default router;