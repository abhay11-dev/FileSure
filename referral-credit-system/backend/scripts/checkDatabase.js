// Save as: backend/scripts/checkDatabase.js
// Run with: node scripts/checkDatabase.js

const mongoose = require('mongoose');
require('dotenv').config();

async function checkDatabase() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/bookstore';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to database\n');

    // Get collections directly
    const db = mongoose.connection.db;
    
    console.log('🔍 CHECKING ALL DATA\n');
    console.log('='.repeat(70));

    // 1. Check Users
    console.log('\n📊 USERS:');
    console.log('-'.repeat(70));
    const users = await db.collection('users').find({}).toArray();
    
    for (const user of users) {
      console.log(`\n👤 ${user.name} (${user.email})`);
      console.log(`   ID: ${user._id}`);
      console.log(`   Referral Code: ${user.referralCode}`);
      console.log(`   Referred By: ${user.referredBy || 'None'}`);
      console.log(`   Credits: ${user.credits}`);
      console.log(`   Has Purchased: ${user.hasPurchased}`);
    }

    // 2. Check Referrals
    console.log('\n\n📋 REFERRALS:');
    console.log('-'.repeat(70));
    const referrals = await db.collection('referrals').find({}).toArray();
    
    if (referrals.length === 0) {
      console.log('❌ NO REFERRALS FOUND!');
      console.log('   This is the problem - referrals are not being created!');
    } else {
      for (const ref of referrals) {
        console.log(`\n🔗 Referral:`);
        console.log(`   Referrer ID: ${ref.referrerId}`);
        console.log(`   Referred User ID: ${ref.referredUserId}`);
        console.log(`   Status: ${ref.status}`);
        console.log(`   Credits Awarded: ${ref.creditsAwarded}`);
        console.log(`   Converted At: ${ref.convertedAt || 'Not yet'}`);
      }
    }

    // 3. Check Purchases
    console.log('\n\n🛒 PURCHASES:');
    console.log('-'.repeat(70));
    const purchases = await db.collection('purchases').find({}).toArray();
    
    if (purchases.length === 0) {
      console.log('❌ NO PURCHASES FOUND!');
    } else {
      for (const purchase of purchases) {
        console.log(`\n💳 Purchase:`);
        console.log(`   User ID: ${purchase.userId}`);
        console.log(`   Product ID: ${purchase.productId}`);
        console.log(`   Amount: $${purchase.amount}`);
        console.log(`   Is First Purchase: ${purchase.isFirstPurchase}`);
        console.log(`   Date: ${purchase.createdAt}`);
      }
    }

    // 4. Analysis
    console.log('\n\n🔍 ANALYSIS:');
    console.log('='.repeat(70));

    const referredUsers = users.filter(u => u.referredBy !== null);
    console.log(`\n✓ Total users: ${users.length}`);
    console.log(`✓ Users with referredBy field: ${referredUsers.length}`);
    console.log(`✓ Referral records: ${referrals.length}`);
    console.log(`✓ Total purchases: ${purchases.length}`);

    // Critical checks
    if (referredUsers.length > 0 && referrals.length === 0) {
      console.log('\n❌ CRITICAL ISSUE:');
      console.log('   Users have referredBy set but NO referral records exist!');
      console.log('   Problem: authService.ts is not creating referral records');
      console.log('\n🔧 FIX: Check services/authService.ts register method');
      console.log('   After creating user, it should have:');
      console.log('   if (referrer) {');
      console.log('     await Referral.create({');
      console.log('       referrerId: referrer._id,');
      console.log('       referredUserId: user._id,');
      console.log('       status: "pending",');
      console.log('       creditsAwarded: false');
      console.log('     });');
      console.log('   }');
    }

    if (referrals.length > 0 && purchases.length > 0) {
      // Check if any referred user has purchased
      const referredUserIds = referrals.map(r => r.referredUserId.toString());
      const purchasesByReferredUsers = purchases.filter(p => 
        referredUserIds.includes(p.userId.toString())
      );

      if (purchasesByReferredUsers.length > 0) {
        console.log(`\n⚠️ ${purchasesByReferredUsers.length} purchase(es) by referred users`);
        
        const unconvertedReferrals = referrals.filter(r => r.status === 'pending');
        if (unconvertedReferrals.length > 0) {
          console.log(`❌ But ${unconvertedReferrals.length} referrals still pending!`);
          console.log('   Problem: purchaseService.ts is not awarding credits');
          console.log('\n🔧 FIX: Check services/purchaseService.ts');
        }
      }
    }

    if (referrals.length === 0 && purchases.length === 0) {
      console.log('\n⚠️ System is set up but no activity yet');
      console.log('\n📝 TEST STEPS:');
      console.log('   1. User A registers normally');
      console.log('   2. User B registers using User A\'s referral link');
      console.log('   3. Check if referral record is created');
      console.log('   4. User B makes a purchase');
      console.log('   5. Check if credits are awarded');
    }

    console.log('\n\n✅ Check complete!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

checkDatabase();