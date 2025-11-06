import { Router } from 'express';
import { getReferralStats, getReferredUsers } from '../controllers/referralController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/stats', authenticate, getReferralStats);
router.get('/list', authenticate, getReferredUsers);

export default router;