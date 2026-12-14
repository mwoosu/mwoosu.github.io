import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from 'js-yaml';
import {
  activeKey,
  blogDraft,
  buildQuestions,
  checkedAt,
  flatten,
  validAnswers,
  writtenSections,
} from '../components/reading/questions.js';

const list = buildQuestions();
const blank = { note: '', draft: '', excerpts: '', answers: {} };

test('A title-only paper starts with skimming and can skip straight to any prompt', () => {
  assert.equal(activeKey(blank, list), 'skim');
  assert.equal(checkedAt(blank, 2), '001');
  const questions = flatten(list);
  assert.equal(new Set(questions.map((q) => q.key)).size, questions.length);
  assert.equal(questions.filter((q) => /^g[1-8]$/.test(q.key)).length, 8);
  for (const q of questions) {
    assert.ok(q.text.every(Boolean) && q.cite && q.url);
    assert.equal(activeKey({ ...blank, focus: q.key }, list), q.key);
  }
});
test('Only answers with text appear, in reading order, without overwriting old notes', () => {
  const b = {
    ...blank,
    note: 'Earlier notes',
    answers: { g3: 'Design', approach: 'Approach', skim: ' ', evidence: 'Limits' },
  };
  assert.equal(activeKey(b, list), 'note');
  assert.deepEqual(
    writtenSections(b, list).map((s) => s.body),
    ['Approach', 'Limits', 'Design', 'Earlier notes'],
  );
  assert.equal(activeKey({ ...b, done: true }, list), 'summary');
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
