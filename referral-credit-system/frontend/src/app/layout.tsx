'use client';

import { useEffect } from 'react';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ToastContainer } from '@/components/ui/Toast';
import { useAuthStore } from '@/store/authStore';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    // Initialize auth on app load
    initialize();
  }, [initialize]);

  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window !== 'undefined') {
                  window.addEventListener('error', function(e) {
                    if (e.message && (e.message.includes('MetaMask') || e.message.includes('ethereum'))) {
                      e.preventDefault();
                      e.stopPropagation();
                      return false;
                    }
                  });
                  
                  window.addEventListener('unhandledrejection', function(e) {
                    if (e.reason && e.reason.message && (e.reason.message.includes('MetaMask') || e.reason.message.includes('ethereum'))) {
                      e.preventDefault();
                      e.stopPropagation();
                      return false;
                    }
                  });

                  if (window.ethereum) {
                    window.ethereum.autoRefreshOnNetworkChange = false;
                  }
                }
              })();
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
        </div>
        <ToastContainer />
      </body>
    </html>
  );
}