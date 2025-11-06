import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { ReferralService } from '../services/referralService';

const referralService = new ReferralService();

export const getReferralStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await referralService.getReferralStats(req.user!.userId);
    res.status(200).json(stats);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getReferredUsers = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const users = await referralService.getReferredUsers(req.user!.userId);
    res.status(200).json(users);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};