'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Product } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Button } from '../ui/Button';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';

interface ProductCardProps {
  product: Product;
  index: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showCreditsModal, setShowCreditsModal] = useState(false);
  const [creditsToUse, setCreditsToUse] = useState(0);
  const { user, fetchCurrentUser } = useAuthStore();
  const { addToast } = useToastStore();

  const handlePurchase = async (useCredits: number = 0) => {
    setIsLoading(true);
    try {
      const response = await api.post('/purchases', {
        productId: product._id,
        creditsUsed: useCredits,
      });

      const { creditsEarned } = response.data;
      
      // Refresh user data to get updated credits
      await fetchCurrentUser();
      
      let message = 'Purchase successful!';
      if (creditsEarned > 0) {
        message += ` You earned ${creditsEarned} credits!`;
      }
      
      addToast(message, 'success');
      setShowCreditsModal(false);
      setCreditsToUse(0);
    } catch (error: any) {
      addToast(error.response?.data?.error || 'Purchase failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const maxCredits = Math.min(user?.credits || 0, product.price);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        whileHover={{ y: -10 }}
        className="bg-white rounded-xl shadow-lg overflow-hidden"
      >
        <div className="relative h-64 bg-gray-200">
          <Image
            src={product.coverImage}
            alt={product.title}
            fill
            className="object-cover"
          />
          <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
            {product.category}
          </div>
        </div>
        
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-2">{product.title}</h3>
          <p className="text-gray-600 text-sm mb-1">by {product.author}</p>
          <p className="text-gray-500 text-sm mb-4 line-clamp-2">{product.description}</p>
          
          <div className="flex items-center justify-between mt-4">
            <span className="text-2xl font-bold text-blue-600">
              {formatCurrency(product.price)}
            </span>
            <Button
              onClick={() => setShowCreditsModal(true)}
              isLoading={isLoading}
            >
              Buy Now
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Credits Modal */}
      {showCreditsModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowCreditsModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-bold mb-4">Complete Purchase</h3>
            <div className="mb-4">
              <p className="text-gray-600 mb-2">Product: {product.title}</p>
              <p className="text-gray-600 mb-2">Price: {formatCurrency(product.price)}</p>
              <p className="text-gray-600 mb-4">Available Credits: {user?.credits || 0}</p>
              
              {maxCredits > 0 && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Use Credits (Max: {maxCredits})
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={maxCredits}
                    value={creditsToUse}
                    onChange={(e) => setCreditsToUse(Math.min(maxCredits, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Credits to use: {creditsToUse}</p>
                <p className="text-lg font-bold text-blue-600">
                  Final Amount: {formatCurrency(Math.max(0, product.price - creditsToUse))}
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Button
                variant="secondary"
                onClick={() => setShowCreditsModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={() => handlePurchase(creditsToUse)}
                isLoading={isLoading}
                className="flex-1"
              >
                Confirm
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
};