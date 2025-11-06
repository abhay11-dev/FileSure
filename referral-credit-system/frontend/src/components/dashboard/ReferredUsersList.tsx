'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ReferredUser } from '@/types';
import { formatDate } from '@/lib/utils';

interface ReferredUsersListProps {
  users: ReferredUser[];
}

export const ReferredUsersList: React.FC<ReferredUsersListProps> = ({ users }) => {
  if (users.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-8 text-center">
        <p className="text-gray-500">No referred users yet. Share your referral link to get started!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-purple-50 border-b">
        <h3 className="text-lg font-bold text-gray-800">Referred Users</h3>
      </div>
      <div className="divide-y">
        {users.map((referral, index) => (
          <motion.div
            key={referral.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="px-6 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-800">{referral.user.name}</p>
                <p className="text-sm text-gray-500">{referral.user.email}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Joined: {formatDate(referral.user.joinedAt)}
                </p>
              </div>
              <div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    referral.status === 'converted'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {referral.status === 'converted' ? '✓ Converted' : '⏳ Pending'}
                </span>
                {referral.convertedAt && (
                  <p className="text-xs text-gray-400 mt-1 text-right">
                    {formatDate(referral.convertedAt)}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};