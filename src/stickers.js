// 기본 스티커. 이름: [뜻, SVG 내용]. preview/index.html과 같은 그림
const O='stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const STICKERS={
 vein:['화남',`<g fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"><path d="M10 25q16 1 15-15M39 10q-1 16 15 15M54 39q-16-1-15 15M25 54q1-16-15-15"/></g><g fill="none" stroke="#f0264f" stroke-width="7" stroke-linecap="round"><path d="M10 25q16 1 15-15M39 10q-1 16 15 15M54 39q-16-1-15 15M25 54q1-16-15-15"/></g>`],
 sweat:['당황',`<path d="M34 5C46 24 52 32 52 42a19 17 0 0 1-38 0C14 32 24 22 34 5z" fill="#4db8ff" ${O}/><path d="M23 42q1 9 10 10" fill="none" ${O}/>`],
 blush:['부끄러움',`<ellipse cx="32" cy="32" rx="29" ry="19" fill="#ff9ab5" ${O}/><path d="M18 40l7-16M29 40l7-16M40 40l7-16" stroke="#e02058" stroke-width="5" stroke-linecap="round"/>`],
 ask:['의문',`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21q2-13 14-13 14 0 14 12 0 8-9 12-5 3-5 9M33 55v.1" stroke="#fff" stroke-width="16"/><path d="M19 21q2-13 14-13 14 0 14 12 0 8-9 12-5 3-5 9M33 55v.1" stroke="#7a4dff" stroke-width="9"/></g>`],
 bang:['놀람',`<path d="M32 2l6 13 13-7-3 14 14 3-11 9 9 11-14 1 1 14-12-8-9 10-4-14-14 3 6-13L2 30l14-4-5-14 14 5z" fill="#ffd22e" ${O}/><path d="M32 19v16M32 45v.1" stroke="#16131a" stroke-width="7" stroke-linecap="round"/>`],
 star:['즐거움',`<path d="M27 8q3 20 21 24-18 4-21 25Q24 36 6 32 24 28 27 8z" fill="#ffd22e" ${O}/><path d="M50 5q1 9 9 11-8 2-9 11-1-9-9-11 8-2 9-11z" fill="#ffd22e" ${O}/>`],
 puff:['한숨',`<path d="M16 45a12 12 0 0 1 1-24 16 16 0 0 1 30 1 12 12 0 0 1 0 23z" fill="#e9e6f2" ${O}/><path d="M25 35q6-7 12 0t-5 4" fill="none" stroke="#77708a" stroke-width="4" stroke-linecap="round"/>`],
 pout:['삐짐',`<circle cx="32" cy="32" r="27" fill="#ffd22e" ${O}/><path d="M16 23l11 5M48 23l-11 5" stroke="#16131a" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="14" cy="38" rx="6" ry="4" fill="#ff7b9b"/><ellipse cx="50" cy="38" rx="6" ry="4" fill="#ff7b9b"/><path d="M26 45q6-9 12 0" fill="none" stroke="#16131a" stroke-width="4.5" stroke-linecap="round"/>`],
 heart:['설렘',`<path d="M32 57C10 41 5 31 5 21 5 7 24 4 32 18 40 4 59 7 59 21c0 10-5 20-27 36z" fill="#ff3d6e" ${O}/><path d="M15 21q1-6 7-7" fill="none" ${O}/>`],
 gloom:['우울',`<rect x="5" y="5" width="54" height="52" rx="8" fill="#514a7a" ${O}/><path d="M15 9v27M24 9v38M33 9v24M42 9v36M51 9v22" stroke="#b9b1ee" stroke-width="4" stroke-linecap="round"/>`]};

// 스티커 값은 위의 이름이거나 이모지 1개
const stickerLabel = value => (Object.hasOwn(STICKERS, value) ? STICKERS[value][0] : value);

function stickerNode(value) {
  const box = document.createElement('div');
  box.innerHTML = '<svg viewBox="0 0 64 64" role="img"></svg>';
  const svg = box.firstChild;
  svg.setAttribute('aria-label', stickerLabel(value));
  if (Object.hasOwn(STICKERS, value)) {
    svg.innerHTML = STICKERS[value][1];
  } else {
    svg.innerHTML = '<text x="32" y="50" font-size="50" text-anchor="middle"></text>';
    svg.firstChild.textContent = value;
  }
  return svg;
}

// 이모지 1개면 그대로, 아니면 null. 👨‍👩‍👧처럼 합쳐진 이모지도 1개로 셈
function oneEmoji(text) {
  const parts = [...new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(text.trim())];
  const isEmoji = /\p{Emoji_Presentation}|\p{Extended_Pictographic}|\u20e3/u.test(parts[0]?.segment ?? '');
  return parts.length === 1 && isEmoji ? parts[0].segment : null;
}

if (typeof module !== 'undefined') module.exports = { oneEmoji };
