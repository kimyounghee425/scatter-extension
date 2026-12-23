// 감정별 이름과 단서 표현. 패널에는 이름만 표시
// sure: 하나만 나와도 반응하는 확실한 표현 / hint: 둘 이상 모여야 반응하는 애매한 표현
// 띄어 쓴 단어("주먹 쥐")는 한 문장에 그 순서로 모두 있을 때 일치
const EMOTIONS = {
  ask: {
    name: '의문',
    sure: [
      '갸웃', '의아', '의문', '궁금', '되물', '미심쩍', '호기심', '이해할 수 없',
    ],
    hint: [
      '고개 기울', '고개 꺾', '고개 모로', '눈썹 올라', '눈썹 치켜', '눈 끔뻑', '알고 싶', '알 수 없다는', '모르겠다는', '물음표', '턱 짚',
      '턱 매만', '곰곰이', '왜 그런지',
    ],
  },
  star: {
    name: '즐거움',
    sure: [
      '웃음', '미소', '깔깔', '웃었', '웃으며', '피식', '키득', '킥킥', '큭큭', '끅끅', '낄낄', '까르르', '푸흡', '풉', '빙그레', '방긋',
      '싱긋', '싱글', '벙글', '히죽', '배시시', '헤실', '해맑', '콧노래', '신이 나', '신난', '즐거', '기뻐', '기쁜', '환호', '배를 잡',
      '박장대소', '폭소',
    ],
    hint: [
      '생긋', '입꼬리 올', '입가 올라', '입가 번', '눈꼬리 휘', '눈 반달', '눈 초승달', '장난기', '흥얼', '폴짝', '깡충',
    ],
  },
  vein: {
    name: '화남',
    sure: [
      '노려', '쏘아보', '쏘아봤', '째려', '버럭', '분노', '격분', '격노', '짜증', '화가 난', '화난', '화를 내', '성난', '성을 내',
      '이를 악', '이를 갈', '이를 부드득', '혀 찼', '혀 차', '으르렁', '호통', '윽박', '살기', '쏘아붙', '씩씩거', '씩씩대', '눈썹 치솟',
    ],
    hint: [
      '눈썹 꿈틀', '눈썹 씰룩', '흘겨', '화가 나', '주먹 쥐', '주먹 떨', '미간 찌푸', '미간 좁', '미간 구겨', '미간 주름', '인상 쓰',
      '인상 찌푸', '인상 구', '얼굴 일그러', '표정 일그러', '표정 굳', '눈 가늘', '눈빛 서늘', '눈빛 싸늘', '눈빛 차가', '눈빛 날카', '목소리 낮아',
      '목소리 가라앉', '목소리 싸늘', '목소리 차가', '목소리 서늘', '고함', '소리쳤', '소리 질렀', '소리를 질', '핏줄', '핏대', '패대기', '내동댕이',
      '내팽개', '집어 던', '내리쳤', '걷어찼', '박찼', '구겨 쥐', '으스러', '부들부들', '입술 파르르',
    ],
  },
  blush: {
    name: '부끄러움',
    sure: [
      '붉혔', '붉히', '홍조', '발그레', '귀 빨', '귀 새빨', '귀 붉', '귀 달아', '뺨 빨', '뺨 붉', '뺨 달아', '볼 빨', '볼 붉', '볼 달아',
      '얼굴 빨', '얼굴 새빨', '얼굴 붉', '얼굴 달아', '얼굴 화끈', '목덜미 화끈', '목덜미 붉', '목덜미 빨', '목덜미 달아', '부끄러', '부끄럼',
      '수줍', '쑥스러', '창피',
    ],
    hint: [
      '붉어', '붉은 뺨', '발갛', '발개', '빨개', '새빨개', '새빨간 얼', '새빨간 귀', '얼굴 가렸', '얼굴 파묻', '화끈', '불콰', '민망',
      '겸연쩍', '손부채', '뒷머리 긁', '뒤통수 긁', '배배 꼬', '모기만',
    ],
  },
  bang: {
    name: '놀람',
    sure: [
      '놀라', '놀란', '놀랐', '놀람', '소스라', '화들짝', '휘둥그', '눈 커졌', '눈 커다래', '토끼 눈', '히익', '경악', '엉덩방아',
    ],
    hint: [
      '깜짝', '흠칫', '움찔', '동그래', '동그랗게', '눈 크게', '눈 부릅', '얼어붙', '굳어 버', '굳어버', '숨 멎', '숨 삼', '숨 들이켰',
      '입 떡', '입 벌어', '입 다물지 못', '헉', '펄쩍', '튀어 일', '눈 의심', '뒤로 넘어질', '외마디', '충격',
    ],
  },
  puff: {
    name: '한숨',
    sure: [
      '한숨', '지친', '지쳐', '지쳤', '피곤', '녹초', '탈진', '어이없', '어이가 없', '기가 막', '기가 차', '헛웃음', '마른세수', '진이 빠',
      '어깨 축', '고개 절레',
    ],
    hint: [
      '긴 숨', '날숨', '숨 새었', '숨 빠져나', '하아', '후우', '어깨 처', '어깨 늘어', '어깨 푹', '고개 내저', '피로', '기운 빠', '기운이 없',
      '맥없', '맥이 풀', '맥 빠', '힘이 빠', '널브러', '이마 짚', '관자놀이 누르', '관자놀이 문', '관자놀이 짚', '콧대 눌', '눈꺼풀 무거', '황당',
      '할 말 잃', '말을 잃', '체념', '포기한 듯', '질렸다는', '질린 얼굴', '터덜',
    ],
  },
  pout: {
    name: '삐짐',
    sure: [
      '삐죽', '토라', '삐친', '삐쳤', '삐졌', '샐쭉', '뾰로통', '뾰루퉁', '뿌루퉁', '부루퉁', '심통', '서운', '섭섭', '볼 부풀', '뺨 부풀',
      '볼 빵빵', '입술 내밀', '입술 비죽', '입술 댓 발', '입 댓 발', '투덜', '툴툴', '콧방귀',
    ],
    hint: [
      '삐져', '퉁명', '뚱한', '뚱하', '입 내밀', '고개 홱', '고개 휙', '고개 팩', '고개 돌려 버', '돌아앉', '돌아누', '흥,', '흥 하',
      '본체만체', '못 들은 척', '들은 체 만', '대꾸도 하지 않', '대답도 하지 않', '눈길도 주지 않', '구시렁', '칫',
    ],
  },
  sweat: {
    name: '당황',
    sure: [
      '당황', '당혹', '난처', '난감', '곤혹', '허둥', '말 더듬', '횡설수설', '식은땀', '진땀', '어쩔 줄', '안절부절', '쩔쩔', '우물쭈물',
      '동공 지진', '우왕좌왕',
    ],
    hint: [
      '말 더듬거', '더듬더듬', '말끝 흐', '말 돌렸', '말을 돌리', '얼버무', '땀방울', '땀 삐질', '등줄기 축축', '등줄기 서늘', '시선 피하',
      '시선 피했', '눈 피하', '눈 피했', '시선 헤매', '시선 갈피', '눈동자 흔들', '눈동자 굴', '눈동자 갈피', '동공 흔들', '손사래', '낯빛 하얗',
      '얼굴 질', '마른침', '침 꿀꺽', '입술 달싹', '입만 벙긋', '머리 하얘', '머릿속 하얘', '미소 굳',
    ],
  },
  heart: {
    name: '설렘',
    sure: [
      '두근', '설레', '설렜', '설렘', '심장 뛰', '심장 뛰었', '심장 쿵', '심장 터질', '심장 요동', '가슴 뛰', '가슴 뛰었', '가슴 콩',
      '가슴 쿵', '콩닥', '쿵쾅',
    ],
    hint: [
      '심장 소리', '심장 내려앉', '심장 박동', '심장 빨라', '심장 빠르', '가슴 떨', '가슴 간질', '가슴 벅', '몽글', '눈 떼지 못', '눈 뗄 수',
      '시선 떼지 못', '시선 빼앗', '넋을 잃', '홀린 듯', '황홀', '반한', '반해',
    ],
  },
  gloom: {
    name: '우울',
    sure: [
      '눈물', '눈시울', '울먹', '흐느', '오열', '울컥', '우울', '쓸쓸', '외로', '슬픈', '슬프', '슬픔', '서글', '서러', '서럽', '처량',
      '비통', '절망', '침울', '시무룩', '풀이 죽',
    ],
    hint: [
      '훌쩍', '울었', '눈가 젖', '눈가 벌', '눈가 붉', '눈가 촉촉', '눈 텅', '눈빛 텅', '눈빛 공허', '눈 공허', '눈 초점', '고개 떨궜',
      '고개 떨구', '고개 떨어', '무릎 얼굴', '무릎 끌어안', '무릎 껴안', '어깨 들먹', '어깨 떨', '목 메', '목이 메', '목소리 젖', '목소리 꺼질',
      '애잔', '그늘 드리', '얼굴 어두', '표정 어두', '얼굴 그늘', '망연',
    ],
  },
};

// 기본 리액션. sticker: stickers.js의 이름, effect: effects.js의 등장 효과
// off: 자동으로 반응하지 않음. 채팅에서 직접 붙이는 것은 가능
// 유저가 만든 리액션은 emotion 대신 id와 직접 쓴 words를 가짐
const DEFAULT_RULES = [
  { emotion: 'ask', sticker: 'ask', effect: 'pop' },
  { emotion: 'star', sticker: 'star', effect: 'twinkle' },
  { emotion: 'vein', sticker: 'vein', effect: 'slam' },
  { emotion: 'blush', sticker: 'blush', effect: 'slide' },
  { emotion: 'bang', sticker: 'bang', effect: 'boing' },
  { emotion: 'puff', sticker: 'puff', effect: 'slide' },
  { emotion: 'pout', sticker: 'pout', effect: 'boing' },
  { emotion: 'sweat', sticker: 'sweat', effect: 'pop' },
  { emotion: 'heart', sticker: 'heart', effect: 'beat' },
  { emotion: 'gloom', sticker: 'gloom', effect: 'slide' },
];

const keyOf = rule => rule.emotion ?? rule.id ?? rule.words.join();
const nameOf = rule => (rule.emotion ? EMOTIONS[rule.emotion].name : rule.words[0] ?? '내 리액션');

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
function search(sentences, words, found = new Map()) {
  for (const word of words) {
    const line = sentences.findIndex(sentence => locate(sentence, word) >= 0);
    if (line < 0) continue;
    const at = line * 1e5 + locate(sentences[line], word);
    if (!found.has(at)) found.set(at, word);
  }
  return found;
}

// 반응할 규칙 하나. 애매하면 null
// 유저가 추가한 단어가 항상 우선. 감정끼리는 확실한 표현 2점, 애매한 표현 1점이며 2점부터 반응
// 동점이면 단서가 많은 쪽, 그다음 먼저 나온 쪽
function findReaction(text, rules) {
  const sentences = text.split(/[.!?…\n]+/);
  let best = null;
  for (const rule of rules) {
    if (rule.off) continue;
    const { sure, hint } = rule.emotion ? EMOTIONS[rule.emotion] : { sure: rule.words, hint: [] };
    const found = search(sentences, sure);
    const sureCount = found.size;
    search(sentences, hint, found);
    const score = sureCount + found.size + (sureCount && !rule.emotion ? 1000 : 0);
    if (score < 2) continue;
    const first = Math.min(...found.keys());
    const better = !best || score - best.score || found.size - best.words.length || best.first - first;
    if (better === true || better > 0) best = { rule, words: [...found.values()], score, first };
  }
  return best;
}

// 저장된 설정에서 캐릭터의 규칙을 고름. 순서: 캐릭터 전용 → 공통 → 기본
const COMMON = '*';
function rulesFor(saved, name) {
  const own = [name, COMMON].find(key => key && Object.hasOwn(saved, key));
  if (!own) return DEFAULT_RULES;
  // 예전 버전에서 지운 기본 감정은 꺼진 상태로 복원
  const missing = DEFAULT_RULES.filter(({ emotion }) => !saved[own].some(rule => rule.emotion === emotion));
  return [...saved[own], ...missing.map(rule => ({ ...rule, off: true }))];
}

if (typeof module !== 'undefined') module.exports = { EMOTIONS, DEFAULT_RULES, COMMON, keyOf, nameOf, findReaction, rulesFor };
