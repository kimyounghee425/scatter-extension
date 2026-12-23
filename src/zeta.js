// 제타 화면 의존 셀렉터 모음. 제타 개편 시 이 파일만 수정
// 캐릭터 줄: [프로필, 말풍선] / 유저 줄: [말풍선, 프로필] / 내레이션: 프로필 없음
const ZETA = {
  item: '[role="log"] [data-index]',
  streaming: '[data-streaming-reply]',
  avatar: ':scope > img.rounded-full:first-child, :scope > button:first-child > img.rounded-full',
  bubble: '.chat',
  action: '.chat em',

  // 리롤 전 답변은 지워지지 않고 옆 슬라이드에 숨어 있음
  isHidden(row) {
    const slide = row.closest('.swiper-slide');
    return !!slide && !slide.matches('.swiper-slide-active') && !!slide.parentElement.querySelector(':scope > .swiper-slide-active');
  },

  // 지금 보이는 캐릭터 줄. 메시지 하나에 캐릭터 말풍선이 여러 개일 수 있음
  characterRows(item) {
    return [...item.querySelectorAll('img.rounded-full')]
      .map(img => (img.parentElement.matches('button') ? img.parentElement : img).parentElement)
      .filter(row => row.querySelector(ZETA.avatar) && row.querySelector(ZETA.bubble) && !ZETA.isHidden(row));
  },
};
