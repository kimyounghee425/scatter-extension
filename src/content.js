let on = true;
let saved = {};
let started = false;

// 이미 본 지문. 스크롤로 다시 그려진 말풍선의 재생 방지용이며 저장하지 않음
const seen = new Set();
// 이 방에서 본 캐릭터 이름. 사이드 패널의 캐릭터 목록에 사용
const names = new Set();

function setSticker(row, name) {
  const old = row.querySelector('.reaction-sticker');
  if ((row.dataset.reaction || '') === name && !!old === !!name) return;
  old?.remove();
  delete row.dataset.reaction;
  if (!name) return;
  const sticker = document.createElement('span');
  sticker.className = 'reaction-sticker';
  sticker.innerHTML = stickerSvg(name);
  row.append(sticker);
  row.dataset.reaction = name;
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
      setSticker(row, rule?.sticker || '');
      if (rule && started && item === newest && !seen.has(text)) {
        playReaction(avatar, row.querySelector('.reaction-sticker'), rule.move);
      }
      seen.add(text);
    }
  }
  started = true;
}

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
