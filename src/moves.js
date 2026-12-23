// 움직임. label: 화면에 보이는 이름, avatar: 프로필 키프레임, sticker: 스티커 키프레임
// 스티커 종류와 무관하게 적용되므로 이모지와 올린 그림도 같은 방식으로 움직임
const MOVES = {
  shake: {
    label: '움찔 떨기',
    avatar: { translate: ['0', '-4px', '4px', '-4px', '4px', '0'] },
    sticker: { scale: ['1', '1.3', '1', '1.3', '1'], rotate: ['0deg', '-8deg', '8deg', '-8deg', '0deg'] },
  },
  hop: {
    label: '통통 뛰기',
    avatar: { translate: ['0', '0 -10px', '0', '0 -5px', '0'] },
    sticker: { translate: ['0', '0 -30%', '0', '0 -15%', '0'] },
  },
  tilt: {
    label: '갸웃하기',
    avatar: { rotate: ['0deg', '18deg', '18deg', '0deg'] },
    sticker: { rotate: ['0deg', '-20deg', '20deg', '0deg'] },
  },
  beat: {
    label: '두근두근',
    avatar: { transform: ['none', 'scale(1.18)', 'none', 'scale(1.18)', 'none'] },
    sticker: { scale: ['1', '1.35', '1', '1.35', '1'] },
  },
  droop: {
    label: '축 처지기',
    avatar: { translate: ['0', '0 5px', '0 5px', '0'], rotate: ['0deg', '-8deg', '-8deg', '0deg'] },
    sticker: { translate: ['0 -20%', '0 10%', '0 10%', '0'] },
  },
  twinkle: {
    label: '반짝반짝',
    avatar: { translate: ['0', '0 -8px', '0', '0 -4px', '0'] },
    sticker: { opacity: [1, 0.3, 1, 0.3, 1], scale: ['1', '0.8', '1.25', '0.8', '1'] },
  },
  drip: {
    label: '주르륵 흐르기',
    avatar: { translate: ['0', '-2px', '2px', '-2px', '2px', '0'] },
    sticker: { translate: ['0 -20%', '0 45%', '0 45%', '0'], opacity: [1, 1, 0, 1] },
  },
  drift: {
    label: '둥실 흘러가기',
    avatar: { translate: ['0', '0 5px', '0 5px', '0'] },
    sticker: { translate: ['0', '40% -20%', '40% -20%', '0'], opacity: [1, 0.3, 0.3, 1] },
  },
};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function popIn(sticker) {
  if (reducedMotion.matches) return;
  sticker.animate(
    { transform: ['scale(0) rotate(-30deg)', 'scale(1.7)', 'none'], offset: [0, 0.6, 1] },
    { duration: 500, easing: 'ease-out' },
  );
}

// 작아지며 사라진 뒤 제거
function popOut(sticker) {
  if (reducedMotion.matches) return sticker.remove();
  sticker.classList.add('leaving');
  sticker.animate({ transform: ['none', 'scale(0)'] }, { duration: 160, easing: 'ease-in' })
    .finished.catch(() => {}).then(() => sticker.remove());
}

// 약 2.5초 재생 후 정지
function playReaction(avatar, sticker, move) {
  if (reducedMotion.matches) return;
  avatar.animate({ scale: ['1', '1.4', '1.4', '1'], offset: [0, 0.15, 0.75, 1] }, { duration: 1800, easing: 'ease' });
  avatar.animate(MOVES[move].avatar, { duration: 800, easing: 'ease-in-out' });
  popIn(sticker);
  sticker.animate(MOVES[move].sticker, { delay: 500, duration: 1000, iterations: 2, easing: 'ease-in-out' });
}
