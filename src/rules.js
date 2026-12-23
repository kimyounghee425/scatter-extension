// 기본 리액션. words: 반응할 단어, sticker: stickers.js의 이름, move: content.js의 움직임
const DEFAULT_RULES = [
  { words: ['갸웃', '의아'], sticker: 'ask', move: 'tilt' },
  { words: ['웃음', '미소', '깔깔'], sticker: 'star', move: 'hop' },
  { words: ['눈썹이 꿈틀', '노려', '버럭'], sticker: 'vein', move: 'shake' },
  { words: ['붉어', '붉혔', '붉히', '홍조'], sticker: 'blush', move: 'beat' },
  { words: ['놀라', '동그래', '화들짝'], sticker: 'bang', move: 'hop' },
  { words: ['한숨'], sticker: 'puff', move: 'droop' },
  { words: ['삐죽', '토라'], sticker: 'pout', move: 'shake' },
];

const NEGATED = /척|지 않|지는 않|지 못/;

// 지문에서 가장 먼저 나온 단어의 규칙. "~한 척", "~지 않았다"는 건너뜀
function findReaction(text, rules) {
  let best = null;
  for (const rule of rules) {
    for (const word of rule.words) {
      if (!word) continue;
      for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) {
        const end = at + word.length;
        if (NEGATED.test(text.slice(end, end + 9))) continue;
        if (!best || at < best.at) best = { at, word, rule };
        break;
      }
    }
  }
  return best;
}

// 저장된 설정에서 캐릭터의 규칙을 고름. 순서: 캐릭터 전용 → 공통 → 기본
const COMMON = '*';
function rulesFor(saved, name) {
  if (name && Object.hasOwn(saved, name)) return saved[name];
  return Object.hasOwn(saved, COMMON) ? saved[COMMON] : DEFAULT_RULES;
}

if (typeof module !== 'undefined') module.exports = { DEFAULT_RULES, COMMON, findReaction, rulesFor };
