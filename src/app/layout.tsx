import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://ganga-schedule-universal.vercel.app'),
  title: 'Ganga Schedule Universal',
  description: 'Premium monthly work schedule calendar powered by Neon Postgres. No Google Sheets.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
