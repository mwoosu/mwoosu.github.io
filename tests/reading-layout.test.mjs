import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { buildQuestions } from '../components/reading/questions.js';
import { newFrame } from '../components/reading/frames.js';

test('Reading always starts with the guide and ends after the last excerpt', async (t) => {
  const server = await createServer({
    configFile: false,
    logLevel: 'silent',
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => server.close());
  const { default: Basis } = await server.ssrLoadModule('/components/reading/ReadingBasis.jsx');
  for (const lang of ['ko', 'both', 'en']) {
    const basis = renderToStaticMarkup(createElement(Basis, { lang }));
    assert.match(basis, /Keshav §2.1/);
    assert.match(basis, /Keshav §2.3/);
    assert.match(basis, /Griswold/);
    assert.match(basis, /hanson00.pdf#page=2/);
    assert.match(basis, /collins_brown_holum/);
    assert.match(basis, /s10648-018-9434-x/);
    assert.doesNotMatch(basis, /<(input|textarea|form)\b/);
  }
  const { default: Reader } = await server.ssrLoadModule('/components/reading/Reader.jsx');
  const list = buildQuestions();
  const saved = {
    focus: 'transfer',
    answers: { g3: 'A previous result.', transfer: 'Run a paired comparison.' },
    frames: [
      { ...newFrame('a'), quote: 'First passage.' },
      { ...newFrame('b'), quote: 'Another passage.', mine: 'My own example.' },
    ],
  };
  for (const entry of [{}, { note: 'One line.' }, saved, { ...saved, done: true }]) {
    for (const lang of ['both', 'ko', 'en']) {
      const b = { title: 'A paper', done: false, answers: {}, ...entry };
      const html = renderToStaticMarkup(createElement(Reader, { b, lang, list }));
      const markers = [
        'id="reading-guide"',
        'id="line-note"',
        'id="line-approach"',
        'id="line-evidence"',
        'id="line-transfer"',
        'id="line-excerpts"',
        'class="fr-writing"',
        'class="rd-finish"',
      ];
      let previous = -1;
      for (const marker of markers) {
        const index = html.indexOf(marker);
        assert.ok(index > previous, marker);
        assert.equal(html.lastIndexOf(marker), index, marker);
        previous = index;
      }
      assert.ok(html.lastIndexOf('</textarea>') < previous);
      assert.ok(html.slice(previous).includes('aria-pressed="' + b.done + '"'));
      if (b.frames) assert.match(html, /My own example\./);
    }
  }
});
