let on = true;
// 유저가 고친 감정 목록. { 캐릭터 이름: 감정들 }
let saved = {};
// 유저가 직접 고친 감정. { 답변 지문값: 감정 }. 대화 내용은 저장하지 않음
let fixed = {};
let started = false;

const NONE = 'none';
const FIXED_LIMIT = 500;

// 이미 본 답변. 스크롤로 다시 그려진 말풍선의 재생 방지용이며 저장하지 않음
const seen = new Set();
// 이 방에서 본 캐릭터 이름. 패널의 캐릭터 목록에 사용
const names = new Set();
// 말풍선 줄마다 지금 보이는 상태
const shown = new WeakMap();
// 메시지마다 마지막으로 계산한 연속 횟수. 앞 메시지가 화면에서 빠져도 유지
const streaks = new Map();

// 답변 글을 되돌릴 수 없는 짧은 값으로 바꿈(cyrb53). 글이 바뀌면 값도 바뀜
function fingerprint(text) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    a = Math.imul(a ^ text.charCodeAt(i), 2654435761);
    b = Math.imul(b ^ text.charCodeAt(i), 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `m${(4294967296 * (2097151 & b) + (a >>> 0)).toString(36)}`;
}

function read(row) {
  const avatar = row.querySelector(ZETA.avatar);
  const action = [...row.querySelectorAll(ZETA.action)].map(em => em.textContent).join('\n');
  return { avatar, name: avatar.alt, action, id: fingerprint(`${avatar.alt}\n${row.querySelector(ZETA.bubble).textContent}`) };
}

function decide({ name, action, id }) {
  const rules = rulesFor(saved, name);
  if (fixed[id] === NONE) return null;
  return rules.find(rule => rule.id === fixed[id]) ?? findReaction(action, rules)?.rule ?? null;
}

function stickerSpan(rule) {
  const span = document.createElement('span');
  span.className = 'reaction-sticker';
  span.append(stickerNode(rule.sticker));
  return span;
}

// 스티커 버튼, 반응이 없으면 + 버튼
function draw(row, rule, level) {
  const state = on ? `${rule ? rule.id + rule.sticker : ''}/${level}` : 'off';
  const box = row.querySelector(':scope > .reaction');
  if (shown.get(row)?.state === state && !!box === on) {
    // 모양은 같아도 등장 효과가 바뀌었을 수 있음
    shown.get(row).rule = rule;
    return;
  }
  shown.set(row, { state, rule, level });
  box?.remove();
  if (!on) {
    delete row.dataset.reaction;
    return;
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'reaction';
  button.dataset.level = rule ? level : 0;
  button.setAttribute('aria-label', rule ? `감정 바꾸기: 지금은 ${nameOf(rule)}` : '감정 붙이기');
  if (rule) button.append(...Array.from({ length: level }, () => stickerSpan(rule)));
  else button.append(Object.assign(document.createElement('span'), { className: 'reaction-add', textContent: '+' }));
  row.append(button);
  row.dataset.reaction = rule ? rule.id : '';
}

// from: 바로 앞에 보이던 감정. 있으면 튕겨 나간 뒤 새 감정이 등장
function play(row, from) {
  const { rule, level } = shown.get(row);
  if (from) {
    const ghost = stickerSpan(from);
    ghost.classList.add('leaving');
    row.append(ghost);
    leaveReaction(ghost);
  }
  if (!rule) return;
  playReaction(row.querySelector(ZETA.avatar), [...row.querySelectorAll('.reaction .reaction-sticker')], rule, level, from ? 350 : 0);
}

// touched: 유저가 방금 감정을 바꾼 줄
function scan(touched) {
  const items = [...document.querySelectorAll(ZETA.item)].sort((a, b) => a.dataset.index - b.dataset.index);
  const last = new Map();

  for (const item of items) {
    if (item.querySelector(ZETA.streaming)) continue;
    for (const row of ZETA.characterRows(item)) {
      const reply = read(row);
      const { name, id } = reply;
      if (name && !names.has(name)) {
        names.add(name);
        // 패널이 닫혀 있으면 받는 쪽이 없어 실패하는 것이 정상
        chrome.runtime.sendMessage('names-changed').catch(() => {});
      }

      const rule = decide(reply);
      const before = last.get(name);
      let count = 1;
      if (rule) {
        const key = rule.id;
        const memo = streaks.get(id);
        if (before?.key === key) count = before.item === item ? before.count : before.count + 1;
        else if (!before && memo?.key === key) count = memo.count;
        streaks.set(id, { key, count });
        last.set(name, { key, count, item, rule });
      }

      const old = shown.get(row)?.rule;
      draw(row, rule, Math.min(count, 3));
      const isNew = started && item === items.at(-1) && !seen.has(id);
      if (on && row === touched) play(row, old);
      else if (on && isNew && rule) play(row, before && before.key !== rule.id ? before.rule : null);
      seen.add(id);
    }
  }
  if (items.length) started = true;
}

function fix(row, key) {
  const { id } = read(row);
  delete fixed[id];
  if (key) fixed[id] = key;
  for (const old of Object.keys(fixed).slice(0, -FIXED_LIMIT)) delete fixed[old];
  chrome.storage.local.set({ fixed });
  scan(row);
}

let closeMenu = () => {};

function openMenu(row, button) {
  closeMenu();
  const { name, id } = read(row);
  const now = shown.get(row).rule;
  const menu = document.createElement('div');
  menu.className = 'reaction-menu';
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', '감정 고르기');

  const title = document.createElement('p');
  title.textContent = `지금 ${name || '이 캐릭터'}의 감정은?`;
  menu.append(title);

  const option = (label, sticker, key, selected) => {
    const node = document.createElement('button');
    node.type = 'button';
    if (sticker) node.append(stickerNode(sticker));
    node.append(Object.assign(document.createElement('span'), { textContent: label }));
    node.setAttribute('aria-pressed', selected);
    node.onclick = () => { closeMenu(); fix(row, key); };
    menu.append(node);
  };
  for (const rule of rulesFor(saved, name)) option(nameOf(rule), rule.sticker, rule.id, rule.id === now?.id);
  option('없음', null, NONE, !now);
  if (fixed[id]) option('자동으로', null, null, false);

  document.body.append(menu);
  const at = button.firstElementChild.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(at.left, innerWidth - menu.offsetWidth - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(at.bottom + 6, innerHeight - menu.offsetHeight - 8))}px`;

  const outside = event => { if (!menu.contains(event.target)) closeMenu(); };
  const escape = event => { if (event.key === 'Escape') { event.stopPropagation(); closeMenu(); button.focus(); } };
  closeMenu = () => {
    menu.remove();
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('wheel', outside, true);
    document.removeEventListener('keydown', escape, true);
    closeMenu = () => {};
  };
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('wheel', outside, true);
  document.addEventListener('keydown', escape, true);
  menu.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
}

// 우리 버튼을 누를 때 제타의 말풍선 길게 누르기와 겹치지 않게 분리
for (const type of ['click', 'pointerdown', 'mousedown', 'touchstart', 'contextmenu']) {
  window.addEventListener(type, event => {
    const button = event.target.closest?.('.reaction');
    if (!button) return;
    event.stopPropagation();
    if (type === 'pointerdown') closeMenu();
    if (type === 'click') openMenu(button.parentElement, button);
  }, true);
}

// 프로필에 마우스를 잠시 올려 두면 다시 재생. 읽다가 스친 경우는 제외
const HOVER_DELAY = 200;
let hover = 0;
document.addEventListener('mouseover', event => {
  clearTimeout(hover);
  const row = event.target.closest?.('[data-reaction]');
  const avatar = row?.querySelector(ZETA.avatar);
  if (!avatar || avatar !== event.target) return;
  hover = setTimeout(() => {
    if (avatar.matches(':hover') && !avatar.getAnimations().length && shown.get(row)?.rule) play(row);
  }, HOVER_DELAY);
});

chrome.storage.onChanged.addListener(changes => {
  if (changes.on) on = changes.on.newValue ?? true;
  if (changes.emotions) saved = changes.emotions.newValue ?? {};
  if (changes.fixed) fixed = changes.fixed.newValue ?? {};
  scan();
});

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message === 'names') reply([...names]);
});

// 형식이 달라 쓰지 않는 예전 설정 삭제
chrome.storage.local.remove('saved');

chrome.storage.local.get({ on: true, emotions: {}, fixed: {} }).then(data => {
  ({ on, emotions: saved, fixed } = data);
  let timer = 0;
  new MutationObserver(() => {
    timer ||= setTimeout(() => { timer = 0; scan(); }, 100);
    // class는 ‹ ›로 다른 답변을 넘겨 볼 때 바뀜
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributeFilter: ['class'] });
  scan();
});
