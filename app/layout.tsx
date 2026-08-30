import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'mwoosu.fieldnotes — 연구하고 기록하는 사람의 노트',
  description:
    '논문에서 건진 문장, 실험에서 배운 것, 아직 답을 찾지 못한 질문을 기록하는 연구 노트.',
  icons: { icon: '/favicon.png' },
  openGraph: {
    title: 'mwoosu.fieldnotes',
    description: '읽고, 의심하고, 다시 써보는 연구 노트',
    type: 'website',
    locale: 'ko_KR',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'mwoosu.fieldnotes' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'mwoosu.fieldnotes',
    description: '읽고, 의심하고, 다시 써보는 연구 노트',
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
