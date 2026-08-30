import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/">woosu</Link>
      <Link href="/notes">notes</Link>
    </header>
  );
}
