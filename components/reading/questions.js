import { common, sources } from './references.js';

// Keshav's quick survey, adapted to include a figure or formulation from §2.2.
// A mark records a place visited. It is never a precondition for taking notes.
export const skim = [
  {
    place: '제목 · 초록 · 서론',
    text: ['Identify the problem and why it matters.', '무슨 문제를 왜 풀려는지 찾는다.'],
    ref: '§2.1',
  },
  {
    place: '소제목 · 그림 · 수식',
    text: ['Trace the approach and spot a key assumption.', '접근법과 중요한 가정 하나를 짚는다.'],
    ref: '§2.1–2.2',
  },
  {
    place: '결론 · 참고문헌',
    text: ['Look for what this adds to earlier work.', '기존 연구에서 무엇이 달라졌는지 본다.'],
    ref: '§2.1',
  },
];

// Each of Griswold's original questions appears once, under the decision it helps with.
export const core = [
  {
    key: 'approach',
    label: '문제와 해법',
    text: ['What problem did the authors tackle, and how?', '저자들은 어떤 문제를 어떻게 풀었나?'],
    ids: [1, 2, 5],
  },
  {
    key: 'evidence',
    label: '근거와 한계',
    text: [
      'What does the evidence establish, and under what conditions?',
      '어떤 근거로 어디까지 믿을 수 있나?',
    ],
    ids: [3, 4],
  },
  {
    key: 'transfer',
    label: '내 연구에 적용',
    text: ['What will I take from this paper into my own work?', '내 연구에 무엇을 가져갈까?'],
    ids: [6, 7, 8],
  },
].map((q) => ({ ...q, follow: q.ids.map((i) => common[i - 1]), url: sources[1][1] }));

// Paper-specific anchors, in reading-copy order. Each location has its own answer.
const anchors = {
  'paper-1': [[1], [0, 2]],
  'paper-2': [[0], [1, 2]],
  'paper-3': [[0, 1], [2]],
  'paper-4': [
    [0, 1],
    [2, 3],
  ],
  'paper-5': [
    [0, 2],
    [1, 3],
  ],
  'paper-6': [
    [0, 2],
    [1, 3],
  ],
  'paper-7': [
    [0, 1],
    [2, 3],
  ],
  'paper-8': [
    [0, 1, 2],
    [3, 4],
  ],
  'paper-9': [
    [0, 1],
    [2, 3, 4],
  ],
  'paper-10': [
    [0, 1],
    [2, 3, 4],
  ],
};
export function locations(paper, group) {
  const ids = anchors[paper?.id]?.[group] || [];
  return ids.map((i) => ({ ...paper.steps[i], key: 'step' + i }));
}
export function checkedAt(b, idx) {
  const flags = /^[01]{3}$/.test(b.skim) ? b.skim : '000';
  return flags.slice(0, idx) + (flags[idx] === '1' ? '0' : '1') + flags.slice(idx + 1);
}

const first = {
  key: 'skim',
  label: '처음 훑기',
  text: ['What do I want to find out from this paper?', '이 논문에서 무엇을 알아내고 싶은가?'],
  cite: 'Keshav §2.1 응용',
  url: sources[0][1] + '#page=1',
};
const starts = [
  ['I want to know whether…', '이 논문을 읽고 나면, 나는 …을 알 수 있을까?'],
  ['Earlier approaches could not… The authors…', '기존 방법은 …에서 막혔다. 저자들은 …을 바꿨다.'],
  [
    'The result holds when… It is still unclear whether…',
    '…라는 조건에서는 …을 확인했다. 다만 …까지는 알 수 없다.',
  ],
  ['In my next experiment, I would…', '내 실험에서는 …을 바꿔서 …을 확인해 보고 싶다.'],
];
const depthLabels = [
  '연구 동기',
  '제안한 해법',
  '검증 방법',
  '내 평가',
  '새로운 기여',
  '후속 연구',
  '남은 질문',
  '얻은 교훈',
];

export const coreKeys = ['skim', ...core.map((c) => c.key)];
export const answerKeys = [
  ...coreKeys,
  ...common.map((q) => q.key),
  'rebuild',
  'deep',
  ...core.map((_, i) => 'guide' + i),
  ...Array.from({ length: 5 }, (_, i) => 'step' + i),
];
export function validAnswers(value) {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.entries(value).every(([key, body]) => answerKeys.includes(key) && typeof body === 'string')
  );
}

// The stable keys survive a changed display language, a re-ordered prompt or a renamed paper.
export function buildQuestions(x) {
  const list = [{ ...first, start: starts[0], children: [] }];
  core.forEach((group, i) => {
    const prompts = group.follow.map((q, j) => ({
      ...q,
      label: depthLabels[group.ids[j] - 1],
      cite: 'Griswold ' + group.ids[j] + ' 원문',
    }));
    if (i === 1)
      prompts.push({
        key: 'rebuild',
        label: '직접 재구성',
        cite: 'Keshav §2.3 응용',
        url: sources[0][1] + '#page=2',
        text: [
          'Could I reconstruct the result from the same assumptions?',
          '같은 가정에서 출발해 이 결과를 스스로 이끌어 낼 수 있을까?',
        ],
      });
    const specific = x
      ? [
          { key: 'guide' + i, label: '이 논문에 적용', text: x.guide[i] },
          ...locations(x, i).map((step) => ({ ...step, label: step.name })),
          ...(i === 2 ? [{ key: 'deep', label: '가정을 바꾼다면', text: x.deep }] : []),
        ].map((q) => ({ ...q, cite: x.ref + ' 응용', url: x.url, specific: true }))
      : [];
    list.push({
      ...group,
      start: starts[i + 1],
      cite: 'Griswold ' + group.ids.join('·') + ' 응용',
      children: [...specific, ...prompts].map((q) => ({ ...q, parent: group.key })),
    });
  });
  return list;
}
export const flatten = (list) => list.flatMap((group) => [group, ...group.children]);
export const hasText = (b, q) => !!b.answers?.[q.key]?.trim();
export const hasGroup = (b, q) => hasText(b, q) || q.children.some((t) => hasText(b, t));

export function activeKey(b, list) {
  if (b.done) return 'summary';
  if (['summary', 'note', 'draft', 'excerpts'].includes(b.focus)) return b.focus;
  const items = flatten(list);
  if (items.some((q) => q.key === b.focus)) return b.focus;
  if (b.prompt === 'off') return 'note';
  if (items.some((q) => q.key === b.prompt)) return b.prompt;
  if (b.stage && coreKeys.includes(b.stage)) return b.stage;
  if (b.note.trim()) return 'note';
  return b.stage === 'core' || b.draft.trim() || b.excerpts.trim() ? 'approach' : 'skim';
}

export function writtenSections(b, list) {
  const used = new Set();
  const pairs = flatten(list).map((q) => {
    used.add(q.key);
    return [q.key, q.text[1], b.answers?.[q.key]];
  });
  // Keep answers available even when importing a backup without its original catalog.
  for (const [key, v] of Object.entries(b.answers || {}))
    if (!used.has(key)) pairs.push([key, '추가 답변 · ' + key, v]);
  return [
    ...pairs,
    ['note', '자유 메모', b.note],
    ['excerpts', '원문 메모', b.excerpts],
    ['phrase', '고른 표현', b.phrase],
    ['meaning', '뜻과 쓰임', b.meaning],
    ['snapshot', '수정 전', b.snapshot !== b.draft ? b.snapshot : ''],
    ['draft', '내 영작', b.draft],
  ]
    .filter(([, , v]) => v?.trim())
    .map(([key, name, v]) => ({ key, name, body: v.trim() }));
}

export function blogDraft(b, sections, date) {
  const quote = JSON.stringify;
  return [
    '---',
    'title: ' + quote(b.title),
    'date: ' + date,
    'category: paper-note',
    'draft: true',
    'paper:',
    '  title: ' + quote(b.title),
    '  authors: ' + quote(b.ref),
    '  url: ' + quote(b.url),
    '---',
    '',
    ...sections.map((s) => '## ' + s.name + '\n\n' + s.body + '\n'),
  ].join('\n');
}
