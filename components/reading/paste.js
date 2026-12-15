import { frameName, framePatch, framesOf, isEmpty, newFrame } from './frames.js';

// PDF viewers often copy a line break after each printed line. Prefer keeping a
// real hyphen over guessing where a compound such as "branch-and-price" ends.
function clean(text) {
  return text.replace(/\r\n?/g, '\n')
    .replace(/[ﬀﬁﬂﬃﬄ]/g, (c) => c.normalize('NFKC'))
    .replace(/\u00ad[ \t]*\n?[ \t]*/g, '')
    .replace(/[\u200b\ufeff]/g, '')
    .replace(/([a-z])-\s*\n\s*(?=(?:tion|tions|ment|ments|mance|tional|rithm|rithms|ization|ability|ities|tive|sion|sions)\b)/g, '$1')
    .replace(/([a-zA-Z])-\s*\n\s*(?=[a-z])/g, '$1-')
    .trim();
}

const headings = {
  abstract: ['abstract', 'summary'],
  intro: ['introduction', 'introductionandmotivation'],
  related: ['relatedwork', 'literaturereview', 'relatedliterature', 'background', 'priorwork'],
  model: ['problem', 'problemstatement', 'problemdefinition', 'problemdescription', 'problemformulation', 'mathematicalmodel', 'mathematicalformulation', 'notation'],
  method: ['method', 'methods', 'methodology', 'solutionmethod', 'solutionapproach', 'proposedmethod', 'algorithm', 'materialsandmethods', 'attentionmodel', 'approach'],
  experiment: ['experiments', 'experimentalsetup', 'computationalexperiments', 'numericalexperiments', 'empiricalevaluation', 'experimentaldesign'],
  results: ['results', 'experimentalresults', 'computationalresults', 'numericalresults', 'resultsanddiscussion'],
  discussion: ['discussion', 'limitations', 'discussionandlimitations'],
  conclusion: ['conclusion', 'conclusions', 'conclusionsandfuturework', 'concludingremarks'],
  appendix: ['appendix', 'appendices', 'supplementarymaterial'],
};
export function heading(line) {
  const name = line.trim().replace(/^(?:section\s+)?(?:\d+(?:\.\d+)*|[IVX]+)[.):]?\s+/i, '')
    .replace(/[.:]$/, '').replace(/\s/g, '').toLowerCase();
  return Object.keys(headings).find((key) => headings[key].includes(name)) || '';
}

// Keep abbreviations, decimal points, citations and initials with their sentence.
function sentences(block) {
  const text = block.join(' ').replace(/\s+/g, ' ').trim();
  const chunks = [];
  let start = 0;
  for (const match of text.matchAll(/[.!?](?:[”’"')\]]*)\s+(?=[“‘"'(\[]*[A-Z0-9])/g)) {
    const end = match.index + match[0].length;
    const part = text.slice(start, end).trim();
    if (/\b(?:e\.g|i\.e|cf|vs|figs?|eqs?|no|mr|dr|prof|sec|refs?|vol|pp|resp|approx|et al)\.$/i.test(part) || /\b[A-Z]\.$/.test(part)) continue;
    chunks.push(part);
    start = end;
  }
  if (start < text.length) chunks.push(text.slice(start));
  return chunks;
}

export function splitPassage(raw) {
  const text = clean(raw);
  if (!text) return [];
  const items = [];
  let section = '', block = [];
  function emit() {
    for (const quote of sentences(block)) items.push({ quote, section });
    block = [];
  }
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    const inline = line.match(/^(abstract)\s*[:—–-]\s*(.+)$/i);
    const next = inline ? 'abstract' : heading(line);
    if (next) { emit(); section = next; if (inline) block.push(inline[2]); }
    else if (!line) emit();
    else block.push(line);
  }
  emit();
  return items.length ? items : [{ quote: text, section: '' }];
}

// Only capture prose on a deliberate paste outside of a form. Never read the
// clipboard on focus, and leave ordinary editing and links alone.
export function isPassage(text) {
  return text.length < 32000 && !/(?:https?:\/\/|^\s*[<{\[]|@\w+\.)/i.test(text)
    && (text.match(/\b[A-Za-z]{2,}\b/g)?.length ?? 0) >= 3;
}

const keyOf = (s) => s.trim().replace(/\s+/g, ' ');
export function pasteFrames(b, raw, { target, draft, uuid = () => crypto.randomUUID() } = {}) {
  const frames = framesOf(b);
  const seen = new Set(frames.map((f) => keyOf(f.quote)).filter(Boolean));
  const additions = splitPassage(raw).filter(({ quote }) => {
    const key = keyOf(quote);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (!additions.length) return null;
  const vacant = target ? frames.find((f) => f.id === target) : frames.find(isEmpty);
  if (vacant?.quote.trim()) return null;
  const first = vacant || (draft?.id === target && draft) || newFrame(uuid());
  const inserted = additions.map(({ quote, section }, i) => {
    const f = i ? newFrame(uuid()) : first;
    return { ...f, quote, section: first.section || section };
  });
  const next = frames.slice();
  if (vacant) next.splice(next.indexOf(vacant), 1, ...inserted);
  else next.push(...inserted);
  return {
    patch: { ...framePatch(next), ...(target ? { focus: frameName(first.id, 'quote') } : {}) },
    count: inserted.length,
  };
}
