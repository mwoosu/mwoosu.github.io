import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from 'js-yaml';
import {
  journalRows,
  blogDraft,
  buildQuestions,
  checkedAt,
  flatten,
  validAnswers,
  writtenSections,
} from '../components/reading/questions.js';

const list = buildQuestions();
const blank = { note: '', draft: '', excerpts: '', answers: {} };

test('A new paper has eight directly writable questions with original references', () => {
  assert.equal(checkedAt(blank, 2), '001');
  const rows = journalRows(list);
  assert.equal(rows.length, 8);
  assert.deepEqual(
    new Set(rows.map((r) => r.key)),
    new Set(['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8']),
  );
  assert.ok(rows.every((r) => r.text.length === 2 && r.url.includes('ucsd.edu') && !r.prior.length));
  const questions = flatten(list);
  assert.equal(new Set(questions.map((q) => q.key)).size, questions.length);
  assert.equal(questions.filter((q) => /^g[1-8]$/.test(q.key)).length, 8);
  for (const q of questions) {
    assert.ok(q.text.every(Boolean) && q.cite && q.url);
  }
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
