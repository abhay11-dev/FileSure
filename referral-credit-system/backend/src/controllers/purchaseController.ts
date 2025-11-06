import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { PurchaseService } from '../services/purchaseService';

const purchaseService = new PurchaseService();

export const createPurchase = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await purchaseService.createPurchase(req.user!.userId, req.body);
    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getPurchaseHistory = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const history = await purchaseService.getPurchaseHistory(req.user!.userId);
    res.status(200).json(history);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};