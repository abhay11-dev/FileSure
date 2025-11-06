// Save as: backend/scripts/debugReferralSystem.ts
// Run with: npx ts-node scripts/debugReferralSystem.ts

import mongoose from 'mongoose';
import User from '../src/models/User';
import Referral from '../src/models/Referral';
import Purchase from '../src/models/Purchase';
import dotenv from 'dotenv';

dotenv.config();

async function debugReferralSystem() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bookstore');
    console.log('✅ Connected to database\n');

    console.log('🔍 SYSTEM DIAGNOSTIC REPORT\n');
    console.log('='.repeat(60));

    // 1. Check all users
    const users = await User.find().select('name email referralCode referredBy credits hasPurchased');
    console.log('\n📊 ALL USERS IN SYSTEM:');
    console.log('-'.repeat(60));
    
    for (const user of users) {
      console.log(`\n👤 ${user.name} (${user.email})`);
      console.log(`   Referral Code: ${user.referralCode}`);
      console.log(`   Referred By: ${user.referredBy ? user.referredBy.toString() : 'None'}`);
      console.log(`   Credits: ${user.credits}`);
      console.log(`   Has Purchased: ${user.hasPurchased}`);
      console.log(`   User ID: ${user._id}`);
      
      // If user was referred, find who referred them
      if (user.referredBy) {
        const referrer = await User.findById(user.referredBy).select('name email');
        console.log(`   ↳ Referred by: ${referrer?.name} (${referrer?.email})`);
      }
    }

    // 2. Check all referrals
    console.log('\n\n📋 ALL REFERRAL RECORDS:');
    console.log('-'.repeat(60));
    
    const referrals = await Referral.find()
      .populate('referrerId', 'name email')
      .populate('referredUserId', 'name email hasPurchased');
    
    if (referrals.length === 0) {
      console.log('❌ NO REFERRAL RECORDS FOUND!');
      console.log('   This means referrals are not being created during registration.');
    } else {
      for (const ref of referrals) {
        const referrer = ref.referrerId as any;
        const referred = ref.referredUserId as any;
        
        console.log(`\n🔗 Referral ID: ${ref._id}`);
        console.log(`   Referrer: ${referrer.name} (${referrer.email})`);
        console.log(`   Referred User: ${referred.name} (${referred.email})`);
        console.log(`   Status: ${ref.status}`);
        console.log(`   Credits Awarded: ${ref.creditsAwarded}`);
        console.log(`   User Has Purchased: ${referred.hasPurchased}`);
        console.log(`   Created At: ${ref.createdAt}`);
        console.log(`   Converted At: ${ref.convertedAt || 'Not yet'}`);
      }
    }

    // 3. Check all purchases
    console.log('\n\n🛒 ALL PURCHASES:');
    console.log('-'.repeat(60));
    
    const purchases = await Purchase.find()
      .populate('userId', 'name email')
      .populate('productId', 'title');
    
    if (purchases.length === 0) {
      console.log('❌ NO PURCHASES FOUND!');
    } else {
      for (const purchase of purchases) {
        const buyer = purchase.userId as any;
        const product = purchase.productId as any;
        
        console.log(`\n💳 Purchase ID: ${purchase._id}`);
        console.log(`   Buyer: ${buyer.name} (${buyer.email})`);
        console.log(`   Product: ${product.title}`);
        console.log(`   Amount: $${purchase.amount}`);
        console.log(`   Credits Used: ${purchase.creditsUsed}`);
        console.log(`   Is First Purchase: ${purchase.isFirstPurchase}`);
        console.log(`   Date: ${purchase.createdAt}`);
      }
    }

    // 4. Identify issues
    console.log('\n\n🔍 ISSUE DETECTION:');
    console.log('='.repeat(60));

    const referredUsers = users.filter(u => u.referredBy !== null);
    const usersWithReferralRecords = await Referral.distinct('referredUserId');
    
    console.log(`\n✓ Users with referredBy field set: ${referredUsers.length}`);
    console.log(`✓ Referral records in database: ${referrals.length}`);
    console.log(`✓ Total purchases: ${purchases.length}`);
    
    // Check for mismatches
    for (const user of referredUsers) {
      const hasReferralRecord = usersWithReferralRecords.some(
        id => id.toString() === user._id.toString()
      );
      
      if (!hasReferralRecord) {
        console.log(`\n❌ ISSUE: ${user.name} has referredBy set but NO referral record!`);
        console.log(`   User ID: ${user._id}`);
        console.log(`   Referred By: ${user.referredBy}`);
      }
    }

    // Check for purchases without credit awards
    for (const purchase of purchases) {
      const buyer = await User.findById((purchase.userId as any)._id);
      if (purchase.isFirstPurchase && buyer?.referredBy) {
        const referral = await Referral.findOne({
          referredUserId: buyer._id
        });
        
        if (referral && !referral.creditsAwarded) {
          console.log(`\n⚠️ ISSUE: First purchase made but credits NOT awarded!`);
          console.log(`   Buyer: ${(purchase.userId as any).name}`);
          console.log(`   Purchase ID: ${purchase._id}`);
          console.log(`   Referral Status: ${referral.status}`);
          console.log(`   Credits Awarded: ${referral.creditsAwarded}`);
        }
      }
    }

    // 5. Recommendations
    console.log('\n\n💡 RECOMMENDATIONS:');
    console.log('='.repeat(60));

    if (referrals.length === 0 && referredUsers.length > 0) {
      console.log('\n❌ CRITICAL: Referral records are not being created!');
      console.log('   Fix: Check authService.ts register method');
      console.log('   Ensure this code exists after creating user:');
      console.log('   ```');
      console.log('   if (referrer) {');
      console.log('     await Referral.create({');
      console.log('       referrerId: referrer._id,');
      console.log('       referredUserId: user._id,');
      console.log('       status: "pending"');
      console.log('     });');
      console.log('   }');
      console.log('   ```');
    }

    if (referrals.length > 0) {
      const pendingReferrals = referrals.filter(r => r.status === 'pending');
      const purchasedUsers = referrals.filter(r => {
        const referred = r.referredUserId as any;
        return referred.hasPurchased;
      });
      
      if (purchasedUsers.length > 0 && pendingReferrals.length > 0) {
        console.log('\n⚠️ Users have purchased but referrals not converted!');
        console.log('   Fix: Check purchaseService.ts createPurchase method');
        console.log('   The credit awarding logic may not be executing');
      }
    }

    if (purchases.length === 0) {
      console.log('\n⚠️ No purchases found. Test by:');
      console.log('   1. Login as referred user');
      console.log('   2. Go to /products');
      console.log('   3. Buy any product');
      console.log('   4. Check backend console for credit award logs');
    }

    console.log('\n\n✅ Diagnostic complete!');
    console.log('='.repeat(60));

  } catch (error: any) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

debugReferralSystem();