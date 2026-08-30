import type { Metadata } from 'next';
import { ArchiveBrowser } from '../../components/ArchiveBrowser';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteHeader } from '../../components/SiteHeader';
import { formatPostDate, getAllPosts } from '../../lib/posts';
import { categoryLabels } from '../../lib/site';

export const metadata: Metadata = {
  title: '모든 글 — mwoosu.fieldnotes',
  description: '논문 노트, 연구 기록, 아이디어와 방법론을 모아둔 글 목록.',
};

export default function NotesPage() {
  const posts = getAllPosts().map((post) => ({
    slug: post.slug,
    title: post.title,
    date: formatPostDate(post.date),
    category: post.category,
    categoryLabel: post.categoryLabel,
    description: post.description,
    tags: post.tags,
  }));

  return (
    <main>
      <SiteHeader />
      <section className="archive-hero">
        <p className="section-kicker">THE ARCHIVE</p>
        <h1>모든 연구 노트</h1>
        <p>
          읽고 생각한 흔적을 시간순으로 모았습니다.
          <br />완성된 결론보다 다음 질문으로 이어지는 기록들입니다.
        </p>
      </section>

      <section className="archive-section">
        <ArchiveBrowser posts={posts} categories={Object.entries(categoryLabels)} />
      </section>
      <SiteFooter />
    </main>
  );
}
