let on = true;
let saved = {};
let started = false;

// 이미 본 지문. 스크롤로 다시 그려진 말풍선의 재생 방지용이며 저장하지 않음
const seen = new Set();
// 이 방에서 본 캐릭터 이름. 사이드 패널의 캐릭터 목록에 사용
const names = new Set();

// 말풍선 줄마다 지금 붙은 스티커 값과 움직임
const shown = new WeakMap();
const stickerOf = row => row.querySelector('.reaction-sticker:not(.leaving)');

function setSticker(row, rule) {
  const old = stickerOf(row);
  const before = shown.get(row);
  if (rule) shown.set(row, rule);
  if (!!old === !!rule && before?.sticker === rule?.sticker) return;
  if (old) popOut(old);
  if (!rule) {
    delete row.dataset.reaction;
    return;
  }
  const sticker = document.createElement('span');
  sticker.className = 'reaction-sticker';
  sticker.append(stickerNode(rule.sticker));
  row.append(sticker);
  row.dataset.reaction = Object.hasOwn(STICKERS, rule.sticker) ? rule.sticker : 'custom';
  if (old) popIn(sticker);
}

function scan() {
  const items = [...document.querySelectorAll(ZETA.item)];
  if (!items.length) return;
  const newest = items.reduce((a, b) => (+b.dataset.index > +a.dataset.index ? b : a));

  for (const item of items) {
    if (item.querySelector(ZETA.streaming)) continue;
    for (const row of ZETA.characterRows(item)) {
      const avatar = row.querySelector(ZETA.avatar);
      if (avatar.alt && !names.has(avatar.alt)) {
        names.add(avatar.alt);
        // 패널이 닫혀 있으면 받는 쪽이 없어 실패하는 것이 정상
        chrome.runtime.sendMessage('names-changed').catch(() => {});
      }
      const text = [...row.querySelectorAll(ZETA.action)].map(em => em.textContent).join('\n');
      const rule = on ? findReaction(text, rulesFor(saved, avatar.alt))?.rule : null;
      setSticker(row, rule);
      if (rule && started && item === newest && !seen.has(text)) {
        playReaction(avatar, stickerOf(row), rule.move);
      }
      seen.add(text);
    }
  }
  started = true;
}

// 프로필에 마우스를 올리면 다시 재생
document.addEventListener('mouseover', event => {
  const row = event.target.closest?.('[data-reaction]');
  const avatar = row?.querySelector(ZETA.avatar);
  if (avatar !== event.target || avatar.getAnimations().length || !stickerOf(row)) return;
  playReaction(avatar, stickerOf(row), shown.get(row).move);
});

chrome.storage.onChanged.addListener(changes => {
  if (changes.on) on = changes.on.newValue ?? true;
  if (changes.saved) saved = changes.saved.newValue ?? {};
  scan();
});

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message === 'names') reply([...names]);
});

chrome.storage.local.get({ on: true, saved: {} }).then(data => {
  ({ on, saved } = data);
  let timer = 0;
  new MutationObserver(() => {
    timer ||= setTimeout(() => { timer = 0; scan(); }, 100);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  scan();
});
