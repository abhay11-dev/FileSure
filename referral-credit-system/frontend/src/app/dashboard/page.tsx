'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { ReferralLink } from '@/components/dashboard/ReferralLink';
import { ReferredUsersList } from '@/components/dashboard/ReferredUsersList';
import api from '@/lib/api';
import { ReferralStats, ReferredUser, Purchase } from '@/types';
import { formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, fetchCurrentUser, isInitialized } = useAuthStore();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [referredUsers, setReferredUsers] = useState<ReferredUser[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Wait for auth to initialize
    if (!isInitialized) {
      return;
    }

    // Redirect if not authenticated
    if (!isAuthenticated) {
      console.log('🔒 Not authenticated, redirecting to login');
      router.push('/login');
      return;
    }

    // Fetch dashboard data
    if (user) {
      fetchDashboardData();
    }
  }, [isInitialized, isAuthenticated, user, router]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      console.log('📊 Fetching dashboard data...');
      
      const [statsRes, usersRes, purchasesRes] = await Promise.all([
        api.get('/referrals/stats'),
        api.get('/referrals/list'),
        api.get('/purchases/history'),
      ]);

      console.log('📊 Dashboard data received:', {
        stats: statsRes.data,
        users: usersRes.data.length,
        purchases: purchasesRes.data.length
      });

      setStats(statsRes.data);
      setReferredUsers(usersRes.data);
      setPurchases(purchasesRes.data);
      
      // Refresh user data to get latest credits
      await fetchCurrentUser();
    } catch (error: any) {
      console.error('❌ Failed to fetch dashboard data:', error);
      
      if (error.response?.status === 401) {
        console.log('🔒 Unauthorized, redirecting to login');
        localStorage.removeItem('token');
        router.push('/login');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while initializing or fetching
  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-600">Here's your referral performance overview</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Referred"
            value={stats?.totalReferred || 0}
            icon="👥"
            color="#3b82f6"
            delay={0}
          />
          <StatsCard
            title="Converted Users"
            value={stats?.convertedUsers || 0}
            icon="✅"
            color="#10b981"
            delay={0.1}
          />
          <StatsCard
            title="Credits Earned"
            value={stats?.totalCreditsEarned || 0}
            icon="💰"
            color="#f59e0b"
            delay={0.2}
          />
          <StatsCard
            title="Current Credits"
            value={user.credits}
            icon="🪙"
            color="#8b5cf6"
            delay={0.3}
          />
        </div>

        {/* Referral Link Card */}
        <div className="mb-8">
          <ReferralLink link={stats?.referralLink || ''} />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Referred Users */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Referred Users</h2>
            <ReferredUsersList users={referredUsers} />
          </div>

          {/* Purchase History */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Purchase History</h2>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              {purchases.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No purchases yet. Browse our products to get started!
                </div>
              ) : (
                <div className="divide-y">
                  {purchases.map((purchase, index) => (
                    <motion.div
                      key={purchase.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center">
                        <div className="w-16 h-20 bg-gray-200 rounded overflow-hidden mr-4">
                          <img
                            src={purchase.product.coverImage}
                            alt={purchase.product.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">
                            {purchase.product.title}
                          </h4>
                          <p className="text-sm text-gray-500">
                            by {purchase.product.author}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {formatDate(purchase.purchasedAt)}
                          </p>
                          <div className="mt-1 flex items-center space-x-2">
                            <span className="text-sm text-gray-600">
                              ${purchase.amount.toFixed(2)}
                            </span>
                            {purchase.creditsUsed > 0 && (
                              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                                {purchase.creditsUsed} credits used
                              </span>
                            )}
                            {purchase.isFirstPurchase && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                                First Purchase
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}