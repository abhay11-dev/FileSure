import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  referralCode: string;
  referredBy: mongoose.Types.ObjectId | null;
  credits: number;
  hasPurchased: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    password: {
      type: String,
      required: true,
      minlength: 6
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    referralCode: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    referredBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    credits: {
      type: Number,
      default: 0,
      min: 0
    },
    hasPurchased: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IUser>('User', UserSchema);