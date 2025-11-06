import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import User from '../models/User';
import Referral from '../models/Referral';
import Purchase from '../models/Purchase';
import { PurchaseService } from '../services/purchaseService';

describe('PurchaseService referral credits', () => {
  let mongod: MongoMemoryReplSet;
  let purchaseService: PurchaseService;

  beforeAll(async () => {
    mongod = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    purchaseService = new PurchaseService();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    // clear db
    await User.deleteMany({});
    await Referral.deleteMany({});
    await Purchase.deleteMany({});
  });

  test('awards 2 credits to referrer and referred user on first purchase and prevents double-crediting', async () => {
    // create referrer
    const referrer = await User.create({
      email: 'lina@example.com',
      password: 'hashed',
      name: 'Lina',
      referralCode: 'LINA123'
    });

    // create referred user
    const referred = await User.create({
      email: 'ryan@example.com',
      password: 'hashed',
      name: 'Ryan',
      referralCode: 'RYAN123',
      referredBy: referrer._id
    });

    // create referral record
    const referral = await Referral.create({
      referrerId: referrer._id,
      referredUserId: referred._id
    });

    // create a dummy product
    const productId = new mongoose.Types.ObjectId();
    await Purchase.db.collection('products').insertOne({
      _id: productId,
      title: 'Sample Book',
      author: 'Author',
      price: 10,
      coverImage: '',
      category: 'books'
    });

    // first purchase -> should award credits
    const result1 = await purchaseService.createPurchase((referred as any)._id.toString(), {
      productId: productId.toString(),
      creditsUsed: 0
    } as any);

    const updatedReferrer = await User.findById(referrer._id);
    const updatedReferred = await User.findById(referred._id);
    const updatedReferral = await Referral.findById(referral._id);

    expect(result1.creditsEarned).toBe(2);
    expect(updatedReferrer?.credits).toBe(2);
    expect(updatedReferred?.credits).toBe(2);
    expect(updatedReferral?.status).toBe('converted');
    expect(updatedReferral?.creditsAwarded).toBe(true);

    // second purchase -> should NOT award credits again
    const result2 = await purchaseService.createPurchase((referred as any)._id.toString(), {
      productId: productId.toString(),
      creditsUsed: 0
    } as any);

    const afterSecondReferrer = await User.findById(referrer._id);
    const afterSecondReferred = await User.findById(referred._id);

    expect(result2.creditsEarned).toBe(0);
    expect(afterSecondReferrer?.credits).toBe(2);
    expect(afterSecondReferred?.credits).toBe(2);
  });
});
