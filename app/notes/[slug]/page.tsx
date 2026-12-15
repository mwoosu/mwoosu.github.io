import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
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
    title: `${post.title} — woosu`,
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

  return (
    <>
      <SiteHeader notes />
      <main className="post-shell">
        <article>
          <header className="post-header">
            <h1>{post.title}</h1>
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          </header>
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        </article>
      </main>
    </>
  );
}
