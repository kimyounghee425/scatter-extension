// 움직임. 이름: [화면에 보이는 이름, 키프레임]
const MOVES = {
  shake: ['움찔 떨기', { translate: ['0', '-4px', '4px', '-4px', '4px', '0'] }],
  hop: ['통통 뛰기', { translate: ['0', '0 -10px', '0', '0 -5px', '0'] }],
  tilt: ['갸웃하기', { rotate: ['0deg', '18deg', '18deg', '0deg'] }],
  beat: ['두근두근', { transform: ['none', 'scale(1.18)', 'none', 'scale(1.18)', 'none'] }],
  droop: ['축 처지기', { translate: ['0', '0 5px', '0 5px', '0'], rotate: ['0deg', '-8deg', '-8deg', '0deg'] }],
};

function playReaction(avatar, sticker, move) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  avatar.animate({ scale: ['1', '1.4', '1.4', '1'], offset: [0, 0.15, 0.75, 1] }, { duration: 1800, easing: 'ease' });
  avatar.animate(MOVES[move][1], { duration: 800, easing: 'ease-in-out' });
  sticker.animate(
    { transform: ['scale(0) rotate(-30deg)', 'scale(1.7)', 'none'], offset: [0, 0.6, 1] },
    { duration: 500, easing: 'ease-out' },
  );
}
