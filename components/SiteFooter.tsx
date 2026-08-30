import { siteConfig } from '../lib/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} {siteConfig.name}</span>
      <a href={siteConfig.github} target="_blank" rel="noreferrer">github ↗</a>
    </footer>
  );
}
