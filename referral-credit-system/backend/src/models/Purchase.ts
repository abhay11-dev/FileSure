import mongoose, { Schema, Document } from 'mongoose';

export interface IPurchase extends Document {
  userId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  amount: number;
  creditsUsed: number;
  isFirstPurchase: boolean;
  createdAt: Date;
}

const PurchaseSchema = new Schema<IPurchase>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    creditsUsed: {
      type: Number,
      default: 0,
      min: 0
    },
    isFirstPurchase: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IPurchase>('Purchase', PurchaseSchema);