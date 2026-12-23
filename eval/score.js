// 규칙을 다듬을 때 쓴 문장 채점. AI가 단어 목록을 모르는 상태로 쓴 문장
// 라벨마다 번갈아 보강용(dev)과 채점용(test)으로 나눔. 실행: node eval/score.js [dev]
const { DEFAULT_RULES, findReaction } = require('../src/rules.js');
const seen = {};
const sets = { dev: [], test: [] };
for (const item of require('./sentences.json')) {
  const n = (seen[item.label] = (seen[item.label] ?? -1) + 1);
  sets[n % 2 ? 'test' : 'dev'].push(item);
}
// 규칙을 고정한 뒤 한 번만 채점한 문장. 이 점수를 보고 규칙을 고치면 새 문장으로 교체할 것
sets.final = require('./final.json');
for (const [name, items] of Object.entries(sets)) {
  const count = {};
  for (const { label, text } of items) {
    const hit = findReaction(text, DEFAULT_RULES);
    const got = hit?.rule.emotion ?? 'none';
    const c = (count[label] ??= { 맞음: 0, 무반응: 0, 틀림: 0 });
    c[got === label ? '맞음' : got === 'none' ? '무반응' : '틀림']++;
    if (name === 'dev' && process.argv[2] === 'dev') console.log(got === label ? 'O' : 'X', label, '→', got, hit?.words.join(',') ?? '', '|', text);
  }
  const right = Object.values(count).reduce((sum, c) => sum + c.맞음, 0);
  console.log(`\n${name}: ${right}/${items.length}`);
  console.table(count);
}
