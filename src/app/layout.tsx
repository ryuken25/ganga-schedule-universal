import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://ganga-schedule-universal.vercel.app'),
  title: "ガンガのスケジュール | Ganga's Schedule",
  description: 'ガンガのスケジュール — monthly work & garbage calendar',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
