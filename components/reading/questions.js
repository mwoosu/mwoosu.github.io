import { frameName, frameSections, framesOf, hasText } from './frames.js';
import { common, sources } from './references.js';

// Keshav (2016), §2.1. The five Cs guide a decision, not five more assignments.
export const skim = [
  {
    key: 'opening',
    en: 'Read the title, abstract and introduction closely.',
    ko: '제목·초록·서론을 주의 깊게 읽기',
  },
  {
    key: 'headings',
    en: 'Scan only the headings and subheadings.',
    ko: '각 절과 하위 절의 제목만 읽기',
  },
  {
    key: 'math',
    en: 'If there is math, skim it for the underlying theory.',
    ko: '수식이 있다면 훑어보고 이론적 배경 짚기',
  },
  { key: 'conclusion', en: 'Read the conclusion.', ko: '결론 읽기' },
  {
    key: 'references',
    en: 'Scan the references for papers you have read.',
    ko: '참고문헌을 훑으며 읽어 본 논문 찾기',
  },
];
export const fiveCs = [
  { term: 'Category', ko: '어떤 유형의 연구인가?', en: 'What kind of study is this?' },
  {
    term: 'Context',
    ko: '어떤 연구와 이론에 기반하는가?',
    en: 'Which studies and theories does it build on?',
  },
  {
    term: 'Correctness',
    ko: '가정이 일단 타당해 보이는가?',
    en: 'Do the assumptions seem reasonable at first glance?',
  },
  {
    term: 'Contributions',
    ko: '무엇을 새롭게 기여했는가?',
    en: 'What are the main contributions?',
  },
  { term: 'Clarity', ko: '명확하게 작성된 논문인가?', en: 'Is the paper clearly written?' },
];

export const validSkim = (value) =>
  typeof value === 'string' && /^(?:[01]{3}|[01]{5})?$/.test(value);

export function skimFlags(value) {
  if (!value || !validSkim(value)) return '00000';
  if (value.length === 5) return value;
  // The old middle mark combined headings and math, the last combined conclusion and references.
  const [opening, outline, end] = value;
  return opening + outline + outline + end + end;
}

// These are optional writing cues, separate from the cited questions and saved answers.
const questionStems = {
  g1: ['This problem matters because…', '이 문제가 중요한 이유는 …'],
  g2: ['The authors’ key idea is…', '저자의 핵심 아이디어는 …'],
  g3: ['To test their approach, the authors…', '저자는 이 해법을 검증하기 위해 …'],
  g4: ['From this evidence, I can conclude that …', '이 근거로 말할 수 있는 건 …'],
  g5: ['What this study adds is…', '이 연구가 새로 보탠 건 …'],
  g6: ['If I were to build on this work, I’d…', '이 연구를 이어 간다면 …'],
  g7: ['I still wonder…', '아직 궁금한 건 …'],
  g8: ['My main takeaway is…', '내게 이 논문의 핵심은 …'],
};

// Each of Griswold's original questions appears once, under the decision it helps with.
export const core = [
  {
    key: 'approach',
    label: '문제와 해법',
    englishLabel: 'Problem and approach',
    where: ['Introduction · Methods', '서론 · 관련 연구 · 방법'],
    hint: ['How would I solve this under the same assumptions?', '같은 조건에서 나라면 어떻게 풀까?'],
    stem: ['I’d start by…', '나라면 먼저 …'],
    text: ['What problem did the authors tackle, and how?', '저자들은 어떤 문제를 어떻게 풀었나?'],
    ids: [1, 2, 5],
  },
  {
    key: 'evidence',
    label: '근거와 한계',
    englishLabel: 'Evidence and limits',
    where: ['Proof · Results', '증명 · 실험 결과'],
    hint: ['What assumptions does this conclusion rest on?', '이 결론에는 어떤 전제가 깔려 있을까?'],
    stem: ['For this conclusion to hold, …', '이 결론이 성립하려면 …'],
    text: [
      'What does the evidence establish, and under what conditions?',
      '어떤 근거로 어디까지 믿을 수 있나?',
    ],
    ids: [3, 4],
  },
  {
    key: 'transfer',
    label: '내 연구에 가져갈 것',
    englishLabel: 'What I can use',
    where: ['Discussion · Conclusion', '논의 · 결론'],
    hint: ['Where does this connect with my research or writing?', '내 연구나 글과 맞닿는 대목은 어디일까?'],
    stem: ['In my own work, …', '내 연구에 비춰 보면 …'],
    text: ['What will I take from this paper into my own work?', '내 연구에 무엇을 가져갈까?'],
    ids: [7, 6, 8],
  },
].map((q) => ({ ...q, follow: q.ids.map((i) => common[i - 1]), url: sources[1][1] }));

export function checkedAt(b, idx) {
  const flags = skimFlags(b.skim);
  return flags.slice(0, idx) + (flags[idx] === '1' ? '0' : '1') + flags.slice(idx + 1);
}

const first = {
  key: 'skim',
  label: '처음 훑기',
  text: ['What do I want to find out from this paper?', '이 논문에서 무엇을 알아내고 싶은가?'],
  cite: 'Keshav §2.1 응용',
  url: sources[0][1] + '#page=1',
};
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
    Object.entries(value).every(
      ([key, body]) => answerKeys.includes(key) && typeof body === 'string',
    )
  );
}

// The stable keys survive a changed display language, a re-ordered prompt or a renamed paper.
export function buildQuestions() {
  const list = [{ ...first, children: [] }];
  core.forEach((group, i) => {
    const prompts = group.follow.map((q, j) => ({
      ...q,
      stem: questionStems[q.key],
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
    list.push({
      ...group,
      cite: 'Griswold ' + group.ids.join('·') + ' 응용',
      children: prompts.map((q) => ({ ...q, parent: group.key })),
    });
  });
  return list;
}
export const flatten = (list) => list.flatMap((group) => [group, ...group.children]);

function related(q) {
  if (q.key === 'skim') return 'g1';
  if (q.key === 'rebuild') return 'g4';
  if (q.key === 'deep') return 'g6';
  if (q.key === 'guide0') return 'g2';
  if (q.key === 'guide1' || q.key.startsWith('step')) return 'g3';
  return 'g8';
}

// One writing space per group. Retain any earlier answers under their own
// questions, in their original fields, without merging or copying their text.
export function journalGroups(list, answers = {}) {
  const byKey = new Map(flatten(list).map((q) => [q.key, q]));
  const groups = list.filter((g) => g.key !== 'skim').map((g) => ({
    ...g,
    prompts: g.children.filter((q) => q.number).map((q) => ({
      ...q,
      hasAnswer: !!answers[q.key]?.trim(),
      prior: [],
    })),
  }));
  const main = new Map(groups.flatMap((g) => g.prompts.map((q) => [q.key, q])));
  for (const [key, body] of Object.entries(answers)) {
    if (!body.trim() || main.has(key) || groups.some((g) => g.key === key)) continue;
    const q = byKey.get(key) || { key, text: ['Earlier note', '이전 메모'] };
    main.get(related(q)).prior.push(q);
  }
  return groups;
}

// Use what the reader kept, never how many prompts they completed.
export function hasReading(b) {
  return !!(
    b.done ||
    b.bookmark?.trim() ||
    b.note?.trim() ||
    b.excerpts?.trim() ||
    Object.values(b.answers || {}).some((v) => v.trim()) ||
    framesOf(b).some(hasText)
  );
}

export function takeaway(b) {
  return b.answers?.transfer?.trim() || b.answers?.g8?.trim() || '';
}

// Resolve the saved field against the current text. A cleared answer or
// removed excerpt must not leave a shortcut to an empty or missing editor.
export function resumeTarget(b) {
  const key = b.focus;
  if (!key || key === 'note') return null;
  const text = key === 'excerpts' ? b.excerpts : b.answers?.[key];
  if (text?.trim()) return { name: key, text };
  if (key !== 'draft' && !key.startsWith('frame.')) return null;
  const frames = framesOf(b);
  const name = key === 'draft' ? frameName(frames[0].id, 'mine') : key;
  for (const f of frames) {
    for (const field of ['quote', 'mine', 'pattern', 'cue', 'reuse']) {
      if (frameName(f.id, field) === name && f[field].trim()) return { name, text: f[field] };
    }
  }
  return null;
}

export function readingPreview(b) {
  const texts = [
    !b.done && b.bookmark,
    takeaway(b),
    b.bookmark,
    resumeTarget(b)?.text,
    b.note,
    ...Object.values(b.answers || {}),
    b.excerpts,
    ...framesOf(b).flatMap((f) => [f.mine, f.pattern, f.quote]),
  ];
  const text = texts.find((v) => typeof v === 'string' && v.trim());
  return text?.trim().replace(/\s+/g, ' ').slice(0, 140) || '';
}

export function writtenSections(b, list) {
  // New notes read in the same order as the sheet, even when written backwards.
  // Older notebooks keep their original sequence and question headings.
  const entries = Object.entries(b.answers || {}).filter(([, v]) => v.trim());
  const grouped = entries.every(([key]) => core.some((g) => g.key === key));
  const byKey = new Map(flatten(list).map((q) => [q.key, q.text[1]]));
  const pairs = grouped
    ? core.map((g) => [g.key, g.label, b.answers?.[g.key]])
    : entries.map(([key, v]) => [key, byKey.get(key) || '이전 메모', v]);
  return [
    ['note', '읽으며 든 생각', b.note],
    ...pairs,
    ['excerpts', '원문 메모', b.excerpts],
    ...frameSections(b).map(({ key, name, body }) => [key, name, body]),
  ]
    .filter(([, , v]) => v?.trim())
    .map(([key, name, v]) => ({ key, name, body: v.trim() }));
}

// The exported request should make sense even when the only input is a quote.
export function feedbackRequest(b) {
  if (b.feedback?.trim()) return b.feedback.trim();
  const frames = framesOf(b);
  const requests = [];
  const written = Object.keys(b.answers || {}).filter((key) => b.answers[key].trim());
  if (b.note?.trim() || written.length) {
    if (b.note?.trim() || written.some((key) => !['transfer', 'g6', 'g7', 'g8'].includes(key))) {
      requests.push('저자의 주장과 내 해석을 구분해 주세요. 메모에서 주장과 근거가 잘 이어지는지, 어디까지 믿을 수 있는지 짚어 주세요.');
    }
    requests.push('내 질문에 어디까지 답할 수 있는지 짚어 주세요. 결론을 바꿀 만한 조건이 있다면 하나만 골라 어떻게 확인할지 제안해 주세요. 메모에 없는 사실은 추측하지 마세요.');
  }
  if (frames.some((f) => f.quote.trim()) || b.excerpts?.trim()) {
    requests.push(
      '영어 원문에서 재사용할 표현을 골라 쓰임별로 묶어 주세요.',
      '원문의 표현과 어순을 유지하고 바뀌는 부분만 [목적], [방법]처럼 표시해 문장 틀을 만들어 주세요.',
      '각 틀의 뜻과 쓰임, 내 연구에 맞는 영어 예문과 한국어 번역을 주세요. 변형은 따로 구분해 주세요.',
    );
  }
  if (frames.some((f) => f.mine.trim() || f.reuse.trim() || f.before.trim())) {
    requests.push('원문과 내 영작을 구분하고, 의도에 맞게 내 영작만 최소한으로 고쳐 이유를 한국어로 설명해 주세요.');
  } else if (frames.some((f) => f.pattern.trim() || f.cue.trim())) {
    requests.push('내가 적은 틀과 우리말 단서가 자연스럽게 맞는지 확인해 주세요.');
  }
  return requests.join('\n');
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
