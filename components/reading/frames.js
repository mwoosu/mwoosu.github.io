import { phraseSignal, usageHint } from './phrases.js';
export { phraseSignal };

// The section locates a sentence. The move describes why a writer needs it.
export const moves = {
  purpose: { ko: '목적과 방법 잇기', en: 'Purpose' },
  step: { ko: '절차 설명하기', en: 'Procedure' },
  define: { ko: '정의·가정 놓기', en: 'Definition' },
  control: { ko: '비교 조건 고정하기', en: 'Controls' },
  compare: { ko: '차이·공통점 짚기', en: 'Comparison' },
  result: { ko: '관찰 결과 보고하기', en: 'Result' },
  interpret: { ko: '해석·한계 밝히기', en: 'Interpretation' },
  prior: { ko: '선행연구 소개하기', en: 'Prior work' },
  gap: { ko: '미해결 문제 짚기', en: 'Research gap' },
  aim: { ko: '내 연구 소개하기', en: 'Contribution' },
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
  if (b.frames?.length) {
    // An old "try this template" action saved the sample as a real entry.
    // Suppress only the untouched sample. Never drop an annotation or draft.
    const visible = b.frames.filter((f) => !(
      f.role === 'purpose' && f.pattern === 'In order to [verb + object], we [verb + object].' && f.cue === moves.purpose.ko &&
      !f.quote && !f.section && !f.page && !f.mine && !f.before && !f.reuse
    ));
    return visible.length ? visible : [newFrame(b.frames[0].id)];
  }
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
// Clipboard text from another window rarely carries the heading or page.
// A hint is derived for browsing only. Never represent it as a verified source.
const sectionHints = [
  ['conclusion', /^(?:in conclusion|to conclude|in this (?:paper|work),? we have|we have (?:presented|proposed|shown|introduced))\b|\bfuture (?:research|work) (?:will|could|may|should)\b/i],
  ['intro', /\b(?:in this (?:paper|work|article|study),? we (?:propose|study|consider|address|present|introduce|investigate)|the (?:rest|remainder) of (?:the|this) paper|our (?:main )?contributions? (?:is|are|can be))\b/i],
  ['related', /\b(?:previous (?:work|studies|research) (?:has|have)|prior work (?:has|on)|in the literature|et al\. (?:proposed|introduced|showed))\b/i],
  ['model', /^(?:let\s+.{1,60}\s+(?:denote|be the set)|the objective function|we formulate the problem|constraints? \(\d+\))\b/i],
  ['experiment', /\b(?:experimental setup|our experiments|we (?:run|conduct|perform) (?:a series of |our |the )?(?:computational |numerical )?experiments|the (?:test instances|experiments) (?:were|are)|we (?:vary|keep|hold) .{1,100}(?:fixed|constant)|we (?:evaluate|benchmark|test) .{1,90} (?:on|against)\b)/i],
  ['results', /\b(?:(?:the |our |experimental )?results (?:show|demonstrate|reveal) that|(?:table|figure|fig\.)\s+\d+\s+(?:shows|reports|summarizes|presents)|we (?:find|found|observe|observed) that|outperform(?:s|ed)? .{1,70} by \d)/i],
  ['discussion', /\b(?:(?:these|our) (?:findings|results) (?:suggest|indicate|imply) that|a limitation of (?:our|this)|should be interpreted with caution)\b/i],
  ['method', /\b(?:at (?:each|every) (?:iteration|step|epoch)|the proposed (?:algorithm|heuristic|method) (?:is|starts|uses)|we optimize |we (?:update|initialize|compute|calculate|define|train|construct|sample) (?:the |a |an |our )|the (?:procedure|algorithm) (?:is repeated|terminates))\b/i],
];
export function suggestedSection(f) {
  return f.quote?.trim() ? sectionHints.find(([, rule]) => rule.test(f.quote.trim()))?.[0] || '' : '';
}

// Look beyond the hand-written rules for recurring, contiguous word groups
// across papers. These ranges are display hints, not inferred writing roles.
function repeatedPhrases(records) {
  const counts = new Map();
  const candidates = new Map();
  const lead = /^(?:a|an|the|this|these|there|that|we|our|it|is|are|was|were|can|could|may|might|must|has|have|will|would|should|to|as|in|on|at|for|from|with|by|of|if|when|where|while|under|given|based|such|using|which)$/;
  for (const { id, frames } of records) {
    for (const f of frames) {
      const text = f.quote.trim();
      if (!text || text.length > 1500) continue;
      const spans = [];
      const words = [...text.matchAll(/[a-z]+/gi)];
      for (let i = 0; i + 2 < words.length; i++) {
        if (!lead.test(words[i][0].toLowerCase())) continue;
        let functionWords = 1;
        const start = words[i].index;
        for (let j = i + 1; j < Math.min(words.length, i + 7); j++) {
          if (words[j].index !== words[j-1].index + words[j-1][0].length + 1 ||
              !/\s/.test(text[words[j].index - 1])) break;
          if (lead.test(words[j][0].toLowerCase())) functionWords++;
          if (j - i < 2 || functionWords < 2 || /^(a|an|the)$/i.test(words[j][0])) continue;
          const end = words[j].index + words[j][0].length;
          const key = text.slice(start, end).toLowerCase();
          if (!counts.has(key)) counts.set(key, new Set());
          counts.get(key).add(id);
          spans.push({ key, start, end });
        }
      }
      candidates.set(f, spans);
    }
  }
  const hints = new Map();
  for (const [f, spans] of candidates) {
    let best = null;
    for (const span of spans) {
      if (counts.get(span.key).size < 2) continue;
      if (!best || span.key.length > best.key.length) best = span;
    }
    if (best) hints.set(f, { role: '', ranges: [[best.start, best.end]], repeated: true });
  }
  return hints;
}

export function findFrames(records, role = '', section = '', query = '') {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const entries = [];
  const papers = records.map(({ id, body }) => ({ id, body, frames: framesOf(body) }));
  const repeats = repeatedPhrases(papers);
  for (const { id: paperId, body: b, frames } of papers) {
    for (const f of frames) {
      if (!hasText(f)) continue;
      const chapter = f.section || suggestedSection(f);
      if (section && section !== chapter) continue;
      const signal = phraseSignal(f) || repeats.get(f) || null;
      const usage = f.role || signal?.role || '';
      if (role && role !== usage) continue;
      const entry = { paperId, title: b.title, ref: b.ref, f, usage, signal, chapter };
      if (!terms.length) {
        entries.push(entry);
        continue;
      }
      const text = [
        b.title, b.ref, f.quote, f.pattern, f.cue, f.mine, f.before, f.reuse,
        moves[usage]?.ko, moves[usage]?.en, keywords[usage],
        sections[chapter], sectionNames[chapter], signal?.ko, signal?.en,
        usageHint(entry, 'ko', false), usageHint(entry, 'en', false),
      ].join(' ').toLowerCase();
      if (terms.every((term) => text.includes(term))) {
        entries.push(entry);
      }
    }
  }
  return entries;
}

export function groupFrames(entries, by = 'usage') {
  const chapters = by === 'section';
  const buckets = new Map();
  for (const entry of entries) {
    const kind = entry.signal?.repeated ? 'repeated' : entry.signal ? 'phrase' : '';
    const key = chapters ? entry.chapter : entry.usage || kind;
    if (!buckets.has(key)) buckets.set(key, new Map());
    // Keep the whole construction together, including its second half.
    const words = entry.signal?.ranges.map((span) => entry.f.quote.trim().slice(...span));
    const family = entry.usage + ':' + (words || []).join(' … ').toLowerCase();
    const group = buckets.get(key);
    if (!group.has(family)) group.set(family, []);
    group.get(family).push(entry);
  }
  const other = { repeated: '여러 논문에서 반복된 표현', phrase: '명사구와 전치사구' };
  const order = chapters ? Object.keys(sections) : [...writingOrder, 'phrase', 'repeated'];
  return [...order, ''].filter((key) => buckets.has(key)).map((key) => ({
    key,
    name: chapters ? sections[key] || '섹션 미지정' : moves[key]?.ko || other[key] || '기타 문장',
    subtitle: chapters ? sectionNames[key] : moves[key]?.en,
    families: [...buckets.get(key).values()],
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
