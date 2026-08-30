import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteFooter } from '../../../components/SiteFooter';
import { SiteHeader } from '../../../components/SiteHeader';
import { formatPostDate, getAllPosts, getPost } from '../../../lib/posts';

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  return {
    title: `${post.title} — mwoosu`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      images: [],
    },
    twitter: { card: 'summary', title: post.title, description: post.description, images: [] },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const posts = getAllPosts();
  const index = posts.findIndex((item) => item.slug === post.slug);
  const newer = posts[index - 1];
  const older = posts[index + 1];

  return (
    <main>
      <SiteHeader />
      <article className="post-shell">
        <header className="post-header">
          <Link className="back-link" href="/notes">← notes</Link>
          <p className="post-meta">{formatPostDate(post.date)} · {post.categoryLabel.toLowerCase()} · {post.readingTime} min</p>
          <h1>{post.title}</h1>
          <p>{post.description}</p>
        </header>

        {post.paper?.title && (
          <aside className="paper-info">
            <strong>{post.paper.title}</strong>
            <span>{[post.paper.authors, post.paper.venue, post.paper.year].filter(Boolean).join(' · ')}</span>
            {post.paper.url && <a href={post.paper.url} target="_blank" rel="noreferrer">source ↗</a>}
          </aside>
        )}

        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />

        <nav className="post-navigation" aria-label="이전 및 다음 글">
          {newer ? <Link href={`/notes/${newer.slug}`}>← {newer.title}</Link> : <span />}
          {older && <Link href={`/notes/${older.slug}`}>{older.title} →</Link>}
        </nav>
      </article>
      <SiteFooter />
    </main>
  );
}
