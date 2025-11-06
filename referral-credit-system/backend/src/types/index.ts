import { Request } from 'express';
import { JwtPayload } from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  referralCode?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PurchaseInput {
  productId: string;
  creditsUsed?: number;
}

export interface ReferralStats {
  totalReferred: number;
  convertedUsers: number;
  totalCreditsEarned: number;
  referralLink: string;
}

export interface UserJwtPayload extends JwtPayload {
  userId: string;
  email: string;
}