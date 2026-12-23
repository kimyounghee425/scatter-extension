const test = require('node:test');
const assert = require('node:assert');
const { DEFAULT_RULES, COMMON, findReaction, rulesFor } = require('../src/rules.js');

const sticker = text => findReaction(text, DEFAULT_RULES)?.rule.sticker;

test('가장 먼저 나온 단어 하나만 적용', () => {
  assert.equal(sticker('한숨을 쉬더니 웃음을 터뜨렸다.'), 'puff');
  assert.equal(sticker('웃음을 터뜨리더니 한숨을 쉬었다.'), 'star');
});
test('아니라는 뜻이면 건너뜀', () => {
  assert.equal(sticker('놀라지 않았다.'), undefined);
  assert.equal(sticker('놀라는 척했다.'), undefined);
});
test('같은 단어가 뒤에서 다시 나오면 적용', () => {
  assert.equal(sticker('처음에는 놀라지 않았다. 그러다 문득 놀라 뒤를 돌아봤다.'), 'bang');
});
test('맞는 단어가 없으면 반응 없음', () => assert.equal(sticker('창밖을 바라봤다.'), undefined));
test('빈 단어는 무시', () => {
  assert.equal(findReaction('아무 글', [{ words: [''], sticker: 'ask', move: 'tilt' }]), null);
});
test('캐릭터 전용 → 공통 → 기본 순서로 규칙 선택', () => {
  const mine = [], common = [];
  assert.equal(rulesFor({ 에리나: mine, [COMMON]: common }, '에리나'), mine);
  assert.equal(rulesFor({ 에리나: mine, [COMMON]: common }, '다른 캐릭터'), common);
  assert.equal(rulesFor({}, '에리나'), DEFAULT_RULES);
  assert.equal(rulesFor({}, 'constructor'), DEFAULT_RULES);
});
