import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import User from '../models/User';
import Referral from '../models/Referral';
import Purchase from '../models/Purchase';

export const getDebugInfo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    console.log(`🔍 Getting debug info for user: ${userId}`);

    // Get current user
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      throw new Error('User not found');
    }

    // Find referrals where user is either referrer or referred
    const referrals = await Referral.find({
      $or: [
        { referrerId: userId },
        { referredUserId: userId }
      ]
    }).populate('referrerId referredUserId');

    // Find user's purchases
    const purchases = await Purchase.find({ userId })
      .populate('productId')
      .sort({ createdAt: -1 });

    // If user was referred, get their referrer's info
    let referrerInfo = null;
    if (currentUser.referredBy) {
      const referrer = await User.findById(currentUser.referredBy);
      if (referrer) {
        referrerInfo = {
          id: referrer._id,
          email: referrer.email,
          referralCode: referrer.referralCode,
          credits: referrer.credits
        };
      }
    }

    // Format response
    const debug = {
      currentUser: {
        id: currentUser._id,
        email: currentUser.email,
        name: currentUser.name,
        referralCode: currentUser.referralCode,
        referredBy: currentUser.referredBy,
        credits: currentUser.credits,
        hasPurchased: currentUser.hasPurchased,
        createdAt: currentUser.createdAt
      },
      referrer: referrerInfo,
      referrals: referrals.map(ref => ({
        id: ref._id,
        referrerId: ref.referrerId,
        referredUserId: ref.referredUserId,
        status: ref.status,
        creditsAwarded: ref.creditsAwarded,
        createdAt: ref.createdAt,
        convertedAt: ref.convertedAt
      })),
      purchases: purchases.map(p => ({
        id: p._id,
        productId: p.productId,
        amount: p.amount,
        creditsUsed: p.creditsUsed,
        isFirstPurchase: p.isFirstPurchase,
        createdAt: p.createdAt
      }))
    };

    console.log('Debug info:', JSON.stringify(debug, null, 2));
    res.json(debug);
  } catch (error: any) {
    console.error('Debug error:', error);
    res.status(400).json({ error: error.message });
  }
};