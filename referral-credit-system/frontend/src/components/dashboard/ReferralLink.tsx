'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { copyToClipboard } from '@/lib/utils';
import { useToastStore } from '@/store/toastStore';

interface ReferralLinkProps {
  link: string;
}

export const ReferralLink: React.FC<ReferralLinkProps> = ({ link }) => {
  const [copied, setCopied] = useState(false);
  const { addToast } = useToastStore();

  const handleCopy = async () => {
    const success = await copyToClipboard(link);
    if (success) {
      setCopied(true);
      addToast('Referral link copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } else {
      addToast('Failed to copy link', 'error');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white"
    >
      <h3 className="text-xl font-bold mb-4">Your Referral Link</h3>
      <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 mb-4">
        <p className="text-sm break-all">{link}</p>
      </div>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleCopy}
        className="w-full bg-white text-blue-600 font-semibold py-3 rounded-lg ">
        {copied ? '✓ Copied!' : '📋 Copy Link'}
      </motion.button>
    </motion.div>
  );
};