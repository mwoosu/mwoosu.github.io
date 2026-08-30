import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteHeader } from '../../components/SiteHeader';
import { getAllPosts } from '../../lib/posts';

export const metadata: Metadata = {
  title: 'notes — mwoosu',
  description: 'research notes.',
};

export default function NotesPage() {
  const posts = getAllPosts();

  return (
    <main>
      <SiteHeader />
      <section className="archive-page">
        <header><h1>Notes</h1><span>{posts.length}</span></header>
        <div className="note-list">
          {posts.map((post) => (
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
