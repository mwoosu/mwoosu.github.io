import type { ReactNode } from 'react';
import { readingUrl } from '../lib/site';

export function SiteHeader({
  reading = false,
  notes = false,
  home = '',
  children,
}: {
  reading?: boolean;
  notes?: boolean;
  home?: string;
  children?: ReactNode;
}) {
  return (
    <header className="site-header">
      <a className="site-name" href={home + '/'}>
        {/* The vector wordmark is served directly on both static and private hosts. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/woosu.svg" alt="woosu" width="119" height="26" />
      </a>
      <nav aria-label="블로그">
        <a href={home + '/notes/'} aria-current={notes ? 'page' : undefined}>notes</a>
        <a
          href={home ? '/reading/' : readingUrl}
          referrerPolicy="no-referrer"
          aria-current={reading ? 'page' : undefined}
        >
          reading
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            role="img"
            aria-label="비공개"
          >
            <rect x="3.4" y="7" width="9.2" height="7.2" rx="1.5" />
            <path d="M5 7V4.9a3 3 0 0 1 6 0V7M8 10v1.5" />
          </svg>
        </a>
      </nav>
      {children}
    </header>
  );
}
