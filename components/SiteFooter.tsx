import Link from 'next/link';
import { siteConfig } from '../lib/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="wordmark" href="/">
        <span className="wordmark-mark">{siteConfig.shortName}</span>
        <span>{siteConfig.name}</span>
      </Link>
      <p>Notes on research, papers, and everything in between.</p>
      <p>© {new Date().getFullYear()} {siteConfig.author}</p>
    </footer>
  );
}
