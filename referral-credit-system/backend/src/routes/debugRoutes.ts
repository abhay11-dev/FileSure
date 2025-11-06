import express from 'express';
import { getDebugInfo } from '../controllers/debugController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/user-state', authenticate, getDebugInfo);

export default router;