/* =========================================================================
 * 다니랜드 - 할머니 섬 여행 (영어: Grandma's Island)
 *
 * 다니가 집 앞 → 기차역 → 부두 → 할머니 섬, 그리고 하늘로 집까지 여행합니다. 장소마다 앞에 놓인 땅(찻길·철길·바다)이 다르니
 * 어떤 탈것을 타야 하는지는 그림을 보면 알 수 있습니다 — 찍는 놀이가 아닙니다.
 * 고르면 그 탈것이 들어와 다니가 폴짝 타고, 달리는 풍경을 지나 다음 장소에 내려 걸어 들어옵니다 (장면은 js/journey.js, 2026-12-28 새로 만듦).
 *
 * 놀이 2가지 (시작 화면에서 고릅니다)
 *   ride : 탈것 여행   - "How do you get there?" 를 듣고 그 구간에 맞는 탈것을 고릅니다 (4문제)
 *   care : 다니 돌보기 - 탈것 여행에 더해, 여행 중 다니가 목마르고 졸리고 배고파집니다.
 *                        "Are you thirsty?" 를 골라 물어보면 다니가 "Yes, I am!" 하고,
 *                        "Have a drink." 를 골라 주면 다니가 낫습니다 (4 + 3×2 = 10문제)
 *
 * 문장은 수업에서 배운 그대로입니다:
 *   How do you get there? / We go by ___.
 *   Are you thirsty? / Yes, I am. / Have a drink.   (sleepy → Get some sleep, hungry → Have some food)
 *
 * ========================================================================= */

(function () {
  var LANG = 'en-US';
  var MAX_CARDS = 720;          // 보기 카드 줄의 최대 너비 (css 의 .trip-cards max-width 와 같은 값)
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '와, 다 맞혔어요!'];

  /* -------------------------------------------------------------------------
   * 탈것 — kind 가 어느 땅을 다니는지입니다 (road 길 · rail 철길 · sea 바다 · sky 하늘).
   * 문제마다 네 땅에서 하나씩 뽑아 보기 넉 장을 만드니, 아이는 '여긴 바다니까 배!' 하고
   * 땅을 보고 고르게 됩니다. 같은 땅의 탈것은 한 문제에 하나만 나옵니다.
   * ---------------------------------------------------------------------- */
  var VEHICLES = [
    { word: 'bus',        ko: '버스',     kind: 'road' },
    { word: 'car',        ko: '자동차',   kind: 'road' },
    { word: 'taxi',       ko: '택시',     kind: 'road' },
    { word: 'bike',       ko: '자전거',   kind: 'road' },
    { word: 'train',      ko: '기차',     kind: 'rail' },
    { word: 'boat',       ko: '보트',     kind: 'sea'  },
    { word: 'ship',       ko: '배',       kind: 'sea'  },
    { word: 'plane',      ko: '비행기',   kind: 'sky'  },
    { word: 'helicopter', ko: '헬리콥터', kind: 'sky'  }
  ];

  var KINDS = ['road', 'rail', 'sea', 'sky'];

  // 도착하는 곳의 이름 — "Let's go to ___." 에 씁니다
  var STOPS = {
    home:    'home',
    station: 'the train station',
    pier:    'the pier',
    island:  "Grandma's island"
  };

  /* -------------------------------------------------------------------------
   * 여행 구간 — 순서대로 갑니다.
   *   kind : 이 구간의 땅 (정답 탈것의 kind)   to : 도착하는 곳
   *   say  : 도착지 대신 들려줄 말 (집으로 갈 때)
   * ---------------------------------------------------------------------- */
  var LEGS = [
    { kind: 'road', to: 'station' },
    { kind: 'rail', to: 'pier' },
    { kind: 'sea',  to: 'island' },
    { kind: 'sky',  to: 'home', say: 'Time to go home!' }
  ];

  /* -------------------------------------------------------------------------
   * 다니 돌보기 — 여행 중 다니가 이렇게 됩니다.
   *   face·item : 카드 그림 (art/study)   pose·done : 다니의 모습 (js/journey.js)
   *   ask  : 아이가 골라서 물어보는 말        fix : 아이가 골라서 해 주는 말
   * ---------------------------------------------------------------------- */
  var NEEDS = [
    { id: 'thirsty', face: 'thirsty', ask: 'Are you thirsty?', askKo: '목말라?',  fix: 'Have a drink.',    fixKo: '마셔요',    item: 'juice', done: 'drink' },
    { id: 'sleepy',  face: 'sleepy',  ask: 'Are you sleepy?',  askKo: '졸려?',    fix: 'Get some sleep.',  fixKo: '자요',      item: 'bed',   done: 'sleep' },
    { id: 'hungry',  face: 'hungry',  ask: 'Are you hungry?',  askKo: '배고파?',  fix: 'Have some food.',  fixKo: '먹어요',    item: 'rice',  done: 'eat' }
  ];

  var ACTS = [
    { id: 'ride', name: '탈것 여행', art: 'art/english/transport.webp',   icon: '🚌', desc: '탈것을 골라요' },
    { id: 'care', name: '다니 돌보기', art: 'art/study/thirsty.webp', icon: '💛', desc: '다니를 돌봐 줘요' }
  ];

  var BEST_KEY = 'daniland.best.trip';       // 카드에 보여 줄 기록 (놀이 중 제일 잘한 것)
  var ACT_KEY = 'daniland.tripAct';          // 마지막에 고른 놀이

  var el = {
    map: document.getElementById('map'),
    cards: document.getElementById('cards'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    say: document.getElementById('say'),
    hint: document.getElementById('hint'),
    speakBtn: document.getElementById('speakBtn'),
    voiceBtn: document.getElementById('voiceBtn'),
    backBtn: document.getElementById('backBtn'),

    startOverlay: document.getElementById('startOverlay'),
    modeRow: document.getElementById('modeRow'),
    modeDesc: document.getElementById('modeDesc'),
    startBtn: document.getElementById('startBtn'),
    startHome: document.getElementById('startHome'),

    endOverlay: document.getElementById('endOverlay'),
    endTitle: document.getElementById('endTitle'),
    endStars: document.getElementById('endStars'),
    endText: document.getElementById('endText'),
    againBtn: document.getElementById('againBtn'),
    endModes: document.getElementById('endModes'),
    endHome: document.getElementById('endHome')
  };

  var state = {
    act: UI.loadValue(ACT_KEY) || 'ride',
    steps: [],                         // 이번 여행에서 할 일들 (차례대로)
    step: null,
    round: 0,                          // 몇 문제째인지
    total: 0,                          // 이번 판의 문제 수
    stars: 0,
    prompt: '',
    firstTry: true,
    locked: false
  };

  if (!findAct(state.act)) state.act = 'ride';

  var J = Journey.create(el.map);   // 장면 (js/journey.js)

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  buildModeRow();
  fitMap();

  el.startBtn.addEventListener('click', function () {
    if (window.TTS) TTS.unlock();
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    fitMap();
    startGame();
  });

  el.againBtn.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    startGame();
  });

  el.speakBtn.addEventListener('click', speakPrompt);

  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || 'How do you get there?'; } });
  });

  // 맨 위 ← 는 방금 지나온 과목 페이지로, 결과 화면의 🏠 만 홈으로 갑니다.
  bindGo(el.backBtn, backHref());
  bindGo(el.endHome, 'index.html');
  bindGo(el.startHome, backHref());
  bindGo(el.endModes, backHref());

  function bindGo(btn, href) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (window.TTS) TTS.cancel();
      window.location.href = href;
    });
  }

  // 이 페이지를 카드로 갖고 있는 과목·묶음을 data.js 에서 찾습니다.
  function backHref() {
    var pages = window.PAGES || [];

    for (var i = 0; i < pages.length; i++) {
      if ((pages[i].href || '').indexOf('trip.html') === 0 && pages[i].subject) {
        return Catalog.href(pages[i].subject, pages[i].group);
      }
    }
    return 'index.html';
  }

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  /* ---------- 시작 화면 ---------- */

  function buildModeRow() {
    el.modeRow.innerHTML = '';

    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + (a.id === state.act ? ' on' : '');
      b.innerHTML = '<span class="mi">' + (a.art ? '<img class="mode-art" src="' + a.art + '" alt="">' : a.icon) + '</span>' +
                    '<span class="mn">' + a.name + '</span>' +
                    '<span class="mb">' + bestText(a.id) + '</span>';

      b.addEventListener('click', function () {
        state.act = a.id;
        UI.saveValue(ACT_KEY, a.id);
        Array.prototype.forEach.call(el.modeRow.children, function (x) {
          x.classList.toggle('on', x === b);
        });
        showAct();
      });

      el.modeRow.appendChild(b);
    });

    showAct();
  }

  function bestText(act) {
    var best = UI.readBest('daniland.best.trip.' + act);
    return best ? '⭐ ' + best.stars + '/' + best.total : '';
  }

  function showAct() {
    var a = findAct(state.act);
    if (a) el.modeDesc.textContent = a.desc;
  }

  /* ---------- 장면 크기 맞추기 ----------
   * 장면 높이는 화면에서 문장·카드·도구 줄을 뺀 나머지입니다 (스크롤이 생기면 안 됩니다). */
  function fitMap() {
    var wrapEl = document.querySelector('.wrap');
    var toolsEl = document.querySelector('.tools');
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var top = el.map.getBoundingClientRect().top;
    var bottomPad = wrapEl ? px(getComputedStyle(wrapEl).paddingBottom) : 0;
    var toolsH = toolsEl ? toolsEl.offsetHeight + px(getComputedStyle(toolsEl).marginTop) : 0;
    var w = el.map.clientWidth;
    var availH = screenH - top - cardsReserve(w) - toolsH - bottomPad - 6;

    J.resize(Math.round(Math.max(170, Math.min(w * 0.95, availH))));
  }

  // 보기 카드가 차지할 세로 길이를 미리 뺍니다 — 문제마다 카드 모양이 달라도
  // 그림 크기가 들썩이지 않게, 이 놀이에서 제일 큰 경우로 잡습니다.
  function cardsReserve(availW) {
    var wide = Math.min(availW, MAX_CARDS);
    var gap = 10;
    var cols = wide >= 600 ? 4 : 2;
    var cardW = (wide - gap * (cols - 1)) / cols;
    var vehicles = (4 / cols) * Math.round(cardW * 2 / 3) + (4 / cols - 1) * gap;

    var h = vehicles;
    if (state.act === 'care') {
      var rows = wide >= 600 ? 1 : 3;
      h = Math.max(h, rows * 72 + (rows - 1) * gap);
    }
    return h + 20;   // .trip-cards 의 margin-top + 여유
  }

  function px(v) {
    var n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  }

  window.addEventListener('resize', fitMap);
  window.addEventListener('orientationchange', function () { setTimeout(fitMap, 200); });

  /* ---------- 여행 짜기 ----------
   * 한 판은 할 일의 차례입니다. 돌보기는 역에 내렸을 때 한 번, 할머니 댁에서 두 번 —
   * 세 가지(목마름·졸림·배고픔)가 한 판에 꼭 한 번씩, 순서는 매번 다르게 나옵니다. */
  function planTrip() {
    var steps = [];
    var needs = UI.shuffle(NEEDS.slice());
    var care = (state.act === 'care');

    steps.push({ type: 'walk', say: "Let's go to Grandma's island!" });
    steps.push({ type: 'leg', leg: LEGS[0] });
    steps.push({ type: 'leg', leg: LEGS[1] });
    if (care) pushCare(steps, needs[0]);
    steps.push({ type: 'leg', leg: LEGS[2] });
    steps.push({ type: 'greet' });
    if (care) { pushCare(steps, needs[1]); pushCare(steps, needs[2]); }
    steps.push({ type: 'leg', leg: LEGS[3] });
    steps.push({ type: 'end' });

    return steps;
  }

  function pushCare(steps, need) {
    steps.push({ type: 'ask', need: need });
    steps.push({ type: 'give', need: need });
  }

  function countQuestions(steps) {
    var n = 0;
    steps.forEach(function (s) { if (s.type === 'leg' || s.type === 'ask' || s.type === 'give') n++; });
    return n;
  }

  /* ---------- 놀이 진행 ---------- */

  function startGame() {
    state.steps = planTrip();
    state.total = countQuestions(state.steps);
    state.round = 0;
    state.stars = 0;
    state.locked = true;
    state.prompt = '';

    el.cards.innerHTML = '';
    updateScore();
    el.bar.style.width = '0%';

    J.place('home', { x: -0.15 }, nextStep);
  }

  function nextStep() {
    var s = state.steps.shift();
    state.step = s;
    if (!s) return;

    if (s.type === 'walk')  return doWalk(s);
    if (s.type === 'leg')   return askLeg(s);
    if (s.type === 'greet') return doGreet();
    if (s.type === 'ask')   return askNeed(s);
    if (s.type === 'give')  return askGive(s);
    if (s.type === 'end')   return finish();
  }

  // 문제가 나올 때마다 부릅니다.
  function beginQuestion(sayText, hintText) {
    state.firstTry = true;
    state.locked = false;
    state.prompt = sayText;
    el.say.textContent = sayText;
    el.hint.textContent = hintText + ' (' + (state.round + 1) + '/' + state.total + ')';
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    el.bar.style.width = Math.round((state.round / state.total) * 100) + '%';
    setTimeout(speakPrompt, 400);
  }

  // 맞혔을 때 — 별을 주고 막대를 채웁니다.
  function scoreQuestion() {
    if (state.firstTry) { state.stars += 1; updateScore(); }
    el.bar.style.width = Math.round(((state.round + 1) / state.total) * 100) + '%';
    state.round += 1;
  }

  function missed(card) {
    state.firstTry = false;
    if (window.SFX) SFX.wrong();
    card.classList.add('wrong');
    J.shake();
    setTimeout(function () {
      card.classList.remove('wrong');
      card.classList.add('dim');
      UI.addMark(card, '❌');
    }, 400);
  }

  /* 🚶 정류장까지는 걸어갑니다 (문제 없음) */
  function doWalk(s) {
    state.locked = true;
    el.cards.innerHTML = '';
    el.speakBtn.hidden = true;
    el.say.textContent = s.say;
    el.hint.textContent = '할머니 섬으로 떠나요!';
    speak(s.say);
    J.walk(Journey.STAND, function () { J.pose('wave'); J.wait(1.4, function () { J.pose('stand'); nextStep(); }); });
  }

  /* 🚌 구간 — 탈것 고르기 */
  function askLeg(s) {
    var leg = s.leg;
    var lead = leg.say || ("Let's go to " + STOPS[leg.to] + '.');

    el.cards.innerHTML = '';
    el.cards.className = 'cards trip-cards';

    var picks = pickVehicles();
    picks.forEach(function (v) {
      var b = document.createElement('button');
      b.className = 'choice';
      b.innerHTML = '<div class="art"><img src="art/study/' + v.word + '.webp" alt=""></div>' +
                    '<div class="word">' + v.word + '</div>';
      b.addEventListener('click', function () { chooseVehicle(b, v, leg); });
      el.cards.appendChild(b);
    });

    beginQuestion(lead + ' How do you get there?', '어떻게 갈까요?');
  }

  // 네 땅에서 하나씩 — 정답 땅의 탈것도 여럿 중 하나를 골라 매번 달라집니다.
  function pickVehicles() {
    var picks = KINDS.map(function (k) {
      var pool = VEHICLES.filter(function (v) { return v.kind === k; });
      return pool[Math.floor(Math.random() * pool.length)];
    });
    return UI.shuffle(picks);
  }

  function chooseVehicle(card, v, leg) {
    if (state.locked || card.classList.contains('dim')) return;

    if (v.kind !== leg.kind) {
      missed(card);
      setTimeout(speakPrompt, 700);
      return;
    }

    state.locked = true;
    if (window.SFX) SFX.correct();
    card.classList.add('correct');
    UI.addMark(card, '⭕');
    UI.confettiAt(card);
    scoreQuestion();

    var line = 'We go by ' + v.word + '!';
    el.say.textContent = line;
    el.hint.textContent = v.ko + '를 타고 가요';
    state.prompt = line;
    speak(line);

    // 들어와서 → 타고 → 떠나고 → 달리고 → 다음 장소에 걸어 들어옴
    J.arrive(v.word, function () {
      J.board(v.word === 'bike' ? 'on' : 'in', function () {
        J.leave(function () {
          J.travel(leg.kind, 3.4, function () {
            J.place(leg.to, { x: -0.15, gm: true }, function () {
              J.walk(Journey.STAND, function () { J.wait(0.3, nextStep); });
            });
          });
        });
      });
    });
  }

  /* 👵 할머니 댁에 도착 */
  function doGreet() {
    state.locked = true;
    el.cards.innerHTML = '';
    el.speakBtn.hidden = true;
    el.say.textContent = 'Hello, Grandma!';
    el.hint.textContent = '할머니 섬에 왔어요!';
    J.pose('wave');
    if (window.SFX) SFX.correct();
    speak('Hello, Grandma!');
    J.wait(2.4, function () { J.pose('stand'); nextStep(); });
  }

  /* 💛 다니가 어떤지 물어보기 — "Are you thirsty?" */
  function askNeed(s) {
    var need = s.need;
    J.pose(need.id);

    el.cards.innerHTML = '';
    el.cards.className = 'cards trip-cards say-cards';

    UI.shuffle(NEEDS.slice()).forEach(function (n) {
      var b = document.createElement('button');
      b.className = 'choice';
      b.innerHTML = '<div class="art"><img src="art/study/' + n.face + '.webp" alt=""></div>' +
                    '<div class="text">' + n.ask + '</div>';
      b.addEventListener('click', function () { chooseAsk(b, n, need); });
      el.cards.appendChild(b);
    });

    beginQuestion('Look at Dani. Ask a question!', '다니한테 물어봐요');
  }

  function chooseAsk(card, n, need) {
    if (state.locked || card.classList.contains('dim')) return;

    state.locked = true;
    el.say.textContent = n.ask;
    state.prompt = n.ask;

    // 아이가 고른 말을 먼저 읽고, 다니가 대답합니다.
    speak(n.ask, function () {
      if (n.id === need.id) {
        if (window.SFX) SFX.correct();
        card.classList.add('correct');
        UI.addMark(card, '⭕');
        UI.confettiAt(card);
        scoreQuestion();
        el.say.textContent = 'Yes, I am!';
        el.hint.textContent = '응, ' + need.askKo.replace('?', '');
        state.prompt = 'Yes, I am!';
        speak('Yes, I am!');
        setTimeout(nextStep, 1800);
      } else {
        missed(card);
        el.say.textContent = "No, I'm not.";
        state.prompt = "No, I'm not.";
        speak("No, I'm not.", function () {
          state.locked = false;
          state.prompt = 'Look at Dani. Ask a question!';
          el.say.textContent = state.prompt;
        });
      }
    });
  }

  /* 💛 해 주기 — "Have a drink." */
  function askGive(s) {
    var need = s.need;

    el.cards.innerHTML = '';
    el.cards.className = 'cards trip-cards say-cards';

    UI.shuffle(NEEDS.slice()).forEach(function (n) {
      var b = document.createElement('button');
      b.className = 'choice';
      b.innerHTML = '<div class="art"><img src="art/study/' + n.item + '.webp" alt=""></div>' +
                    '<div class="text">' + n.fix + '</div>';
      b.addEventListener('click', function () { chooseGive(b, n, need); });
      el.cards.appendChild(b);
    });

    beginQuestion('What should Dani do?', '어떻게 해 줄까요?');
  }

  function chooseGive(card, n, need) {
    if (state.locked || card.classList.contains('dim')) return;

    state.locked = true;
    el.say.textContent = n.fix;
    state.prompt = n.fix;

    speak(n.fix, function () {
      if (n.id === need.id) {
        if (window.SFX) SFX.correct();
        card.classList.add('correct');
        UI.addMark(card, '⭕');
        UI.confettiAt(card);
        scoreQuestion();
        J.pose(need.done);
        setTimeout(function () {
          J.pose('stand'); J.jump();
          el.say.textContent = 'Thank you!';
          el.hint.textContent = '다니가 나았어요!';
          state.prompt = 'Thank you!';
          speak('Thank you!');
        }, 2400);
        setTimeout(nextStep, 4200);
      } else {
        missed(card);
        el.say.textContent = 'No, thank you.';
        state.prompt = 'No, thank you.';
        speak('No, thank you.', function () {
          state.locked = false;
          state.prompt = 'What should Dani do?';
          el.say.textContent = state.prompt;
        });
      }
    });
  }

  function finish() {
    state.locked = true;
    J.jump();
    el.cards.innerHTML = '';
    el.bar.style.width = '100%';
    UI.saveBest('daniland.best.trip.' + state.act, state.stars, state.total);
    UI.saveBest(BEST_KEY, state.stars, state.total);

    el.endStars.textContent = UI.starLine(state.stars, state.total);
    el.endTitle.textContent = (state.stars === state.total)
      ? PRAISE[Math.floor(Math.random() * PRAISE.length)]
      : '잘했어요!';
    el.endText.textContent = state.total + '개 중에 ' + state.stars + '개를 한 번에 맞혔어요!';
    setTimeout(function () { el.endOverlay.hidden = false; }, 1100);

    if (window.SFX) SFX.finish();
  }

  /* ---------- 소리 · 화면 ---------- */

  function updateScore() {
    el.score.textContent = '⭐ ' + state.stars;
  }

  function speakPrompt() { speak(state.prompt); }

  // 다 읽으면 then 을 부릅니다. 소리를 못 내는 기기에서도 흐름이 끊기지 않게
  // 읽는 데 걸릴 만한 시간 뒤에는 꼭 한 번 부릅니다.
  function speak(text, then) {
    var called = false;
    function once() {
      if (called) return;
      called = true;
      el.speakBtn.classList.remove('speaking');
      if (then) then();
    }

    if (!text || !window.TTS || !TTS.supported) {
      setTimeout(once, 600);
      return;
    }

    el.speakBtn.classList.add('speaking');
    TTS.speak(text, LANG, { onend: once, wait: !!then });
    setTimeout(once, TTS.holdMs ? TTS.holdMs(text, 900 + text.length * 90) : 900 + text.length * 90);
  }
})();
