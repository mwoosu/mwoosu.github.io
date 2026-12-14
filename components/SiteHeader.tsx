import type { ReactNode } from 'react';

export function SiteHeader({
  reading = false,
  home = '',
  children,
}: {
  reading?: boolean;
  home?: string;
  children?: ReactNode;
}) {
  return (
    <header className="site-header">
      <a className="site-name" href={home + '/'}>
        woosu
      </a>
      <nav aria-label="블로그">
        <a href={home + '/notes/'}>notes</a>
        <a href="/reading/" aria-current={reading ? 'page' : undefined}>
          reading
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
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
