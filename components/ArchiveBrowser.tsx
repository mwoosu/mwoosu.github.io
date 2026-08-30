'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type ArchivePost = {
  slug: string;
  title: string;
  date: string;
  category: string;
  categoryLabel: string;
  description: string;
  tags: string[];
};

export function ArchiveBrowser({
  posts,
  categories,
}: {
  posts: ArchivePost[];
  categories: Array<[string, string]>;
}) {
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    const category = window.location.hash.replace('#', '');
    if (categories.some(([key]) => key === category)) setActiveCategory(category);
  }, [categories]);

  const visiblePosts = activeCategory === 'all'
    ? posts
    : posts.filter((post) => post.category === activeCategory);

  function selectCategory(category: string) {
    setActiveCategory(category);
    window.history.replaceState(null, '', category === 'all' ? window.location.pathname : `#${category}`);
  }

  return (
    <>
      <div className="filter-list" aria-label="글 종류 필터">
        <button className={activeCategory === 'all' ? 'active' : ''} onClick={() => selectCategory('all')} type="button">
          All <span>{posts.length}</span>
        </button>
        {categories.map(([key, label]) => {
          const count = posts.filter((post) => post.category === key).length;
          return (
            <button className={activeCategory === key ? 'active' : ''} onClick={() => selectCategory(key)} type="button" key={key}>
              {label} <span>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="archive-list">
        {visiblePosts.map((post, index) => (
          <article className="archive-row" key={post.slug}>
            <div className="archive-number">{String(index + 1).padStart(2, '0')}</div>
            <div>
              <p className="note-meta"><span>{post.categoryLabel}</span>{post.date}</p>
              <h2><Link href={`/notes/${post.slug}`}>{post.title}</Link></h2>
              <p>{post.description}</p>
              <div className="tag-list">
                {post.tags.map((tag) => <span key={tag}>#{tag}</span>)}
              </div>
            </div>
            <Link className="archive-arrow" href={`/notes/${post.slug}`} aria-label={`${post.title} 읽기`}>↗</Link>
          </article>
        ))}
        {visiblePosts.length === 0 && <p className="empty-state">이 분류에는 아직 공개된 글이 없습니다.</p>}
      </div>
    </>
  );
}
