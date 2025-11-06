import mongoose, { Schema, Document } from 'mongoose';

export interface IReferral extends Document {
  referrerId: mongoose.Types.ObjectId;
  referredUserId: mongoose.Types.ObjectId;
  status: 'pending' | 'converted';
  creditsAwarded: boolean;
  createdAt: Date;
  convertedAt: Date | null;
}

const ReferralSchema = new Schema<IReferral>(
  {
    referrerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    referredUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['pending', 'converted'],
      default: 'pending'
    },
    creditsAwarded: {
      type: Boolean,
      default: false
    },
    convertedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Compound index to prevent duplicate referrals
ReferralSchema.index({ referrerId: 1, referredUserId: 1 }, { unique: true });

export default mongoose.model<IReferral>('Referral', ReferralSchema);