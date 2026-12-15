import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://woosu.dev'),
  title: 'woosu',
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
  openGraph: {
    title: 'woosu',
    siteName: 'woosu',
    type: 'website',
    locale: 'ko_KR',
    images: [{ url: '/woosu.png', width: 1200, height: 630, alt: 'woosu' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'woosu',
    images: ['/woosu.png'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
