import { mkdir, readdir, rename } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = join(process.cwd(), 'dist/client');

async function collectHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectHtmlFiles(path));
    if (entry.isFile() && entry.name.endsWith('.html')) files.push(path);
  }

  return files;
}

const htmlFiles = await collectHtmlFiles(root);

for (const source of htmlFiles) {
  const pagePath = relative(root, source);
  if (pagePath === 'index.html' || pagePath === '404.html' || pagePath.endsWith('/index.html')) continue;

  const targetDirectory = source.slice(0, -'.html'.length);
  await mkdir(targetDirectory, { recursive: true });
  await rename(source, join(targetDirectory, 'index.html'));
}

console.log('GitHub Pages용 경로를 준비했습니다.');
