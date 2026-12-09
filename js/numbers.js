/* =========================================================================
 * 다니랜드 - 숫자 공부
 *
 * 주소 예) numbers.html?act=plus
 *
 * 놀이 10가지 (문제는 매번 새로 만들어집니다)
 *   count   : 세어 보기     - 그림이 몇 개인지 숫자를 고릅니다
 *   group   : 같은 개수 찾기 - 숫자를 보고 그만큼 있는 묶음을 고릅니다
 *   more    : 더 많은 것    - 두 묶음 중 많은 쪽을 고릅니다
 *   bond    : 가르기·모으기  - 7 은 3 과 ❓ (가르기) / 3 과 4 를 모으면 ❓ (모으기). 수 하나가 위,
 *                             두 부분이 아래에 매달린 '수 가지' 그림으로 봅니다 (bondEl)
 *   plus    : 더하기        - 🍎🍎 ➕ 🍎 = ?  (그림 아래 '2 + 1 = ❓' 식도 같이)
 *   minus   : 빼기          - 🍎🍎🍎 중에 두 개를 먹으면 몇 개?  ('3 − 2 = ❓')
 *   times   : 곱하기        - 🍎🍎 가 세 상자면 모두 몇 개?  ('2 × 3 = ❓', 2개씩 3묶음)
 *   divide  : 나누기        - 🍎 여섯 개를 접시 셋에 똑같이 나누면 한 접시에 몇 개?  ('6 ÷ 3 = ❓')
 *   order   : 수 순서       - 6 7 ❓ 9 에서 빠진 수를 찾습니다
 *   pattern : 패턴 잇기     - 🍎🍌🍎🍌🍎 다음에 올 그림을 찾습니다
 *
 * 더하기·빼기·곱하기·나누기는 그림 밑에 숫자 식(formulaEl)을 같이 보여 주고, 맞히면 ❓ 자리에 답이 들어갑니다 —
 * 그림으로 세는 것과 기호로 적는 것이 같은 일이라는 걸 붙여 주려고요.
 * 시작 화면에서 '그림 / 식 / 그림+식' 을 고를 수 있습니다 (SHOWS · daniland.numShow, 세 놀이가 같이 씁니다).
 * 식만 볼 때는 그림 없이 식을 크게 놓고, 그림만 볼 때는 식을 뺍니다.
 *
 * 놀이는 수학 과목 페이지에서 카드로 고릅니다. 그래서 어떤 놀이를 할지는
 * 주소(act)로 정해져 오고, 이 페이지에서는 다시 고르지 않습니다.
 * 다른 놀이를 하려면 '← 다른 놀이 고르기' 로 과목 페이지에 돌아갑니다.
 *
 * 난이도(숫자를 어디까지 쓸지)는 놀이마다 다릅니다 — ACTS 의 levels 를 보세요.
 * 세는 놀이는 1~20, 수 순서는 1~100 까지 가고, 패턴 잇기는 숫자를 안 써서
 * 시작 화면에 단계가 아예 안 나옵니다.
 * ========================================================================= */

(function () {
  var ROUNDS = 10;
  var LANG = 'ko-KR';
  var EMOJIS = ['🍎', '🍓', '🐥', '⭐', '🍪', '🎈', '🐞', '🍇', '🐟', '🌸', '🚗', '🦋'];
  var COUNT_ITEMS = [
    { word: 'apple', ko: '사과', emoji: '🍎' },
    { word: 'strawberry', ko: '딸기', emoji: '🍓' },
    { word: 'chicken', ko: '닭', emoji: '🐔' },
    { word: 'pear', ko: '배', emoji: '🍐' },
    { word: 'fish', ko: '물고기', emoji: '🐟' },
    { word: 'car', ko: '자동차', emoji: '🚗' },
    { word: 'butterfly', ko: '나비', emoji: '🦋' },
    { word: 'lollipop', ko: '막대 사탕', emoji: '🍭' }
  ];
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '와, 다 맞혔어요!'];

  // 하나·둘 세는 말 (스무 개까지). 목록에 없는 수는 그냥 숫자로 읽힙니다.
  var KO_COUNT = [
    '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열',
    '열한', '열두', '열세', '열네', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스무'
  ];

  // 단계 이름은 값이 아니라 순서로 붙입니다 (놀이마다 숫자 범위가 다르므로)
  var LEVEL_NAMES = [UI.levelName(1), UI.levelName(2), UI.levelName(3)];

  var ACTS = [
    { id: 'count',   name: '세어 보기',     icon: '🔢', desc: '그림이 몇 개인지 세어요',
      levels: [5, 10, 20], def: 10 },
    { id: 'group',   name: '같은 개수 찾기', icon: '🍎', desc: '숫자만큼 있는 그림을 찾아요',
      levels: [5, 10, 20], def: 10 },
    { id: 'more',    name: '더 많은 것',    icon: '⚖️', desc: '어느 쪽이 더 많은지 골라요',
      levels: [5, 10, 20], def: 10 },
    // 가르기·모으기 — 1~10 단계는 '10 가르기(10 만들기)' 가, 1~20 단계는 '10 과 몇' 이 자주 나옵니다 (makeBond)
    { id: 'bond',    name: '가르기·모으기', icon: '🍬', desc: '수를 둘로 가르고, 두 수를 모아요',
      levels: [5, 10, 20], def: 10 },
    { id: 'plus',    name: '더하기',        icon: '➕', desc: '두 묶음을 합치면 몇 개일까요',
      levels: [5, 10, 20], def: 10 },
    { id: 'minus',   name: '빼기',          icon: '➖', desc: '먹고 나면 몇 개가 남을까요',
      levels: [5, 10, 20], def: 10 },
    // 곱하기의 단계는 '답이 어디까지' 입니다 — 9 면 3개씩 3묶음까지, 25 면 5×5, 50 이면 9개씩 6묶음까지
    { id: 'times',   name: '곱하기',        icon: '✖️', desc: '몇 개씩 몇 묶음이면 모두 몇 개일까요',
      levels: [9, 25, 50], def: 9 },
    // 나누기 — 곱하기를 거꾸로. 단계는 곱하기와 같이 '처음 개수가 어디까지' (똑같이 나누기 — 늘 딱 나눠떨어짐)
    { id: 'divide',  name: '나누기',        icon: '➗', desc: '똑같이 나누면 한 접시에 몇 개일까요',
      levels: [9, 25, 50], def: 9 },
    { id: 'order',   name: '수 순서',       icon: '🪜', desc: '빠진 수를 찾아요',
      levels: [20, 50, 100], def: 20 },
    { id: 'pattern', name: '패턴 잇기',     icon: '🔁', desc: '다음에 올 그림을 찾아요',
      levels: [], def: 0 }
  ];

  // 패턴 잇기에서 쓰는 규칙. 숫자는 '몇 번째 그림인지' 를 뜻합니다.
  //   [0,1]     🍎🍌🍎🍌…      [0,0,1]  🍎🍎🍌🍎🍎🍌…
  //   [0,1,1]   🍎🍌🍌…        [0,1,2]  🍎🍌🍇…        [0,1,0,2] 🍎🍌🍎🍇…
  var PATTERNS = [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 1, 0, 2]];

  // 더하기·빼기·곱하기의 보기 방식 — 그림만, 숫자 식만, 둘 다
  var SHOWS = [
    // icon: 단추 위 그림 (2026-12-09 이모지 대신 art/math/btn-pic·eq)
    { id: 'pic',  name: '그림',      icon: '<img class="show-art" src="art/math/btn-pic.webp" alt="">' },
    { id: 'eq',   name: '식',        icon: '<img class="show-art" src="art/math/btn-eq.webp" alt="">' },
    { id: 'both', name: '그림 + 식', icon: '<img class="show-art" src="art/math/btn-pic.webp" alt=""><img class="show-art" src="art/math/btn-eq.webp" alt="">' }
  ];
  var SHOW_KEY = 'daniland.numShow';
  var SHOW_ACTS = ['bond', 'plus', 'minus', 'times', 'divide'];

  var el = {
    cards: document.getElementById('cards'),
    stage: document.getElementById('stage'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    questLabel: document.getElementById('questLabel'),
    voiceBtn: document.getElementById('voiceBtn'),
    backBtn: document.getElementById('backBtn'),

    startOverlay: document.getElementById('startOverlay'),
    startTitle: document.getElementById('startTitle'),
    startBtn: document.getElementById('startBtn'),
    startHome: document.getElementById('startHome'),
    startDesc: document.getElementById('startDesc'),
    levelHint: document.getElementById('levelHint'),
    levelRow: document.getElementById('levelRow'),
    showHint: document.getElementById('showHint'),
    showRow: document.getElementById('showRow'),

    endOverlay: document.getElementById('endOverlay'),
    endTitle: document.getElementById('endTitle'),
    endStars: document.getElementById('endStars'),
    endText: document.getElementById('endText'),
    againBtn: document.getElementById('againBtn'),
    endModes: document.getElementById('endModes'),
    endHome: document.getElementById('endHome')
  };

  var state = {
    act: UI.getParam('act') || 'count',
    max: 0,
    show: loadShow(),                 // 'pic' | 'eq' | 'both' (더하기·빼기·곱하기만 씁니다)
    round: 0,
    stars: 0,
    answer: 0,
    prompt: '',
    say: '',                          // 맞혔을 때 읽을 말을 놀이가 따로 정할 때 (가르기·모으기)
    onRight: null,                    // 맞혔을 때 ❓ 를 채우는 일을 놀이가 따로 할 때
    firstTry: true,
    locked: false
  };

  if (!findAct(state.act)) state.act = 'count';
  var isCountingLesson = ['count', 'group', 'more', 'bond', 'plus', 'minus'].includes(state.act);
  // 그림 / 식 둘 중 하나만 고르고(그림 + 식 없음), 3단계(1~20)는 늘 식 — 가르기·모으기·더하기·빼기 (2026-12-09 사용자)
  var PLAIN_SHOW = ['bond', 'plus', 'minus'].indexOf(state.act) >= 0;
  document.body.classList.toggle('count-lesson', isCountingLesson);
  // 세어 보기·가르기 모으기는 다시 듣기 단추를 물음 바로 옆에 둡니다
  if (state.act === 'count' || PLAIN_SHOW) {
    var countPrompt = document.createElement('div');
    countPrompt.className = 'count-prompt';
    el.questLabel.before(countPrompt);
    countPrompt.append(el.questLabel, listenBtn());
  }
  state.max = loadMax(state.act);

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  buildLevelRow();
  buildShowRow();
  showAct();

  el.startBtn.addEventListener('click', function () {
    if (window.TTS) TTS.unlock();
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    startGame();
  });

  el.againBtn.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    startGame();
  });

  // '다른 놀이' 는 놀이들이 카드로 놓여 있는 수학 페이지로 돌아갑니다.
  bindGo(el.endModes, backHref());

  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '하나 둘 셋'; } });
  });

  // 맨 위 ← 와 '다른 놀이 고르기' 는 이 놀이가 들어 있는 과목 페이지로, 🏠 만 홈으로 갑니다.
  bindGo(el.backBtn, backHref());
  bindGo(el.endHome, 'index.html');
  bindGo(el.startHome, backHref());

  function bindGo(btn, href) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (window.TTS) TTS.cancel();
      window.location.href = href;
    });
  }

  // 이 놀이(?act=)를 카드로 갖고 있는 과목·묶음을 data.js 에서 찾습니다.
  // 수학 놀이는 묶음이 여럿이라 'numbers.html' 로만 찾으면 첫 카드(세어 보기)의 묶음으로 가 버립니다.
  function backHref() {
    var pages = window.PAGES || [];
    var mine = 'numbers.html?act=' + state.act;

    for (var i = 0; i < pages.length; i++) {
      if (pages[i].href === mine && pages[i].subject) {
        return Catalog.href(pages[i].subject, pages[i].group);
      }
    }
    return Catalog.backHref('numbers.html');
  }

  document.addEventListener('keydown', function (e) {
    if (!el.startOverlay.hidden || !el.endOverlay.hidden || VoicePicker.isOpen()) return;
    var n = parseInt(e.key, 10);
    if (!n || n < 1 || n > 4) return;
    var card = el.cards.children[n - 1];
    if (card) card.click();
  });

  /* ---------- 시작 화면 ---------- */

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  // 고른 놀이를 시작 화면과 브라우저 탭에 보여 줍니다.
  function showAct() {
    var a = findAct(state.act);
    if (!a) return;
    el.startTitle.textContent = a.icon + ' ' + a.name;
    el.startDesc.textContent = a.desc;
    document.title = a.name + ' · 다니랜드 🔢';
  }

  // 난이도는 놀이마다 따로 기억합니다. (수 순서의 1~100 이 세어 보기로 새면 안 되니까)
  // 놀이가 넷뿐이던 시절의 daniland.numMax 도 값이 맞으면 그대로 씁니다.
  function loadMax(act) {
    var a = findAct(act);
    if (!a || !a.levels.length) return 0;

    var v = parseInt(UI.loadValue('daniland.numMax.' + act), 10);
    if (a.levels.indexOf(v) >= 0) return v;

    v = parseInt(UI.loadValue('daniland.numMax'), 10);
    if (a.levels.indexOf(v) >= 0) return v;

    return a.def;
  }

  function buildLevelRow() {
    var a = findAct(state.act);
    el.levelRow.innerHTML = '';

    // 패턴 잇기는 숫자를 안 쓰므로 단계를 아예 묻지 않습니다.
    if (!a || !a.levels.length) {
      el.levelRow.hidden = true;
      if (el.levelHint) el.levelHint.hidden = true;
      return;
    }

    el.levelRow.hidden = false;
    if (el.levelHint) el.levelHint.hidden = false;

    a.levels.forEach(function (value, i) {
      var b = document.createElement('button');
      b.className = 'level-btn' + (state.max === value ? ' on' : '');
      b.innerHTML = LEVEL_NAMES[i] + '<br>1~' + value;
      b.addEventListener('click', function () {
        state.max = value;
        UI.saveValue('daniland.numMax.' + state.act, String(value));
        Array.prototype.forEach.call(el.levelRow.children, function (x) {
          x.classList.toggle('on', x === b);
        });
        if (PLAIN_SHOW) buildShowRow();   // 1~20 단계는 보기 방식을 묻지 않음
      });
      el.levelRow.appendChild(b);
    });
  }

  function loadShow() {
    var v = UI.loadValue(SHOW_KEY);
    for (var i = 0; i < SHOWS.length; i++) if (SHOWS[i].id === v) return v;
    return 'both';
  }

  function usesShow() {
    return SHOW_ACTS.indexOf(state.act) >= 0;
  }

  // 그림 / 식 / 그림+식 — 더하기·빼기·곱하기에서만 나옵니다.
  function buildShowRow() {
    if (!el.showRow) return;
    el.showRow.innerHTML = '';

    // 가르기·모으기 1~20 단계는 문제가 늘 10 보다 커서 숫자로만 나옵니다 — 고를 것이 없어 감춥니다 (2026-12-09 사용자)
    if (!usesShow() || (PLAIN_SHOW && state.max > 10)) {
      el.showRow.hidden = true;
      if (el.showHint) el.showHint.hidden = true;
      return;
    }

    el.showRow.hidden = false;
    if (el.showHint) el.showHint.hidden = false;

    // 가르기·모으기는 '그림 + 식' 없이 그림 / 식 둘만 (2026-12-09 사용자)
    var shows = PLAIN_SHOW ? SHOWS.filter(function (sh) { return sh.id !== 'both'; }) : SHOWS;
    var cur = (PLAIN_SHOW && state.show === 'both') ? 'pic' : state.show;
    shows.forEach(function (sh) {
      var b = document.createElement('button');
      b.className = 'level-btn' + (cur === sh.id ? ' on' : '');
      b.innerHTML = sh.icon + '<br>' + sh.name;
      b.addEventListener('click', function () {
        state.show = sh.id;
        UI.saveValue(SHOW_KEY, sh.id);
        Array.prototype.forEach.call(el.showRow.children, function (x) {
          x.classList.toggle('on', x === b);
        });
      });
      el.showRow.appendChild(b);
    });
  }

  // 식만 볼 때는 '몇 개' 가 아니라 식을 읽어 줍니다 — "3 더하기 2는 얼마일까요?" (숫자는 삼·이로 읽힙니다)
  // 이 문제를 식으로 볼지 — 더하기·빼기는 1~20 단계면 늘 식
  function eqShown() {
    return state.show === 'eq' || (PLAIN_SHOW && state.max > 10);
  }

  function eqWords(reading, verb) {
    if (!eqShown()) return;
    state.prompt = reading + '는 얼마일까요?';
    el.questLabel.textContent = verb + ' 얼마일까요?' + step();
  }

  // 더하기·빼기·곱하기의 문제 그림과 식을 보기 방식에 맞춰 놓습니다.
  // pictureEl 은 그림 줄, parts 는 식 ([3, '+', 2]). 식만 볼 때는 식을 크게 놓습니다.
  function putProblem(pictureEl, parts) {
    if (state.show !== 'eq') el.stage.appendChild(pictureEl);
    if (state.show !== 'pic') {
      var f = formulaEl(parts);
      if (state.show === 'eq') f.classList.add('eq-only');
      el.stage.appendChild(f);
    }
  }

  // 더하기·빼기 (2026-12-09 가르기·모으기와 같은 모양) — 그림이면 살구빛 판의 그림만 '… = ?', 식이면 식만 크게.
  // 그림과 숫자를 같이 두지 않습니다. 맞히면 '?' 칸에 답만큼 그림이 들어갑니다.
  function plainProblem(nodes, parts, item) {
    if (eqShown()) {
      var f = formulaEl(parts);
      f.classList.add('eq-only');
      el.stage.appendChild(f);
      return;
    }
    var hole = document.createElement('div');
    hole.className = 'bond-node q';
    hole.innerHTML = '<div class="bond-num">?</div>';
    var row = document.createElement('div');
    row.className = 'pic-sum';
    nodes.concat([opEl('='), hole]).forEach(function (x) { row.appendChild(x); });
    el.stage.appendChild(row);
    state.onRight = function () {
      var filled = picNode(state.answer, item);
      filled.classList.add('filled');
      if (!state.answer) { filled.innerHTML = '<div class="bond-num">0</div>'; }
      hole.parentNode.replaceChild(filled, hole);
    };
  }

  // 살구빛 판에 그림 n 개(다섯 개씩). goneFrom 번째부터는 덜어 낸 것(흐리게 ✖ — 빼기)
  function picNode(n, item, goneFrom) {
    var node = document.createElement('div');
    node.className = 'bond-node';
    var pics = document.createElement('div');
    pics.className = 'bond-pics';
    pics.style.setProperty('--cols', Math.max(1, Math.min(n, 5)));
    for (var i = 0; i < n; i++) {
      var cell = document.createElement('div');
      cell.className = 'bond-pic' + (typeof goneFrom === 'number' && i >= goneFrom ? ' gone' : '');
      StudyArt.render(cell, item);
      pics.appendChild(cell);
    }
    node.appendChild(pics);
    return node;
  }

  /* ---------- 게임 진행 ---------- */

  function resetBoard() {
    if (window.TTS) TTS.cancel();
    el.cards.innerHTML = '';
    el.stage.innerHTML = '';
    el.cards.className = 'cards';
    state.locked = false;
    state.say = '';
    state.onRight = null;
    state.pair = null;
  }

  function startGame() {
    resetBoard();
    state.round = 0;
    state.stars = 0;
    updateScore();
    nextRound();
  }

  function nextRound() {
    if (state.round >= ROUNDS) return finish();

    resetBoard();
    state.firstTry = true;
    state.locked = false;

    if (state.act === 'count') makeCount();
    else if (state.act === 'group') makeGroup();
    else if (state.act === 'bond') makeBond();
    else if (state.act === 'plus') makePlus();
    else if (state.act === 'minus') makeMinus();
    else if (state.act === 'times') makeTimes();
    else if (state.act === 'divide') makeDivide();
    else if (state.act === 'order') makeOrder();
    else if (state.act === 'pattern') makePattern();
    else makeMore();
    // 우리말을 스스로 읽는 동안에는 읽어 주던 물음을 안내 줄에 그대로 적습니다 — 자막 상자를 따로 끼우면
    // 그림이 많은 판(1~20)에서 보기 카드가 화면 밖으로 밀려납니다
    var quiet = !!(window.TTS && TTS.isQuiet && TTS.isQuiet() && state.prompt);
    if (quiet) el.questLabel.textContent = state.prompt + step();
    el.questLabel.classList.toggle('quiet-read', quiet);

    el.bar.style.width = Math.round((state.round / ROUNDS) * 100) + '%';
    setTimeout(speakPrompt, 400);
  }

  function step() {
    return (state.act === 'count' || PLAIN_SHOW) ? '' : ' (' + (state.round + 1) + '/' + ROUNDS + ')';
  }

  // 🔢 세어 보기 — 그림을 보여주고 개수를 고릅니다.
  function makeCount() {
    var item = pick(COUNT_ITEMS);
    var n = UI.randInt(1, state.max);

    state.answer = n;
    state.prompt = '몇 개일까요?';
    el.questLabel.textContent = '몇 개인지 세어 볼까요?' + step();
    el.stage.appendChild(countBoard(n, item));

    renderNumberCards(n, 1);
  }

  // 🍎 같은 개수 찾기 — 숫자를 보여주고 그만큼 있는 묶음을 고릅니다.
  function makeGroup() {
    var item = pick(COUNT_ITEMS);
    var n = UI.randInt(1, state.max);

    state.answer = n;
    state.prompt = koCount(n) + ' 개를 찾아요.';
    el.questLabel.textContent = '숫자만큼 있는 그림을 찾아요' + step();

    var num = document.createElement('div');
    num.className = 'count-target';
    num.textContent = n;
    el.stage.appendChild(num);
    el.stage.appendChild(listenBtn());

    renderCountChoices(UI.shuffle(nearNumbers(n, 3, 1)), item);
  }

  // 🍬 가르기·모으기 — 초1 첫 단원이자 덧셈·뺄셈의 뿌리입니다 (7 은 3 과 4).
  // 셋에 둘은 가르기(전체와 한쪽을 보고 다른 쪽), 하나는 모으기(두 쪽을 보고 전체)입니다.
  // 가르기에서 모르는 쪽은 그림도 ❓ 로 가립니다 — 그림을 다 보여 주면 세기만 하면 풀려서
  // '7 에서 3 을 떼면' 을 생각할 일이 없어집니다.
  //   1~10 단계 : 셋에 하나는 10 가르기 (10 만들기 — 받아올림의 준비)
  //   1~20 단계 : 전체가 11~20 이고, 반 넘게 한쪽이 10 (14 는 10 과 4 — 십의 자리의 준비)
  function makeBond() {
    var emoji = pick(COUNT_ITEMS);   // 이모지 대신 세어 보기와 같은 낱말 그림 (art/study)
    var max = state.max;
    var n, a;

    if (max >= 20) {
      n = UI.randInt(11, max);
      a = (Math.random() < 0.6 && n > 10) ? 10 : UI.randInt(1, n - 1);
    } else {
      n = (max === 10 && Math.random() < 0.35) ? 10 : UI.randInt(2, max);
      a = UI.randInt(1, n - 1);
    }
    var b = n - a;
    if (Math.random() < 0.5) { var t = a; a = b; b = t; }   // 10 이 늘 왼쪽이면 자리로 외웁니다

    var join = Math.random() < 0.34;
    // 가르기·모으기는 그림이거나 숫자거나 둘 중 하나만 (그림과 숫자를 같이 두지 않음),
    // 그림은 전체가 10 이하일 때만 — 그보다 크면 화면이 그림으로 가득 차서 숫자로 냅니다 (2026-12-09 사용자)
    state.bondShow = (state.show === 'eq' || n > 10) ? 'eq' : 'pic';
    var pic = state.bondShow === 'pic';

    if (join) {
      state.answer = n;
      state.prompt = pic
        ? koCount(a) + ' 개와 ' + koCount(b) + ' 개를 모으면 모두 몇 개일까요?'
        : a + josa(a, '과', '와') + ' ' + b + josa(b, '을', '를') + ' 모으면 얼마일까요?';
      state.say = pic
        ? koCount(a) + ' 개와 ' + koCount(b) + ' 개를 모으면 ' + koCount(n) + ' 개!'
        : a + josa(a, '과', '와') + ' ' + b + josa(b, '을', '를') + ' 모으면 ' + n + '!';
      el.questLabel.textContent = (pic ? '모으면 모두 몇 개일까요?' : '모으면 얼마일까요?') + step();
    } else {
      state.answer = b;
      state.prompt = pic
        ? koCount(n) + ' 개를 둘로 갈랐어요. 한쪽이 ' + koCount(a) + ' 개면, 다른 쪽은 몇 개일까요?'
        : n + josa(n, '은', '는') + ' ' + a + josa(a, '과', '와') + ' 몇일까요?';
      state.say = pic
        ? koCount(n) + ' 개는 ' + koCount(a) + ' 개와 ' + koCount(b) + ' 개!'
        : n + josa(n, '은', '는') + ' ' + a + josa(a, '과', '와') + ' ' + b + '!';
      el.questLabel.textContent = (pic ? '가르면 다른 쪽은 몇 개일까요?' : '가르면 다른 쪽은 얼마일까요?') + step();
    }

    var top = bondNode(n, emoji, join);
    var left = bondNode(a, emoji, false);
    var right = bondNode(b, emoji, !join);
    el.stage.appendChild(bondEl(top, left, right));

    // 맞히면 ❓ 자리에 답 — 그림도 보고 있었으면 그림까지 채워 넣습니다.
    var hole = join ? top : right;
    state.onRight = function () {
      var filled = bondNode(state.answer, emoji, false);
      filled.classList.add('filled');
      hole.parentNode.replaceChild(filled, hole);
    };

    renderNumberCards(state.answer, 1);
  }

  // 수 가지의 마디 하나 — 그림이면 세어 보기 판처럼 살구빛 판에 다섯 개씩, 식이면 숫자 하나 (2026-12-09 다시 그림).
  // 그림과 숫자를 같이 넣지 않습니다(state.bondShow). 모르는 칸은 점선 테두리에 '?'.
  function bondNode(n, item, unknown) {
    var node = document.createElement('div');
    node.className = 'bond-node' + (unknown ? ' q' : '');
    if (unknown) {
      node.innerHTML = '<div class="bond-num">?</div>';
      return node;
    }
    if (state.bondShow === 'eq') {
      var num = document.createElement('div');
      num.className = 'bond-num';
      num.textContent = n;
      node.appendChild(num);
    } else {
      var pics = document.createElement('div');
      pics.className = 'bond-pics';
      pics.style.setProperty('--cols', Math.min(n, 5));
      for (var i = 0; i < n; i++) {
        var cell = document.createElement('div');
        cell.className = 'bond-pic';
        StudyArt.render(cell, item);
        pics.appendChild(cell);
      }
      node.appendChild(pics);
    }
    return node;
  }

  // 위에 전체, 아래에 두 부분, 가운데 두 갈래 선 — 교과서의 '가르기·모으기' 그림 모양입니다.
  function bondEl(top, left, right) {
    var box = document.createElement('div');
    box.className = 'bond' + (state.bondShow === 'eq' ? ' eq-only' : '');

    var up = document.createElement('div');
    up.className = 'bond-top';
    up.appendChild(top);

    var lines = document.createElement('div');
    lines.className = 'bond-lines';
    lines.innerHTML = '<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">' +
                      '<line x1="50" y1="0" x2="25" y2="30"/><line x1="50" y1="0" x2="75" y2="30"/></svg>';

    var down = document.createElement('div');
    down.className = 'bond-bottom';
    down.appendChild(left);
    down.appendChild(right);

    box.appendChild(up);
    box.appendChild(lines);
    box.appendChild(down);
    return box;
  }

  // 숫자를 한자어로 읽을 때(칠·삼·십)의 받침으로 조사를 고릅니다 — '7은 3과', '2는 4와'.
  // 끝자리 1·3·6·7·8 과 0(십·이십·영)이 받침이 있습니다.
  function josa(n, withB, without) {
    var d = Math.abs(n) % 10;
    return [0, 1, 3, 6, 7, 8].indexOf(d) >= 0 ? withB : without;
  }

  // ➕ 더하기 — 두 묶음을 합치면 몇 개일까요?
  function makePlus() {
    var a = UI.randInt(1, Math.max(1, state.max - 1));
    var b = UI.randInt(1, Math.max(1, state.max - a));

    state.answer = a + b;
    state.prompt = koCount(a) + ' 개 더하기 ' + koCount(b) + ' 개는 몇 개일까요?';
    el.questLabel.textContent = '모두 몇 개일까요?' + step();
    eqWords(a + ' 더하기 ' + b, '더하면');

    var item = pick(COUNT_ITEMS);
    plainProblem([picNode(a, item), opEl('+'), picNode(b, item)], [a, '+', b], item);

    renderNumberCards(a + b, 1);
  }

  // ➖ 빼기 — 한 묶음에서 몇 개를 덜어냅니다.
  // 두 묶음을 나란히 놓는 대신 '먹은 것' 에 ✖ 를 씌워 흐리게 둡니다 —
  // 다섯 살에게는 덜어내는 그림이 두 묶음보다 훨씬 잘 읽힙니다.
  function makeMinus() {
    var a = UI.randInt(2, Math.max(2, state.max));
    var b = UI.randInt(1, a);

    state.answer = a - b;
    state.prompt = koCount(a) + ' 개에서 ' + koCount(b) + ' 개를 빼면 몇 개일까요?';
    el.questLabel.textContent = '몇 개가 남았을까요?' + step();
    eqWords(a + ' 빼기 ' + b, '빼면');

    var item = pick(COUNT_ITEMS);
    plainProblem([picNode(a, item, a - b)], [a, '−', b], item);

    // 하나도 안 남는 경우가 있으니 보기에 0 도 나올 수 있게 합니다.
    renderNumberCards(a - b, 0);
  }

  // ✖️ 곱하기 — 같은 개수가 든 상자가 여러 개. '2개씩 3묶음' 이 2 × 3 입니다.
  // 보기는 정답 ±1 보다 '한 묶음 더·덜'(정답 ± 개수)을 먼저 씁니다 — 묶음으로 세는지 보려고요.
  function makeTimes() {
    var emoji = pick(EMOJIS);
    var lim = state.max;
    var perMax = lim <= 9 ? 3 : (lim <= 25 ? 5 : 9);
    var grpMax = lim <= 9 ? 3 : (lim <= 25 ? 5 : 6);

    var groups = UI.randInt(2, grpMax);
    var per = UI.randInt(1, perMax);
    while (per * groups > lim && per > 1) per -= 1;

    state.answer = per * groups;
    state.prompt = koCount(per) + ' 개씩 ' + koCount(groups) + ' 묶음이면 모두 몇 개일까요?';
    el.questLabel.textContent = '모두 몇 개일까요?' + step();
    eqWords(per + ' 곱하기 ' + groups, '곱하면');

    var boxes = [];
    for (var i = 0; i < groups; i++) boxes.push(boxEl(groupEl(per, emoji, true)));
    var row = eqRow(boxes);
    row.classList.add('eq-times');
    putProblem(row, [per, '×', groups]);
    el.stage.appendChild(listenBtn());

    var ans = state.answer;
    var pool = [ans - per, ans + per, ans - groups, ans + groups, ans - 1, ans + 1];
    var choices = [ans];
    pool.forEach(function (n) {
      if (choices.length < 4 && n >= 1 && choices.indexOf(n) < 0) choices.push(n);
    });
    renderNumberCards(ans, 1, null, choices);
  }

  // ➗ 나누기 — 위에 모아 둔 것을 아래 빈 접시에 똑같이 나눕니다. '6 ÷ 3' 은 여섯 개를 세 접시에.
  // 접시는 비워 두고(❓) 맞히면 채웁니다 — 처음부터 담아 두면 한 접시만 세면 됩니다.
  // 보기는 곱하기처럼 묶음 수와 헷갈린 답(접시 수 · 처음 개수 − 접시 수)을 먼저 씁니다.
  function makeDivide() {
    var emoji = pick(EMOJIS);
    var lim = state.max;
    var perMax = lim <= 9 ? 3 : (lim <= 25 ? 5 : 9);
    var grpMax = lim <= 9 ? 3 : (lim <= 25 ? 5 : 6);

    var groups = UI.randInt(2, grpMax);
    var per = UI.randInt(1, perMax);
    while (per * groups > lim && per > 1) per -= 1;
    var total = per * groups;

    state.answer = per;
    state.prompt = koCount(total) + ' 개를 ' + koCount(groups) + ' 접시에 똑같이 나누면 한 접시에 몇 개일까요?';
    el.questLabel.textContent = '한 접시에 몇 개일까요?' + step();
    eqWords(total + ' 나누기 ' + groups, '나누면');

    var plates = [];
    for (var i = 0; i < groups; i++) {
      var plate = boxEl(opEl('❓'));
      plate.classList.add('plate');
      plates.push(plate);
    }
    var plateRow = eqRow(plates);
    plateRow.classList.add('eq-times');
    putProblem(eqRow([boxEl(groupEl(total, emoji, true)), opEl('⬇'), plateRow], true), [total, '÷', groups]);
    el.stage.appendChild(listenBtn());

    state.onRight = function () {
      plates.forEach(function (p) {
        p.innerHTML = '';
        p.appendChild(groupEl(per, emoji, true));
      });
    };

    var pool = [groups, per + 1, per - 1, total - groups, per + 2];
    var choices = [per];
    pool.forEach(function (n) {
      if (choices.length < 4 && n >= 1 && choices.indexOf(n) < 0) choices.push(n);
    });
    renderNumberCards(per, 1, null, choices);
  }

  // ⚖️ 더 많은 것 — 두 묶음 중 많은 쪽을 고릅니다.
  function makeMore() {
    var item = pick(COUNT_ITEMS);
    var a = UI.randInt(1, state.max);
    var b = UI.randInt(1, state.max);
    while (b === a) b = UI.randInt(1, state.max);

    state.answer = Math.max(a, b);
    state.pair = [a, b];   // 맞히면 '12 > 7' 처럼 두 수를 견준 식을 보여 줍니다
    state.prompt = '어느 쪽이 더 많을까요?';
    el.questLabel.textContent = '더 많은 쪽을 눌러요' + step();
    el.stage.appendChild(listenBtn());

    renderCountChoices([a, b], item);
  }

  // 🪜 수 순서 — 이어지는 네 수 가운데 하나를 가리고 찾게 합니다.
  // 셋에 한 번쯤은 거꾸로 세기가 나옵니다 (9 8 ❓ 6).
  function makeOrder() {
    var len = 4;
    var down = Math.random() < 0.35;
    var start = down ? UI.randInt(len, state.max) : UI.randInt(1, state.max - len + 1);
    var hole = UI.randInt(0, len - 1);
    var seq = [];

    for (var i = 0; i < len; i++) seq.push(down ? start - i : start + i);

    state.answer = seq[hole];
    state.prompt = seq.map(function (n, k) { return k === hole ? '몇' : String(n); }).join(', ');
    el.questLabel.textContent = (down ? '거꾸로 세다가 빠진 수는?' : '빠진 수는 무엇일까요?') + step();

    var row = document.createElement('div');
    row.className = 'seq-row';

    seq.forEach(function (n, k) {
      var box = document.createElement('div');
      box.className = 'seq-num' + (k === hole ? ' blank' : '');
      box.textContent = (k === hole) ? '❓' : n;
      row.appendChild(box);
    });

    el.stage.appendChild(row);
    el.stage.appendChild(listenBtn());

    // 이미 줄에 보이는 수는 보기에서 뺍니다 — 빤히 보이는 오답은 보기 하나를 버리는 셈입니다.
    renderNumberCards(state.answer, 1, seq);
  }

  // 🔁 패턴 잇기 — 규칙대로 늘어놓은 그림의 다음 칸을 맞힙니다.
  function makePattern() {
    var rule = pick(PATTERNS);
    var kinds = 0;
    rule.forEach(function (k) { if (k + 1 > kinds) kinds = k + 1; });

    // 규칙에 쓸 그림 + 보기에만 나오는 딴 그림 하나
    var picks = UI.shuffle(EMOJIS.slice()).slice(0, kinds + 1);
    var shown = rule.length * 2;                       // 규칙이 적어도 두 번은 보이게
    if (shown < 5) shown += rule.length;

    state.answer = picks[rule[shown % rule.length]];
    state.prompt = '다음에 올 그림은 무엇일까요?';
    el.questLabel.textContent = '규칙을 찾아 다음 그림을 골라요' + step();

    var row = document.createElement('div');
    row.className = 'seq-row pattern-row';

    // 칸이 아홉 개까지 늘어나므로 줄이 접히지 않게 크기를 화면 폭에서 재서 넘깁니다.
    // (규칙은 왼쪽에서 오른쪽으로 읽는 것이라 줄이 접히면 안 읽힙니다)
    var wide = Math.min(el.stage.clientWidth || 460, 460);
    var cell = Math.max(28, Math.floor((wide - shown * 6) / (shown + 1)));
    row.style.setProperty('--pcell', Math.min(cell, 56) + 'px');

    for (var i = 0; i < shown; i++) {
      var box = document.createElement('div');
      box.className = 'seq-num';
      box.textContent = picks[rule[i % rule.length]];
      row.appendChild(box);
    }

    var q = document.createElement('div');
    q.className = 'seq-num blank';
    q.textContent = '❓';
    row.appendChild(q);

    el.stage.appendChild(row);
    el.stage.appendChild(listenBtn());

    renderEmojiCards(picks);
  }

  /* ---------- 보기 만들기 ---------- */

  // choices 를 주면 그대로 씁니다 (곱하기), 아니면 정답 근처 수로 만듭니다.
  function renderNumberCards(answer, min, avoid, choices) {
    choices = choices || nearNumbers(answer, 4, min, avoid);
    el.cards.className = 'cards num-cards' + (choices.length > 4 ? ' cols-3' : '');

    UI.shuffle(choices).forEach(function (n) {
      var card = document.createElement('button');
      card.className = 'choice num-card';

      var num = document.createElement('div');
      num.className = 'num';
      num.textContent = n;

      card.appendChild(num);
      card.addEventListener('click', function () { choose(card, n); });
      el.cards.appendChild(card);
    });
  }

  function renderEmojiCards(list) {
    el.cards.className = 'cards' + (list.length > 2 ? ' cols-3' : '');

    UI.shuffle(list.slice()).forEach(function (emoji) {
      var card = document.createElement('button');
      card.className = 'choice emoji-card';

      var art = document.createElement('div');
      art.className = 'art';
      art.textContent = emoji;

      card.appendChild(art);
      card.addEventListener('click', function () { choose(card, emoji); });
      el.cards.appendChild(card);
    });
  }

  // 정답 주변의 숫자들로 보기를 만듭니다. (너무 동떨어진 숫자가 안 나오게)
  // min 은 보기에 나와도 되는 가장 작은 수 — 빼기만 0 을 씁니다.
  // avoid 에 든 수는 오답 보기로 쓰지 않습니다 (수 순서에서 화면에 이미 보이는 수).
  function nearNumbers(answer, count, min, avoid) {
    if (min !== 0) min = 1;
    var skip = avoid || [];
    var top = Math.max(state.max, answer);
    var out = [answer];
    var offset = 1;

    while (out.length < count && offset <= top) {
      [answer - offset, answer + offset].forEach(function (n) {
        if (out.length >= count || n < min || n > top) return;
        if (out.indexOf(n) >= 0 || skip.indexOf(n) >= 0) return;
        out.push(n);
      });
      offset += 1;
    }
    return out;
  }

  /* ---------- 그림 묶음 ---------- */

  function countBoard(count, item) {
    var board = document.createElement('div');
    board.className = 'count-board';
    board.style.setProperty('--count-columns', Math.min(count, 5));
    for (var i = 0; i < count; i++) {
      var cell = document.createElement('div');
      cell.className = 'count-object';
      StudyArt.render(cell, item);
      board.appendChild(cell);
    }
    return board;
  }

  function renderCountChoices(counts, item) {
    el.cards.className = 'cards count-choices' + (counts.length === 3 ? ' count-choices--group' : '');
    counts.forEach(function (count) {
      var card = document.createElement('button');
      card.className = 'choice';
      card.appendChild(countBoard(count, item));
      card.addEventListener('click', function () { choose(card, count); });
      el.cards.appendChild(card);
    });
  }

  // 그림은 다섯 개씩 줄을 맞춰 놓습니다 — 스무 개도 한눈에 세이고,
  // 5·10·15 로 뛰어 세는 감각이 저절로 붙습니다.
  // goneFrom 이 있으면 그 번째부터는 '먹은 것' 으로 흐리게 그립니다 (빼기).
  function groupEl(count, emoji, small, goneFrom) {
    var g = document.createElement('div');
    // w5 = 한 줄이 다섯 칸으로 꽉 차는 크기 (카드 안에서 그림을 더 줄여야 하는 기준)
    g.className = 'group' + (small || count > 6 ? ' small' : '') +
                  (count >= 5 ? ' w5' : '') + (count > 10 ? ' tiny' : '');
    var row = null;

    for (var i = 0; i < count; i++) {
      if (i % 5 === 0) {
        row = document.createElement('div');
        row.className = 'grow';
        g.appendChild(row);
      }
      var s = document.createElement('span');
      s.textContent = emoji;
      if (typeof goneFrom === 'number' && i >= goneFrom) s.className = 'gone';
      row.appendChild(s);
    }
    return g;
  }

  // column 을 주면 세로로 쌓습니다 (더하기 — CSS 의 .eq-col 주석 참고)
  function eqRow(parts, column) {
    var row = document.createElement('div');
    row.className = 'eq-row' + (column ? ' eq-col' : '');
    parts.forEach(function (x) { row.appendChild(x); });
    return row;
  }

  function boxEl(child) {
    var box = document.createElement('div');
    box.className = 'eq-box';
    box.appendChild(child);
    return box;
  }

  function opEl(text) {
    var op = document.createElement('div');
    op.className = 'eq-op';
    op.textContent = text;
    return op;
  }

  // 그림 밑의 숫자 식 — [3, '+', 2] 를 '3 + 2 = ❓' 로. 맞히면 ❓ 가 답으로 바뀝니다 (choose).
  function formulaEl(parts) {
    var f = document.createElement('div');
    f.className = 'eq-formula';
    parts.concat(['=', '❓']).forEach(function (p) {
      var s = document.createElement('span');
      var isOp = typeof p === 'string' && p !== '❓';
      s.className = isOp ? 'op' : 'n' + (p === '❓' ? ' q' : '');
      s.textContent = p;
      f.appendChild(s);
    });
    return f;
  }

  function listenBtn() {
    var b = document.createElement('button');
    b.className = 'speak-btn small';
    b.id = 'speakBtn';
    b.setAttribute('data-speak', '');   // 스피커 그림 단추 — '우리말 스스로 읽기' 중에도 소리 (tts.js)
    b.innerHTML = '<img class="chip-icon" src="art/ui/chip-speak.webp" alt="">';
    if (isCountingLesson) b.setAttribute('aria-label', '다시 듣기');
    else b.append('다시 듣기');
    b.addEventListener('click', speakPrompt);
    return b;
  }

  /* ---------- 정답 확인 ---------- */

  function choose(card, value) {
    if (state.locked || card.classList.contains('dim')) return;

    if (value === state.answer) {
      state.locked = true;
      if (window.SFX) SFX.correct();
      card.classList.add('correct');
      UI.addMark(card, '⭕');
      UI.confettiAt(card);

      if (state.firstTry) { state.stars += 1; updateScore(); }

      // 숫자 식의 ❓ 에 답을 채웁니다 (가르기·모으기는 수 가지의 칸을 스스로 채웁니다)
      if (state.onRight) state.onRight();
      var q = el.stage.querySelector('.eq-formula .q');
      if (q) { q.textContent = state.answer; q.classList.add('filled'); }

      // 맞히는 즉시 막대를 채웁니다. (마지막 문제에서 다 찬 모습을 볼 수 있게)
      el.bar.style.width = Math.round(((state.round + 1) / ROUNDS) * 100) + '%';

      // 더 많은 것 — 맞히면 안내 줄에 두 수를 견준 식(12 > 7, 놓인 차례 그대로)을 크게 (2026-12-09 사용자)
      if (state.act === 'more' && state.pair) {
        var pa = state.pair[0], pb = state.pair[1];
        el.questLabel.classList.remove('quiet-read');
        el.questLabel.innerHTML = '<b class="cmp-badge">' + pa + (pa > pb ? ' &gt; ' : ' &lt; ') + pb + '</b>';
      }
      // 우리말 스스로 읽기 중에는 맞힌 뒤의 말('열두 개!')을 덮개로 띄우지 않습니다 —
      // 곧바로 다음 문제로 넘어가 '눌러서 닫아요' 덮개가 저절로 닫혀 버렸습니다 (답은 이미 화면에 있음)
      if (!(window.TTS && TTS.isQuiet && TTS.isQuiet())) speak(answerSay());

      setTimeout(function () {
        state.round += 1;
        nextRound();
      }, 1400);

    } else {
      state.firstTry = false;
      if (window.SFX) SFX.wrong();
      card.classList.add('wrong');
      setTimeout(function () {
        card.classList.remove('wrong');
        card.classList.add('dim');
      }, 400);
      setTimeout(speakPrompt, 700);
    }
  }

  // 맞혔을 때 들려주는 말은 놀이마다 다릅니다.
  // (수 순서는 '스물세 개' 가 아니라 '23' 이라고 읽어야 맞습니다)
  function answerSay() {
    if (state.say) return state.say;
    if (state.act === 'pattern') return '맞았어요!';
    if (state.act === 'order') return String(state.answer);
    if (usesShow() && eqShown()) return String(state.answer) + '!';   // 식만 볼 땐 '오!' 처럼 숫자로
    if (state.answer === 0) return '하나도 안 남았어요!';
    return koCount(state.answer) + ' 개!';
  }

  function koCount(n) { return KO_COUNT[n - 1] || String(n); }

  function finish() {
    el.bar.style.width = '100%';
    // 난이도는 이름에 넣지 않습니다. (수업 쪽 기록과 규칙을 맞춰 홈 카드가 하나만 읽게)
    UI.saveBest('daniland.best.numbers.' + state.act, state.stars, ROUNDS);

    el.endStars.textContent = UI.starLine(state.stars, ROUNDS);
    el.endTitle.textContent = (state.stars === ROUNDS)
      ? PRAISE[Math.floor(Math.random() * PRAISE.length)]
      : '잘했어요!';
    el.endText.textContent = ROUNDS + '개 중에 ' + state.stars + '개를 한 번에 맞혔어요!';
    el.endOverlay.hidden = false;

    if (window.SFX) SFX.finish();
  }

  /* ---------- 소리 · 화면 ---------- */

  function speakPrompt() { speak(state.prompt); }

  function speak(text) {
    if (!text || !window.TTS || !TTS.supported) return;
    var btn = document.getElementById('speakBtn');
    if (btn) btn.classList.add('speaking');

    TTS.speak(text, LANG, {
      onend: function () { if (btn) btn.classList.remove('speaking'); },
      wait: false
    });
    setTimeout(function () { if (btn) btn.classList.remove('speaking'); }, 3000);
  }

  function updateScore() { el.score.textContent = '⭐ ' + state.stars; }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
})();
