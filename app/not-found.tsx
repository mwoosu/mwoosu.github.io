import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';

export default function NotFound() {
  return (
    <main>
      <SiteHeader />
      <section className="not-found">
        <h1>404.</h1>
        <Link href="/">← home</Link>
      </section>
    </main>
  );
}
