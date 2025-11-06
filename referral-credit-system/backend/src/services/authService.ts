import bcrypt from 'bcryptjs';
import User from '../models/User';
import Referral from '../models/Referral';
import { generateReferralCode } from '../utils/generateReferralCode';
import { generateToken } from '../utils/jwt';
import { RegisterInput, LoginInput } from '../types';

export class AuthService {
  async register(input: RegisterInput) {
    const { email, password, name, referralCode } = input;

    console.log('🔵 Registration started:');
    console.log(`   Email: ${email}`);
    console.log(`   Name: ${name}`);
    console.log(`   Referral Code Provided: ${referralCode || 'None'}`);

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate unique referral code for new user
    let newReferralCode = generateReferralCode();
    let codeExists = await User.findOne({ referralCode: newReferralCode });

    while (codeExists) {
      newReferralCode = generateReferralCode();
      codeExists = await User.findOne({ referralCode: newReferralCode });
    }

    console.log(`   Generated new referral code: ${newReferralCode}`);

    // Find referrer if referral code was provided
    let referrer = null;
    if (referralCode && referralCode.trim() !== '') {
      referrer = await User.findOne({ referralCode: referralCode.trim() });
      
      if (referrer) {
        console.log(`✅ Found referrer: ${referrer.name} (${referrer.email})`);
      } else {
        console.log(`⚠️ Invalid referral code: ${referralCode}`);
        // Don't throw error, just continue without referrer
      }
    }

    // Create new user
    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      referralCode: newReferralCode,
      referredBy: referrer ? referrer._id : null,
      credits: 0,
      hasPurchased: false
    });

    console.log(`✅ User created: ${user.email}`);
    console.log(`   User ID: ${user._id}`);
    console.log(`   Referred By: ${user.referredBy || 'None'}`);

    // CRITICAL: Create referral record if user was referred
    if (referrer) {
      try {
        const referralRecord = await Referral.create({
          referrerId: referrer._id,
          referredUserId: user._id,
          status: 'pending',
          creditsAwarded: false
        });

        console.log(`✅ Referral record created:`);
        console.log(`   Referral ID: ${referralRecord._id}`);
        console.log(`   Referrer: ${referrer._id}`);
        console.log(`   Referred User: ${user._id}`);
        console.log(`   Status: ${referralRecord.status}`);
      } catch (error: any) {
        console.error(`❌ Failed to create referral record:`, error.message);
        // Don't fail registration if referral creation fails
      }
    } else {
      console.log(`ℹ️ No referral record created (user not referred)`);
    }

    // Generate auth token
    const token = generateToken((user as any)._id.toString(), user.email);

    console.log(`🎉 Registration complete for ${user.email}\n`);

    return {
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        referralCode: user.referralCode,
        credits: user.credits,
        wasReferred: !!referrer
      },
      message: referrer 
        ? `Successfully registered! You were referred by ${referrer.name}. Make your first purchase to earn 2 credits!`
        : 'Successfully registered! Share your referral link to earn credits.'
    };
  }

  async login(input: LoginInput) {
    const { email, password } = input;

    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    const token = generateToken((user as any)._id.toString(), user.email);

    return {
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        referralCode: user.referralCode,
        credits: user.credits,
        hasPurchased: user.hasPurchased
      }
    };
  }

  async getCurrentUser(userId: string) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user._id,
      email: user.email,
      name: user.name,
      referralCode: user.referralCode,
      credits: user.credits,
      hasPurchased: user.hasPurchased
    };
  }
}