const test = require('node:test');
const assert = require('node:assert');
const { DEFAULT_RULES, COMMON, nameOf, findReaction, rulesFor } = require('../src/rules.js');
const { oneEmoji } = require('../src/stickers.js');

const sticker = text => findReaction(text, DEFAULT_RULES)?.rule.sticker;

test('단어 수가 같으면 먼저 나온 쪽', () => {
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
  assert.equal(findReaction('아무 글', [{ words: [''], sticker: 'ask' }]), null);
});
test('캐릭터 전용 → 공통 → 기본 순서로 규칙 선택', () => {
  const all = sticker => DEFAULT_RULES.map(rule => ({ ...rule, sticker }));
  const mine = all('😤'), common = all('😝');
  assert.equal(rulesFor({ 에리나: mine, [COMMON]: common }, '에리나'), mine);
  assert.equal(rulesFor({ 에리나: mine, [COMMON]: common }, '다른 캐릭터'), common);
  assert.equal(rulesFor({}, '에리나'), DEFAULT_RULES);
  assert.equal(rulesFor({}, 'constructor'), DEFAULT_RULES);
});
test('단어가 많은 감정이 먼저 나온 단어를 이김', () => {
  assert.equal(sticker('상대는 웃었다. 이를 악물었다. 짜증이 치밀었다.'), 'vein');
});
test('같은 단어의 반복은 한 번으로 계산', () => {
  assert.equal(sticker('웃었다. 또 웃었다. 분노로 이를 악물었다.'), 'vein');
});
test('띄어 쓴 단어는 한 문장에 순서대로 있을 때만 적용', () => {
  const rules = [{ words: ['고개 기울'], sticker: 'ask' }];
  assert.ok(findReaction('고개를 아주 살짝 기울였다.', rules));
  assert.equal(findReaction('고개를 들었다. 우산을 기울였다.', rules), null);
  assert.equal(findReaction('기울어진 간판 아래에서 고개를 들었다.', rules), null);
});
test('단어 하나만 나와도 반응', () => assert.equal(sticker('짜증이 치밀었다.'), 'vein'));
test('기본 감정에서 단어를 빼고 넣기', () => {
  const rules = structuredClone(DEFAULT_RULES);
  const angry = rules.find(rule => rule.id === 'vein');
  angry.words = angry.words.filter(word => word !== '노려').concat('눈 가늘');
  assert.equal(findReaction('빤히 노려봤다.', rules), null);
  assert.equal(findReaction('눈이 가늘어졌다.', rules).rule, angry);
});
test('이름이 비면 첫 단어가 이름', () => {
  assert.equal(nameOf({ name: '', words: ['초콜릿', '디저트'] }), '초콜릿');
  assert.equal(nameOf(DEFAULT_RULES[2]), '화남');
});
test('유저가 추가한 감정이 항상 우선', () => {
  const mine = { mine: true, words: ['초콜릿'], sticker: '😝' };
  assert.equal(findReaction('한숨을 쉬며 짜증을 냈다. 초콜릿을 집었다.', [...DEFAULT_RULES, mine]).rule, mine);
});
test('이모지는 1개만', () => {
  for (const one of ['😝', '👨‍👩‍👧', '👍🏽', '🇰🇷', '❤️', '1️⃣']) assert.equal(oneEmoji(` ${one} `), one);
  for (const no of ['', '가', '1', '😝😝', '😝a']) assert.equal(oneEmoji(no), null);
});

test('감정이 사라지거나 없다는 문장에는 반응하지 않음', () => {
  const nameFor = text => {
    const found = findReaction(text, DEFAULT_RULES);
    return found && nameOf(found.rule);
  };
  for (const text of [
    '웃음기가 사라졌다.', '미소가 사라졌다.', '입가의 미소가 싹 사라졌다.', '미소가 순식간에 사라졌다.',
    '얼굴에서 웃음기가 가셨다.', '놀란 기색은 없었다.', '놀란 기색이 전혀 없었다.', '화가 난 게 아니었다.',
    '당황한 기색도 없었다.', '분노가 사라졌다.', '웃음을 거뒀다.', '미소를 지웠다.',
    '웃음기 하나 없었다.', '웃음기가 걷혔다.', '화난 것이 아니었다.',
  ]) assert.equal(nameFor(text), null, text);
  for (const [text, name] of [
    ['웃음을 참을 수 없었다.', '즐거움'], ['미소를 지으며 사라졌다.', '즐거움'], ['미소를 지었다.', '즐거움'],
    ['웃음이 터졌다. 없었던 일처럼 굴었다.', '즐거움'], ['놀라서 말이 없었다.', '놀람'],
    ['당황해서 할 말이 없었다.', '당황'], ['분노를 감출 수 없었다.', '화남'], ['분노를 숨길 수 없었다.', '화남'], ['한숨을 쉬고 사라졌다.', '한숨'],
    ['얼굴이 붉어졌다. 이내 사라졌다.', '부끄러움'],
  ]) assert.equal(nameFor(text), name, text);
});
