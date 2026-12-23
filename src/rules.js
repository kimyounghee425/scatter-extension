// 감정별 이름과 단서 표현. 패널에는 이름만 표시
// 띄어 쓴 단어("주먹 쥐")는 한 문장에 그 순서로 모두 있을 때 일치
const EMOTIONS = {
  ask: ['의문', ['갸웃', '의아', '고개 기울', '궁금', '되물']],
  star: ['즐거움', ['웃음', '미소', '깔깔', '웃었', '웃으며', '피식', '키득', '입꼬리 올', '장난기']],
  vein: ['화남', ['눈썹 꿈틀', '눈썹 씰룩', '노려', '버럭', '분노', '짜증', '화가 난', '화를 내', '주먹 쥐', '이를 악', '이를 갈', '혀 찼', '미간 찌푸', '미간 좁', '표정 굳', '눈 가늘', '목소리 낮아', '목소리 가라앉', '쏘아붙']],
  blush: ['부끄러움', ['붉어', '붉혔', '붉히', '홍조', '귀 빨개', '얼굴 빨개', '얼굴 달아올', '부끄러', '수줍']],
  bang: ['놀람', ['놀라', '놀란', '놀랐', '동그래', '동그랗게', '화들짝', '눈 크게', '눈 커졌', '휘둥그', '얼어붙', '숨 멎']],
  puff: ['한숨', ['한숨', '어깨 축', '지친', '고개 절레']],
  pout: ['삐짐', ['삐죽', '토라', '삐친', '삐졌', '뾰로통', '볼 부풀', '고개 홱']],
  sweat: ['당황', ['당황', '당혹', '허둥', '말 더듬', '식은땀', '시선 피하', '시선 피했', '어쩔 줄']],
  heart: ['설렘', ['심장 뛰', '심장 뛰었', '심장 내려앉', '두근', '설레', '설렜']],
  gloom: ['우울', ['눈물', '울먹', '흐느', '고개 떨', '우울', '쓸쓸', '슬픈', '슬프']],
};

// 기본 리액션. sticker: stickers.js의 이름, move: moves.js의 움직임
// 유저가 추가한 리액션은 emotion 대신 직접 쓴 words를 가짐
const DEFAULT_RULES = [
  { emotion: 'ask', sticker: 'ask', move: 'tilt' },
  { emotion: 'star', sticker: 'star', move: 'hop' },
  { emotion: 'vein', sticker: 'vein', move: 'shake' },
  { emotion: 'blush', sticker: 'blush', move: 'beat' },
  { emotion: 'bang', sticker: 'bang', move: 'hop' },
  { emotion: 'puff', sticker: 'puff', move: 'droop' },
  { emotion: 'pout', sticker: 'pout', move: 'shake' },
  { emotion: 'sweat', sticker: 'sweat', move: 'shake' },
  { emotion: 'heart', sticker: 'heart', move: 'beat' },
  { emotion: 'gloom', sticker: 'gloom', move: 'droop' },
];

const wordsOf = rule => (rule.emotion ? EMOTIONS[rule.emotion][1] : rule.words);

const NEGATED = /척|지 않|지는 않|지 못/;

// 문장 안에서 단어의 위치. 띄어 쓴 단어는 마지막 조각 기준
function locate(sentence, word) {
  const parts = word.split(/\s+/).filter(Boolean);
  if (!parts.length) return -1;
  let from = 0;
  for (const part of parts.slice(0, -1)) {
    const at = sentence.indexOf(part, from);
    if (at < 0) return -1;
    from = at + part.length;
  }
  const last = parts.at(-1);
  for (let at = sentence.indexOf(last, from); at >= 0; at = sentence.indexOf(last, at + last.length)) {
    const end = at + last.length;
    if (!NEGATED.test(sentence.slice(end, end + 9))) return at;
  }
  return -1;
}

// 단서가 가장 많은 규칙 하나. 동점이면 먼저 나온 쪽
// 같은 단어의 반복과 같은 자리에 겹친 단어는 한 번으로 계산
function findReaction(text, rules) {
  const sentences = text.split(/[.!?…\n]+/);
  let best = null;
  for (const rule of rules) {
    const hits = new Map();
    for (const word of wordsOf(rule)) {
      const line = sentences.findIndex(sentence => locate(sentence, word) >= 0);
      if (line < 0) continue;
      const at = line * 1e5 + locate(sentences[line], word);
      if (!hits.has(at)) hits.set(at, word);
    }
    if (!hits.size) continue;
    const first = Math.min(...hits.keys());
    if (!best || hits.size > best.words.length || (hits.size === best.words.length && first < best.first)) {
      best = { rule, words: [...hits.values()], first };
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
