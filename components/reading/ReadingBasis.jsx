import React from 'react';
import { readingSources } from './references.js';
import { core } from './questions.js';

function Cite({ source }) {
  const [label, href, title] = readingSources[source];
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={title}>
      {label}
    </a>
  );
}

// Local adaptations of the advice. These are examples of how to think
// through a paper, never additional questions in a user's record.
const reasoning = {
  approach: {
    source: 'reconstruct',
    ko: '내 풀이와 저자의 풀이가 처음 갈리는 지점을 찾는다. 저자는 왜 그런 선택을 했을까?',
    en: 'Find the first point where your approach differs from the authors’. What explains their choice?',
  },
  evidence: {
    source: 'readInDepth',
    ko: '가정 하나를 바꿔 본다. 그래도 논문에 제시된 근거로 같은 결론을 내릴 수 있을까?',
    en: 'Drop one assumption. Does the same evidence still support the conclusion?',
  },
  transfer: {
    source: 'readInDepth',
    ko: '저자의 접근을 내 문제에 대입해 본다. 그대로 쓸 수 있는 부분과 바꿔야 할 부분은 무엇일까?',
    en: 'Try the approach on your own problem. What carries over, and what would you need to change?',
  },
};

export default function ReadingBasis({ lang }) {
  const en = lang === 'en';
  return (
    <div className="rd-basis" lang={en ? 'en' : 'ko'}>
      <p>
        {en ? (
          <>
            The first pass and five Cs come from <Cite source="firstPass" />. We grouped the eight
            questions from <Cite source="questions" /> by theme and kept their original numbers.
          </>
        ) : (
          <>
            처음 훑기와 5C는 <Cite source="firstPass" />에서 가져왔습니다. <Cite source="questions" />의
            여덟 질문은 원래 번호를 살려 세 주제로 묶었습니다.
          </>
        )}
      </p>
      {core.map(({ key, englishLabel, label }) => {
        const idea = reasoning[key];
        return (
          <section key={key}>
            <header>
              <h3>{en ? englishLabel : label}</h3>
              <Cite source={idea.source} />
            </header>
            <p>{en ? idea.en : idea.ko}</p>
          </section>
        );
      })}
      <section>
        <h3>{en ? 'Why offer a sentence starter?' : '왜 첫마디만 보여 줄까?'}</h3>
        <p>
          {en
            ? 'A short cue helps you start. You supply the reasoning in your own words. The prompts and starters in the blank fields were written for this notebook, drawing on writing cues and research on self-explanation.'
            : '이유를 자기 말로 설명할 수 있도록 첫마디만 보여 줍니다. 빈칸의 문구는 글쓰기 단서와 자기 설명 연구를 참고해 새로 썼습니다.'}
        </p>
        <div className="rd-studies">
          <Cite source="cues" />
          <Cite source="explain" />
        </div>
      </section>
    </div>
  );
}
