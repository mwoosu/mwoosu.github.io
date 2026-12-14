export const sources = [
  [
    'Keshav',
    'https://cs.uwaterloo.ca/~brecht/courses/Perf-Eval-Shared/readings/keshav-paper-reading.pdf',
  ],
  ['Griswold', 'https://cseweb.ucsd.edu/~wgg/CSE210/howtoread.html'],
  ['Duke', 'https://sites.duke.edu/scientificwriting/'],
];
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
  '문제 설정과 아이디어, 검증을 나는 어떻게 평가하나?',
  '이 연구는 무엇을 새롭게 기여했나?',
  '어떤 후속 연구가 가능한가?',
  '아직 어떤 질문이 남아 있나?',
  '이 논문에서 내가 가져갈 한 가지는?',
];
export const dukeLessons = [
  [
    'Subjects and Actions',
    '주어와 동작',
    'lesson-1-subjects-and-actions',
    'Can the reader tell who did what?',
    '누가 무엇을 했는지 바로 보이는가?',
  ],
  [
    'Cohesion, Coherence, and Emphasis',
    '문장 간 연결과 글의 흐름, 강조',
    'lesson-2-cohesion-coherence-and-emphasis',
    'Does the next sentence build on familiar information?',
    '앞에서 나온 정보로 다음 문장을 시작할 수 있는가?',
  ],
  [
    'Concision and Simplicity',
    '간결하고 명료한 표현',
    'lesson-3-concision-and-simplicity',
    'What can I cut without changing the meaning?',
    '뜻을 바꾸지 않고 덜어낼 말은 무엇인가?',
  ],
];
export const common = griswold.map((q, i) => ({
  key: 'g' + (i + 1),
  group: '읽기',
  text: [q, questionsKo[i]],
  by: 'Griswold · 질문 ' + (i + 1),
  name: 'How to Read an Engineering Research Paper',
  url: sources[1][1],
  type: '원문 질문 · 한국어 번역',
}));
export const writing = dukeLessons.map(([en, ko, path, a, b], i) => ({
  key: 'w' + i,
  group: '영작',
  text: [a, b],
  by: 'Duke · Lesson ' + (i + 1),
  name: en + ' · ' + ko,
  url: sources[2][1] + path + '/',
  type: '영작 원칙을 응용한 질문',
}));
