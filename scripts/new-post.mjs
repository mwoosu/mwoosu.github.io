import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const title = args.find((arg) => !arg.startsWith('--'));
const type = args.find((arg) => arg.startsWith('--type='))?.split('=')[1] ?? 'idea';
const validTypes = new Set(['paper-note', 'research-log', 'idea', 'methods']);

if (!title) {
  console.error('사용법: npm run new:post -- "글 제목" [--type=paper-note]');
  process.exit(1);
}

if (!validTypes.has(type)) {
  console.error('type은 paper-note, research-log, idea, methods 중 하나여야 합니다.');
  process.exit(1);
}

const now = new Date();
const date = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(now);

const asciiSlug = title
  .normalize('NFKD')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const fallbackSlug = `note-${date.replaceAll('-', '')}`;
const baseSlug = asciiSlug || fallbackSlug;
let slug = baseSlug;
let suffix = 2;

while (existsSync(resolve('content/posts', `${slug}.md`))) {
  slug = `${baseSlug}-${suffix}`;
  suffix += 1;
}

const bodyByType = {
  'paper-note': `## 한 문장 요약\n\n이 논문은 …\n\n## 왜 읽었나\n\n\n## 핵심 주장과 근거\n\n1. \n2. \n3. \n\n## 이해되지 않은 점\n\n\n## 내 연구와 연결하기\n\n\n## 다음 질문\n\n- `,
  'research-log': `## 이번 주의 질문\n\n\n## 한 일\n\n- \n\n## 관찰\n\n\n## 지금의 해석\n\n\n## 다음 행동\n\n- `,
  idea: `## 지금 붙잡고 싶은 생각\n\n\n## 왜 흥미로운가\n\n\n## 아직 모르는 것\n\n- \n\n## 다음에 확인할 것\n\n- `,
  methods: `## 해결하려던 문제\n\n\n## 사용한 방법\n\n\n## 잘된 점 / 아쉬운 점\n\n\n## 다시 쓸 때 기억할 것\n\n- `,
};

const paperFrontmatter = type === 'paper-note'
  ? `paper:\n  title: \"\"\n  authors: \"\"\n  venue: \"\"\n  year: \"\"\n  url: \"\"\n`
  : '';

const source = `---\ntitle: ${title}\ndate: ${date}\ncategory: ${type}\ndescription: 이 글을 한 문장으로 소개해 주세요.\ntags:\n  - draft\n${paperFrontmatter}draft: true\n---\n\n${bodyByType[type]}\n`;
const target = resolve('content/posts', `${slug}.md`);

await writeFile(target, source, { flag: 'wx' });
console.log(`새 초안을 만들었습니다: ${target}`);
console.log('글을 다 쓴 뒤 draft: false로 바꾸면 웹사이트에 공개됩니다.');
