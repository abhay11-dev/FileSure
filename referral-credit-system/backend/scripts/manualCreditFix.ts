// Save as: backend/scripts/manualCreditFix.ts
// Run with: npx ts-node scripts/manualCreditFix.ts <buyer_email>
// Example: npx ts-node scripts/manualCreditFix.ts testuser@example.com

import mongoose from 'mongoose';
import User from '../src/models/User';
import Referral from '../src/models/Referral';
import Purchase from '../src/models/Purchase';
import dotenv from 'dotenv';

dotenv.config();

async function manualCreditFix() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bookstore');
    console.log('✅ Connected to database\n');

    const buyerEmail = process.argv[2];
    
    if (!buyerEmail) {
      console.log('❌ Usage: npx ts-node scripts/manualCreditFix.ts <buyer_email>');
      console.log('Example: npx ts-node scripts/manualCreditFix.ts testuser@example.com\n');
      
      // Show all users
      const users = await User.find().select('name email referredBy hasPurchased');
      console.log('Available users:');
      users.forEach(u => {
        console.log(`  - ${u.email} (${u.name}) - Referred: ${u.referredBy ? 'Yes' : 'No'}, Purchased: ${u.hasPurchased}`);
      });
      return;
    }

    console.log(`🔍 Looking for user: ${buyerEmail}\n`);

    const buyer = await User.findOne({ email: buyerEmail });
    if (!buyer) {
      console.log(`❌ User not found: ${buyerEmail}`);
      return;
    }

    console.log(`👤 Found buyer: ${buyer.name}`);
    console.log(`   Current Credits: ${buyer.credits}`);
    console.log(`   Has Purchased: ${buyer.hasPurchased}`);
    console.log(`   Referred By: ${buyer.referredBy || 'None'}\n`);

    if (!buyer.referredBy) {
      console.log('❌ This user was not referred by anyone. No credits to award.');
      return;
    }

    if (!buyer.hasPurchased) {
      console.log('❌ This user has not made a purchase yet.');
      return;
    }

    // Find referrer
    const referrer = await User.findById(buyer.referredBy);
    if (!referrer) {
      console.log('❌ Referrer not found in database!');
      return;
    }

    console.log(`👤 Found referrer: ${referrer.name} (${referrer.email})`);
    console.log(`   Current Credits: ${referrer.credits}\n`);

    // Find referral record
    const referral = await Referral.findOne({
      referrerId: referrer._id,
      referredUserId: buyer._id
    });

    if (!referral) {
      console.log('❌ No referral record found! Creating one...');
      const newReferral = await Referral.create({
        referrerId: referrer._id,
        referredUserId: buyer._id,
        status: 'pending',
        creditsAwarded: false
      });
      console.log(`✅ Created referral record: ${newReferral._id}\n`);
    } else {
      console.log(`📋 Referral record found:`);
      console.log(`   Status: ${referral.status}`);
      console.log(`   Credits Awarded: ${referral.creditsAwarded}\n`);

      if (referral.creditsAwarded) {
        console.log('⚠️ Credits already awarded for this referral!');
        console.log('Do you want to award again? (This would be duplicate)');
        return;
      }
    }

    // Award credits
    console.log('💰 Awarding credits...\n');

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Award 2 credits to referrer
      referrer.credits += 2;
      await referrer.save({ session });
      console.log(`✅ Awarded 2 credits to referrer ${referrer.name}`);
      console.log(`   New balance: ${referrer.credits}`);

      // Award 2 credits to buyer
      buyer.credits += 2;
      await buyer.save({ session });
      console.log(`✅ Awarded 2 credits to buyer ${buyer.name}`);
      console.log(`   New balance: ${buyer.credits}`);

      // Update referral status
      if (referral) {
        referral.status = 'converted';
        referral.creditsAwarded = true;
        referral.convertedAt = new Date();
        await referral.save({ session });
        console.log(`✅ Updated referral status to 'converted'`);
      }

      await session.commitTransaction();
      console.log('\n🎉 Credits successfully awarded!');

    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }

  } catch (error: any) {
    console.error('❌ Error:', error.message);
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

manualCreditFix();