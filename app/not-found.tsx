import { SiteHeader } from '../components/SiteHeader';

export default function NotFound() {
  return (
    <main>
      <SiteHeader />
      <section className="not-found">
        <h1>404.</h1>
        <a href="/">← home</a>
      </section>
    </main>
  );
}
