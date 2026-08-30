import Link from 'next/link';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { getAllPosts } from '../lib/posts';

export default function Home() {
  const posts = getAllPosts();

  return (
    <main>
      <SiteHeader />

      <section className="home-intro">
        <h1>읽고 쓰는<br />연구 노트.</h1>
        <p>papers · experiments · ideas</p>
      </section>

      <section className="note-index">
        <header>
          <h2>Notes</h2>
          <Link href="/notes">all {posts.length}</Link>
        </header>
        <div className="note-list">
          {posts.slice(0, 8).map((post) => (
            <article className="note-row" key={post.slug}>
              <time>{post.date.replaceAll('-', '.')}</time>
              <h3><Link href={`/notes/${post.slug}`}>{post.title}</Link></h3>
              <span>{post.categoryLabel.toLowerCase()}</span>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
