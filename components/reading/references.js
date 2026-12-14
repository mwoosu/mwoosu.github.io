export const sources = [
  [
    'Keshav',
    'https://cs.uwaterloo.ca/~brecht/courses/Perf-Eval-Shared/readings/keshav-paper-reading.pdf',
  ],
  ['Griswold', 'https://cseweb.ucsd.edu/~wgg/CSE210/howtoread.html'],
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
export const common = griswold.map((q, i) => ({
  key: 'g' + (i + 1),
  group: '읽기',
  text: [q, questionsKo[i]],
  by: 'Griswold · 질문 ' + (i + 1),
  name: 'How to Read an Engineering Research Paper',
  url: sources[1][1],
  type: '원문 질문 · 한국어 번역',
}));
