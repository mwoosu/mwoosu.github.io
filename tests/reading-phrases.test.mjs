import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { newFrame, findFrames, groupFrames, frameSections } from '../components/reading/frames.js';
import { phraseSignal, usageHint, recallOrder } from '../components/reading/phrases.js';

const record = (quote, i, extra = {}) => ({
  id: 'paper-' + i,
  body: { title: 'Paper ' + i, frames: [{ ...newFrame(), quote, ...extra }] },
});
const words = (quote) => phraseSignal({ quote }).ranges.map(([a, b]) => quote.slice(a, b));

test('Highlight the transferable parts of a pair without changing its content', () => {
  assert.deepEqual(words('Mean cost fell from 12.2 to 9.1.'), ['fell from', 'to']);
  assert.deepEqual(words('The mean cost fell by 1.9%.'), ['fell by']);
  assert.deepEqual(words('We assess the effect of noise on the solution.'), ['the effect of', 'on']);
  assert.deepEqual(words('We conduct experiments.'), ['conduct experiments']);
  assert.deepEqual(words('We conduct computational experiments.'), ['conduct', 'experiments']);
  assert.deepEqual(words('We compare them in terms of cost.'), ['in terms of']);
  assert.deepEqual(words('At each iteration, we update the weights.'), ['At each iteration']);
  const r = record('We study the relationship between noise and speed.', 1);
  const [entry] = findFrames([r]);
  assert.equal(entry.usage, '');
  assert.equal(entry.chapter, '');
  assert.equal(groupFrames([entry])[0].key, 'phrase');
  assert.equal(frameSections(r.body)[0].body, '원문 발췌  ' + entry.f.quote);
});

test('Contrast neighboring expressions only during reading and respect an authored cue', () => {
  for (const [sentence, keyword] of [
    ['Mean cost fell from 12 to 9.', 'from'],
    ['The methods differ in their assumptions.', 'differ'],
    ['These results suggest that costs are stable.', 'suggest that'],
  ]) {
    const [entry] = findFrames([record(sentence, 1)]);
    const normal = usageHint(entry, 'both', false);
    const recall = usageHint(entry, 'ko', true);
    assert.ok(normal.includes(keyword));
    assert.ok(recall.length && !recall.includes(keyword));
    assert.ok(usageHint(entry, 'en', true).length);
    const [written] = findFrames([record(sentence, 1, { cue: '내 단서' })]);
    assert.equal(usageHint(written, 'ko', false), '');
  }
  const [entry] = findFrames([record('An uncommon sentence.', 1)]);
  assert.equal(usageHint(entry, 'ko', false), '');
});

test('Rotating recall keeps peer examples together, never duplicates or mutates the originals', () => {
  const records = [
    record('Mean cost fell from 12 to 9.', 1),
    record('We observed that the gap was zero.', 2),
    record('Run time fell from 8 to 4 seconds.', 3),
    record('We conduct numerical experiments.', 4),
    record('No rule here.', 5),
  ];
  const groups = groupFrames(findFrames(records));
  const initial = JSON.stringify(groups);
  const leads = [];
  for (let day = 1; day <= 4; day++) {
    const rotated = recallOrder(groups, new Date(2026, 11, day));
    const ids = rotated.flatMap((group) => group.items.map((entry) => entry.paperId));
    assert.deepEqual(ids.slice().sort(), records.map((r) => r.id));
    assert.equal(ids.indexOf('paper-3'), ids.indexOf('paper-1') + 1);
    leads.push(ids[0]);
  }
  assert.equal(new Set(leads).size, 3);
  assert.equal(leads[0], leads[3]);
  assert.equal(JSON.stringify(groups), initial);
  assert.deepEqual(recallOrder([]), []);
});

test('The bank teaches from saved text only, without menus, link lists or duplicate hints', async (t) => {
  const server = await createServer({
    configFile: false, logLevel: 'silent',
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => server.close());
  const { FrameBank } = await server.ssrLoadModule('/components/reading/Frames.jsx');
  const bank = (records, lang = 'both') =>
    renderToStaticMarkup(createElement(FrameBank, { records, lang }));
  const records = [record('Mean cost fell from 12 to 9.', 1), record('Loss fell from 3 to 1.', 2)];
  const html = bank(records);
  assert.equal(findFrames(records, '', '', '변화량').length, 2);
  for (const view of [bank([]), bank([record('An unfamiliar passage.', 1)]), html]) {
    assert.doesNotMatch(view, /<select|<footer|<a |쓰임별 예시|Phrasebank|In order to/);
  }
  assert.equal(html.match(/class="fr-hint"/g).length, 1);
  assert.equal(html.match(/class="fr-source"/g).length, 2);
  assert.match(html, /<strong>fell from<\/strong> 12 <strong>to<\/strong> 9/);
  assert.match(bank(records, 'en'), /size of the change/);
  assert.doesNotMatch(bank([]), /fr-row|fr-hint/);
});
