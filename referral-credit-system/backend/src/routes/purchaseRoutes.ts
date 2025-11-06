import { Router } from 'express';
import { createPurchase, getPurchaseHistory } from '../controllers/purchaseController';
import { authenticate } from '../middleware/auth';
import { validate, purchaseSchema } from '../middleware/validation';

const router = Router();

router.post('/', authenticate, validate(purchaseSchema), createPurchase);
router.get('/history', authenticate, getPurchaseHistory);

export default router;