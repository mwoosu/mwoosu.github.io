import { SiteHeader } from '../../components/SiteHeader';
import { getAllPosts } from '../../lib/posts';

export default function NotesPage() {
  const posts = getAllPosts();

  return (
    <>
      <SiteHeader notes />
      <main className="notes-page" aria-label="글 목록">
        {posts.map((post) => (
          <a className="note-row" key={post.slug} href={`/notes/${post.slug}/`}>
            <span>{post.title}</span>
            <time dateTime={post.date}>{post.date.replaceAll('-', '.')}</time>
          </a>
        ))}
      </main>
    </>
  );
}
