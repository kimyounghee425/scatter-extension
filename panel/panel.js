const $ = id => document.getElementById(id);
let saved = {};
let who = COMMON;
let picking = -1;
// 방금 지운 리액션. 다른 것을 고치거나 캐릭터를 바꾸면 비움
let undo = null;
// 유저가 캐릭터를 직접 골랐거나 고치는 중인지 여부
let chosen = false;

const rules = () => rulesFor(saved, who);

const save = () => chrome.storage.local.set({ saved });

// 규칙 수정. 공통·기본 규칙을 쓰던 캐릭터는 이때 자기 사본을 가짐
function edit(change, redraw = true) {
  const copy = structuredClone(rules());
  change(copy);
  chosen = true;
  undo = null;
  document.querySelector('.undo')?.remove();
  saved[who] = copy;
  save();
  if (redraw) draw();
  else drawStatus();
  tryOut(false);
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function stickerButton(name, label, onclick) {
  const button = el('button', { className: 'art', onclick }, stickerNode(name));
  button.setAttribute('aria-label', label);
  return button;
}

function ruleRow(rule, i) {
  const open = stickerButton(rule.sticker, `스티커 바꾸기: ${stickerLabel(rule.sticker)}`, () => {
    picking = picking === i ? -1 : i;
    draw();
  });
  open.setAttribute('aria-expanded', picking === i);

  const what = rule.emotion
    ? el('span', { textContent: EMOTIONS[rule.emotion].name })
    : el('textarea', {
      rows: 1,
      value: rule.words.join(', '),
      placeholder: '반응할 단어, 쉼표로 구분',
      ariaLabel: '반응할 단어, 쉼표로 구분',
      oninput: () => edit(all => {
        all[i].words = what.value.split(',').map(w => w.trim()).filter(Boolean);
      }, false),
    });

  const effect = el('select', {
    ariaLabel: '등장 효과',
    onchange: () => {
      edit(all => { all[i].effect = effect.value; }, false);
      preview(rules()[i]);
    },
  }, ...Object.entries(EFFECTS).map(([key, { label }]) => new Option(label, key)));
  effect.value = Object.hasOwn(EFFECTS, rule.effect) ? rule.effect : 'pop';

  // 기본 감정은 끄고, 내가 만든 리액션은 지움
  const last = rule.emotion
    ? el('input', {
      type: 'checkbox',
      checked: !rule.off,
      ariaLabel: `${nameOf(rule)}에 자동으로 반응하기`,
      onchange: () => {
        edit(all => { all[i].off = !last.checked; }, false);
        row.classList.toggle('off', !last.checked);
      },
    })
    : el('button', { className: 'del', textContent: '✕', ariaLabel: '삭제', onclick: () => remove(rule, i) });
  if (rule.emotion) last.setAttribute('role', 'switch');

  const row = el('li', { className: rule.off ? 'off' : '' }, open, what, effect, last);
  if (picking === i) row.append(picker(rule, i));
  return row;
}

function remove(rule, i) {
  const before = saved[who];
  picking = -1;
  edit(all => all.splice(i, 1));
  undo = { rule, before, at: rules().slice(0, i).filter(r => !r.emotion).length };
  draw();
  $('mine').querySelector('.undo button').focus();
}

function undoRow() {
  const { rule, before, at } = undo;
  const back = el('button', { textContent: '되돌리기', onclick: () => {
    if (before) saved[who] = before;
    else delete saved[who];
    undo = null;
    save();
    draw();
    tryOut(false);
    $('mine').children[at].querySelector('.del').focus();
  } });
  return el('li', { className: 'undo' }, el('span', { textContent: `${nameOf(rule)} 지웠어요` }), back);
}

function picker(rule, i) {
  const choose = value => {
    picking = -1;
    edit(all => { all[i].sticker = value; });
    preview(rules()[i]);
  };

  const emoji = el('input', {
    placeholder: '😝 이모지를 넣어 보세요',
    ariaLabel: '스티커로 쓸 이모지 1개',
    title: 'Mac: control + command + space / Windows: Windows + .',
    oninput: () => {
      const one = oneEmoji(emoji.value);
      if (one) choose(one);
      else if (emoji.value.trim()) $('why').textContent = '이모지를 1개만 넣어 주세요.';
    },
  });

  const box = el('div', { className: 'pick' }, emoji);
  for (const name of Object.keys(STICKERS)) {
    const button = stickerButton(name, STICKERS[name][0], () => choose(name));
    button.setAttribute('aria-pressed', name === rule.sticker);
    box.append(button);
  }
  return box;
}

function drawStatus() {
  const own = Object.hasOwn(saved, who);
  const apart = Object.keys(saved).filter(name => name !== COMMON);
  if (who !== COMMON) {
    $('hint').textContent = own
      ? `${who}만의 리액션이에요. 공통을 바꿔도 그대로예요.`
      : `지금은 공통 리액션을 써요. 고치면 그때부터 ${who}만 따로 가요.`;
  } else {
    $('hint').textContent = apart.length
      ? `따로 정한 캐릭터(${apart.join(', ')})는 여기서 바꿔도 그대로예요.`
      : '따로 정하지 않은 캐릭터는 모두 이 리액션을 써요.';
  }
  $('reset').textContent = who === COMMON ? '처음 상태로' : '공통 리액션으로 되돌리기';
  $('reset').hidden = !own;
}

function draw() {
  drawStatus();
  const rows = rules().map((rule, i) => ({ mine: !rule.emotion, row: ruleRow(rule, i) }));
  $('mine').replaceChildren(...rows.filter(r => r.mine).map(r => r.row));
  $('rules').replaceChildren(...rows.filter(r => !r.mine).map(r => r.row));
  if (undo) $('mine').insertBefore(undoRow(), $('mine').children[undo.at] ?? null);
  $('empty').hidden = !!undo || rows.some(r => r.mine);
}

function show(rule, play) {
  $('faceSticker').replaceChildren(...(rule ? [stickerNode(rule.sticker)] : []));
  if (rule && play) playReaction($('faceArt'), [$('faceSticker')], rule);
}

// 스티커나 등장 효과를 바꾼 직후, 바꾼 규칙을 바로 재생
function preview(rule) {
  show(rule, true);
  $('why').textContent = `바꾼 리액션 미리보기: ${stickerLabel(rule.sticker)} 스티커, ${effectOf(rule).label}`;
}

function tryOut(play) {
  const text = $('test').value;
  const hit = findReaction(text, rules());
  show(hit?.rule, play);
  $('why').textContent = hit
    ? `${hit.rule.emotion ? EMOTIONS[hit.rule.emotion].name : '내가 만든 리액션'} (찾은 단어: ${hit.words.join(', ')})`
    : text ? '확실한 감정을 못 찾아서 가만히 있어요.' : '';
}

function drawSwitch(on) {
  $('on').checked = on;
  $('onText').textContent = on ? '켜짐' : '꺼짐';
}

$('who').onchange = () => { chosen = true; undo = null; who = $('who').value; picking = -1; draw(); tryOut(false); };
$('test').oninput = () => tryOut(true);
$('add').onclick = () => {
  picking = rules().length;
  edit(all => all.push({ words: [], id: crypto.randomUUID(), sticker: '😝', effect: 'pop' }));
  $('mine').lastElementChild.querySelector('textarea').focus();
};
$('reset').onclick = () => {
  if (!confirm('고친 내용이 사라져요. 되돌릴까요?')) return;
  delete saved[who];
  undo = null;
  save();
  picking = -1;
  draw();
  tryOut(false);
};
$('on').onchange = () => {
  chrome.storage.local.set({ on: $('on').checked });
  drawSwitch($('on').checked);
};

// 지금 열린 제타 방의 캐릭터 이름. 제타가 아닌 탭이면 빈 목록
async function namesInRoom() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return (await chrome.tabs.sendMessage(tab.id, 'names')) || [];
  } catch {
    return [];
  }
}

// 캐릭터 목록 갱신. 직접 고른 캐릭터가 없을 때만 방의 첫 캐릭터로 이동
async function refreshNames() {
  const inRoom = await namesInRoom();
  const names = new Set([...inRoom, ...Object.keys(saved), who]);
  names.delete(COMMON);
  const next = chosen || inRoom.includes(who) ? who : inRoom[0] ?? COMMON;
  $('who').replaceChildren(new Option('모든 캐릭터 (공통)', COMMON), ...[...names].map(name => new Option(name, name)));
  $('who').value = next;
  if (next === who) return;
  who = next;
  undo = null;
  picking = -1;
  draw();
  tryOut(false);
}

const changeRoom = () => { chosen = false; refreshNames(); };
chrome.tabs.onActivated.addListener(changeRoom);
chrome.tabs.onUpdated.addListener((id, change, tab) => {
  if (tab.active && change.status === 'complete') changeRoom();
});
chrome.runtime.onMessage.addListener(message => {
  if (message === 'names-changed') refreshNames();
});

// 다른 창의 패널에서 고친 내용 반영. 입력 중인 패널은 제외
chrome.storage.onChanged.addListener(changes => {
  if (changes.on) drawSwitch(changes.on.newValue ?? true);
  if (!changes.saved || document.hasFocus()) return;
  saved = changes.saved.newValue ?? {};
  undo = null;
  draw();
  tryOut(false);
});

(async () => {
  const data = await chrome.storage.local.get({ on: true, saved: {} });
  saved = data.saved;
  drawSwitch(data.on);
  draw();
  tryOut(false);
  refreshNames();
})();
