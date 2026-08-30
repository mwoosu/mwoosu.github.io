import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../components/SiteHeader';
import { getAllPosts } from '../../lib/posts';

export const metadata: Metadata = {
  title: 'notes — woosu',
};

export default function NotesPage() {
  const posts = getAllPosts();

  return (
    <main>
      <SiteHeader />
      <section className="notes-page">
        {posts.map((post) => (
          <article className="note-row" key={post.slug}>
            <time>{post.date.replaceAll('-', '.')}</time>
            <h2><Link href={`/notes/${post.slug}`}>{post.title}</Link></h2>
          </article>
        ))}
      </section>
    </main>
  );
}
