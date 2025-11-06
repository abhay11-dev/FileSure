import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '@/lib/api';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isInitialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, referralCode?: string) => Promise<void>;
  logout: () => void;
  fetchCurrentUser: () => Promise<void>;
  updateCredits: (credits: number) => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
      isInitialized: false,

      initialize: async () => {
        const token = localStorage.getItem('token');
        
        if (token) {
          set({ token, isLoading: true });
          try {
            const response = await api.get('/auth/me');
            set({ 
              user: response.data, 
              isAuthenticated: true,
              isInitialized: true,
              isLoading: false 
            });
            console.log('✅ User initialized:', response.data.email);
          } catch (error) {
            console.error('❌ Failed to initialize user:', error);
            localStorage.removeItem('token');
            set({ 
              user: null, 
              token: null, 
              isAuthenticated: false,
              isInitialized: true,
              isLoading: false 
            });
          }
        } else {
          set({ isInitialized: true });
        }
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/auth/login', { email, password });
          const { token, user } = response.data;
          
          localStorage.setItem('token', token);
          set({ 
            user, 
            token, 
            isAuthenticated: true,
            isInitialized: true,
            isLoading: false 
          });
          console.log('✅ Login successful:', user.email);
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.error || 'Login failed');
        }
      },

      register: async (email: string, password: string, name: string, referralCode?: string) => {
        set({ isLoading: true });
        try {
          console.log('📤 Registering with referral code:', referralCode);
          
          const response = await api.post('/auth/register', {
            email,
            password,
            name,
            referralCode: referralCode || undefined
          });
          
          const { token, user } = response.data;
          
          localStorage.setItem('token', token);
          set({ 
            user, 
            token, 
            isAuthenticated: true,
            isInitialized: true,
            isLoading: false 
          });
          console.log('✅ Registration successful:', user.email);
        } catch (error: any) {
          set({ isLoading: false });
          throw new Error(error.response?.data?.error || 'Registration failed');
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false,
          isInitialized: true 
        });
        console.log('👋 Logged out');
      },

      fetchCurrentUser: async () => {
        const token = get().token || localStorage.getItem('token');
        if (!token) {
          console.log('⚠️ No token found, skipping fetch');
          return;
        }

        try {
          const response = await api.get('/auth/me');
          set({ 
            user: response.data, 
            isAuthenticated: true 
          });
          console.log('🔄 User data refreshed:', response.data.email, 'Credits:', response.data.credits);
        } catch (error) {
          console.error('❌ Failed to fetch current user:', error);
          localStorage.removeItem('token');
          set({ 
            user: null, 
            token: null, 
            isAuthenticated: false 
          });
        }
      },

      updateCredits: (credits: number) => {
        const user = get().user;
        if (user) {
          set({ user: { ...user, credits } });
          console.log('💰 Credits updated to:', credits);
        }
      },
    }),
        {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        token: state.token,
      }),
    }
  )
);
