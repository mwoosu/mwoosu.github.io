import Link from 'next/link';
import { siteConfig } from '../lib/site';

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" href="/">{siteConfig.name}</Link>
      <nav aria-label="주요 메뉴">
        <Link href="/notes">notes</Link>
        <a href={siteConfig.github} target="_blank" rel="noreferrer">github ↗</a>
      </nav>
    </header>
  );
}
