// The section locates a sentence. The move describes why a writer needs it.
// Original practice examples. The links lead to related academic writing guidance.
const base = 'https://www.phrasebank.manchester.ac.uk/';
export const guidance = {
  principles: base + 'about-academic-phrasebank/',
  korean: 'https://files.eric.ed.gov/fulltext/EJ1288089.pdf#page=21',
  engineering: 'https://www.kocw.net/home/search/kemView.do?kemId=1326732',
  practice:
    'https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/effects-of-distributed-practice-on-the-acquisition-of-verbnoun-collocations/AFDA91E8ECFDB03151056108E0341FA3',
};
export const moves = {
  purpose: {
    ko: '목적과 방법 잇기',
    en: 'Purpose',
    ref: 'describing-methods',
    form: 'In order to [verb + object], we [verb + object].',
    tip: 'In order to 뒤에는 목적을, we 뒤에는 실제로 한 일을 적어요. In order를 생략하고 To로 시작하는 건 이 틀의 짧은 변형이에요.',
    excerpt: 'In order to train our model, we define the loss …',
    paperSource: 'https://arxiv.org/pdf/1803.08475#page=5',

    example: [
      'In order to measure run time, we record the start and end times.',
      '실행 시간을 재기 위해 시작 시각과 종료 시각을 기록한다.',
    ],
  },
  step: {
    ko: '절차 설명하기',
    en: 'Procedure',
    ref: 'describing-methods',
    form: 'At each [step], we [action].',
    tip: 'each 뒤에는 단수 명사를 써요. 반복되는 동작은 we 뒤에 동사로 적어요.',
    example: ['At each iteration, we update the weights.', '반복할 때마다 가중치를 갱신한다.'],
  },
  define: {
    ko: '정의·가정 놓기',
    en: 'Definition',
    ref: 'writing-definitions',
    form: 'Let [symbol] denote [quantity].',
    tip: 'Let 다음에 기호를 놓고 denote를 원형으로 써요. 어떤 양인지 단위까지 밝혀요.',
    example: ['Let T denote the time limit in seconds.', 'T를 초 단위의 제한 시간으로 둔다.'],
  },
  control: {
    ko: '비교 조건 고정하기',
    en: 'Controls',
    ref: 'describing-methods',
    form: 'We vary [X] while keeping [Y] fixed.',
    tip: '바꾸는 것과 고정하는 것을 구별해요. keep과 fixed 사이에 고정할 대상을 넣어요.',
    example: [
      'We vary the penalty weight while keeping the time limit fixed.',
      '제한 시간은 고정하고 페널티 가중치를 바꾼다.',
    ],
  },
  compare: {
    ko: '차이·공통점 짚기',
    en: 'Comparison',
    ref: 'compare-and-contrast',
    form: '[A] and [B] differ in [aspect].',
    tip: '비교 대상을 같은 수준으로 맞춰요. differ in 뒤에 차이가 나는 측면을 명사로 써요.',
    example: [
      'The two solvers differ in how they select variables.',
      '두 솔버는 변수를 고르는 방식이 다르다.',
    ],
  },
  result: {
    ko: '관찰 결과 보고하기',
    en: 'Result',
    ref: 'reporting-results',
    form: '[Metric] fell from [A] to [B] when [change].',
    tip: 'from은 시작값, to는 끝값, by는 변화량이에요. 어떤 실험에서 나온 값인지 밝혀요.',
    example: [
      'Mean run time fell from 12 s to 9 s when we enabled caching.',
      '캐시를 켜자 평균 실행 시간이 12초에서 9초로 줄었다.',
    ],
  },
  interpret: {
    ko: '해석·한계 밝히기',
    en: 'Interpretation',
    ref: 'using-cautious-language',
    form: 'These results suggest that [claim].',
    tip: 'suggest that 뒤에는 주어와 동사가 있는 문장이 와요. 근거가 뒷받침하는 범위로 해석을 좁혀요.',
    example: [
      'These results suggest that restarts may help on small instances.',
      '이 결과는 작은 문제에서 재시작이 도움이 될 수 있음을 시사한다.',
    ],
  },
  prior: {
    ko: '선행연구 소개하기',
    en: 'Prior work',
    ref: 'referring-to-sources',
    form: '[Authors] ([year]) proposed [method] for [task].',
    tip: '누가 무엇을 제안했는지 원문에서 확인해요. 저자명과 연도는 인용 양식에 맞게 바꿔요.',
    example: [
      'Kool et al. (2019) proposed an attention model for routing problems.',
      'Kool 등(2019)은 경로 문제를 위한 어텐션 모형을 제안했다.',
    ],
    source: 'https://arxiv.org/abs/1803.08475',
  },
  gap: {
    ko: '미해결 문제 짚기',
    en: 'Research gap',
    ref: 'introducing-work',
    form: 'It remains unclear whether [open question].',
    tip: 'whether 뒤에는 주어가 동사보다 먼저 와요. 살펴본 문헌에서 실제로 미해결인 점만 적어요.',
    example: [
      'It remains unclear whether the same rule works under tighter deadlines.',
      '마감이 더 촉박해도 같은 규칙이 통할지는 아직 분명하지 않다.',
    ],
  },
  aim: {
    ko: '내 연구 소개하기',
    en: 'Contribution',
    ref: 'introducing-work',
    form: 'We propose [method] to [verb + object].',
    tip: 'propose 뒤에는 제안한 방법을, to 뒤에는 그 방법으로 하려는 일을 동사원형부터 써요.',
    example: [
      'We propose a repair heuristic to restore feasibility.',
      '실행 가능성을 회복하기 위한 복구 휴리스틱을 제안한다.',
    ],
  },
};
export const sections = {
  abstract: 'Abstract',
  intro: 'Introduction',
  related: 'Related work / Literature review',
  model: 'Problem / Model',
  method: 'Methods',
  experiment: 'Experiments',
  results: 'Results',
  discussion: 'Discussion',
  conclusion: 'Conclusion',
  appendix: 'Appendix',
};
// Examples follow the selected writing purpose on every paper.
export function sampleFor(role) {
  const key = role || 'purpose';
  const move = moves[key];
  return { ...move, key, url: base + move.ref + '/' };
}

export function newFrame(id = 'first') {
  return {
    id,
    role: '',
    section: '',
    page: '',
    quote: '',
    pattern: '',
    cue: '',
    mine: '',
    before: '',
    reuse: '',
  };
}
const fields = Object.keys(newFrame());
const has = (o, k) => k === '' || Object.hasOwn(o, k);
export function validFrames(frames) {
  if (!Array.isArray(frames)) return false;
  const ids = new Set();
  return frames.every((f) => {
    if (
      !f ||
      typeof f !== 'object' ||
      Array.isArray(f) ||
      fields.some((k) => typeof f[k] !== 'string') ||
      Object.keys(f).some((k) => !fields.includes(k)) ||
      !has(moves, f.role) ||
      !has(sections, f.section) ||
      !/^[a-z0-9-]{1,60}$/.test(f.id) ||
      ids.has(f.id)
    )
      return false;
    ids.add(f.id);
    return true;
  });
}
export function framesOf(b) {
  if (b.frames?.length) return b.frames;
  return [
    {
      ...newFrame(),
      pattern: b.phrase || '',
      cue: b.meaning || '',
      mine: b.draft || '',
      before: b.snapshot || '',
    },
  ];
}
// Work on a copy only when an entry is edited. Older four-field backups remain readable.
export const framePatch = (frames) => ({
  frames,
  phrase: '',
  meaning: '',
  draft: '',
  snapshot: '',
});
export const hasText = (f) =>
  [f.quote, f.pattern, f.cue, f.mine, f.before, f.reuse].some((v) => v.trim());
export const hasPractice = (f) =>
  !!(f.pattern || f.cue || f.mine || f.before || f.reuse);
export const isEmpty = (f) => !hasText(f) && !f.role && !f.section && !f.page;
export const frameName = (id, key) => 'frame.' + id + '.' + key;
export function validFrameFocus(focus, frames) {
  return (
    frames?.some((f) =>
      ['quote', 'pattern', 'cue', 'mine', 'reuse'].some((k) => frameName(f.id, k) === focus),
    ) || false
  );
}
export function editFrame(b, id, patch) {
  return framePatch(framesOf(b).map((f) => (f.id === id ? { ...f, ...patch } : f)));
}
// Only persist an additional frame after the reader starts writing.
export function captureTarget(b, id) {
  const vacant = framesOf(b).find(isEmpty);
  return { field: frameName(vacant?.id ?? id, 'quote'), draft: vacant ? null : newFrame(id) };
}

export function appendFrame(b, id, quote) {
  const frames = framesOf(b);
  const vacant = frames.find(isEmpty);
  const frame = {
    ...(vacant || newFrame(id)),
    ...(quote ? { quote: quote.text, page: String(quote.page) } : {}),
  };
  const next = vacant ? frames.map((f) => (f.id === frame.id ? frame : f)) : [...frames, frame];
  return { ...framePatch(next), focus: frameName(frame.id, 'quote') };
}
export function makeSlot(text, start, end) {
  const selected = text.slice(start, end);
  if (!selected.trim()) return null;
  const left = start + selected.length - selected.trimStart().length;
  const right = end - (selected.length - selected.trimEnd().length);
  return {
    pattern: text.slice(0, left) + '[ ]' + text.slice(right),
    start: left + 1,
    end: left + 2,
  };
}
// Common, visible turns of phrase. Only use the match for browsing. Never fill
// in a paper's section or change a saved quote, role, pattern, or export.
const sectionNames = {
  abstract: '초록', intro: '서론', related: '선행연구', model: '문제와 모형',
  method: '연구 방법', experiment: '실험', results: '결과', discussion: '논의',
  conclusion: '결론', appendix: '부록',
};
// A chapter query in the chapter view should not match another chapter just
// because its sentence discusses a method or mentions results.
export function sectionQuery(query) {
  const term = query.trim().toLowerCase().replace(/\s+/g, '');
  return Object.keys(sections).find((key) =>
    [key, sections[key], sectionNames[key], ...(key === 'method' ? ['방법'] : [])]
      .some((label) => term === label.toLowerCase().replace(/\s+/g, '')),
  ) || '';
}
const writingOrder = ['prior', 'gap', 'aim', 'define', 'purpose', 'step', 'control', 'compare', 'result', 'interpret'];
const keywords = {
  prior: '관련 연구 기존 연구 문헌', gap: '연구 공백 한계 부족',
  aim: '기여 제안 목적', define: '기호 수학 표기 가정', purpose: '목적 방법',
  step: '반복 단계 절차', control: '통제 변수 비교 조건 고정 동일 유지',
  compare: '비교 차이 대조 공통점', result: '실험 결과 성능 향상 감소 증가',
  interpret: '결과 해석 한계 시사점',
};
// Capture only the original connective words, including "In order" when present.
const signals = [
  ['gap', /\b((?:it )?remains? (?:unclear|unknown|an open question) whether|little is known about|few studies have)\b/di],
  ['purpose', /^(in order to|to)\s+[^,.;!?]{2,180},\s+(we|this (?:study|paper))\b/di],
  ['purpose', /\b(in order to)\s+\w/di],
  ['control', /\b(we (?:vary|varied|change|changed))\s+[^,.;!?]{1,120}\s+(while keeping|while holding)\s+[^,.;!?]{1,120}\s+(fixed|constant)\b/di],
  ['control', /\b(while (?:keeping|holding)|we (?:keep|kept|hold|held))\s+[^,.;!?]{1,140}\s+(fixed|constant)\b/di],
  ['define', /\b(let)\s+[^,.;!?]{1,75}\s+(denote|be the|represent)\b/di],
  ['define', /\b(we assume that|is defined as|denotes the|under the assumption that)\b/di],
  ['interpret', /\b((?:(?:these|our|the) (?:results|findings|observations) |this )(?:suggests?|indicates?|implies|imply) that|a limitation of|one limitation of|should be interpreted with caution)\b/di],
  ['aim', /\b(we (?:propose|introduce|present|develop)|this (?:paper|study) (?:proposes|introduces|presents)|our (?:main )?contributions? (?:is|are))\b/di],
  ['step', /\b(at (?:each|every) (?:iteration|step|epoch)|in each (?:iteration|step|epoch)|the procedure is repeated until)\b/di],
  ['compare', /\b(compared (?:with|to)|in contrast to|in comparison with|differ(?:s)? (?:in|from)|unlike|whereas)\b/di],
  ['result', /\b((?:the |our )?results (?:show|demonstrate|reveal) that|we (?:find|observe|found|observed) that|outperforms?|(?:decreased|increased|fell|rose) from)\b/di],
  ['prior', /\b(previous (?:work|studies) (?:has|have)|prior research|previously proposed by|was first (?:proposed|introduced) by|et al\. (?:proposed|introduced|showed))\b/di],
];
export function phraseSignal(f) {
  if (!f.quote?.trim()) return null;
  const quote = f.quote.trim();
  for (const [role, rule] of signals) {
    if (f.role && f.role !== role) continue;
    const match = rule.exec(quote);
    if (match) return { role, ranges: match.indices.slice(1) };
  }
  return null;
}

export function findFrames(records, role = '', section = '', query = '') {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const entries = [];
  for (const { id: paperId, body: b } of records) {
    for (const f of framesOf(b)) {
      if (!hasText(f) || (section && section !== f.section)) continue;
      const signal = phraseSignal(f);
      const usage = f.role || signal?.role || '';
      if (role && role !== usage) continue;
      const text = [
        b.title, b.ref, f.quote, f.pattern, f.cue, f.mine, f.before, f.reuse,
        moves[usage]?.ko, moves[usage]?.en, keywords[usage],
        sections[f.section], sectionNames[f.section],
      ].join(' ').toLowerCase();
      if (terms.every((term) => text.includes(term))) {
        entries.push({ paperId, title: b.title, ref: b.ref, f, usage, signal });
      }
    }
  }
  return entries;
}

export function groupFrames(entries, by = 'usage') {
  const chapters = by === 'section';
  const buckets = new Map();
  for (const entry of entries) {
    const key = chapters ? entry.f.section : entry.usage;
    if (!buckets.has(key)) buckets.set(key, new Map());
    // Keep matching openings adjacent even if another paper came in between.
    const first = entry.signal?.ranges[0];
    const opening = first ? entry.f.quote.trim().slice(...first).toLowerCase() : '';
    const family = entry.usage + ':' + opening;
    const group = buckets.get(key);
    if (!group.has(family)) group.set(family, []);
    group.get(family).push(entry);
  }
  const order = chapters ? Object.keys(sections) : writingOrder;
  return [...order, ''].filter((key) => buckets.has(key)).map((key) => ({
    key,
    name: chapters ? sections[key] || '섹션 미지정' : moves[key]?.ko || '쓰임 미지정',
    subtitle: chapters ? sectionNames[key] : moves[key]?.en,
    items: [...buckets.get(key).values()].flat(),
  }));
}
export function frameSections(b) {
  return framesOf(b)
    .filter(hasText)
    .map((f, i) => {
      const where = [sections[f.section], f.page.trim() && 'p. ' + f.page.trim()]
        .filter(Boolean)
        .join(' · ');
      const lines = [
        ['위치', where],
        ['원문 발췌', f.quote],
        ['문장 틀', f.pattern],
        ['우리말 단서', f.cue],
        ['수정 전', f.before !== f.mine ? f.before : ''],
        ['내 영작', f.mine],
        ['다시 쓴 문장', f.reuse],
      ];
      const body = lines
        .filter(([, v]) => v.trim())
        .map(([k, v]) => k + '  ' + v.trim())
        .join('\n');
      return {
        key: 'frame-' + f.id,
        name: ['문장 ' + (i + 1), moves[f.role]?.ko].filter(Boolean).join(' · '),
        body,
      };
    });
}
