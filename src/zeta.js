// 제타 화면 의존 셀렉터 모음. 제타 개편 시 이 파일만 수정
// 캐릭터 줄: [프로필, 말풍선] / 유저 줄: [말풍선, 프로필] / 내레이션: 프로필 없음
const ZETA = {
  item: '[role="log"] [data-index]',
  streaming: '[data-streaming-reply]',
  avatar: ':scope > img.rounded-full:first-child, :scope > button:first-child > img.rounded-full',
  bubble: '.chat',
  action: '.chat em',

  // 메시지 하나에 캐릭터 말풍선이 여러 개일 수 있음
  characterRows(item) {
    return [...item.querySelectorAll('img.rounded-full')]
      .map(img => (img.parentElement.matches('button') ? img.parentElement : img).parentElement)
      .filter(row => row.querySelector(ZETA.avatar) && row.querySelector(ZETA.bubble));
  },
};
