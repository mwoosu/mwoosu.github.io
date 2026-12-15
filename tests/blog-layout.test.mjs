import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('Home and notes only list published writing, with no empty-state filler', async (t) => {
  const server = await createServer({
    configFile: false,
    logLevel: 'silent',
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => server.close());
  const { getAllPosts, getPost } = await server.ssrLoadModule('/lib/posts.ts');
  const posts = getAllPosts({ includeDrafts: true });
  const published = posts.filter((post) => !post.draft);
  const { default: Home } = await server.ssrLoadModule('/app/page.tsx');
  const { default: Notes } = await server.ssrLoadModule('/app/notes/page.tsx');
  const home = renderToStaticMarkup(createElement(Home));
  assert.equal(home, renderToStaticMarkup(createElement(Notes)));
  assert.match(home, /href="https:\/\/reading\.woosu\.dev\/"/);
  assert.equal((home.match(/class="note-row"/g) ?? []).length, published.length);
  if (!published.length) assert.match(home, /<main[^>]*><\/main>/);
  for (const post of posts) {
    assert.equal(home.includes('href="/notes/' + post.slug + '/"'), !post.draft);
    if (post.draft) assert.equal(getPost(post.slug), undefined);
  }
});
