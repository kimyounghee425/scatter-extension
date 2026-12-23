// 등장 효과. label: 화면에 보이는 이름, sticker: 스티커, avatar: 프로필
// k: 세기. 같은 감정이 이어질수록 커짐
const EFFECTS = {
  pop: {
    label: '뿅',
    time: 500,
    sticker: k => ({ transform: ['scale(0) rotate(-40deg)', `scale(${1.5 * k})`, 'none'] }),
    avatar: k => ({ translate: ['0', `0 ${-8 * k}px`, '0', `0 ${-3 * k}px`, '0'] }),
  },
  boing: {
    label: '띠용',
    time: 900,
    sticker: k => ({
      transform: ['scale(.2)', `translateY(${-60 * k}%) scale(.7, 1.6)`, `scale(${1.5 * k}, .6)`, 'scale(.8, 1.3)', 'scale(1.1, .9)', 'none'],
    }),
    avatar: k => ({ transform: ['none', `scale(${1 - 0.15 * k}, ${1 + 0.2 * k})`, `scale(${1 + 0.2 * k}, ${1 - 0.15 * k})`, 'scale(.96, 1.05)', 'none'] }),
  },
  slide: {
    label: '스르륵',
    time: 1100,
    sticker: () => ({ transform: ['translateY(-90%)', 'translateY(15%)', 'none'], opacity: [0, 1, 1] }),
    avatar: k => ({ translate: ['0', `0 ${4 * k}px`, `0 ${4 * k}px`, '0'], rotate: ['0deg', `${-7 * k}deg`, `${-7 * k}deg`, '0deg'] }),
  },
  twinkle: {
    label: '반짝',
    time: 1000,
    sticker: k => ({ transform: ['scale(0) rotate(-90deg)', `scale(${1.5 * k})`, 'scale(.7)', `scale(${1.3 * k})`, 'none'], opacity: [0, 1, 0.3, 1, 1] }),
    avatar: k => ({ filter: ['none', `brightness(${1 + 0.4 * k})`, 'none', `brightness(${1 + 0.3 * k})`, 'none'] }),
  },
  slam: {
    label: '쾅',
    time: 600,
    sticker: k => ({ transform: [`scale(${4 * k})`, 'scale(.75)', 'scale(1.15)', 'none'], opacity: [0, 1, 1, 1] }),
    avatar: k => ({ translate: ['0', '0', `${-5 * k}px ${2 * k}px`, `${5 * k}px 0`, `${-4 * k}px 0`, `${3 * k}px 0`, '0'] }),
  },
  beat: {
    label: '두근',
    time: 1200,
    sticker: k => ({ transform: ['scale(0)', `scale(${1.5 * k})`, 'scale(.9)', `scale(${1.5 * k})`, 'none'] }),
    avatar: k => ({ transform: ['none', `scale(${1 + 0.15 * k})`, 'none', `scale(${1 + 0.15 * k})`, 'none'] }),
  },
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const effectOf = rule => EFFECTS[rule.effect] ?? EFFECTS.pop;

// 등장. level은 같은 감정이 이어진 횟수(1~3), delay는 앞선 감정이 사라지는 시간
function playReaction(avatar, stickers, rule, level = 1, delay = 0) {
  if (reducedMotion.matches) return;
  const { sticker, avatar: body, time } = effectOf(rule);
  const k = [1, 1.35, 1.6][level - 1];
  const grow = String(1 + 0.4 * k);
  avatar.animate({ scale: ['1', grow, grow, '1'], offset: [0, 0.15, 0.75, 1] }, { delay, duration: time + 900, easing: 'ease' });
  avatar.animate(body(k), { delay, duration: time, easing: 'ease-in-out' });
  stickers.forEach((node, i) => {
    node.animate(sticker(k), { delay: delay + i * 150, duration: time, easing: 'ease-out', fill: 'backwards' });
  });
}

// 앞선 감정이 튕겨 나가며 사라짐
function leaveReaction(node) {
  if (reducedMotion.matches) return node.remove();
  node.animate(
    { transform: ['none', 'scale(1.2)', 'translate(70%, -90%) rotate(50deg) scale(.3)'], opacity: [1, 1, 0] },
    { duration: 450, easing: 'ease-in', fill: 'forwards' },
  ).finished.catch(() => {}).then(() => node.remove());
}
