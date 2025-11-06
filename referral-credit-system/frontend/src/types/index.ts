export interface User {
  id: string;
  email: string;
  name: string;
  referralCode: string;
  credits: number;
  hasPurchased: boolean;
}

export interface Product {
  _id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  coverImage: string;
  category: string;
}

export interface ReferralStats {
  totalReferred: number;
  convertedUsers: number;
  totalCreditsEarned: number;
  totalPurchases?: number;
  currentCredits?: number;
  referralLink: string;
}

export interface ReferredUser {
  id: string;
  user: {
    name: string;
    email: string;
    joinedAt: string;
    hasPurchased?: boolean;
  };
  status: 'pending' | 'converted';
  creditsAwarded?: boolean;
  convertedAt: string | null;
}

export interface Purchase {
  id: string;
  product: {
    title: string;
    author: string;
    coverImage: string;
  };
  amount: number;
  creditsUsed: number;
  isFirstPurchase: boolean;
  purchasedAt: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}