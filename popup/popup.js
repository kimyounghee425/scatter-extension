const $ = id => document.getElementById(id);
let saved = {};
let who = COMMON;
let picking = -1;

const rules = () => rulesFor(saved, who);

// 규칙 수정. 공통·기본 규칙을 쓰던 캐릭터는 이때 자기 사본을 가짐
function edit(change, redraw = true) {
  const copy = structuredClone(rules());
  change(copy);
  saved[who] = copy;
  chrome.storage.local.set({ saved });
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
  const button = el('button', { className: 'art', innerHTML: stickerSvg(name), onclick });
  button.setAttribute('aria-label', label);
  return button;
}

function ruleRow(rule, i) {
  const open = stickerButton(rule.sticker, `스티커 바꾸기: ${STICKERS[rule.sticker][0]}`, () => {
    picking = picking === i ? -1 : i;
    draw();
  });
  open.setAttribute('aria-expanded', picking === i);

  const words = el('input', {
    value: rule.words.join(', '),
    placeholder: '단어, 단어',
    ariaLabel: '반응할 단어, 쉼표로 구분',
    oninput: () => edit(all => {
      all[i].words = words.value.split(',').map(w => w.trim()).filter(Boolean);
    }, false),
  });

  const move = el('select', {
    ariaLabel: '움직임',
    onchange: () => {
      edit(all => { all[i].move = move.value; }, false);
      preview(rules()[i]);
    },
  }, ...Object.entries(MOVES).map(([key, [label]]) => new Option(label, key)));
  move.value = rule.move;

  const del = el('button', { className: 'del', textContent: '✕', ariaLabel: '삭제', onclick: () => {
    picking = -1;
    edit(all => all.splice(i, 1));
  } });

  const row = el('li', {}, open, words, move, del);
  if (picking === i) {
    row.append(el('div', { className: 'pick' }, ...Object.keys(STICKERS).map(name => {
      const button = stickerButton(name, STICKERS[name][0], () => {
        picking = -1;
        edit(all => { all[i].sticker = name; });
        preview(rules()[i]);
      });
      button.setAttribute('aria-pressed', name === rule.sticker);
      return button;
    })));
  }
  return row;
}

function drawStatus() {
  const own = Object.hasOwn(saved, who);
  $('hint').textContent = who === COMMON
    ? '따로 정하지 않은 캐릭터는 모두 이 리액션을 써요.'
    : own ? `${who}만의 리액션이에요.` : `지금은 공통 리액션을 써요. 고치면 ${who}만 따로 바뀌어요.`;
  $('reset').textContent = who === COMMON ? '처음 상태로' : '공통 리액션으로 되돌리기';
  $('reset').hidden = !own;
}

function draw() {
  drawStatus();
  $('rules').replaceChildren(...rules().map(ruleRow));
}

function show(rule, play) {
  $('faceSticker').innerHTML = rule ? stickerSvg(rule.sticker) : '';
  if (rule && play) playReaction($('faceArt'), $('faceSticker'), rule.move);
}

// 스티커나 움직임을 바꾼 직후, 바꾼 규칙을 바로 재생
function preview(rule) {
  show(rule, true);
  $('why').textContent = `바꾼 리액션 미리보기: ${STICKERS[rule.sticker][0]} 스티커, ${MOVES[rule.move][0]}`;
}

function tryOut(play) {
  const text = $('test').value;
  const hit = findReaction(text, rules());
  show(hit?.rule, play);
  $('why').textContent = hit
    ? `찾은 단어: ‘${hit.word}’ → ${STICKERS[hit.rule.sticker][0]} 스티커`
    : text ? '맞는 단어가 없어서 가만히 있어요.' : '';
}

$('who').onchange = () => { who = $('who').value; picking = -1; draw(); tryOut(false); };
$('test').oninput = () => tryOut(true);
$('add').onclick = () => {
  picking = -1;
  edit(all => all.push({ words: [], sticker: 'heart', move: 'beat' }));
  $('rules').lastElementChild.querySelector('input').focus();
};
$('reset').onclick = () => {
  if (!confirm('고친 내용이 사라져요. 되돌릴까요?')) return;
  delete saved[who];
  chrome.storage.local.set({ saved });
  picking = -1;
  draw();
  tryOut(false);
};
$('on').onchange = () => {
  chrome.storage.local.set({ on: $('on').checked });
  $('onText').textContent = $('on').checked ? '켜짐' : '꺼짐';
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

(async () => {
  const [data, inRoom] = await Promise.all([chrome.storage.local.get({ on: true, saved: {} }), namesInRoom()]);
  saved = data.saved;
  $('on').checked = data.on;
  $('onText').textContent = data.on ? '켜짐' : '꺼짐';
  const names = new Set([...inRoom, ...Object.keys(saved)]);
  names.delete(COMMON);
  $('who').append(new Option('모든 캐릭터 (공통)', COMMON), ...[...names].map(name => new Option(name, name)));
  who = $('who').value = inRoom[0] ?? COMMON;
  draw();
  tryOut(false);
})();
