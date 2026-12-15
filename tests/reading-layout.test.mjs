import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { buildQuestions, writtenSections } from '../components/reading/questions.js';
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
  const failed = renderToStaticMarkup(
    createElement(Reader, { b: { title: 'A paper', answers: {} }, lang: 'both', list, warn: true }),
  );
  assert.match(failed, /aria-label="저장 실패, 다시 저장"/);
  for (const entry of [{}, { note: 'One line.' }, saved, { ...saved, done: true }]) {
    for (const lang of ['both', 'ko', 'en']) {
      const b = { title: 'A paper', done: false, answers: {}, ...entry };
      const hasNotes = writtenSections(b, list).length > 0;
      const html = renderToStaticMarkup(createElement(Reader, { b, lang, list, hasNotes }));
      const toolbar = html.slice(html.indexOf('class="rd-toolbar"'), html.indexOf('class="rd-paper'));
      assert.match(toolbar, /aria-label="원문 문장 적기"/);
      assert.match(toolbar, /aria-label="노트 도구"/);
      assert.doesNotMatch(toolbar, /저장됨|모아보기|문장 담기|더보기|노트 보기|다시 저장/);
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
      assert.equal(/노트 보기|Review notes/.test(html.slice(previous)), hasNotes);
      if (b.frames) assert.match(html, /My own example\./);
    }
  }
});
