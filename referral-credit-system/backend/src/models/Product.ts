// Save as: backend/models/Product.ts
// Only create this if you don't have it already!

import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  title: string;
  author: string;
  description: string;
  price: number;
  category: string;
  coverImage: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    author: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Programming',
        'Web Development',
        'Mobile Development',
        'Database',
        'Backend',
        'Frontend',
        'DevOps',
        'AI/ML',
        'Data Science',
        'Business',
        'Marketing',
        'Career',
        'Design',
        'Other'
      ],
      default: 'Other'
    },
    coverImage: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Index for faster searches
ProductSchema.index({ title: 'text', author: 'text', description: 'text' });
ProductSchema.index({ category: 1 });
ProductSchema.index({ price: 1 });

export default mongoose.model<IProduct>('Product', ProductSchema);