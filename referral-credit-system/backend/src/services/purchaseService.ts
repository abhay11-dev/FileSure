import mongoose from 'mongoose';
import Purchase from '../models/Purchase';
import User from '../models/User';
import Product from '../models/Product';
import Referral from '../models/Referral';
import { PurchaseInput } from '../types';

export class PurchaseService {
  async createPurchase(userId: string, input: PurchaseInput) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const { productId, creditsUsed = 0 } = input;

      // Get user and product
      const user = await User.findById(userId).session(session);
      const product = await Product.findById(productId).session(session);

      if (!user) {
        throw new Error('User not found');
      }
      if (!product) {
        throw new Error('Product not found');
      }

      // Check if user has enough credits
      if (creditsUsed > user.credits) {
        throw new Error('Insufficient credits');
      }

      // Calculate final amount
      const finalAmount = Math.max(0, product.price - creditsUsed);

      // Check if this is first purchase
      const isFirstPurchase = !user.hasPurchased;

      console.log(`🛒 Processing purchase for user: ${user.email}`);
      console.log(`📦 Product: ${product.title}, Price: $${product.price}`);
      console.log(`💳 Credits used: ${creditsUsed}, Final amount: $${finalAmount}`);
      console.log(`🎯 Is first purchase: ${isFirstPurchase}`);
      console.log(`👥 Referred by: ${user.referredBy ? 'Yes' : 'No'}`);

      // Create purchase
      const purchase = await Purchase.create([{
        userId: user._id,
        productId: product._id,
        amount: finalAmount,
        creditsUsed,
        isFirstPurchase
      }], { session });

      console.log(`✅ Purchase created: ${purchase[0]._id}`);

      // Deduct credits used
      if (creditsUsed > 0) {
        user.credits -= creditsUsed;
        console.log(`💰 Deducted ${creditsUsed} credits. Remaining: ${user.credits}`);
      }

      let creditsEarned = 0;

      // Award credits if first purchase AND user was referred
      if (isFirstPurchase && user.referredBy) {
        console.log(`🎁 First purchase detected for referred user!`);
        
        // Find referrer
        const referrer = await User.findById(user.referredBy).session(session);
        
        if (referrer) {
          console.log(`👤 Referrer found: ${referrer.email}`);
          
      // Find referral record
      console.log(`🔍 Looking for referral with referrerId: ${referrer._id}, referredUserId: ${user._id}`);
      const referral = await Referral.findOne({
        referrerId: referrer._id,
        referredUserId: user._id
      }).session(session);
      
      if (!referral) {
        console.log(`❌ No referral record found`);
      } else {
        console.log(`✅ Found referral: ${referral._id}, status: ${referral.status}, creditsAwarded: ${referral.creditsAwarded}`);
      }          if (referral) {
            console.log(`📋 Referral record found. Status: ${referral.status}, Credits awarded: ${referral.creditsAwarded}`);
            
            if (!referral.creditsAwarded) {
              // Award 2 credits to referrer
              referrer.credits += 2;
              console.log(`💰 Awarded 2 credits to referrer. New balance: ${referrer.credits}`);
              
              // Award 2 credits to buyer (referred user)
              user.credits += 2;
              creditsEarned = 2;
              console.log(`💰 Awarded 2 credits to buyer. New balance: ${user.credits}`);

              // Update referral status
              referral.status = 'converted';
              referral.creditsAwarded = true;
              referral.convertedAt = new Date();

              // Save all changes
              await referrer.save({ session });
              await referral.save({ session });
              
              console.log(`✅ Referral updated to 'converted' status`);
              console.log(`🎉 Credits successfully awarded to both users!`);
            } else {
              console.log(`⚠️ Credits already awarded for this referral`);
            }
          } else {
            console.log(`❌ No referral record found`);
          }
        } else {
          console.log(`❌ Referrer not found with ID: ${user.referredBy}`);
        }
      } else {
        if (!isFirstPurchase) {
          console.log(`ℹ️ Not first purchase - no credits awarded`);
        }
        if (!user.referredBy) {
          console.log(`ℹ️ User was not referred - no credits awarded`);
        }
      }

      // Mark user as having purchased
      user.hasPurchased = true;
      await user.save({ session });

      // Commit transaction
      await session.commitTransaction();
      console.log(`✅ Transaction committed successfully`);

      return {
        purchase: {
          id: purchase[0]._id,
          productId: purchase[0].productId,
          amount: purchase[0].amount,
          creditsUsed: purchase[0].creditsUsed,
          isFirstPurchase: purchase[0].isFirstPurchase
        },
        creditsEarned,
        userCredits: user.credits
      };
    } catch (error: any) {
      await session.abortTransaction();
      console.error(`❌ Purchase failed:`, error.message);
      throw error;
    } finally {
      session.endSession();
    }
  }

  async getPurchaseHistory(userId: string) {
    const purchases = await Purchase.find({ userId })
      .populate('productId')
      .sort({ createdAt: -1 });

    return purchases.map(purchase => ({
      id: purchase._id,
      product: {
        title: (purchase.productId as any).title,
        author: (purchase.productId as any).author,
        coverImage: (purchase.productId as any).coverImage
      },
      amount: purchase.amount,
      creditsUsed: purchase.creditsUsed,
      isFirstPurchase: purchase.isFirstPurchase,
      purchasedAt: purchase.createdAt
    }));
  }
}