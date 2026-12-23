// 기본 감정. 유저가 추가한 감정도 같은 형식이고 mine: true가 붙음
// name: 화면에 보이는 이름, words: 반응할 단어, sticker: stickers.js의 이름이나 이모지, effect: effects.js의 등장 효과
// 띄어 쓴 단어("주먹 쥐")는 한 문장에 그 순서로 모두 있을 때 일치
const DEFAULT_RULES = [
  {
    id: 'ask',
    name: '의문',
    sticker: 'ask',
    effect: 'pop',
    words: [
      '갸웃', '의아', '의문', '궁금', '되물', '미심쩍', '호기심', '이해할 수 없',
    ],
  },
  {
    id: 'star',
    name: '즐거움',
    sticker: 'star',
    effect: 'twinkle',
    words: [
      '웃음', '미소', '깔깔', '웃었', '웃으며', '피식', '키득', '킥킥', '큭큭', '끅끅', '낄낄', '까르르', '푸흡', '풉', '빙그레', '방긋', '싱긋', '싱글',
      '벙글', '히죽', '배시시', '헤실', '해맑', '콧노래', '신이 나', '신난', '즐거', '기뻐', '기쁜', '환호', '배를 잡', '박장대소', '폭소',
    ],
  },
  {
    id: 'vein',
    name: '화남',
    sticker: 'vein',
    effect: 'slam',
    words: [
      '노려', '쏘아보', '쏘아봤', '째려', '버럭', '분노', '격분', '격노', '짜증', '화가 난', '화난', '화를 내', '성난', '성을 내', '이를 악', '이를 갈',
      '이를 부드득', '혀 찼', '혀 차', '으르렁', '호통', '윽박', '살기', '쏘아붙', '씩씩거', '씩씩대', '눈썹 치솟',
    ],
  },
  {
    id: 'blush',
    name: '부끄러움',
    sticker: 'blush',
    effect: 'slide',
    words: [
      '붉혔', '붉히', '홍조', '발그레', '귀 빨', '귀 새빨', '귀 붉', '귀 달아', '뺨 빨', '뺨 붉', '뺨 달아', '볼 빨', '볼 붉', '볼 달아', '얼굴 빨',
      '얼굴 새빨', '얼굴 붉', '얼굴 달아', '얼굴 화끈', '목덜미 화끈', '목덜미 붉', '목덜미 빨', '목덜미 달아', '부끄러', '부끄럼', '수줍', '쑥스러', '창피',
    ],
  },
  {
    id: 'bang',
    name: '놀람',
    sticker: 'bang',
    effect: 'boing',
    words: [
      '놀라', '놀란', '놀랐', '놀람', '소스라', '화들짝', '휘둥그', '눈 커졌', '눈 커다래', '토끼 눈', '히익', '경악', '엉덩방아',
    ],
  },
  {
    id: 'puff',
    name: '한숨',
    sticker: 'puff',
    effect: 'slide',
    words: [
      '한숨', '지친', '지쳐', '지쳤', '피곤', '녹초', '탈진', '어이없', '어이가 없', '기가 막', '기가 차', '헛웃음', '마른세수', '진이 빠', '어깨 축',
      '고개 절레',
    ],
  },
  {
    id: 'pout',
    name: '삐짐',
    sticker: 'pout',
    effect: 'boing',
    words: [
      '삐죽', '토라', '삐친', '삐쳤', '삐졌', '샐쭉', '뾰로통', '뾰루퉁', '뿌루퉁', '부루퉁', '심통', '서운', '섭섭', '볼 부풀', '뺨 부풀', '볼 빵빵',
      '입술 내밀', '입술 비죽', '입술 댓 발', '입 댓 발', '투덜', '툴툴', '콧방귀',
    ],
  },
  {
    id: 'sweat',
    name: '당황',
    sticker: 'sweat',
    effect: 'pop',
    words: [
      '당황', '당혹', '난처', '난감', '곤혹', '허둥', '말 더듬', '횡설수설', '식은땀', '진땀', '어쩔 줄', '안절부절', '쩔쩔', '우물쭈물', '동공 지진', '우왕좌왕',
    ],
  },
  {
    id: 'heart',
    name: '설렘',
    sticker: 'heart',
    effect: 'beat',
    words: [
      '두근', '설레', '설렜', '설렘', '심장 뛰', '심장 뛰었', '심장 쿵', '심장 터질', '심장 요동', '가슴 뛰', '가슴 뛰었', '가슴 콩', '가슴 쿵', '콩닥', '쿵쾅',
    ],
  },
  {
    id: 'gloom',
    name: '우울',
    sticker: 'gloom',
    effect: 'slide',
    words: [
      '눈물', '눈시울', '울먹', '흐느', '오열', '울컥', '우울', '쓸쓸', '외로', '슬픈', '슬프', '슬픔', '서글', '서러', '서럽', '처량', '비통', '절망',
      '침울', '시무룩', '풀이 죽',
    ],
  },
];

// 이름을 비우면 첫 단어가 이름
const nameOf = rule => rule.name || rule.words[0] || '새 감정';

const NEGATED = /척|지 않|지는 않|지 못|건 아니|게 아니|것[은이] 아니/;
// "미소가 싹 사라졌다", "놀란 기색은 없었다"처럼 감정 단어에 바로 이어질 때만 해당. "놀라서 말이 없었다"는 제외
const GONE = /^[가-힣]{0,2} ?(기색|기운|표정|빛)?[은는이가도을를]? ?((하나|전혀|싹|순식간에|서서히|완전히) )?(사라[졌지진]|없[었는이]|가[셨신시]|지[웠운]|지워[졌지진]|거[뒀두둔]|걷[혔히힌])/;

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
    if (!NEGATED.test(sentence.slice(end, end + 9)) && !GONE.test(sentence.slice(end))) return at;
  }
  return -1;
}

// 문장들에서 찾은 단어. 같은 단어의 반복과 같은 자리에 겹친 단어는 한 번으로 계산
function search(sentences, words) {
  const found = new Map();
  for (const word of words) {
    const line = sentences.findIndex(sentence => locate(sentence, word) >= 0);
    if (line < 0) continue;
    const at = line * 1e5 + locate(sentences[line], word);
    if (!found.has(at)) found.set(at, word);
  }
  return found;
}

// 반응할 감정 하나. 없으면 null
// 유저가 추가한 감정이 항상 우선. 그다음 서로 다른 단어가 많이 나온 쪽, 같으면 먼저 나온 쪽
function findReaction(text, rules) {
  const sentences = text.split(/[.!?…\n]+/);
  let best = null;
  for (const rule of rules) {
    const found = search(sentences, rule.words);
    if (!found.size) continue;
    const score = found.size + (rule.mine ? 1000 : 0);
    const first = Math.min(...found.keys());
    if (!best || score > best.score || (score === best.score && first < best.first)) {
      best = { rule, words: [...found.values()], score, first };
    }
  }
  return best;
}

// 저장된 설정에서 캐릭터의 감정 목록을 고름. 순서: 캐릭터 전용 → 공통 → 기본
const COMMON = '*';
function rulesFor(saved, name) {
  if (name && Object.hasOwn(saved, name)) return saved[name];
  return Object.hasOwn(saved, COMMON) ? saved[COMMON] : DEFAULT_RULES;
}

if (typeof module !== 'undefined') module.exports = { DEFAULT_RULES, COMMON, nameOf, findReaction, rulesFor };
