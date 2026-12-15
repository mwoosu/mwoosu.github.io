import assert from 'node:assert/strict';
import test from 'node:test';
import { isPassage, splitPassage, pasteFrames } from '../components/reading/paste.js';
import {
  findFrames, groupFrames, phraseSignal, newFrame, framesOf, frameSections,
  suggestedSection, validFrames, moves,
} from '../components/reading/frames.js';
import { feedbackRequest } from '../components/reading/questions.js';

test('A PDF paragraph keeps hyphens, in-text references, decimals and line-wrapped words intact', () => {
  const quotes = splitPassage(
    '3.2 Experimental setup\nWe use branch-and-\nprice, e.g., in Fig. 2. Mean perfor-\nmance rose by 3.5%.\n' +
    'The solution is denoted by s. In order to train the model, we deﬁne the loss.\n4. Results\nWe report the ﬁnal cost.',
  );
  assert.deepEqual(quotes.map((q) => q.quote), [
    'We use branch-and-price, e.g., in Fig. 2.',
    'Mean performance rose by 3.5%.', 'The solution is denoted by s.',
    'In order to train the model, we define the loss.', 'We report the final cost.',
  ]);
  assert.deepEqual(quotes.map((q) => q.section), ['experiment','experiment','experiment','experiment','results']);
  assert.equal(phraseSignal(quotes[3]).role, 'purpose');
  assert.equal(splitPassage('See A. Lee et al. (2019) and Eq. (1). We repeat twice.').length,2);
  assert.equal(splitPassage('5 E XPERIMENTS\nWe run five tests.')[0].section,'experiment');
  assert.equal(splitPassage('Abstract—We introduce a method.')[0].section,'abstract');
  assert.equal(splitPassage('No final punctuation')[0].quote,'No final punctuation');
});

test('Inferred sections stay out of saved quotes, manual and copied headings win', () => {
  const text = 'In order to compare solvers, we compute the gap.';
  const f = { ...newFrame(), quote:text };
  const record = {id:'p',body:{title:'Title', frames:[f]}};
  assert.equal(suggestedSection(f),'method');
  assert.equal(groupFrames(findFrames([record]), 'section')[0].name, 'Methods');
  assert.equal(f.section,'');
  assert.ok(!frameSections(record.body)[0].body.includes('Methods'));
  f.section = 'results';
  assert.equal(findFrames([record])[0].chapter,'results');
  assert.equal(suggestedSection({quote:'An uncommon sentence.'}),'');
});

test('A single paste is one patch, reuses empty targets, and skips duplicates only on this paper', () => {
  const old={...newFrame('old'),quote:'Previous entry.',mine:'Leave my draft alone.'};
  const b={ frames:[old,newFrame('slot')],focus:'note' };
  const text='Previous entry. We vary the size. We vary the size. We also test robustness.';
  const {patch,count}=pasteFrames(b,text,{ uuid:()=> 'last' });
  assert.ok(validFrames(patch.frames));
  assert.deepEqual(patch.frames.map((f)=>f.id),['old','slot','last']);
  assert.equal(patch.focus,undefined);
  assert.equal(count,2);
  assert.equal(b.frames[1].quote,'');
  assert.equal(pasteFrames(patch,text),null);
  assert.equal(pasteFrames({},'Previous entry.').count,1);
  assert.ok(!isPassage('https://example.org/path-to-test'));
  assert.ok(!isPassage('12345'));
  assert.ok(isPassage('We ran 20 trials.'));
  const res=pasteFrames({frames:[old]},'We ran 20 trials.',{target:'draft',draft:newFrame('draft')});
  assert.equal(res.patch.focus,'frame.draft.quote');
  assert.equal(res.patch.frames[0].mine,old.mine);
  assert.equal(pasteFrames(b,'Do not overwrite.',{target:'old'}),null);
});

test('Only a pristine copy of the old practice demo is suppressed', () => {
  const pattern = 'In order to [verb + object], we [verb + object].';
  const demo = {...newFrame('try'), role:'purpose',pattern,cue:moves.purpose.ko};
  const b={frames:[demo]};
  assert.deepEqual(frameSections(b),[]);
  assert.equal(feedbackRequest(b),'');
  assert.equal(findFrames([{id:'p',body:b}]).length,0);
  assert.equal(framesOf(b)[0].pattern,'');
  assert.equal(b.frames[0].pattern, pattern);
  for (const change of [{mine:'My own work.'},{quote:'An original.'},{page:'2'},{cue:'Edited cue'},{before:'First attempt'},{reuse:'New'},{section:'intro'}]) {
    assert.equal(framesOf({frames:[{...demo,...change}]})[0].pattern,demo.pattern);
  }
  assert.equal(pasteFrames(b,'We measure the gap.').patch.frames.length,1);
});

test('Unlisted phrases can be highlighted across papers without guessing a role', () => {
  const records=['The bound can be viewed as a penalty.', 'Each solution can be viewed as a path.']
    .map((quote,id)=>({id,body:{frames:[{...newFrame(),quote}]}}));
  const result=findFrames(records);
  assert.equal(groupFrames(result)[0].key,'repeated');
  const [a,b]=result[0].signal.ranges[0];
  assert.equal(result[0].f.quote.slice(a,b),'can be viewed as');
  assert.equal(result[0].f.role,'');
  assert.equal(findFrames([records[0]])[0].signal,null);
});
