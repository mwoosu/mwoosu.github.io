// Each set of captures marks the fixed words in an actual quotation. The
// explanation must hold for every match, even with the English words hidden.
// References and limits are in docs/reading-phrases.md.
const patterns = [
  ['purpose', /^(in order to|to)\s+[^,;!?]{2,180},\s+(we|this (?:study|paper))\b/di,
    '목적을 나타내는 구절에는 동사원형을 쓰고, 쉼표 뒤에 실제로 한 일을 써요.',
    'Start with the goal in the infinitive, then state what you did.'],
  ['purpose', /\b(the (?:main )?(?:aim|purpose|objective) of)\s+[^,.;!?]{2,100}\s+(is to)\b/di,
    '어떤 연구의 목적인지 밝힌 뒤, 이루려는 일을 동사원형으로 써요.',
    'Name the study first, then express its aim with an infinitive.'],
  ['control', /\b(we (?:vary|varied|change|changed))\s+[^,;!?]{1,120}\s+(while keeping|while holding)\s+[^,;!?]{1,120}\s+(fixed|constant)\b/di,
    '앞에는 바꾼 변수, 뒤에는 고정한 조건을 놓아요.',
    'Name the variable you changed first and the condition you held constant second.'],
  ['control', /\b(while (?:keeping|holding)|we (?:keep|kept|hold|held))\s+[^,;!?]{1,140}\s+(fixed|constant)\b/di,
    '두 표현 사이에 실험 내내 같은 값으로 둔 조건이 와요.',
    'Put the condition held constant between the two parts.'],
  ['result', /\b((?:decreased|increased|fell|rose) from)\s+[^,;!?]{1,48}?\s+(to)\s+(?=\S)/di,
    '얼마에서 얼마로 바뀌었는지 시작값과 끝값을 차례로 써요.',
    'The first value is the starting point and the second is the endpoint. Their difference gives the change.'],
  ['result', /\b((?:decreased|increased|fell|rose) by)\s+(?=[\d.])/di,
    '뒤의 숫자는 값이 얼마나 변했는지를 나타내요.',
    'The number gives the size of the change.'],
  ['interpret', /\b((?:(?:these|our|the) (?:results|findings|observations) (?:suggest|indicate|imply)|this (?:suggests|indicates|implies)) that)\b/di,
    '관찰한 사실을 바탕으로 가능한 해석을 제시해요.',
    'Use the finding as evidence for a possible interpretation.'],
  ['result', /\b((?:the |our |experimental )?results (?:show|demonstrate|reveal) that|we (?:find|observe|found|observed) that)\b/di,
    '실험에서 확인한 사실을 주어와 동사가 있는 절로 이어 써요.',
    'Follow this with a clause stating what you observed.'],
  ['gap', /\b((?:it )?remains? (?:unclear|unknown|an open question) whether)\b/di,
    '아직 답을 모르는 질문도 여기서는 주어를 동사 앞에 놓아요.',
    'Use statement word order for the unresolved question.'],
  ['gap', /\b(little is known about|few studies have)\b/di,
    '기존 연구에서 아직 충분히 다루지 않은 범위를 좁혀요.',
    'Identify the specific gap in the literature.'],
  ['define', /\b(let)\s+[^,.;!?]{1,75}\s+(denote|be the|represent)\b/di,
    '두 표현 사이에 기호를 넣고, 그 뒤에 기호가 뜻하는 양을 써요.',
    'Put the symbol in the gap and its meaning after the verb.'],
  ['define', /\b(we assume that|under the assumption that)\b/di,
    '분석이 성립하려면 무엇이 참이어야 하는지 한 절로 밝혀요.',
    'State the assumption your analysis relies on as a clause.'],
  ['define', /\b(is defined as|denotes the)\b/di,
    '먼저 용어나 기호를 쓰고, 뒤에서 그 의미를 정의해요.',
    'Introduce the term or symbol first, then give its definition.'],
  ['define', /\b((?:the )?objective function (?:minimizes|maximizes)|we formulate)\b/di],
  ['step', /\b(at (?:each|every) (?:iteration|step|epoch)|in each (?:iteration|step|epoch))\b/di,
    '한 번의 반복을 단수로 가리키고, 매번 수행하는 동작을 이어 써요.',
    'Use a singular unit of repetition, then describe the recurring action.'],
  ['step', /\b(conduct|perform|run|conducted|performed|ran|carry out|carried out)\s+(?:(?:a series of|an?|the|our|numerical|computational|additional|simulation|extensive)\s+){0,4}(experiments?|simulations?|tests?)\b/di,
    '어떤 실험을 했는지 쓸 때, 동사와 실험을 나타내는 명사를 한 쌍으로 익혀요.',
    'Learn the action verb together with the noun for the experiment or test.'],
  ['compare', /\b(differ(?:s)? in)\b/di,
    '두 대상이 어떤 면에서 다른지 뒤에 밝혀요.',
    'Name the specific respect in which the two differ.'],
  ['compare', /\b(differ(?:s)? from)\b/di,
    '뒤에 비교할 상대를 놓아요.',
    'Name the other object of comparison.'],
  ['compare', /\b(compared (?:with|to)|in contrast to|in comparison with|unlike)\b/di,
    '바로 뒤에 비교 기준이 되는 대상을 놓아요.',
    'Put the reference point for the comparison immediately after this phrase.'],
  ['compare', /\b(whereas)\b/di,
    '대조할 두 내용을 각각 주어와 동사가 있는 절로 써요.',
    'Contrast two clauses, each with its own subject and verb.'],
  ['result', /\b(outperforms?|outperformed)\b/di,
    '성능이 앞선 방법을 주어로, 비교한 방법을 목적어로 놓아요.',
    'Put the better-performing method first and its baseline after the verb.'],
  ['result', /\b((?:decreased|increased|fell|rose) from)\b/di],
  ['interpret', /\b(a limitation of|one limitation of|should be interpreted with caution)\b/di,
    '어떤 점 때문에 결과를 일반화하기 어려운지 밝혀요.',
    'Explain what limits the generality of the finding.'],
  ['interpret', /\b(it is (?:important|worth|interesting) (?:to note|noting) that|this can be explained by)\b/di],
  ['prior', /\b(previous (?:work|studies) (?:has|have)|prior research|previously proposed by|was first (?:proposed|introduced) by|et al\. (?:proposed|introduced|showed))\b/di,
    '선행연구의 저자와 그들이 한 일을 함께 밝혀요.',
    'Attribute the work to its authors and specify what they did.'],
  ['prior', /\b(has been (?:widely )?(?:applied to|used to|studied)|has received (?:considerable|increasing) attention)\b/di,
    '지금까지 이어져 온 연구 흐름을 현재완료로 요약해요.',
    'Use the present perfect to summarize a line of research up to now.'],
  ['aim', /\b(we (?:propose|introduce|present|develop)|this (?:paper|study) (?:proposes|introduces|presents))\b/di,
    '동사 바로 뒤에 이번 연구에서 새로 내놓는 것을 놓아요.',
    'Name the new contribution directly after the verb.'],
  ['aim', /\b(our (?:main )?contributions? (?:is|are))\b/di],
  ['purpose', /\b(in order to)\s+\w/di,
    '목적을 나타낼 때 뒤에 동사원형이 와요.',
    'Use a base verb to express the purpose.'],
  // A noun or prepositional phrase alone does not establish a writing role.
  ['', /\b(the (?:effects?|impact) of)\s+[^,.;!?]{1,80}?\s+(on)\s+\S/di,
    '영향을 주는 요인을 먼저, 영향을 받는 대상을 나중에 놓아요.',
    'Name the factor first, then the outcome it affects.'],
  ['', /\b(the relationship between)\s+[^,.;!?]{1,80}?\s+(and)\s+\S/di,
    '관계를 따져 볼 두 변수를 같은 형태로 나란히 놓아요.',
    'Give both variables in parallel grammatical forms.'],
  ['', /\b(in terms of|with respect to)\b/di,
    '어떤 기준으로 평가하거나 살펴보는지 명사구로 덧붙여요.',
    'Specify the criterion or aspect with a noun phrase.'],
  ['', /\b(in the (?:presence|absence) of)\b/di,
    '어떤 요인이 있거나 없는 조건인지 명사구로 밝혀요.',
    'Name the factor present or absent under this condition.'],
  ['', /\b(as a function of)\b/di,
    '뒤에 오는 변수가 달라질 때 앞의 값이 어떻게 변하는지 나타내요.',
    'The first quantity depends on the variable that follows.'],
  ['', /\b(the results of|the performance of|the number of)\b/di,
    '중심 명사를 먼저 쓰고, 무엇을 가리키는지 뒤에서 구체화해요.',
    'Start with the head noun, then specify what it refers to.'],
  ['step', /\b((?:the )?proposed (?:heuristic|algorithm|method) is based on|we (?:initialize|update|compute|optimize|train|solve)|the procedure is repeated until)\b/di],
];

// These small contrasts name the actual wording, so show them only while
// reading the unmasked quotations. During recall use the meaning alone.
const contrasts = [
  [/^(?:decreased|increased|fell|rose) (?:from|by)$/i, 'from은 시작값, to는 끝값, by는 변화량 앞에 써요.', 'Use from … to … for the two values and by for the size of the change.'],
  [/^differs? (?:in|from)$/i, 'differ in 뒤에는 차이가 나는 측면을, differ from 뒤에는 비교할 대상을 놓아요.', 'Use differ in for the aspect and differ from for the other object.'],
  [/^(?:these|the|our) (?:results|findings) suggest that$/i, 'suggest that은 show that보다 해석을 조심스럽게 제시할 때 써요.', 'Use show that to report a finding and suggest that to offer a tentative interpretation.'],
];

export function usageHint(entry, lang, hide) {
  const { f, signal } = entry;
  if (!signal || f.cue.trim()) return '';
  const english = lang === 'en';
  if (!hide && !signal.repeated && signal.ko) {
    const phrase = f.quote.trim().slice(...signal.ranges[0]);
    const contrast = contrasts.find(([re]) => re.test(phrase));
    if (contrast) return contrast[english ? 2 : 1];
  }
  return (english ? signal.en : signal.ko) || '';
}

export function phraseSignal(f) {
  const quote = f.quote?.trim();
  if (!quote) return null;
  for (const [role, rule, ko, en] of patterns) {
    if (role && f.role && f.role !== role) continue;
    const match = rule.exec(quote);
    if (!match) continue;
    const ranges = match.indices.slice(1);
    // "conduct experiments" is one unit, but in "conduct numerical
    // experiments" the variable part should remain visible.
    if (ranges.length === 2 && ranges[1][0] === ranges[0][1] + 1) {
      return { role, ranges: [[ranges[0][0], ranges[1][1]]], ko, en };
    }
    return { role, ranges, ko, en };
  }
  return null;
}

// Keep normal browsing in paper order. During recall, a different set of
// examples leads each day. No stored score, practice history or extra copy.
export function recallOrder(groups, date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const choices = [];
  for (const group of groups) {
    for (const family of group.families) {
      if (family[0].signal) choices.push({ group, family });
    }
  }
  if (choices.length < 2) return groups;
  const { group, family } = choices[day % choices.length];
  const families = [family, ...group.families.filter((v) => v !== family)];
  return [{ ...group, families, items: families.flat() }, ...groups.filter((v) => v !== group)];
}
