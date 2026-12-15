import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from 'js-yaml';
import {
  journalGroups,
  hasReading,
  readingPreview,
  resumeTarget,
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

test('Eight sourced questions share three optional writing spaces', () => {
  const groups = journalGroups(list);
  assert.deepEqual(groups.map((g) => g.key), ['approach', 'evidence', 'transfer']);
  assert.deepEqual(groups.map((g) => g.prompts.map((p) => p.number)), [[1, 2, 5], [3, 4], [7, 6, 8]]);
  for (const g of groups) {
    assert.ok(g.englishLabel && g.label && g.where.every(Boolean) && g.stem.every(Boolean));
    assert.ok(g.hint.every((tip, i) => tip && tip !== g.stem[i]));
    assert.ok(g.prompts.every((q) => q.parent === g.key && !q.hasAnswer));
  }
  const rows = groups.flatMap((g) => g.prompts);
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
test('Each numbered link targets the original question, never a local writing cue', () => {
  const rows = journalGroups(list).flatMap((group) => group.prompts);
  for (const q of rows) {
    const [guide, target] = q.url.split('#:~:text=');
    assert.equal(guide, 'https://cseweb.ucsd.edu/~wgg/CSE210/howtoread.html');
    assert.equal(decodeURIComponent(target), q.text[0]);
    assert.notEqual(q.stem[0], q.text[0]);
  }
});
test('An empty editor offers one opening for its own hint and one per source question', () => {
  const groups = journalGroups(list);
  const prompts = groups.flatMap((g) => [g, ...g.prompts]);
  for (const language of [0, 1]) {
    const starts = prompts.map((q) => q.stem[language]);
    assert.equal(new Set(starts).size, 11);
    for (const start of starts) assert.match(start, /^[^…]+…$/);
  }
  const analysis = groups.find((g) => g.key === 'evidence').prompts.find((q) => q.key === 'g4');
  assert.deepEqual(analysis.stem, [
    'From this evidence, I can conclude that …',
    '이 근거로 말할 수 있는 건 …',
  ]);
  const transfer = groups.find((g) => g.key === 'transfer');
  const openQuestion = transfer.prompts.find((q) => q.key === 'g7');
  assert.deepEqual(openQuestion.stem, ['I still wonder…', '아직 궁금한 건 …']);
  assert.deepEqual(writtenSections(blank, list), []);
});
test('Every paper uses the same questions and source numbers regardless of its catalog hints', () => {
  const seeded = {
    id: 'paper-1',
    steps: [{ name: 'private hint', page: 2 }],
    guide: [['custom', 'prompt']],
    lesson: { role: 'step' },
  };
  const expected = journalGroups(list).flatMap((g) => g.prompts);
  assert.deepEqual(
    expected.map((q) => q.number),
    [1, 2, 5, 3, 4, 7, 6, 8],
  );
  assert.ok(expected.every((q) => q.key === 'g' + q.number && !q.steps && !q.specific));
  assert.deepEqual(buildQuestions(seeded), list);
  assert.deepEqual(findFrames([{ id: seeded.id, body: seeded }]), []);
  const notes = { step0: 'My old note', guide2: 'An earlier idea' };
  const legacy = journalGroups(buildQuestions(seeded), notes)
    .flatMap((g) => g.prompts)
    .flatMap((q) => q.prior.map((p) => p.key));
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
  const groups = journalGroups(list, answers);
  const rows = groups.flatMap((g) => g.prompts);
  assert.equal(rows.find((r) => r.key === 'g2').parent, 'approach');
  assert.deepEqual(rows.filter((r) => r.hasAnswer).map((r) => r.key), ['g1','g2']);
  const keys = [
    ...groups.map((g) => g.key),
    ...rows.flatMap((r) => [...(r.hasAnswer ? [r.key] : []), ...r.prior.map((p) => p.key)]),
  ];
  assert.equal(keys.length, new Set(keys).size);
  for (const [k, v] of Object.entries(answers)) assert.equal(keys.includes(k), !!v.trim());
});

test('A single takeaway is enough to find a finished paper again', () => {
  const answers = { transfer: 'Hold the budget fixed.' };
  const note = { ...blank, bookmark: 'p. 5', focus: 'note', answers };
  assert.equal(readingPreview(note), 'p. 5');
  assert.equal(readingPreview({ ...note, done: true }), answers.transfer);
  assert.equal(readingPreview({ ...note, done: true, answers: {g8: 'Earlier insight'} }), 'Earlier insight');
  assert.equal(readingPreview({ ...note, done: true, answers: {} }), 'p. 5');
  assert.deepEqual(writtenSections(note, list).map((s) => s.body), [answers.transfer]);
  assert.match(feedbackRequest(note), /결론을 바꿀 만한 조건/);
  assert.doesNotMatch(feedbackRequest(note), /저자의 주장/);
  assert.match(feedbackRequest(note), /추측하지 마세요/);
  assert.equal(validAnswers(answers), true);
});

test('The collected note follows the sheet even if the takeaway was written first', () => {
  const answers = { transfer: 'Try it', evidence: 'A bound', approach: 'A new idea' };
  const sections = writtenSections({ ...blank, answers }, list);
  assert.deepEqual(sections.map((s) => s.body), ['A new idea', 'A bound', 'Try it']);
  assert.deepEqual(sections.map((s) => s.name), ['문제와 해법', '근거와 한계', '내 연구에 가져갈 것']);
  assert.deepEqual(Object.keys(answers), ['transfer', 'evidence', 'approach']);
});

test('Every previous answer keeps exactly one editable home and is exported once', () => {
  const keys = [
    'approach', 'evidence', 'transfer', 'skim', 'rebuild', 'deep',
    ...Array.from({ length: 8 }, (_, i) => 'g' + (i + 1)),
    'guide0', 'guide1', 'guide2', 'step0', 'step1', 'step2', 'step3', 'step4',
  ];
  const answers = Object.fromEntries(keys.map((k) => [k, 'Saved ' + k]));
  const groups = journalGroups(list, answers);
  const fields = groups.flatMap((group) => [
    group.key,
    ...group.prompts.flatMap((p) => [...(p.hasAnswer ? [p.key] : []), ...p.prior.map((a) => a.key)]),
  ]);
  assert.equal(validAnswers(answers), true);
  assert.deepEqual(fields.sort(), [...keys].sort());
  assert.deepEqual(writtenSections({ ...blank, answers }, list).map((s) => s.body), Object.values(answers));
});

import {
  moves,
  newFrame,
  framesOf,
  hasPractice,
  validFrames,
  validFrameFocus,
  frameSections,
  findFrames,
  groupFrames,
  phraseSignal,
  sectionQuery,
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
  for (const role of Object.keys(moves)) {
    const frame = { ...f, role };
    assert.ok(validFrames([frame]));
    assert.deepEqual(frameSections({ frames: [frame] }), []);
    assert.deepEqual(findFrames([{ id: 'r', body: { frames: [frame] } }]), []);
  }
  assert.deepEqual(frameSections(blank), []);
});

test('Checklist marks and written notes remain independent in the library preview', () => {
  assert.equal(hasReading({ ...blank, skim: '11111' }), false);
  const b = { ...blank, note: 'A claim', answers: { g7: '  Why\n does this work? ' }, focus: 'g7' };
  assert.equal(hasReading(b), true);
  assert.equal(readingPreview(b), 'Why does this work?');
  assert.equal(readingPreview({ ...b, bookmark: 'p. 4' }), 'p. 4');
  assert.equal(hasReading({ ...blank, phrase: 'In contrast to [ ]' }), true);
  assert.equal(readingPreview({ ...blank, phrase: 'In contrast to [ ]' }), 'In contrast to [ ]');
  assert.equal(readingPreview({ ...blank, focus: 'note' }), '');
});

test('Resume points only to a populated field below the opening memo', () => {
  assert.equal(resumeTarget({ ...blank, focus: 'note', note: 'Hello' }), null);
  assert.equal(resumeTarget({ ...blank, focus: 'g4', answers: { g4: ' ' } }), null);
  for (const name of ['g4', 'transfer', 'evidence']) {
    const b = { ...blank, focus: name, answers: { [name]: 'My observation' } };
    assert.deepEqual(resumeTarget(b), { name, text: 'My observation' });
  }
  assert.equal(resumeTarget({ focus: 'excerpts', excerpts: 'p. 1' }).name, 'excerpts');
  const focus = 'frame.saved.quote';
  const frames = [{ ...newFrame('saved'), quote: 'We compare two methods.' }];
  assert.equal(resumeTarget({ frames, focus }).name, focus);
  assert.equal(resumeTarget({ frames: [], focus }), null);
  assert.equal(resumeTarget({ focus: 'draft', draft: 'Old draft' }).name, 'frame.first.mine');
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

test('The original purpose phrase is retained without filling a practice template', () => {
  for (const start of ['In order to', 'To']) {
    const quote = start + ' train the model, we minimize the loss.';
    const f = { ...newFrame(), quote };
    const signal = phraseSignal(f);
    assert.deepEqual(signal.ranges.map((part) => quote.slice(...part)), [start, 'we']);
    assert.ok(signal.ko && signal.en);
    assert.equal(hasPractice(f), false);
  }
});

test('Quotes from different papers are neighbors by use or section without changing any note', () => {
  const quotes = [
    ['In order to evaluate robustness, we rerun the experiment.', 'method'],
    ['To compare the solvers, we fix a time limit.', 'experiment'],
    ['In order to reduce variance, we use paired samples.', 'method'],
    ['We vary the budget while keeping demand fixed.', 'experiment'],
    ['A separate example.', ''],
  ];
  const records = quotes.map(([quote, section], i) => ({
    id: 'paper-' + i,
    body: { title: 'Paper ' + i, frames: [{ ...newFrame(), quote, section }] },
  }));
  const before = JSON.stringify(records);
  const entries = findFrames(records);
  const roles = groupFrames(entries);
  assert.deepEqual(roles.map(({ key }) => key), ['purpose', 'control', '']);
  assert.deepEqual(roles[0].items.map(({ paperId }) => paperId), ['paper-0', 'paper-2', 'paper-1']);
  const chapters = groupFrames(entries, 'section');
  assert.deepEqual(chapters.map(({ key }) => key), ['method', 'experiment', '']);
  assert.equal(chapters[1].items.length, 2);
  assert.equal(sectionQuery('연구 방법'), 'method');
  assert.equal(sectionQuery('Methods'), 'method');
  assert.equal(sectionQuery('방법'), 'method');
  assert.equal(sectionQuery('조건 고정'), '');
  assert.equal(findFrames(records, '', '', '조건 고정')[0].paperId, 'paper-3');
  const words = entries.map(({ signal, f }) => signal?.ranges.map(([i, j]) => f.quote.slice(i, j)));
  assert.deepEqual(words[0], ['In order to', 'we']);
  assert.deepEqual(words[1], ['To', 'we']);
  assert.deepEqual(words[3], ['We vary', 'while keeping', 'fixed']);
  assert.equal(words[4], undefined);
  assert.equal(JSON.stringify(records), before);
  assert.equal(frameSections(records[0].body)[0].name, '문장 1');
});

test('Manual classification wins and never creates a practice assignment', () => {
  const f = { ...newFrame(), quote: 'We propose a model for scheduling.', role: 'prior', section: 'intro' };
  assert.equal(hasPractice(f), false);
  assert.equal(phraseSignal(f), null);
  assert.equal(phraseSignal({ ...f, role: '' }).role, 'aim');
  const entries = findFrames([{ id: 'paper', body: { frames: [f] } }]);
  assert.equal(entries[0].usage, 'prior');
  assert.equal(groupFrames(entries, 'section')[0].name, 'Introduction');
  assert.equal(phraseSignal({ ...newFrame(), quote: 'An unrecognized sentence.' }), null);
  assert.equal(phraseSignal({ ...newFrame(), quote: 'In order to save time, we test two solvers.' }).role, 'purpose');
});
