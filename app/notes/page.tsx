import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteHeader } from '../../components/SiteHeader';
import { formatPostDate, getAllPosts } from '../../lib/posts';
import { categoryLabels } from '../../lib/site';

export const metadata: Metadata = {
  title: '모든 글 — mwoosu.fieldnotes',
  description: '논문 노트, 연구 기록, 아이디어와 방법론을 모아둔 글 목록.',
};

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const allPosts = getAllPosts();
  const posts = category ? allPosts.filter((post) => post.category === category) : allPosts;
  const currentLabel = category ? categoryLabels[category] : undefined;

  return (
    <main>
      <SiteHeader />
      <section className="archive-hero">
        <p className="section-kicker">THE ARCHIVE</p>
        <h1>{currentLabel ?? '모든 연구 노트'}</h1>
        <p>
          읽고 생각한 흔적을 시간순으로 모았습니다.
          <br />완성된 결론보다 다음 질문으로 이어지는 기록들입니다.
        </p>
      </section>

      <section className="archive-section">
        <div className="filter-list" aria-label="글 종류 필터">
          <Link className={!category ? 'active' : ''} href="/notes">All <span>{allPosts.length}</span></Link>
          {Object.entries(categoryLabels).map(([key, label]) => {
            const count = allPosts.filter((post) => post.category === key).length;
            return (
              <Link className={category === key ? 'active' : ''} href={`/notes?category=${key}`} key={key}>
                {label} <span>{count}</span>
              </Link>
            );
          })}
        </div>

        <div className="archive-list">
          {posts.map((post, index) => (
            <article className="archive-row" key={post.slug}>
              <div className="archive-number">{String(index + 1).padStart(2, '0')}</div>
              <div>
                <p className="note-meta"><span>{post.categoryLabel}</span>{formatPostDate(post.date)}</p>
                <h2><Link href={`/notes/${post.slug}`}>{post.title}</Link></h2>
                <p>{post.description}</p>
                <div className="tag-list">
                  {post.tags.map((tag) => <span key={tag}>#{tag}</span>)}
                </div>
              </div>
              <Link className="archive-arrow" href={`/notes/${post.slug}`} aria-label={`${post.title} 읽기`}>↗</Link>
            </article>
          ))}
          {posts.length === 0 && <p className="empty-state">이 분류에는 아직 공개된 글이 없습니다.</p>}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
