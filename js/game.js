/* =========================================================================
 * 다니랜드 - 게임 화면
 *
 * 주소 예) play.html?lesson=en-fruits&mode=listen
 *
 * 놀이 방식 (모두 같은 수업 데이터를 씁니다)
 *   learn  : 낱말 배우기     - 문제 전에 배우는 카드. 그림·영어·우리말 뜻을 한 장씩 넘겨 봄 (영어 단어 공부만, 점수 없음 — 2026-12-27 사용자)
 *   listen : 듣고 찾기       - 소리를 듣고 맞는 그림을 누릅니다
 *   word   : 글자 찾기       - 그림을 보고 맞는 글자를 누릅니다
 *   memory : 짝 맞추기       - 같은 그림 두 장을 찾습니다
 *   sound  : 듣고 단어 찾기  - 그림 없이, 소리를 듣고 맞는 단어를 누릅니다
 *   order  : 순서 맞추기     - 요일처럼 차례가 있는 말을 순서대로 놓습니다
 *
 * 수업마다 할 수 있는 놀이가 다릅니다. js/data.js 의 modes 를 보고 정합니다.
 * ========================================================================= */

(function () {
  var ROUNDS_MAX = 10;   // 한 판에 낼 문제 수 (듣고 찾기 / 글자 찾기)
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '와, 다 맞혔어요!'];

  var MODES = [
    {
      id: 'learn', name: '낱말 배우기', icon: '🃏',
      art: 'art/english/mode-memory.webp',
      levelLabel: '',
      levels: []
    },
    {
      id: 'listen', name: '듣고 찾기', icon: '👂',
      art: 'art/english/mode-listen.webp',
      levelLabel: '',
      levels: []
    },
    {
      id: 'word', name: '글자 찾기', icon: '🔤',
      art: 'art/english/mode-word.webp',
      levelLabel: '',
      levels: []
    },
    {
      id: 'memory', name: '짝 맞추기', icon: '🃏',
      art: 'art/english/mode-memory.webp',
      levelLabel: '몇 짝을 맞출까요?',
      levels: [
        { value: 3, text: UI.levelName(1) + '<br>3짝' },
        { value: 5, text: UI.levelName(2) + '<br>5짝' },
        { value: 8, text: UI.levelName(3) + '<br>8짝' }
      ]
    },

    // 아래 둘은 그림이 없는 수업(요일 등)을 위한 놀이입니다.
    {
      id: 'sound', name: '듣고 단어 찾기', icon: '🔊',
      art: 'art/english/mode-sound.webp',
      levelLabel: '',
      levels: []
    },
    {
      id: 'order', name: '순서 맞추기', icon: '📅',
      art: 'art/english/mode-order.webp',
      levelLabel: '몇 개를 차례대로 놓을까요?',
      levels: [
        { value: 3, text: UI.levelName(1) + '<br>3개' },
        { value: 5, text: UI.levelName(2) + '<br>5개' },
        { value: 7, text: UI.levelName(3) + '<br>7개' }
      ]
    },
    // 2026-12-09 단어 쓰기 카드를 수업마다의 놀이로 옮김 — 누르면 write.html 로 갑니다 (태블릿 이상만, lessonModes).
    {
      id: 'write', name: '낱말 쓰기', icon: '✏️',
      art: 'art/english/mode-write.webp',
      levelLabel: '',
      levels: []
    }
  ];

  var el = {
    cards: document.getElementById('cards'),
    stage: document.getElementById('stage'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    questLabel: document.getElementById('questLabel'),
    labelToggle: document.getElementById('labelToggle'),
    voiceBtn: document.getElementById('voiceBtn'),
    notice: document.getElementById('notice'),
    backBtn: document.getElementById('backBtn'),

    startOverlay: document.getElementById('startOverlay'),
    startTitle: document.getElementById('startTitle'),
    startBtn: document.getElementById('startBtn'),
    startHome: document.getElementById('startHome'),
    modeRow: document.getElementById('modeRow'),
    modeHint: document.getElementById('modeHint'),
    levelRow: document.getElementById('levelRow'),
    levelHint: document.getElementById('levelHint'),

    endOverlay: document.getElementById('endOverlay'),
    endTitle: document.getElementById('endTitle'),
    endStars: document.getElementById('endStars'),
    endText: document.getElementById('endText'),
    againBtn: document.getElementById('againBtn'),
    endModes: document.getElementById('endModes'),
    endHome: document.getElementById('endHome')
  };

  var learnBox = null, learnRead = 0;   // 낱말 배우기 카드 칸 · 읽기 차례(넘기면 앞 읽기가 끊기게)
  var lesson = findLesson(getParam('lesson'));
  var canSpeak = !!(window.TTS && TTS.supported);

  var state = {
    mode: 'listen',
    level: { memory: 5, order: 5 },
    showLabel: loadFlag('daniland.showLabel'),

    // 듣고 찾기 / 글자 찾기
    queue: [], round: 0, target: null, firstTry: true,

    // 짝 맞추기
    deck: [], flipped: [], matched: 0, pairs: 0, mistakes: 0,

    // 순서 맞추기
    seq: [], step: 0, stepClean: true,

    stars: 0,
    locked: false,

    // 틀렸을 때 다시 들려주려고 잡아 둔 시간 (겹치지 않게 하나만 씁니다)
    repeatTimer: null
  };

  /* ---------- 시작 준비 ---------- */

  if (!lesson) {
    el.startOverlay.hidden = true;
    el.notice.innerHTML = '<p class="notice">수업을 찾을 수 없어요. 홈에서 다시 골라 주세요.</p>';
    bindHome();
    return;
  }

  document.title = lesson.title + ' · 다니랜드';
  el.startTitle.textContent = lesson.title;
  if (lesson.art) {
    var titleArt = document.createElement('img');
    titleArt.className = 'lesson-title-art';
    titleArt.src = lesson.art;
    titleArt.alt = '';
    el.startTitle.prepend(titleArt);
  } else {
    el.startTitle.textContent = (lesson.icon || '🎲') + ' ' + lesson.title;
  }

  var isEnglishLesson = lesson.subject === '영어' && lesson.group === '단어 공부';
  // 화면 모양(아이보리·꼬리표·단추)은 한글 '낱말 공부' 도 같이 씁니다 (2026-12-09). 낱말 그림(StudyArt)·낱말 쓰기는 영어만.
  var storyLook = isEnglishLesson || (lesson.subject === '한글' && lesson.group === '낱말 공부');
  // 낱말 그림(art/study) — 영어 단어 공부, 그리고 낱말마다 src 를 적은 한글 낱말 공부 (2026-12-09)
  var useArt = isEnglishLesson || (storyLook && (lesson.items || []).every(function (it) { return !!it.src; }));
  if (storyLook) {
    document.body.classList.add('english-lesson');
    var lessonPath = document.createElement('p');
    lessonPath.className = 'lesson-path';
    lessonPath.textContent = lesson.subject + ' · ' + lesson.group;
    el.startTitle.before(lessonPath);

    var backIcon = document.createElement('span');
    backIcon.className = 'header-nav-icon';
    backIcon.setAttribute('aria-hidden', 'true');
    el.backBtn.classList.add('header-nav', 'header-nav--back');
    el.backBtn.setAttribute('aria-label', el.backBtn.title);
    el.backBtn.replaceChildren(backIcon);
  }

  state.mode = pickMode(getParam('mode') || loadValue('daniland.mode') || (isEnglishLesson ? 'learn' : 'listen'));

  if (!canSpeak) {
    el.voiceBtn.hidden = true;
    el.notice.innerHTML =
      '<p class="notice">이 브라우저는 소리 읽어주기를 지원하지 않아요. 대신 글자를 보여 드릴게요.</p>';
  }

  buildModeRow();
  buildLevelRow();
  syncLabelToggle();
  bindHome();

  el.startBtn.addEventListener('click', function () {
    // 첫 소리는 반드시 사용자의 터치 안에서 시작해야 태블릿에서도 잘 나옵니다.
    if (window.TTS) TTS.unlock();
    if (window.SFX) SFX.unlock();
    if (state.mode === 'write') {
      window.location.href = (isEnglishLesson ? 'write.html?lang=en&kind=word&lesson=' : 'write.html?lesson=') + encodeURIComponent(lesson.id);
      return;
    }
    el.startOverlay.hidden = true;
    startGame();
  });

  el.againBtn.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    startGame();
  });

  // 결과 화면의 '다른 놀이' 단추는 2026-12-09 뺐습니다 (다른 수업으로 가는 것처럼 읽혀서) — 남은 페이지가 있어도 안 깨지게.
  if (el.endModes) el.endModes.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    el.startOverlay.hidden = false;
    resetBoard();
  });

  el.labelToggle.addEventListener('click', function () {
    state.showLabel = !state.showLabel;
    saveValue('daniland.showLabel', state.showLabel ? '1' : '0');
    syncLabelToggle();
    Array.prototype.forEach.call(el.cards.children, function (card) {
      var w = card.querySelector('.word');
      if (w && !card.classList.contains('correct')) {
        w.textContent = state.showLabel ? (card.dataset.word || '') : '';
      }
    });
  });

  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: cardLang(), sample: sampleWord });
  });

  // PC에서는 1~8 숫자키로도 고를 수 있어요.
  document.addEventListener('keydown', function (e) {
    if (!el.startOverlay.hidden || !el.endOverlay.hidden || VoicePicker.isOpen()) return;
    if (learnBox) { if (e.key === 'ArrowRight') turnCard(1); if (e.key === 'ArrowLeft') turnCard(-1); return; }
    var n = parseInt(e.key, 10);
    if (!n || n < 1 || n > 8) return;
    var card = el.cards.children[n - 1];
    if (card) card.click();
  });

  /* ---------- 시작 화면 구성 ---------- */

  // 이 수업에서 할 수 있는 놀이들
  // js/data.js 에 modes 를 적었으면 그대로, 안 적었으면 그림 유무를 보고 정합니다.
  function lessonModes() {
    var want = (lesson.modes || []).slice();

    if (!want || !want.length) {
      var hasArt = (lesson.items || []).some(function (it) { return !!it.emoji; });
      // 짝 맞추기('memory')는 2026-12-09 사용자가 뺐습니다 — 긴 낱말이 카드에서 잘리고 작아져서.
      // 놀이 과목에 따로 기억력 게임을 만들 예정이라, 코드는 남겨 두고 수업에서만 안 씁니다.
      want = hasArt ? ['listen', 'word'] : ['sound', 'order'];
    }

    // 낱말 쓰기는 영어·한글 낱말 수업에서 태블릿 이상(가로 700px)일 때만 — 폰은 칸이 손가락보다 작아집니다.
    // 띄어 쓰는 낱말(police officer)은 못 쓰므로, 쓸 낱말이 셋은 있어야 붙입니다. 쓰기 화면은 write.html
    // (한글은 2026-12-09 글자 쓰기의 '낱말' 묶음을 옮겨 옴 — 획이 없는 자모가 든 낱말은 write.js 가 거릅니다).
    var writeRe = isEnglishLesson ? /^[A-Za-z]+$/ : (storyLook && lesson.subject === '한글') ? /^[가-힣]+$/ : null;
    if (writeRe && window.matchMedia && matchMedia('(min-width: 700px)').matches &&
        (lesson.items || []).filter(function (it) { return writeRe.test(it.word || ''); }).length >= 3) {
      want.push('write');
    }

    if (isEnglishLesson && (lesson.items || []).length) want.push('learn');   // 맨 앞에 (MODES 차례)

    var out = MODES.filter(function (m) { return want.indexOf(m.id) >= 0; });
    return out.length ? out : MODES.slice(0, 3);
  }

  function pickMode(id) {
    var usable = lessonModes();
    for (var i = 0; i < usable.length; i++) if (usable[i].id === id) return id;
    return usable[0].id;
  }

  function modeDef(id) {
    for (var i = 0; i < MODES.length; i++) if (MODES[i].id === id) return MODES[i];
    return MODES[0];
  }

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    var usable = lessonModes();
    // 놀이가 하나뿐이면 고를 것이 없으므로 줄과 안내글을 함께 감춥니다.
    el.modeRow.hidden = (usable.length < 2);
    el.modeHint.hidden = el.modeRow.hidden;

    usable.forEach(function (m) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + (m.id === state.mode ? ' on' : '');
      // 한글 수업의 '글자 찾기' 는 A 대신 '가' 카드 그림
      var modeArt = (lesson.subject === '한글' && m.id === 'word') ? 'art/korean/mode-word.webp' : m.art;
      var modeIcon = storyLook && modeArt
        ? '<img class="mode-art" src="' + modeArt + '" alt="">'
        : '<span class="mi" aria-hidden="true">' + m.icon + '</span>';
      b.innerHTML = modeIcon + '<span class="mn">' + m.name + '</span>';
      b.addEventListener('click', function () {
        state.mode = m.id;
        saveValue('daniland.mode', m.id);
        Array.prototype.forEach.call(el.modeRow.children, function (x) {
          x.classList.toggle('on', x === b);
        });
        buildLevelRow();
      });
      el.modeRow.appendChild(b);
    });
  }

  function buildLevelRow() {
    var def = modeDef(state.mode);
    el.levelHint.textContent = def.levelLabel;
    el.levelRow.innerHTML = '';

    // 낱말 쓰기처럼 단계가 없는 놀이는 단계 줄을 감춥니다. 듣고 찾기·글자 찾기도 늘 넷 중 하나라 감춤.
    var noLevels = !def.levels.length;
    el.levelRow.hidden = el.levelHint.hidden = noLevels;
    if (noLevels) return;

    def.levels.forEach(function (lv) {
      var b = document.createElement('button');
      b.className = 'level-btn' + (state.level[state.mode] === lv.value ? ' on' : '');
      b.innerHTML = lv.text;
      b.addEventListener('click', function () {
        state.level[state.mode] = lv.value;
        Array.prototype.forEach.call(el.levelRow.children, function (x) {
          x.classList.toggle('on', x === b);
        });
      });
      el.levelRow.appendChild(b);
    });
  }

  /* ---------- 게임 시작 ---------- */

  function resetBoard() {
    clearTimeout(state.repeatTimer);
    if (window.TTS) TTS.cancel();
    el.cards.innerHTML = '';
    el.stage.innerHTML = '';
    el.cards.className = 'cards';
    el.cards.style.gridTemplateColumns = '';
    el.cards.style.justifyContent = '';
    el.cards.style.gap = '';
    el.cards.style.removeProperty('--card');
    if (learnBox) { learnBox.remove(); learnBox = null; }
    document.body.classList.remove('learning');
    state.locked = false;
  }

  function startGame() {
    resetBoard();
    state.stars = 0;
    updateScore();

    // 글자 찾기와 짝 맞추기는 그림 옆에 글자가 늘 보이므로 토글이 필요 없습니다.
    el.labelToggle.hidden = (state.mode !== 'listen');

    if (state.mode === 'learn') startLearn();
    else if (state.mode === 'memory') startMemory();
    else if (state.mode === 'order') startOrder();
    else startQuiz();
  }

  /* =======================================================================
   * 낱말 배우기 — 카드 한 장에 그림 · 영어 · 우리말 뜻. 영어 → 뜻 → 영어 차례로 읽어 주고,
   * 카드를 누르면 다시 듣기, 양옆 화살표나 손가락으로 밀어서 넘깁니다. 저절로 넘어가지 않습니다(아이 빠르기대로).
   * ===================================================================== */

  function startLearn() {
    state.queue = (lesson.items || []).slice();
    state.round = 0;
    document.body.classList.add('learning');
    learnBox = document.createElement('div');
    learnBox.className = 'learn';
    learnBox.innerHTML =
      '<button class="learn-nav" data-go="-1" aria-label="앞 낱말"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<button class="learn-card" data-speak aria-label="다시 듣기"><span class="learn-art"></span><span class="learn-en"></span><span class="learn-ko"></span>' +
      '<img class="learn-speak" src="art/ui/chip-speak.webp" alt=""></button>' +
      '<button class="learn-nav" data-go="1" aria-label="다음 낱말"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
    el.cards.parentNode.insertBefore(learnBox, el.cards);

    var card = learnBox.querySelector('.learn-card'), x0 = null, swiped = false;
    Array.prototype.forEach.call(learnBox.querySelectorAll('.learn-nav'), function (b) {
      b.addEventListener('click', function () { if (window.SFX) SFX.tap(); turnCard(Number(b.dataset.go)); });
    });
    card.addEventListener('click', function () { if (!swiped) readCard(); swiped = false; });
    card.addEventListener('pointerdown', function (e) { x0 = e.clientX; swiped = false; });
    card.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var d = e.clientX - x0; x0 = null;
      if (Math.abs(d) > 45) { swiped = true; turnCard(d < 0 ? 1 : -1); }
    });
    showCard(0);
  }

  function turnCard(d) {
    var n = state.round + d;
    if (n < 0) return;
    if (n >= state.queue.length) return finishLearn();
    state.round = n;
    showCard(d);
  }

  function showCard(d) {
    var item = state.queue[state.round], card = learnBox.querySelector('.learn-card');
    var art = learnBox.querySelector('.learn-art'), noArt = !(item.emoji || item.src) && lesson.id !== 'en-colors';
    art.className = 'learn-art'; art.hidden = noArt;
    if (!noArt) StudyArt.render(art, item, lesson.id);
    card.classList.toggle('no-art', noArt);
    var en = learnBox.querySelector('.learn-en');
    en.textContent = item.word;
    en.classList.toggle('long', item.word.length > 11);
    learnBox.querySelector('.learn-ko').textContent = item.ko || '';
    learnBox.querySelector('[data-go="-1"]').style.visibility = state.round ? '' : 'hidden';
    card.classList.remove('from-left', 'from-right');
    void card.offsetWidth;
    if (d) card.classList.add(d > 0 ? 'from-right' : 'from-left');
    updateBar(state.round + 1, state.queue.length);
    el.questLabel.textContent = (state.round + 1) + ' / ' + state.queue.length;
    clearTimeout(state.repeatTimer);
    state.repeatTimer = setTimeout(readCard, 300);
  }

  // 영어 → 우리말 뜻 → 영어. 넘기면 앞 카드의 읽기는 거기서 끊김
  function readCard() {
    if (!learnBox || !canSpeak) return;
    clearTimeout(state.repeatTimer);
    var item = state.queue[state.round], at = learnRead = learnRead + 1;
    function live() { return learnBox && at === learnRead && state.queue[state.round] === item; }
    var lang = lesson.lang || 'en-US';
    TTS.speak(item.word, lang, { wait: false, onend: function () {
      if (!live() || !item.ko) return;
      TTS.speak(item.ko, 'ko-KR', { wait: false, onend: function () {
        if (!live()) return;
        state.repeatTimer = setTimeout(function () { if (live()) TTS.speak(item.word, lang, { wait: false }); }, 250);
      } });
    } });
  }

  // 다 봄 — 점수·별 없이 칭찬만
  function finishLearn() {
    learnRead++;
    clearTimeout(state.repeatTimer);
    if (window.TTS) TTS.cancel();
    el.endStars.textContent = '';
    el.endTitle.textContent = PRAISE[UI.randInt(0, 3)];
    el.endText.textContent = '';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  /* =======================================================================
   * 듣고 찾기 / 글자 찾기
   * ===================================================================== */

  function startQuiz() {
    var items = shuffle((lesson.items || []).slice());
    state.queue = items.slice(0, Math.min(ROUNDS_MAX, items.length));
    state.round = 0;
    buildQuizStage();
    nextRound();
  }

  // 글자 카드(가로로 넓적한 카드)로 고르는 놀이인지
  function isWordCards() {
    return state.mode === 'word' || state.mode === 'sound';
  }

  /* word 자리에 영어(word) 대신 우리말(ko)을 쓰는 수업인지 (data.js 의 wordKo).
   * 국기 수업이 이것을 씁니다 — 나라 이름을 우리말로 익히는 게 목적이라
   * 놀이 세 가지 모두 우리말로 보여 주고 우리말로 읽어 줍니다.
   * items 의 영어 이름(word)은 데이터에 남아 있고 화면에만 안 나옵니다. */
  function koCards() {
    return lesson.wordKo === true;
  }

  function cardText(item) {
    return koCards() ? (item.ko || item.word) : item.word;
  }

  function cardLang() {
    return koCards() ? 'ko-KR' : (lesson.lang || 'en-US');
  }

  function buildQuizStage() {
    el.stage.innerHTML = '';

    if (state.mode === 'word') {
      var art = document.createElement('div');
      art.className = 'big-art';
      art.id = 'bigArt';
      el.stage.appendChild(art);
    }

    if (!canSpeak) return;
    var btn = document.createElement('button');
    btn.className = 'speak-btn' + (state.mode === 'word' ? ' small' : '');
    btn.id = 'speakBtn';
    speakLabel(btn, state.mode === 'word' ? '들어보기' : '다시 듣기');
    btn.addEventListener('click', speakTarget);
    el.stage.appendChild(btn);
  }

  // 소리 단추 — 🔊 이모지 대신 스피커 그림 (2026-12-09). data-speak 는 '우리말 스스로 읽기' 중에도 소리 나게 (tts.js)
  function speakLabel(btn, text) {
    btn.setAttribute('data-speak', '');
    btn.innerHTML = '<img class="chip-icon" src="art/ui/chip-speak.webp" alt="">';
    // 글자 없이 스피커만 (2026-12-10 디자인 가이드) — 이름은 화면 읽기 프로그램에만
    btn.setAttribute('aria-label', text);
    btn.title = text;
  }

  function nextRound() {
    if (state.round >= state.queue.length) return finishQuiz();

    state.target = state.queue[state.round];
    state.locked = false;
    state.firstTry = true;
    clearTimeout(state.repeatTimer);

    if (state.mode === 'word') {
      var big = document.getElementById('bigArt');
      if (big) {
        big.className = 'big-art ' + sizeClass(state.target.emoji);
        if (useArt) StudyArt.render(big, state.target, lesson.id);
        else big.textContent = state.target.emoji;
      }
    }

    renderChoices(buildChoices(state.target));
    updateBar(state.round, state.queue.length);
    el.questLabel.textContent = questTitle() + '  (' + (state.round + 1) + '/' + state.queue.length + ')';

    if (canSpeak && !readsAlone()) state.repeatTimer = setTimeout(speakTarget, 350);
  }

  function questTitle() {
    if (state.mode === 'word') return '그림에 맞는 글자를 눌러요';
    if (!canSpeak) return '🔎 ' + cardText(state.target) + ' · ' +
      (state.mode === 'sound' ? '같은 단어를 눌러요' : '맞는 그림을 눌러요');
    // 우리말 스스로 읽기 — 낱말이 소리 대신 글자(자막)로 나옵니다 (js/tts.js)
    if (window.TTS && TTS.isQuiet && TTS.isQuiet() && /^ko/i.test(cardLang())) return state.mode === 'sound' ? '잘 읽고 단어를 눌러요' : '잘 읽고 그림을 눌러요';
    if (state.mode === 'sound') return '잘 듣고 단어를 눌러요';
    return '잘 듣고 그림을 눌러요';
  }

  // 정답 1개 + 나머지 보기들
  function buildChoices(target) {
    var others = (lesson.items || []).filter(function (it) { return it !== target; });
    var count = 4;   // 단계 없이 늘 넷 중 하나 (한글 2026-12-09, 모든 수업 2026-12-27 사용자)
    var picked = shuffle(others).slice(0, Math.max(0, count - 1));
    return shuffle([target].concat(picked));
  }

  function renderChoices(choices) {
    el.cards.innerHTML = '';
    el.cards.className = 'cards';

    choices.forEach(function (item) {
      var card = document.createElement('button');
      card.className = 'choice' + (isWordCards() ? ' word-card' : '');
      card.dataset.word = cardText(item);

      if (isWordCards()) {
        var t = document.createElement('div');
        t.className = 'text';
        t.textContent = cardText(item);
        setWordLength(t, cardText(item));
        card.appendChild(t);
      } else {
        var art = document.createElement('div');
        art.className = 'art ' + sizeClass(item.emoji);
        if (useArt) StudyArt.render(art, item, lesson.id);
        else art.textContent = item.emoji;

        var word = document.createElement('div');
        word.className = 'word';
        word.textContent = state.showLabel ? cardText(item) : '';
        setWordLength(word, cardText(item));

        card.appendChild(art);
        card.appendChild(word);
      }

      card.addEventListener('click', function () { chooseQuiz(card, item); });
      el.cards.appendChild(card);
    });

    fitBoard();
  }

  function chooseQuiz(card, item) {
    if (state.locked || card.classList.contains('dim')) return;

    if (item === state.target) {
      state.locked = true;
      clearTimeout(state.repeatTimer);
      if (window.SFX) SFX.correct();

      card.classList.add('correct');
      addMark(card, '⭕');
      confettiAt(card);

      if (isWordCards()) {
        // 맞힌 글자를 한 번 더 읽어 줍니다.
        setTimeout(function () { speakTarget(); }, 250);
      } else {
        var label = koCards()
          ? cardText(item)
          : item.word + (item.ko && item.ko !== item.word ? ' · ' + item.ko : '');
        var wordEl = card.querySelector('.word');
        wordEl.textContent = label;
        setWordLength(wordEl, label);   // 길어진 만큼 글자를 다시 줄입니다
      }

      if (state.firstTry) { state.stars += 1; updateScore(); }

      // 맞히는 즉시 막대를 채웁니다. (다음 문제로 넘어갈 때까지 기다리면
      // 마지막 문제에서는 결과 화면이 덮어버려 다 찬 모습을 못 봅니다)
      updateBar(state.round + 1, state.queue.length);

      setTimeout(function () {
        state.round += 1;
        nextRound();
      }, 1300);

    } else {
      state.firstTry = false;
      if (window.SFX) SFX.wrong();
      card.classList.add('wrong');
      setTimeout(function () {
        card.classList.remove('wrong');
        card.classList.add('dim');
      }, 400);
      // 한 번 더 들려주고 다시 고르게 합니다.
      // 연달아 틀려도 마지막 한 번만 들려줍니다. (소리가 겹치지 않게)
      clearTimeout(state.repeatTimer);
      if (!readsAlone()) state.repeatTimer = setTimeout(speakTarget, 700);
    }
  }

  function finishQuiz() {
    var total = state.queue.length;
    updateBar(total, total);
    showResult(state.stars, total, total + '개 중에 ' + state.stars + '개를 한 번에 맞혔어요!');
  }

  /* =======================================================================
   * 순서 맞추기
   *
   * 요일처럼 차례가 있는 말을 순서대로 눌러 한 줄로 완성합니다.
   * 어떤 카드를 눌러도 그 단어를 읽어 주기 때문에, 눌러 보며 익힐 수 있습니다.
   * ===================================================================== */

  function startOrder() {
    var items = lesson.items || [];
    var want = Math.min(state.level.order || 5, items.length);

    // 차례는 js/data.js 에 적힌 순서가 정답입니다. 다만 늘 첫 번째 말부터
    // 시작하면 지루하므로, 시작하는 자리를 매번 바꿉니다.
    //   cycle: true  — 요일·달처럼 돌고 도는 차례. 끝을 지나면 처음으로 이어집니다
    //   (없으면)     — 이어지는 한 토막만 잘라 씁니다 (1,2,3… 처럼 되돌아가지 않는 말)
    var from = lesson.cycle
      ? UI.randInt(0, items.length - 1)
      : UI.randInt(0, Math.max(0, items.length - want));

    state.seq = [];
    for (var i = 0; i < want; i++) state.seq.push(items[(from + i) % items.length]);
    state.step = 0;
    state.stepClean = true;
    state.mistakes = 0;
    state.locked = false;

    buildOrderStage();
    el.questLabel.textContent = "차례대로 놓아요  (0/" + want + ")";
    updateBar(0, want);

    el.cards.innerHTML = "";
    el.cards.className = "cards order-board";

    shuffle(state.seq.slice()).forEach(function (item) {
      var card = document.createElement("button");
      card.className = "choice word-card";
      card.dataset.word = item.word;

      var t = document.createElement("div");
      t.className = "text";
      t.textContent = item.word;
      setWordLength(t, item.word);
      card.appendChild(t);

      card.addEventListener("click", function () { chooseOrder(card, item); });
      el.cards.appendChild(card);
    });

    fitBoard();
    setTimeout(speakNext, 400);   // 첫 순서를 들려주고 시작합니다
  }

  function buildOrderStage() {
    el.stage.innerHTML = "";

    var line = document.createElement("div");
    line.className = "seq";
    line.id = "seqLine";
    el.stage.appendChild(line);

    var btn = document.createElement("button");
    btn.className = "speak-btn small";
    btn.id = "speakBtn";
    speakLabel(btn, '다음은?');
    btn.addEventListener("click", speakNext);
    el.stage.appendChild(btn);

    renderSeq();
  }

  // 지금까지 놓은 차례를 보여 줍니다. (아직 안 놓은 자리는 밑줄)
  function renderSeq() {
    var line = document.getElementById("seqLine");
    if (!line) return;
    line.innerHTML = "";

    state.seq.forEach(function (item, i) {
      var box = document.createElement("span");
      if (i < state.step) {
        box.textContent = item.word;
      } else {
        box.className = "blank" + (i === state.step ? " now" : "");
        box.textContent = (i === state.step) ? "?" : "";
      }
      line.appendChild(box);
    });
  }

  function chooseOrder(card, item) {
    if (state.locked || card.classList.contains("done")) return;

    // 어떤 카드든 누르면 읽어 줍니다. (눌러 보며 단어를 익히라고)
    speakWord(item.word, card);

    if (item === state.seq[state.step]) {
      if (window.SFX) SFX.correct();
      card.classList.add("correct", "done");
      addMark(card, "⭕");

      if (state.stepClean) { state.stars += 1; updateScore(); }
      state.step += 1;
      state.stepClean = true;

      renderSeq();
      updateBar(state.step, state.seq.length);
      el.questLabel.textContent =
        "차례대로 놓아요  (" + state.step + "/" + state.seq.length + ")";

      if (state.step >= state.seq.length) {
        state.locked = true;
        confettiAt(card);
        setTimeout(finishOrder, 1100);
      }

    } else {
      state.stepClean = false;
      state.mistakes += 1;
      if (window.SFX) SFX.wrong();
      card.classList.add("wrong");
      setTimeout(function () { card.classList.remove("wrong"); }, 400);

      // 눌러 본 단어를 읽어 준 다음, 지금 찾아야 할 순서를 다시 들려줍니다.
      clearTimeout(state.repeatTimer);
      state.repeatTimer = setTimeout(speakNext, 1400);
    }
  }

  // 지금 놓아야 할 차례를 읽어 줍니다.
  function speakNext() {
    var item = state.seq[state.step];
    if (item) speakWord(item.word, document.getElementById("speakBtn"));
  }

  function finishOrder() {
    var total = state.seq.length;
    var msg = total + "개를 순서대로 다 놓았어요!" +
      (state.mistakes ? " (다시 고르기 " + state.mistakes + "번)" : " 한 번도 안 틀렸어요!");
    showResult(state.stars, total, msg);
  }

  /* =======================================================================
   * 짝 맞추기
   * ===================================================================== */

  function startMemory() {
    var want = state.level.memory || 5;
    state.pairs = Math.min(want, (lesson.items || []).length);
    state.matched = 0;
    state.mistakes = 0;
    state.flipped = [];
    state.locked = false;

    var picked = shuffle((lesson.items || []).slice()).slice(0, state.pairs);
    state.deck = shuffle(picked.concat(picked));

    el.stage.innerHTML = '<div class="hint">카드를 눌러 같은 그림 두 장을 찾아요</div>';
    el.questLabel.textContent = '짝을 맞춰요  (0/' + state.pairs + ')';
    updateBar(0, state.pairs);

    el.cards.innerHTML = '';
    el.cards.className = 'cards mem-board';

    state.deck.forEach(function (item) {
      var card = document.createElement('button');
      card.className = 'choice mem';

      var back = document.createElement('div');
      back.className = 'back';
      back.textContent = '🐾';

      var front = document.createElement('div');
      front.className = 'front';

      var art = document.createElement('div');
      art.className = 'art ' + sizeClass(item.emoji);
      if (useArt) StudyArt.render(art, item, lesson.id);
      else art.textContent = item.emoji;

      var word = document.createElement('div');
      word.className = 'word';
      word.textContent = cardText(item);
      setWordLength(word, cardText(item));

      front.appendChild(art);
      front.appendChild(word);
      card.appendChild(back);
      card.appendChild(front);

      card.addEventListener('click', function () { flipCard(card, item); });
      el.cards.appendChild(card);
    });

    fitBoard();
  }

  /* ---------- 카드 판 크기 맞추기 ----------
   * 어떤 놀이든 카드가 스크롤 없이 한 화면에 들어오도록
   * 열 수와 카드 크기를 화면에 맞춰 정합니다.
   * -------------------------------------------------------------------- */

  var GAP = 10;
  var CARD_MIN = 64;    // 이보다 작으면 아이가 누르기 어려워요
  var CARD_MAX = 240;   // 이보다 크면 화면이 휑해 보여요

  function fitBoard() {
    var count = el.cards.children.length;
    if (!count) return;

    var ratio = isWordCards() ? 2 : 1;   // 글자 카드는 가로로 넓적합니다
    var availW = el.cards.clientWidth;
    if (!availW) return;

    // 카드 아래로 얼마나 남는지 정확히 잽니다.
    // (도구 줄의 바깥 여백과 화면 맨 아래 여백까지 빼야 스크롤이 안 생깁니다)
    var top = el.cards.getBoundingClientRect().top;
    var wrapEl = document.querySelector('.wrap');
    var bottomPad = wrapEl ? px(getComputedStyle(wrapEl).paddingBottom) : 0;
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var availH = screenH - top - outerHeight(document.querySelector('.tools')) - bottomPad - 6;

    // 열 수를 바꿔 보며 카드가 가장 커지는 배치를 고릅니다.
    var best = { w: 0, cols: 1 };
    var tidy = { w: 0, cols: 1 };   // 줄이 고르게 채워지는(딱 나누어떨어지는) 배치

    for (var cols = 1; cols <= 6; cols++) {
      if (cols > count) break;
      var rows = Math.ceil(count / cols);
      var cw = (availW - GAP * (cols - 1)) / cols;
      var ch = (availH - GAP * (rows - 1)) / rows;
      var w = Math.min(cw, ch * ratio);        // 세로에 맞춰 가로도 줄입니다

      if (w > best.w) best = { w: w, cols: cols };
      if (count % cols === 0 && w > tidy.w) tidy = { w: w, cols: cols };
    }

    // 카드가 크게 줄지 않는다면, 마지막 줄이 비지 않는 쪽이 보기 좋습니다.
    if (tidy.w >= best.w * 0.75) best = tidy;

    var card = Math.min(CARD_MAX * ratio, Math.max(CARD_MIN, Math.floor(best.w)));
    el.cards.style.gridTemplateColumns = 'repeat(' + best.cols + ', ' + card + 'px)';
    el.cards.style.justifyContent = 'center';
    el.cards.style.gap = GAP + 'px';   // 위 계산과 실제 간격이 같아야 스크롤이 안 생깁니다
    el.cards.style.setProperty('--card', card + 'px');
  }

  // 바깥 여백까지 포함한 높이
  function outerHeight(node) {
    if (!node || !node.offsetHeight) return 0;
    var cs = getComputedStyle(node);
    return node.offsetHeight + px(cs.marginTop) + px(cs.marginBottom);
  }

  function px(value) {
    var n = parseFloat(value);
    return isNaN(n) ? 0 : n;
  }

  window.addEventListener('resize', function () {
    if (el.cards.children.length) fitBoard();
  });

  function flipCard(card, item) {
    if (state.locked) return;
    if (card.classList.contains('flipped') || card.classList.contains('done')) return;

    // 뒤집는 동안에는 아무 말도 하지 않습니다. 짝을 맞췄을 때만 읽어 줍니다.
    card.classList.add('flipped');
    if (window.SFX) SFX.tap();

    state.flipped.push({ card: card, item: item });
    if (state.flipped.length < 2) return;

    var a = state.flipped[0];
    var b = state.flipped[1];
    state.flipped = [];
    state.locked = true;

    if (a.item === b.item) {
      setTimeout(function () {
        [a, b].forEach(function (x) {
          x.card.classList.add('done', 'correct');
          addMark(x.card, '⭕');
        });
        if (window.SFX) SFX.correct();
        confettiAt(b.card);

        // 짝을 맞췄을 때만 단어를 읽어 줍니다.
        if (window.TTS && TTS.supported) TTS.speak(cardText(a.item), cardLang());

        state.matched += 1;
        state.stars = state.matched;   // 진행 중에는 찾은 짝 수를 보여 줍니다.
        updateScore();
        updateBar(state.matched, state.pairs);
        el.questLabel.textContent = '짝을 맞춰요  (' + state.matched + '/' + state.pairs + ')';

        state.locked = false;
        if (state.matched >= state.pairs) setTimeout(finishMemory, 800);
      }, 450);

    } else {
      state.mistakes += 1;
      if (window.TTS) TTS.cancel();   // 아직 안 끝난 소리가 뒤늦게 나오지 않게
      setTimeout(function () {
        if (window.SFX) SFX.wrong();
        [a, b].forEach(function (x) { x.card.classList.add('wrong'); });
      }, 450);
      setTimeout(function () {
        [a, b].forEach(function (x) {
          x.card.classList.remove('wrong', 'flipped');
        });
        state.locked = false;
      }, 1100);
    }
  }

  function finishMemory() {
    var stars = Math.max(0, state.pairs - Math.floor(state.mistakes / 2));
    var msg = state.pairs + '짝을 모두 찾았어요!' +
      (state.mistakes ? ' (다시 뒤집기 ' + state.mistakes + '번)' : ' 한 번도 안 틀렸어요!');
    showResult(stars, state.pairs, msg);
  }

  /* ---------- 결과 ---------- */

  function showResult(stars, total, text) {
    state.stars = stars;
    updateScore();
    saveBest(lesson.id, state.mode, stars, total);

    el.endStars.textContent = starLine(stars, total);
    el.endTitle.textContent = (stars === total)
      ? PRAISE[Math.floor(Math.random() * PRAISE.length)]
      : '잘했어요!';
    el.endText.textContent = text;
    el.endOverlay.hidden = false;

    if (window.SFX) SFX.finish();
  }

  /* ---------- 소리 ---------- */

  // 단어 하나를 읽어 줍니다. (버튼을 주면 말하는 동안 표시가 켜집니다)
  function speakWord(word, btn) {
    if (!word || !window.TTS || !TTS.supported) return;
    if (btn) btn.classList.add("speaking");

    TTS.speak(word, lesson.lang || "en-US", {
      onend: function () { if (btn) btn.classList.remove("speaking"); },
      wait: false   // 끝나고 넘어갈 것이 없음 — 우리말을 끈 동안 '화면을 눌러요' 를 띄우지 않게
    });
    setTimeout(function () { if (btn) btn.classList.remove("speaking"); }, 2500);
  }

  // 한글 '글자 찾기' 는 그림을 보고 글자를 스스로 읽는 놀이 — 먼저 읽어 주면 답을 알려 주는 셈이라
  // 문제를 낼 때·틀렸을 때 저절로 읽지 않습니다 (2026-12-09 사용자). '들어보기' 를 누르면 그때만 읽고, 맞히면 읽어 줍니다.
  function readsAlone() {
    return state.mode === 'word' && /^ko/i.test(cardLang());
  }

  function speakTarget() {
    if (!state.target || !window.TTS || !TTS.supported) return;
    var btn = document.getElementById('speakBtn');
    if (btn) btn.classList.add('speaking');

    TTS.speak(cardText(state.target), cardLang(), {
      onend: function () { if (btn) btn.classList.remove('speaking'); },
      wait: false,
      caption: true   // 우리말을 끈 동안 찾을 낱말 — 카드 이름표에 같은 글이 있어도 자막으로 꼭 보여 줌
    });
    // 혹시 끝 신호가 오지 않는 브라우저를 위한 안전장치
    setTimeout(function () { if (btn) btn.classList.remove('speaking'); }, 2500);
  }

  function sampleWord() {
    if (state.target) return cardText(state.target);
    var items = lesson.items || [];
    return items.length ? cardText(items[0]) : 'hello';
  }

  /* ---------- 화면 갱신 ---------- */

  function updateScore() { el.score.textContent = '⭐ ' + state.stars; }

  function updateBar(done, total) {
    el.bar.style.width = Math.round((done / (total || 1)) * 100) + '%';
  }

  function syncLabelToggle() {
    el.labelToggle.classList.toggle('on', state.showLabel);
    el.labelToggle.textContent = state.showLabel ? '글자 숨기기' : '글자 보기';
  }

  /* ---------- 도우미 (여러 페이지가 함께 쓰는 것은 js/ui.js 에 있습니다) ---------- */

  function addMark(card, text) { UI.addMark(card, text); }
  function confettiAt(card) { UI.confettiAt(card); }
  function starLine(stars, total) { return UI.starLine(stars, total); }
  function sizeClass(emoji) { return UI.sizeClass(emoji); }

  // 글자 수를 카드에 알려 줍니다.
  // css/style.css 가 이 값으로 긴 단어(police station)의 글자를 줄여 잘리지 않게 합니다.
  /* 글자 크기를 줄일 때 쓰는 '길이'.
   * 한글·한자·가나는 알파벳보다 두 배 넓으므로 두 칸으로 셉니다.
   * 그래야 'strawberry' 와 '보스니아 헤르체고비나' 가 같은 칸에 맞습니다. */
  function setWordLength(node, text) {
    var n = 0;
    var chars = Array.from(String(text || ''));

    for (var i = 0; i < chars.length; i++) {
      var cp = chars[i].codePointAt(0);
      var wide = (cp >= 0x1100 && cp <= 0x11FF) ||   // 한글 자모
                 (cp >= 0x3000 && cp <= 0x30FF) ||   // 문장부호·가나
                 (cp >= 0x3130 && cp <= 0x318F) ||   // 호환 한글 자모
                 (cp >= 0x4E00 && cp <= 0x9FFF) ||   // 한자
                 (cp >= 0xAC00 && cp <= 0xD7A3);     // 한글 음절
      n += wide ? 2 : 1;
    }
    node.style.setProperty('--len', String(n));
  }
  function shuffle(arr) { return UI.shuffle(arr); }
  function getParam(name) { return UI.getParam(name); }

  function findLesson(id) {
    var list = window.LESSONS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  // ← 는 방금 지나온 과목 페이지로 돌아갑니다 (거기서 한 번 더 누르면 홈).
  function bindHome() {
    var back = (lesson && window.Catalog) ? Catalog.href(lesson.subject, lesson.group) : 'index.html';

    go(el.backBtn, back);
    go(el.startHome, back);
    go(el.endHome, back);
    go(document.getElementById('endTop'), 'index.html');   // 결과 화면 '처음으로' — 홈

    function go(btn, href) {
      if (!btn) return;
      btn.addEventListener('click', function () {
        if (window.TTS) TTS.cancel();
        window.location.href = href;
      });
    }
  }

  function loadValue(key) { return UI.loadValue(key); }
  function saveValue(key, value) { UI.saveValue(key, value); }
  function loadFlag(key) { return UI.loadValue(key) === '1'; }

  function saveBest(lessonId, mode, stars, total) {
    UI.saveBest('daniland.best.' + lessonId + '.' + mode, stars, total);
  }
})();
