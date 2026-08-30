import Link from 'next/link';
import { siteConfig } from '../lib/site';

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="홈으로">
        <span className="wordmark-mark">{siteConfig.shortName}</span>
        <span>{siteConfig.name}</span>
      </Link>
      <nav aria-label="주요 메뉴">
        <Link href="/notes">Notes</Link>
        <Link href="/#topics">Topics</Link>
        <Link href="/about">About</Link>
      </nav>
      <a className="header-link" href={siteConfig.github} target="_blank" rel="noreferrer">
        GitHub <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}
