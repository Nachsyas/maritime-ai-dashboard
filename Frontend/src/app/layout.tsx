import MarketTicker from '@/components/analytics/MarketTicker';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Maritime AI Intelligence',
  description: 'Cinematic AI Dashboard for Maritime Analytics',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#0a0f1c] text-slate-200 antialiased overflow-hidden">
        {children}
        <MarketTicker />
      </body>
    </html>
  );
}