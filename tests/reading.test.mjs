import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from 'js-yaml';
import {
  journalRows,
  hasReading,
  readingPreview,
  blogDraft,
  buildQuestions,
  checkedAt,
  skim,
  skimFlags,
  validSkim,
  fiveCs,
  flatten,
  validAnswers,
  writtenSections,
  feedbackRequest,
} from '../components/reading/questions.js';

const list = buildQuestions();
const blank = { note: '', draft: '', excerpts: '', answers: {} };

test('First pass follows Keshav 2016 without adding more answer fields', () => {
  assert.deepEqual(
    skim.map((s) => s.key),
    ['opening', 'headings', 'math', 'conclusion', 'references'],
  );
  assert.match(list[0].url, /cl[.]cam[.]ac[.]uk.*paper-reading[.]pdf/);
  assert.deepEqual(
    fiveCs.map((c) => [c.term, c.ko]),
    [
      ['Category', '어떤 유형의 연구인가?'],
      ['Context', '어떤 연구와 이론에 기반하는가?'],
      ['Correctness', '가정이 일단 타당해 보이는가?'],
      ['Contributions', '무엇을 새롭게 기여했는가?'],
      ['Clarity', '명확하게 작성된 논문인가?'],
    ],
  );
  assert.equal(checkedAt(blank, 2), '00100');
  assert.equal(checkedAt({ skim: '00100' }, 2), '00000');
  assert.equal(checkedAt({ skim: '11011' }, 2), '11111');
  assert.deepEqual(writtenSections({ ...blank, skim: '11011' }, list), []);
});
test('Legacy three-part first-pass marks split independently on edit', () => {
  assert.equal(skimFlags('100'), '10000');
  assert.equal(skimFlags('010'), '01100');
  assert.equal(skimFlags('001'), '00011');
  assert.equal(skimFlags('111'), '11111');
  assert.equal(checkedAt({ skim: '101' }, 4), '10010');
  for (const value of [null, 1, '0000', '0000x', '111111']) assert.equal(validSkim(value), false);
  for (const value of ['', '010', '01101']) assert.equal(validSkim(value), true);
});

test('A new paper has eight directly writable questions with original references', () => {
  const rows = journalRows(list);
  assert.equal(rows.length, 8);
  assert.deepEqual(
    new Set(rows.map((r) => r.key)),
    new Set(['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8']),
  );
  assert.ok(
    rows.every((r) => r.text.length === 2 && r.url.includes('ucsd.edu') && !r.prior.length),
  );
  const questions = flatten(list);
  assert.equal(new Set(questions.map((q) => q.key)).size, questions.length);
  assert.equal(questions.filter((q) => /^g[1-8]$/.test(q.key)).length, 8);
  for (const q of questions) {
    assert.ok(q.text.every(Boolean) && q.cite && q.url);
  }
});
test('Every paper uses the same questions and source numbers regardless of its catalog hints', () => {
  const seeded = {
    id: 'paper-1',
    steps: [{ name: 'private hint', page: 2 }],
    guide: [['custom', 'prompt']],
    lesson: { role: 'step' },
  };
  const expected = journalRows(list);
  assert.deepEqual(
    expected.map((q) => q.number),
    [1, 2, 3, 5, 4, 7, 6, 8],
  );
  assert.ok(expected.every((q) => q.key === 'g' + q.number && !q.steps && !q.specific));
  assert.deepEqual(buildQuestions(seeded), list);
  assert.deepEqual(sampleFor('', seeded), sampleFor(''));
  const notes = { step0: 'My old note', guide2: 'An earlier idea' };
  const legacy = journalRows(buildQuestions(seeded), notes).flatMap((q) =>
    q.prior.map((p) => p.key),
  );
  assert.deepEqual(legacy, ['step0', 'guide2']);
  assert.deepEqual(
    writtenSections({ ...blank, answers: notes }, list).map((s) => s.body),
    Object.values(notes),
  );
});

test('Only answers with text appear, in the writer’s order, without overwriting old notes', () => {
  const b = {
    ...blank,
    note: 'Earlier notes',
    answers: { g3: 'Design', approach: 'Approach', skim: ' ', evidence: 'Limits' },
  };
  assert.deepEqual(
    writtenSections(b, list).map((s) => s.body),
    ['Earlier notes', 'Design', 'Approach', 'Limits'],
  );
  assert.equal(validAnswers(b.answers), true);
  for (const bad of [[], null, { g10: 'test' }, { skim: 42 }, { transfer: {} }])
    assert.equal(validAnswers(bad), false);
});
test('Blog export is an unpublished paper-note even with special characters in the title', () => {
  const b = {
    ...blank,
    title: 'A: "B" | C',
    url: 'https://example.org/article',
    ref: 'A & B',
    draft: 'My sentence.',
  };
  const md = blogDraft(b, writtenSections(b, list), '2026-12-14');
  const data = load(md.split('---')[1]);
  assert.equal(data.draft, true);
  assert.equal(data.category, 'paper-note');
  assert.equal(data.paper.title, b.title);
  assert.match(md, /My sentence/);
});

test('An empty question and a reading status never force another prompt or a blank exported section', () => {
  const b = {
    ...blank,
    done: true,
    focus: 'transfer',
    answers: { transfer: '  ', g7: 'Why?', skim: '' },
  };
  assert.deepEqual(
    writtenSections(b, list).map((s) => s.key),
    ['g7'],
  );
  assert.deepEqual(writtenSections(blank, list), []);
});

test('Earlier answers appear once beside the relevant prompt, including when the catalog is unavailable', () => {
  const answers = {
    g1: 'Motivation',
    approach: 'An earlier approach',
    g2: 'Proposed solution',
    evidence: 'Earlier evidence',
    step3: 'Table note',
    deep: 'Future work',
    rebuild: 'A proof',
    skim: 'First impressions',
    transfer: 'A possible experiment',
    guide1: '  ',
  };
  const rows = journalRows(list, answers);
  assert.equal(rows.find((r) => r.key === 'g2').prior[0].key, 'approach');
  const keys = rows.flatMap((r) => [r.key, ...r.prior.map((p) => p.key)]);
  assert.equal(keys.length, new Set(keys).size);
  for (const [k, v] of Object.entries(answers)) assert.equal(keys.includes(k), !!v.trim());
});

import {
  moves,
  sampleFor,
  newFrame,
  framesOf,
  hasPractice,
  validFrames,
  validFrameFocus,
  frameSections,
  findFrames,
  editFrame,
  makeSlot,
  appendFrame,
  captureTarget,
} from '../components/reading/frames.js';

test('Old notes retain their exact phrase, cue, draft and snapshot after the first new capture', () => {
  const old = {
    phrase: 'A [B]',
    meaning: '단서',
    draft: 'My example',
    snapshot: 'Original',
    excerpts: 'Old text',
  };
  const captured = appendFrame(old, 'next', { page: 7, text: 'We test a rule.' });
  assert.ok(validFrames(captured.frames) && validFrameFocus(captured.focus, captured.frames));
  assert.equal(captured.frames.length, 2);
  assert.deepEqual(framesOf(old)[0], captured.frames[0]);
  assert.equal(captured.frames[1].page, '7');
  assert.equal(frameSections(old)[0].body, frameSections(captured)[0].body);
  const report = writtenSections({ ...old, ...captured }, list);
  assert.equal(report.length, 3);
  assert.equal(report[0].body, old.excerpts);
  assert.equal(report[1].body.split('My example').length, 2);
  assert.match(report[2].body, /원문 발췌 +We test a rule/);
});
test('Creating two slots preserves punctuation and the quoted sentence', () => {
  const quote = { page: 1, text: 'To test a rule, we run a simulation.' };
  const b = appendFrame(blank, 'new', quote);
  assert.equal(b.frames.length, 1);
  const slot = makeSlot(quote.text, 2, 14);
  assert.equal(slot.pattern, 'To [ ], we run a simulation.');
  const next = makeSlot(slot.pattern, slot.pattern.indexOf('run'), slot.pattern.length - 1);
  const updated = editFrame(b, 'first', { pattern: next.pattern });
  assert.equal(updated.frames[0].pattern, 'To [ ], we [ ].');
  assert.equal(updated.frames[0].quote, quote.text);
  assert.equal(b.frames[0].pattern, '');
  assert.equal(makeSlot('  ', 0, 2), null);
});
test('Function and section are independent and recall is kept with the right paper', () => {
  const f = {
    ...newFrame(),
    pattern: 'In [A], we [B].',
    role: 'step',
    section: 'method',
    cue: '반복 절차',
  };
  const a = { id: 'first', body: { title: 'Note one', frames: [f] } };
  const b = {
    id: 'second',
    body: { title: 'Note two', frames: [{ ...f, section: 'intro' }, newFrame('empty')] },
  };
  const records = [a, b];
  assert.equal(findFrames(records, 'step').length, 2);
  assert.deepEqual(
    findFrames(records, 'step', 'intro', '반복 two').map((r) => r.paperId),
    ['second'],
  );
  assert.equal(findFrames(records, 'purpose', 'method').length, 0);
  const reread = editFrame(a.body, 'first', { reuse: 'Once more.' });
  assert.match(frameSections(reread)[0].body, /Once more/);
  assert.equal(findFrames([{ ...a, body: reread }], '', '', 'once more').length, 1);
  assert.equal(b.body.frames[0].reuse, '');
  assert.deepEqual(frameSections({ frames: [{ ...newFrame(), role: 'step' }] }), []);
});
test('Entries are validated and examples do not enter the notebook by default', () => {
  const f = newFrame();
  assert.ok(validFrames([f]));
  for (const bad of [
    [f, f],
    null,
    {},
    [null],
    [{ ...f, role: '__proto__' }],
    [{ ...f, id: '<div>' }],
    [{ ...f, quote: 5 }],
    [{ ...f, section: 'unlisted' }],
    [{ ...f, unexpected: true }],
  ]) {
    assert.equal(validFrames(bad), false);
  }
  for (const key of Object.keys(moves)) {
    const sample = sampleFor(key);
    assert.ok(
      sample.form.includes('[') &&
        sample.tip &&
        sample.example.length === 2 &&
        sample.url.startsWith('https://www.phrasebank.manchester.ac.uk/'),
    );
  }
  assert.deepEqual(frameSections(blank), []);
});

test('A checklist is not a writing assignment. Returning opens with the reader’s own words.', () => {
  assert.equal(hasReading({ ...blank, skim: '11111' }), false);
  const b = { ...blank, note: 'A claim', answers: { g7: '  Why\n does this work? ' }, focus: 'g7' };
  assert.equal(hasReading(b), true);
  assert.equal(readingPreview(b), 'Why does this work?');
  assert.equal(readingPreview({ ...b, bookmark: 'p. 4' }), 'p. 4');
  assert.equal(hasReading({ ...blank, phrase: 'In contrast to [ ]' }), true);
  assert.equal(readingPreview({ ...blank, phrase: 'In contrast to [ ]' }), 'In contrast to [ ]');
  assert.equal(readingPreview({ ...blank, focus: 'note' }), '');
});

test('A paste jump reuses an empty slot or offers an unsaved draft without changing older quotes', () => {
  const entry = { ...newFrame('saved'), quote: 'A passage to remember.' };
  const record = { frames: [entry] };
  assert.deepEqual(captureTarget(record, 'next'), {
    field: 'frame.next.quote',
    draft: newFrame('next'),
  });
  assert.deepEqual(record.frames, [entry]);
  assert.deepEqual(captureTarget({ frames: [entry, newFrame('blank')] }, 'next'), {
    field: 'frame.blank.quote',
    draft: null,
  });
  assert.deepEqual(captureTarget(blank, 'next'), { field: 'frame.first.quote', draft: null });
  assert.equal(captureTarget({ phrase: 'When [x] changes, [y] rises.' }, 'next').draft.id, 'next');
});

test('A quote alone requests a faithful pattern without requiring a draft', () => {
  const text = 'In order to compare methods, we fix the time limit.';
  const b = appendFrame(blank, 'one', { text, page: 7 });
  assert.equal(hasPractice(b.frames[0]), false);
  const [part] = writtenSections(b, list);
  assert.equal(part.name, '문장 1');
  assert.equal(part.body, '위치  p. 7\n원문 발췌  ' + text);
  const request = feedbackRequest(b);
  assert.match(request, /원문의 표현과 어순/);
  assert.match(request, /문장 틀/);
  assert.match(request, /한국어 번역/);
  assert.doesNotMatch(request, /영작|내 메모/);
  assert.equal(feedbackRequest({ ...blank, excerpts: text }), request);
  assert.equal(feedbackRequest({ ...b, feedback: '  내 요청만  ' }), '내 요청만');
});

test('Mixed notes preserve practice and request the relevant feedback', () => {
  const quote = { ...newFrame(), quote: 'We use a timer.' };
  const second = { ...newFrame('two'), pattern: 'We use [ ].', mine: 'We use a fixed budget.' };
  const mixed = { ...blank, answers: { g4: '같은 시간에 비교했나?' }, frames: [quote, second] };
  assert.equal(hasPractice(second), true);
  assert.equal(hasPractice(framesOf({ draft: 'Old writing' })[0]), true);
  assert.deepEqual(frameSections(mixed).map((s) => s.name), ['문장 1', '문장 2']);
  assert.match(feedbackRequest(mixed), /주장과 근거/);
  assert.match(feedbackRequest(mixed), /문장 틀/);
  assert.match(feedbackRequest(mixed), /내 영작만/);
  assert.doesNotMatch(feedbackRequest({ ...blank, note: '한 줄' }), /문장 틀|영작/);
  assert.equal(feedbackRequest(blank), '');
});

test('The original purpose phrase is retained in the template and practice example', () => {
  const m = sampleFor('purpose');
  for (const s of [m.excerpt, m.form, m.example[0]]) assert.match(s, /^In order to .+, we /);
});
