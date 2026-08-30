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
    title: `${post.title} — mwoosu.fieldnotes`,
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
  const currentIndex = posts.findIndex((item) => item.slug === post.slug);
  const nextPost = posts[currentIndex + 1];
  const previousPost = posts[currentIndex - 1];

  return (
    <main>
      <SiteHeader />
      <article className="post-shell">
        <header className="post-header">
          <Link className="back-link" href="/notes">← 모든 글</Link>
          <p className="note-meta"><span>{post.categoryLabel}</span>{formatPostDate(post.date)} · {post.readingTime}분 읽기</p>
          <h1>{post.title}</h1>
          <p className="post-description">{post.description}</p>
          <div className="tag-list">{post.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
        </header>

        {post.paper && (
          <aside className="paper-info">
            <p>THIS NOTE IS ABOUT</p>
            <strong>{post.paper.title}</strong>
            <span>{post.paper.authors}</span>
            <span>{[post.paper.venue, post.paper.year].filter(Boolean).join(' · ')}</span>
            {post.paper.url && <a href={post.paper.url} target="_blank" rel="noreferrer">원문 보기 ↗</a>}
          </aside>
        )}

        <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />

        <footer className="post-footer">
          <p>끝까지 읽어주셔서 고맙습니다.</p>
          <Link href="/notes">다른 노트 이어서 읽기 →</Link>
        </footer>

        <nav className="post-navigation" aria-label="이전 및 다음 글">
          {previousPost ? (
            <Link href={`/notes/${previousPost.slug}`}><span>← NEWER</span><b>{previousPost.title}</b></Link>
          ) : <span />}
          {nextPost && (
            <Link href={`/notes/${nextPost.slug}`}><span>OLDER →</span><b>{nextPost.title}</b></Link>
          )}
        </nav>
      </article>
      <SiteFooter />
    </main>
  );
}
