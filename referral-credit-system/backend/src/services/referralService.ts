import User from '../models/User';
import Referral from '../models/Referral';
import Purchase from '../models/Purchase';
import { ReferralStats } from '../types';

export class ReferralService {
  async getReferralStats(userId: string): Promise<ReferralStats> {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Get all referrals made by this user
    const referrals = await Referral.find({ referrerId: userId });

    const totalReferred = referrals.length;
    
    // Count converted referrals
    const convertedUsers = referrals.filter(ref => ref.status === 'converted').length;

    // Credits earned from referrals (2 per conversion)
    const totalCreditsEarned = convertedUsers * 2;

    const referralLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/register?ref=${user.referralCode}`;

    console.log(`📊 Referral Stats for ${user.email}:`);
    console.log(`   Total Referred: ${totalReferred}`);
    console.log(`   Converted Users: ${convertedUsers}`);
    console.log(`   Credits from Referrals: ${totalCreditsEarned}`);
    console.log(`   User's Current Credits: ${user.credits}`);

    return {
      totalReferred,
      convertedUsers,
      totalCreditsEarned,
      currentCredits: user.credits,
      referralLink
    };
  }

  async getReferredUsers(userId: string) {
    const referrals = await Referral.find({ referrerId: userId })
      .populate('referredUserId', 'name email createdAt hasPurchased')
      .sort({ createdAt: -1 });

    return referrals.map(ref => {
      const referredUser = ref.referredUserId as any;
      return {
        id: ref._id,
        user: {
          name: referredUser.name,
          email: referredUser.email,
          joinedAt: referredUser.createdAt,
          hasPurchased: referredUser.hasPurchased
        },
        status: ref.status,
        creditsAwarded: ref.creditsAwarded,
        convertedAt: ref.convertedAt
      };
    });
  }
}