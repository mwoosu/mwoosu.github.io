export const sources = [
  ['Keshav', 'https://svr-sk818-web.cl.cam.ac.uk/keshav/papers/07/paper-reading.pdf'],
  ['Griswold', 'https://cseweb.ucsd.edu/~wgg/CSE210/howtoread.html'],
];
// Reading advice and learning research have different roles in this notebook.
export const readingSources = {
  firstPass: ['Keshav §2.1', sources[0][1] + '#page=1', 'How to Read a Paper'],
  questions: [...sources[1], 'How to Read an Engineering Research Paper'],
  reconstruct: ['Keshav §2.3', sources[0][1] + '#page=2', 'How to Read a Paper'],
  readInDepth: [
    'Hanson & McNamee · p. 2',
    'https://cs.stanford.edu/people/chrismre/cs345/rl/hanson00.pdf#page=2',
    'How to Read a Paper · Reading in Depth',
  ],
  cues: [
    'Collins et al. (1991)',
    'https://www.aft.org/ae/winter1991/collins_brown_holum#:~:text=PLANNING%20CUES%20FOR%20OPINION%20ESSAYS',
    'Cognitive Apprenticeship · Planning cues from Scardamalia et al. (1984)',
  ],
  explain: [
    'Bisra et al. (2018)',
    'https://link.springer.com/article/10.1007/s10648-018-9434-x',
    'Inducing Self-Explanation: a Meta-Analysis',
  ],
};
export const griswold = [
  'What are the motivations for this work?',
  'What is the proposed solution?',
  "What is the work's evaluation of the proposed solution?",
  'What is your analysis of the identified problem, idea and evaluation?',
  'What are the contributions?',
  'What are future directions for this research?',
  'What questions are you left with?',
  'What is your take-away message from this paper?',
];
export const questionsKo = [
  '이 연구는 왜 필요했나?',
  '저자는 어떤 해법을 제안했나?',
  '논문은 제안한 해법을 어떻게 검증했나?',
  '문제 설정·아이디어·검증은 어떤가?',
  '이 연구는 무엇을 새롭게 기여했나?',
  '어떤 후속 연구가 가능한가?',
  '아직 어떤 질문이 남아 있나?',
  '이 논문에서 내가 가져갈 한 가지는?',
];
export const common = griswold.map((q, i) => ({
  key: 'g' + (i + 1),
  number: i + 1,
  group: '읽기',
  text: [q, questionsKo[i]],
  by: 'Griswold · 질문 ' + (i + 1),
  name: readingSources.questions[2],
  // Browsers without text fragments still open the original guide.
  url: sources[1][1] + '#:~:text=' + encodeURIComponent(q).replaceAll('-', '%2D'),
  type: '원문 질문 · 한국어 번역',
}));
