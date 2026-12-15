// Copy the shared view into a private deployment checkout. Never read the library
// or copy a file in the opposite direction. Run from the GitHub blog root.
import { cp, mkdir, readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = resolve('work/reading/.sites-checkout');
const manifest = JSON.parse(await readFile(join(root, '.openai/hosting.json'), 'utf8'));
const blog = JSON.parse(await readFile('.openai/hosting.json', 'utf8'));
if (!manifest.d1 || manifest.project_id !== blog.project_id)
  throw Error('Expected the private blog checkout');
await mkdir(join(root, 'components/reading'), { recursive: true });
for (const path of [
  'components/SiteHeader.tsx',
  'app/globals.css',
  'app/layout.tsx',
  'app/not-found.tsx',
  'app/notes/page.tsx',
  'app/notes/[slug]/page.tsx',
  'lib/site.ts',
  'public/woosu.svg',
  'public/woosu.png',
  'public/favicon.svg',
  'components/reading',
]) {
  await cp(path, join(root, path), { recursive: true });
}
