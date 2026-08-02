import type { Metadata, Viewport } from 'next';
import { bs } from '@/i18n';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: bs.appName,
    template: `%s · ${bs.appName}`,
  },
  description: bs.tagline,
  // This is a private business tool; there is nothing to index.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bs">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
