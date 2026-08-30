import { JSON_SCHEMA, load } from 'js-yaml';
import { marked } from 'marked';
import { categoryLabels } from './site';

export type Post = {
  slug: string;
  title: string;
  date: string;
  category: string;
  categoryLabel: string;
  description: string;
  tags: string[];
  draft: boolean;
  readingTime: number;
  content: string;
  html: string;
  paper?: {
    title?: string;
    authors?: string;
    venue?: string;
    year?: string;
    url?: string;
  };
};

const postModules = import.meta.glob('../content/posts/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

function readingTime(markdown: string) {
  const words = markdown.replace(/[#>*_`\[\]()-]/g, ' ').trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 220));
}

function parseFrontmatter(source: string) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {} as Record<string, unknown>, content: source };

  return {
    data: (load(match[1], { schema: JSON_SCHEMA }) ?? {}) as Record<string, unknown>,
    content: source.slice(match[0].length),
  };
}

function toPost(path: string, source: string): Post {
  const { data, content } = parseFrontmatter(source);
  const slug = path.split('/').pop()?.replace(/\.md$/, '') ?? '';
  const category = String(data.category ?? 'idea');

  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? ''),
    category,
    categoryLabel: categoryLabels[category] ?? category.toUpperCase(),
    description: String(data.description ?? ''),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    draft: Boolean(data.draft),
    readingTime: readingTime(content),
    content,
    html: marked.parse(content, { async: false }) as string,
    paper: data.paper && typeof data.paper === 'object' ? data.paper as Post['paper'] : undefined,
  };
}

export function getAllPosts({ includeDrafts = false } = {}) {
  return Object.entries(postModules)
    .map(([path, source]) => toPost(path, source))
    .filter((post) => includeDrafts || !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string) {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getCategoryCounts() {
  return getAllPosts().reduce<Record<string, number>>((counts, post) => {
    counts[post.category] = (counts[post.category] ?? 0) + 1;
    return counts;
  }, {});
}

export function formatPostDate(date: string, withYear = true) {
  if (!date) return '';
  return new Intl.DateTimeFormat('ko-KR', {
    year: withYear ? 'numeric' : undefined,
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  }).format(new Date(`${date}T00:00:00+09:00`));
}
