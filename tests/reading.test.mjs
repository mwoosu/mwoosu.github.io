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

test('A new paper starts with a plain note and allows any prompt independently', () => {
  assert.equal(activeKey(blank, list), 'note');
  assert.equal(checkedAt(blank, 2), '001');
  const questions = flatten(list);
  assert.equal(new Set(questions.map((q) => q.key)).size, questions.length);
  assert.equal(questions.filter((q) => /^g[1-8]$/.test(q.key)).length, 8);
  for (const q of questions) {
    assert.ok(q.text.every(Boolean) && q.cite && q.url);
    assert.equal(activeKey({ ...blank, focus: q.key }, list), q.key);
  }
});
test('Only answers with text appear, in the writer’s order, without overwriting old notes', () => {
  const b = {
    ...blank,
    note: 'Earlier notes',
    answers: { g3: 'Design', approach: 'Approach', skim: ' ', evidence: 'Limits' },
  };
  assert.equal(activeKey(b, list), 'note');
  assert.deepEqual(
    writtenSections(b, list).map((s) => s.body),
    ['Earlier notes', 'Design', 'Approach', 'Limits'],
  );
  assert.equal(activeKey({ ...b, done: true }, list), 'note');
  assert.equal(activeKey({ ...b, done: true, focus: 'summary' }, list), 'summary');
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
  assert.equal(activeKey(b, list), 'transfer');
  assert.deepEqual(
    writtenSections(b, list).map((s) => s.key),
    ['g7'],
  );
  assert.equal(activeKey({ ...b, focus: 'note' }, list), 'note');
  assert.deepEqual(writtenSections(blank, list), []);
});
