import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'mwoosu — research notes',
  description: 'research notes.',
  icons: { icon: '/favicon.png' },
  openGraph: {
    title: 'mwoosu',
    description: 'research notes.',
    type: 'website',
    locale: 'ko_KR',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'mwoosu — research notes' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'mwoosu',
    description: 'research notes.',
    images: ['/og.png'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
