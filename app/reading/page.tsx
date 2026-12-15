import type { Metadata } from 'next';
import { SiteHeader } from '../../components/SiteHeader';
import { readingUrl } from '../../lib/site';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// GitHub Pages is static. Only the authenticated origin mounts the editor.
// A fixed destination keeps all query strings, paper titles and fragments out.
const room = readingUrl;

export default function ReadingPage() {
  return (
    <>
      <meta httpEquiv="refresh" content={'0;url=' + room} />
      <SiteHeader reading />
      <main className="reading-gate">
        <p>비공개 서재로 이동합니다.</p>
        <a href={room} referrerPolicy="no-referrer">
          내 계정으로 서재 열기
        </a>
      </main>
    </>
  );
}
