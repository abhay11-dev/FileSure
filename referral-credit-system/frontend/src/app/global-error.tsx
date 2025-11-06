'use client';

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  // Suppress MetaMask errors globally
  if (error?.message?.includes('MetaMask') || error?.message?.includes('ethereum')) {
    return null;
  }

  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <h2 className="text-2xl font-bold">Something went wrong!</h2>
        </div>
      </body>
    </html>
  );
}