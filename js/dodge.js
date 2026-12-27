/* =========================================================================
 * 다니랜드 - 장애물 피하기
 *
 * 길이 멀리서 다가오고, 다니는 화면 아래쪽에서 달리며 좌우로만 움직입니다.
 * 다가오는 장애물을 피해 깃발 🏁 까지 가면 다음 단계, 단계가 올라갈수록
 * 길이 더 빨리 흐르고 장애물이 더 촘촘해집니다. 간식(🦴 🍎 …)을 먹으면 ⭐ 하나.
 *
 * 하트 ❤️ 세 개로 시작해 부딪힐 때마다 하나씩 사라지고(잠깐 깜빡이는 동안은 안 다칩니다),
 * 다 없어지면 그 판이 끝납니다.
 *
 * 기록은 '얼마나 멀리 달렸나(m)' 입니다 — 단계를 넘어가도 계속 쌓이는 거리라 지난 판과 견주기 쉽습니다
 * (놀이판 높이 하나가 METER_PER_H 미터, 1단계 끝이 80m 남짓). 이 기기에서 한 판들 중 잘한 순서로
 * RANK_SIZE 개를 순위표(daniland.rank.dodge)에 남겨 시작 화면과 결과 화면에 보여 주고,
 * 카드의 ⭐ 는 그중 1등(daniland.best.dodge.m)입니다. 시작 단계 고르기는 풍선 터뜨리기처럼
 * '몇 단계까지 갔는가'(daniland.best.dodge.level)를 따로 봅니다.
 *
 * 움직이기: 길에 손가락을 대면 다니가 그쪽으로 달려가고, 아래 ◀ ▶ 단추를 누르고 있어도 됩니다.
 * 컴퓨터에서는 화살표 키.
 *
 * 길은 다섯 줄(LANES)로 나눠 장애물을 놓습니다. 매 줄마다 '안전한 줄' 하나를 정해 두고
 * 그 줄은 비워 두며, 안전한 줄은 한 번에 한 칸씩만 옆으로 옮깁니다 — 그래서 어느 단계든
 * 옆으로 한 칸씩만 움직여 끝까지 갈 수 있는 길이 반드시 있습니다.
 *
 * 좌표는 전부 화면 비율입니다 (가로는 길 너비의 0~1, 세로·거리는 놀이판 높이 배수).
 * 화면이 돌아가도 놀이가 깨지지 않게 그릴 때만 px 로 바꿉니다.
 *
 * 2026-12-27 다니 등 뒤에서 보는 입체 길로 바꿈(사용자: 너무 못생겼음) — 규칙과 자리 셈은 그대로이고 그리는 법만 다릅니다('그리기' 머리 주석).
 * 그림은 Codex(dodge/): 땅 ground-*, 먼 풍경 back-*, 장애물 obs-<테마><0~3>, 길가 side-<테마><1·2>, 등 뒤에서 본 다니 run0~3·left·right·jump·fall.
 * ========================================================================= */

(function () {
  var LIVES = 3;
  var LANES = 5;

  // 단계마다 돌아가는 곳 — far: 아득히 먼 땅, haze: 지평선 안개, dust: 발밑 먼지 색
  var THEMES = [
    { id: 'forest', sky: '#8fd0f5', far: '#a5d068', haze: 'rgba(222, 240, 190, 0.7)', dust: '214, 188, 140' },
    { id: 'snow',   sky: '#a9d8f2', far: '#e6f3fe', haze: 'rgba(236, 247, 255, 0.8)', dust: '255, 255, 255' },
    { id: 'desert', sky: '#ffcf8a', far: '#f6cc70', haze: 'rgba(255, 222, 170, 0.85)', dust: '230, 180, 110' },
    { id: 'ghost',  sky: '#14283a', far: '#1d4650', haze: 'rgba(44, 104, 108, 0.7)', dust: '120, 150, 150' }
  ];
  var LOOKS = 4;                                   // 테마마다 장애물 가짓수
  var SCALE = { run0: 1, run1: 0.919, run2: 1.002, run3: 0.919, left: 0.983, right: 0.983, jump: 0.828, fall: 0.788 };   // 자른 그림 높이 ÷ run0 높이
  var TALL = 0.72;   // 다니 키 (길 반폭 배수) — 더 키우면 바로 앞 장애물이 다니 뒤에 가려 못 피합니다
  var NUDGE = { run0: -0.015, run2: 0.023, left: 0.038, right: -0.038 };   // 머리가 늘 같은 자리에 오게 옆으로 (키 배수) — 그림을 바꾸면 다시 재기
  var LIFT = { run1: 0.03, run3: 0.03 };                                   // 두 발이 뜬 그림은 조금 위로
  var TREATS = ['🦴', '🍖', '🍎', '🍓', '🧁', '🍪'];
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '달리기 박사!'];

  // 단계별 어려움 — 길이 흐르는 빠르기(놀이판 높이/초), 줄 사이 거리(높이 배수), 줄 수, 한 줄의 장애물 수
  function levelSpeed(n) { return Math.min(1.0, 0.35 + 0.05 * (n - 1)); }
  function levelGap(n)   { return Math.max(0.45, 0.85 - 0.05 * (n - 1)); }
  function levelRows(n)  { return 8 + 2 * (n - 1); }
  function levelMaxObs(n) { return n <= 2 ? 1 : (n <= 5 ? 2 : 3); }   // LANES - 2 를 넘기지 마세요

  var DANI_W = 0.2;         // 다니 너비 (길 너비 배수)
  var DANI_Y = 0.85;        // 다니가 서 있는 높이 (놀이판 높이 배수)
  var DANI_SPEED = 1.7;     // 좌우 빠르기 (길 너비/초)
  var SAFE_TIME = 1.3;      // 부딪힌 뒤 안 다치는 시간(초)
  var STRIDE = 0.09;        // 한 걸음에 흐르는 거리 (놀이판 높이 배수) — 작을수록 종종걸음
  var FIRST_ROW = -0.4;     // 첫 줄이 놓이는 자리 (화면 위 살짝 바깥)

  var METER_PER_H = 10;     // 놀이판 높이 하나 = 10m (숫자가 너무 크지도 작지도 않게)
  var RANK_SIZE = 5;
  var MEDALS = ['🥇', '🥈', '🥉', '4', '5'];

  var BEST_KEY = 'daniland.best.dodge.level';   // 시작 단계 고르기용 — 몇 단계까지 갔나
  var BEST_M_KEY = 'daniland.best.dodge.m';     // 카드의 ⭐ — 제일 멀리 간 거리
  var RANK_KEY = 'daniland.rank.dodge';         // 순위표 [{ m, level, treats }, …] 먼 순서
  var START_KEY = 'daniland.dodgeStart';

  var EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", serif';

  var el = {
    field: document.getElementById('field'),
    canvas: document.getElementById('canvas'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    levelChip: document.getElementById('levelChip'),
    lives: document.getElementById('lives'),
    banner: document.getElementById('banner'),
    backBtn: document.getElementById('backBtn'),
    leftBtn: document.getElementById('leftBtn'),
    rightBtn: document.getElementById('rightBtn'),

    startOverlay: document.getElementById('startOverlay'),
    startBtn: document.getElementById('startBtn'),
    startHome: document.getElementById('startHome'),
    startPick: document.getElementById('startPick'),
    levelRow: document.getElementById('levelRow'),
    startRank: document.getElementById('startRank'),
    endRank: document.getElementById('endRank'),

    endOverlay: document.getElementById('endOverlay'),
    endTitle: document.getElementById('endTitle'),
    endStars: document.getElementById('endStars'),
    endText: document.getElementById('endText'),
    againBtn: document.getElementById('againBtn'),
    endHome: document.getElementById('endHome')
  };

  var ctx = el.canvas.getContext('2d');

  // 입체 길 — 카메라 거리 · 보이는 끝 · 땅 그림 한 장이 덮는 길이 (모두 놀이판 높이 배수). 아래 '그리기' 참고
  var CAM = 0.42, FAR = 3.4, TEX_LEN = 1.5;
  var baked = {};           // 테마마다 넓혀 둔 땅 그림
  var ARTS = {};
  function art(n) { if (!ARTS[n]) { var im = new Image(); im.onload = function () { if (!state.running) draw(); }; im.src = 'dodge/' + n + '.webp'; ARTS[n] = im; } return ARTS[n]; }
  function ready(im) { return !!(im && im.complete && im.naturalWidth); }

  /* 그림 (2026-12-20 사용자: 놀이 속 이모지·캔버스 그림을 그림으로) — 이모지 자리에 낱말 그림(art/study)·놀이 그림(art/game, Codex)을 그립니다.
     [그림 경로, 그림이 오른쪽을 보나]. 그림을 못 받으면 이모지 그대로 */
  var PIC_OF = {
    '🦴': ['art/game/bone.webp', false], '🍖': ['art/game/meat.webp', false],
    '🍎': ['art/study/apple.webp', false], '🍓': ['art/study/strawberry.webp', false], '🧁': ['art/game/cupcake.webp', false],
    '🍪': ['art/study/cookie.webp', false], '⭐': ['art/study/star.webp', false], '🏁': ['art/game/flag.webp', false]
  };
  var PICS = {};
  Object.keys(PIC_OF).forEach(function (k) { var im = new Image(); im.src = PIC_OF[k][0]; PICS[k] = im; });
  function picOk(k) { var im = PICS[k]; return !!(im && im.complete && im.naturalWidth); }
  // 이모지 ch 를 (x, y) 가운데에 크기 size 로 — 그림이 있으면 그림(긴 쪽이 size), faceRight: 그 방향을 보게(이모지처럼 왼쪽이 기본)
  function drawPic(ch, x, y, size, faceRight) {
    if (!picOk(ch)) {
      if (faceRight) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.font = emojiFontPx(size); ctx.fillText(ch, 0, 0); ctx.restore(); }
      else { ctx.font = emojiFontPx(size); ctx.fillText(ch, x, y); }
      return;
    }
    var im = PICS[ch], k = size / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    var flip = faceRight == null ? false : (!!faceRight !== !!PIC_OF[ch][1]);
    if (flip) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
    else ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
  }
  function emojiFontPx(px) { return Math.round(px) + 'px ' + EMOJI_FONT; }
  THEMES.forEach(function (t) { ['ground-', 'back-'].forEach(function (k) { setTimeout(function () { art(k + t.id); }, 0); }); });
  ['run0', 'run1', 'run2', 'run3', 'left', 'right', 'jump', 'fall'].forEach(function (k) { setTimeout(function () { art(k); }, 0); });

  var state = {
    startLevel: parseInt(UI.loadValue(START_KEY), 10) || 1,
    level: 1,
    lives: LIVES,
    treats: 0,        // 한 판 통틀어 먹은 간식 수 (⭐)
    runDist: 0,       // 이 판에서 앞 단계들까지 다 더한 거리 (높이 배수) — dist 는 이번 단계 것만
    shownM: -1,       // 마지막으로 화면에 적은 m (매 화면 글자를 다시 쓰지 않으려고)
    running: false,
    W: 0, H: 0,       // 놀이판 px
    dist: 0,          // 이 단계에서 지금까지 흐른 거리 (높이 배수)
    finish: 0,        // 깃발 자리 (높이 배수, 음수)
    objects: [],      // { kind: 'obs'|'treat', emoji, lane, wy, done }
    pops: [],         // ⭐ 가 떠오르는 효과 { x, y, t }
    x: 0.5,           // 다니 자리 (길 너비 0~1)
    targetX: null,    // 손가락이 가리키는 자리 (없으면 null)
    hold: 0,          // 단추·키로 미는 방향 -1 / 0 / 1
    safe: 0,          // 부딪힌 뒤 남은 안전 시간(초)
    shake: 0, cheer: 0, fade: 0, clock: 0,   // 부딪힌 흔들림 · 깃발 만세 · 곳이 바뀔 때 하얗게 · 흐른 시간
    lean: 0,          // 움직이는 방향으로 살짝 기울기 (-1~1)
    face: -1,         // 보는 쪽 (-1 왼쪽 = 원본, 1 오른쪽 = 뒤집어 그림)
    steps: 0,         // 지금까지 걸은 걸음 수 (소수 — 한 걸음 안의 어디쯤인지)
    dust: []          // 발밑 먼지 { x, y, t, r }
  };

  var frame = null;     // requestAnimationFrame 손잡이
  var lastT = 0;
  var bannerTimer = null;

  buildStartRow();
  showRank(el.startRank, loadRank(), -1);
  fit();
  draw();

  el.startBtn.addEventListener('click', function () {
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    fit();
    startRun();
  });

  el.againBtn.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    startRun();
  });

  // 맨 위 ← 도, '뒤로' 도 이 놀이가 들어 있는 과목 페이지로 갑니다.
  bindGo(el.backBtn, backHref());
  bindGo(el.startHome, backHref());
  bindGo(el.endHome, backHref());

  function bindGo(btn, href) {
    btn.addEventListener('click', function () { window.location.href = href; });
  }

  function backHref() {
    var pages = window.PAGES || [];
    for (var i = 0; i < pages.length; i++) {
      if ((pages[i].href || '').indexOf('dodge.html') === 0 && pages[i].subject) {
        return Catalog.href(pages[i].subject, pages[i].group);
      }
    }
    return 'index.html';
  }

  /* ---------- 시작 단계 고르기 ----------
   * 풍선 터뜨리기와 같은 규칙 — 지금까지 간 최고 단계까지만 (1단계 · 중간 · 최고). */

  function startChoices() {
    var best = UI.readBest(BEST_KEY);
    var top = best ? best.stars : 1;
    if (top < 1) top = 1;

    var out = [];
    [1, Math.round((1 + top) / 2), top].forEach(function (n) {
      if (out.indexOf(n) < 0) out.push(n);
    });
    return out;
  }

  function buildStartRow() {
    var choices = startChoices();
    var top = choices[choices.length - 1];

    var single = choices.length < 2;
    el.startPick.hidden = single;
    el.levelRow.hidden = single;

    if (choices.indexOf(state.startLevel) < 0) state.startLevel = 1;

    el.levelRow.innerHTML = '';

    choices.forEach(function (n) {
      var b = document.createElement('button');
      b.className = 'level-btn' + (n === state.startLevel ? ' on' : '');
      b.textContent = n + '단계' + (n === top && n > 1 ? ' ⭐' : '');

      b.addEventListener('click', function () {
        state.startLevel = n;
        UI.saveValue(START_KEY, String(n));
        if (window.SFX) SFX.tap();

        Array.prototype.forEach.call(el.levelRow.children, function (x) {
          x.classList.toggle('on', x === b);
        });
      });

      el.levelRow.appendChild(b);
    });
  }

  /* ---------- 한 판 ---------- */

  function startRun() {
    clearTimeout(bannerTimer);
    hideBanner();

    state.level = state.startLevel;
    state.treats = 0;
    state.runDist = 0;
    state.lives = LIVES;

    updateScore();
    updateLives();
    startLevel(state.level);
  }

  function startLevel(n) {
    buildStage(n);
    if (state.showLevel) state.fade = 1;
    state.showLevel = 0; state.cheer = 0; state.shake = 0;
    state.dist = 0;
    state.x = 0.5;
    state.targetX = null;
    state.safe = 0;
    state.pops = [];
    state.dust = [];
    state.steps = 0;
    state.face = -1;
    state.running = true;

    state.shownM = -1;
    updateChip();
    el.bar.style.width = '0%';
    fit();

    lastT = 0;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }

  // 한 단계의 장애물·간식·깃발 자리를 미리 다 정해 둡니다
  function buildStage(n) {
    var rows = levelRows(n);
    var gap = levelGap(n);
    var maxObs = Math.min(levelMaxObs(n), LANES - 2);
    var safe = UI.randInt(0, LANES - 1);
    var objs = [];
    var wy = FIRST_ROW;
    var lanes = [];
    for (var l = 0; l < LANES; l++) lanes.push(l);

    for (var r = 0; r < rows; r++) {
      // 안전한 줄은 한 칸씩만 옮깁니다 — 그래야 늘 피할 수 있습니다
      safe = Math.max(0, Math.min(LANES - 1, safe + UI.randInt(-1, 1)));

      var count = maxObs === 1 ? 1 : UI.randInt(1, maxObs);
      var pick = UI.shuffle(lanes.filter(function (x) { return x !== safe; })).slice(0, count);
      pick.forEach(function (lane) {
        objs.push({ kind: 'obs', look: UI.randInt(0, LOOKS - 1), lane: lane, wy: wy, done: false });
      });

      // 줄과 줄 사이에 가끔 간식 — 안전한 줄에 두어 먹으러 가다 다치지 않게
      if (Math.random() < 0.45) {
        objs.push({ kind: 'treat', emoji: TREATS[UI.randInt(0, TREATS.length - 1)], lane: safe, wy: wy - gap / 2, done: false });
      }

      wy -= gap;
    }

    state.objects = objs;
    state.finish = wy - 0.3;
  }

  /* ---------- 매 화면 ---------- */

  function tick(t) {
    if (!state.running) return;
    frame = requestAnimationFrame(tick);

    // 탭을 숨겼다 돌아와도 한꺼번에 훌쩍 흐르지 않게 한 번에 최대 50ms 만 갑니다
    var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
    lastT = t;

    update(dt);
    draw();
  }

  function update(dt) {
    // 길이 흐릅니다
    state.dist += levelSpeed(state.level) * dt;
    if (state.safe > 0) state.safe -= dt;

    // 다니 좌우 — 손가락이 가리키는 곳으로, 아니면 단추·키가 미는 쪽으로
    var step = DANI_SPEED * dt;
    var dir = 0;
    if (state.targetX !== null) {
      var d = state.targetX - state.x;
      if (Math.abs(d) <= step) { state.x = state.targetX; }
      else { state.x += d > 0 ? step : -step; dir = d > 0 ? 1 : -1; }
    } else if (state.hold) {
      state.x += state.hold * step;
      dir = state.hold;
    }
    var half = DANI_W / 2;
    state.x = Math.max(half, Math.min(1 - half, state.x));
    state.lean += (dir - state.lean) * Math.min(1, dt * 12);
    if (dir) state.face = dir;

    // 달리기 — 길이 흐른 만큼 걸음이 쌓이고, 발이 땅에 닿는 순간마다 먼지가 납니다
    var before = Math.floor(state.steps);
    state.steps += Math.min(7, levelSpeed(state.level) / STRIDE) * dt;   // 아무리 빨라도 1초에 7걸음까지
    if (Math.floor(state.steps) > before) puffDust();
    for (var d2 = state.dust.length - 1; d2 >= 0; d2--) {
      state.dust[d2].t += dt;
      if (state.dust[d2].t > 0.5) state.dust.splice(d2, 1);
    }

    state.clock += dt;
    if (state.shake > 0) state.shake -= dt * 2.2;
    if (state.fade > 0) state.fade -= dt * 1.6;

    // 부딪혔나 · 먹었나 — 앞뒤는 놀이판 높이 배수, 옆은 길 너비 배수. 간식은 후하게, 장애물은 살짝 스쳐도 봐줍니다
    var v = view();
    for (var i = 0; i < state.objects.length; i++) {
      var o = state.objects[i];
      if (o.done) continue;
      var a = DANI_Y - (o.wy + state.dist);
      if (a < -0.3) { o.done = true; continue; }
      var treat = o.kind === 'treat', side = Math.abs((o.lane + 0.5) / LANES - state.x);
      if (Math.abs(a) > (treat ? 0.08 : 0.05) || side > (treat ? 0.14 : 0.105)) continue;
      if (treat) {
        o.done = true;
        state.treats += 1;
        updateScore();
        if (window.SFX) SFX.pop();
        state.pops.push({ x: px3(v, (o.lane + 0.5) / LANES, 1), y: v.gy - v.half * 0.5, t: 0 });
      } else if (state.safe <= 0) {
        o.done = true;
        hurt();
        if (!state.running) return;
      }
    }

    for (var p = state.pops.length - 1; p >= 0; p--) {
      state.pops[p].t += dt;
      if (state.pops[p].t > 0.8) state.pops.splice(p, 1);
    }

    // 깃발까지 얼마나 왔나
    var total = DANI_Y - state.finish;
    el.bar.style.width = Math.min(100, Math.round(state.dist / total * 100)) + '%';
    updateChip();
    if (state.dist >= total) {
      state.runDist += total;
      state.dist = total;
      levelUp();
    }
  }

  // 지금까지 달린 거리 (m)
  function meters() {
    return Math.round((state.runDist + state.dist) * METER_PER_H);
  }

  function updateChip() {
    var m = meters();
    if (m === state.shownM) return;
    state.shownM = m;
    el.levelChip.textContent = state.level + '단계 · ' + m + 'm';
  }

  function hurt() {
    state.lives -= 1;
    state.safe = SAFE_TIME;
    state.shake = 1;
    updateLives();
    if (window.SFX) SFX.wrong();
    if (state.lives <= 0) gameOver();
  }

  function levelUp() {
    state.running = false;
    cancelAnimationFrame(frame);

    el.bar.style.width = '100%';
    state.level += 1;
    UI.saveBest(BEST_KEY, state.level, state.level);

    if (window.SFX) SFX.finish();
    var from = performance.now(), nowLevel = state.level;
    state.showLevel = nowLevel - 1;   // 만세하는 동안은 지금 있는 곳 그대로
    (function party(tm) {        // 깃발 앞에서 만세
      if (state.running) return;
      state.cheer = 0.01 + (tm - from) / 1000; draw();
      if (tm - from < 1350) requestAnimationFrame(party);
    })(from);
    confettiAtDani();
    showBanner('🏁 ' + state.level + '단계!');

    bannerTimer = setTimeout(function () {
      hideBanner();
      startLevel(state.level);
    }, 1400);
  }

  function gameOver() {
    state.running = false;
    cancelAnimationFrame(frame);
    clearTimeout(bannerTimer);
    hideBanner();
    state.hold = 0;
    state.targetX = null;

    var m = meters();
    var rank = addRank({ m: m, level: state.level, treats: state.treats });

    // 시작 단계 고르기는 '몇 단계까지 갔는가', 카드의 ⭐ 는 '얼마나 멀리' 로 남깁니다
    UI.saveBest(BEST_KEY, state.level, state.level);
    UI.saveBest(BEST_M_KEY, rank.list[0].m, rank.list[0].m);

    buildStartRow();  // 기록이 올랐으면 고를 수 있는 시작 단계도 늘어납니다
    showRank(el.startRank, rank.list, -1);
    showRank(el.endRank, rank.list, rank.index);

    el.endStars.textContent = '🏃 ' + m + 'm';
    el.endTitle.textContent = rank.index === 0 ? '새 최고 기록! 🏆'
      : (rank.index > 0 ? (rank.index + 1) + '등이에요!' : PRAISE[UI.randInt(0, PRAISE.length - 1)]);
    el.endText.textContent = (state.startLevel > 1 ? state.startLevel + '단계에서 시작해서 ' : '')
      + state.level + '단계까지 ' + m + 'm 를 달렸어요. 간식 ' + state.treats + '개!';
    el.endOverlay.hidden = false;
  }

  /* ---------- 순위표 ----------
   * 이 기기에서 한 판들 중 먼 순서로 RANK_SIZE 개. 같은 거리면 먼저 한 판이 위입니다. */

  function loadRank() {
    try {
      var list = JSON.parse(UI.loadValue(RANK_KEY) || '[]');
      return Array.isArray(list) ? list.filter(function (r) { return r && typeof r.m === 'number'; }) : [];
    } catch (e) { return []; }
  }

  // 이번 판을 끼워 넣고, 몇 등인지(순위 밖이면 -1) 돌려줍니다
  function addRank(entry) {
    var list = loadRank();
    var index = list.length;
    for (var i = 0; i < list.length; i++) {
      if (entry.m > list[i].m) { index = i; break; }
    }
    list.splice(index, 0, entry);
    list = list.slice(0, RANK_SIZE);
    UI.saveValue(RANK_KEY, JSON.stringify(list));
    return { list: list, index: index < RANK_SIZE ? index : -1 };
  }

  function showRank(box, list, mine) {
    box.innerHTML = '';
    box.hidden = !list.length;
    list.forEach(function (r, i) {
      var li = document.createElement('li');
      li.className = i === mine ? 'me' : '';
      li.innerHTML = '<span class="medal">' + MEDALS[i] + '</span>' +
                     '<span class="m">' + r.m + 'm</span>' +
                     '<span class="lv">' + r.level + '단계' + (r.treats ? ' · ⭐ ' + r.treats : '') + '</span>' +
                     (i === mine ? '<span class="tag">이번 판</span>' : '');
      box.appendChild(li);
    });
  }

  // UI.confettiAt 은 요소를 받으므로 다니 자리에 잠깐 빈 칸을 놓고 터뜨립니다
  function confettiAtDani() {
    var r = el.canvas.getBoundingClientRect();
    var dot = document.createElement('div');
    dot.style.position = 'fixed';
    dot.style.left = (r.left + px3(view(), state.x, 1)) + 'px';
    dot.style.top = (r.top + view().gy - view().half * 0.6) + 'px';
    dot.style.width = '0';
    dot.style.height = '0';
    document.body.appendChild(dot);
    UI.confettiAt(dot);
    dot.remove();
  }

  function updateScore() { el.score.textContent = '⭐ ' + state.treats; }

  function updateLives() {
    el.lives.innerHTML = '';

    for (var i = 0; i < LIVES; i++) {
      var heart = document.createElement('span');
      heart.innerHTML = '<img src="art/ui/heart.webp" alt="" style="width:30px;height:30px;vertical-align:middle">';
      if (i >= state.lives) heart.className = 'gone';
      el.lives.appendChild(heart);
    }

    el.lives.classList.remove('hit');
    void el.lives.offsetWidth;
    if (state.lives < LIVES) el.lives.classList.add('hit');
  }

  function showBanner(text) {
    el.banner.textContent = text;
    el.banner.hidden = false;
  }

  function hideBanner() {
    el.banner.hidden = true;
    el.banner.textContent = '';
  }

  /* ---------- 그리기 (2026-12-27 입체 길 — 사용자: 너무 못생겼음, 대폭 개선) ----------
   * 다니 등 뒤에서 본 길. 앞으로의 거리 a(다니 0, 멀수록 +)를 k = CAM / (CAM + a) 로 줄여 찍습니다 — k 가 곧 크기.
   * 땅은 위에서 본 땅 그림(dodge/ground-*)을 화면 한 줄씩 제 폭으로 늘여 그려서 발밑으로 흘러오고,
   * 먼 풍경(dodge/back-*)은 지평선에 붙어 있습니다. 단계마다 숲 → 눈 나라 → 사막 → 유령 마을로 바뀝니다. */

  function view() {
    var W = state.W, H = state.H, hy = H * 0.3, gy = H * 0.89, half = Math.min(W * 0.46, H * 0.52);
    return { W: W, H: H, hy: hy, gy: gy, half: half, cx: W / 2 - (state.x - 0.5) * half * 0.5 };
  }
  function kOf(a) { return CAM / (CAM + a); }
  function px3(v, fx, k) { return v.cx + (fx - 0.5) * 2 * v.half * k; }        // 길 위 가로 자리(0~1, 밖도 됨)
  function py3(v, k) { return v.hy + (v.gy - v.hy) * k; }
  function theme() { return THEMES[((state.showLevel || state.level) - 1) % THEMES.length]; }

  // 땅 그림을 양옆으로 넓히고(풀밭을 거울처럼 이어 붙임) 위아래로도 거울처럼 이어 — 테마마다 한 번만
  function ground(t) {
    if (baked[t.id]) return baked[t.id];
    var im = art('ground-' + t.id);
    if (!ready(im)) return null;
    var w = im.naturalWidth, h = im.naturalHeight, s = Math.round(w * 0.115), n = 20;   // 길 가장자리가 섞이지 않게 풀밭만
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w + s * n * 2; c.height = h * 2;
    g.drawImage(im, s * n, 0);
    for (var i = 0; i < n; i++) {
      var flip = i % 2 === 0;
      [[s * (n - 1 - i), 0], [s * n + w + s * i, w - s]].forEach(function (p) {
        g.save(); g.translate(p[0] + (flip ? s : 0), 0); if (flip) g.scale(-1, 1);
        g.drawImage(im, p[1], 0, s, h, 0, 0, s + 0.6, h); g.restore();
      });
    }
    g.save(); g.translate(0, h * 2); g.scale(1, -1); g.drawImage(c, 0, 0, c.width, h, 0, 0, c.width, h); g.restore();
    baked[t.id] = { c: c, path: w * 0.7 };
    return baked[t.id];
  }

  function sprite(im, x, y, w, alpha, flip) {   // 바닥 가운데가 (x, y), 폭 w
    if (!ready(im)) return 0;
    var h = w * im.naturalHeight / im.naturalWidth;
    ctx.save();
    if (alpha !== undefined && alpha < 1) ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
    return h;
  }
  function shadow(x, y, w) {
    ctx.fillStyle = 'rgba(20, 24, 40, 0.24)';
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, w * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  }

  function draw() {
    if (!state.W || !state.H) return;
    var v = view(), W = v.W, H = v.H, t = theme(), i;
    ctx.save();
    if (state.shake > 0) ctx.translate(Math.sin(state.shake * 60) * 6 * state.shake, 0);
    ctx.fillStyle = t.sky; ctx.fillRect(-10, 0, W + 20, H);

    var back = art('back-' + t.id);
    if (ready(back)) {
      var bw = Math.max(W * 1.25, (v.hy + 6) * back.naturalWidth / back.naturalHeight), bh = bw * back.naturalHeight / back.naturalWidth;
      ctx.drawImage(back, (W - bw) / 2 - (state.x - 0.5) * W * 0.12, v.hy + 3 - bh, bw, bh);
    }

    ctx.fillStyle = t.far; ctx.fillRect(-10, v.hy, W + 20, H - v.hy);
    // 땅 — 두 줄씩. 멀리 갈수록 촘촘해짐
    var g = ground(t);
    if (g) {
      var TH = g.c.height, perPx = v.half * 2 / g.path;
      for (var y = Math.floor(v.hy); y < H; y += 2) {
        var k = (y + 1 - v.hy) / (v.gy - v.hy);
        if (k < CAM / (CAM + 14)) continue;
        var a = CAM / k - CAM, a2 = CAM / Math.max(0.01, (y + 3 - v.hy) / (v.gy - v.hy)) - CAM;
        var tv = (((state.runDist + state.dist + a) / TEX_LEN) % 1 + 1) % 1, sh = Math.max(1, Math.min(60, (a - a2) / TEX_LEN * TH));
        var sy = TH * (1 - tv); if (sy + sh > TH) sy = TH - sh;
        var dw = g.c.width * perPx * k;
        ctx.drawImage(g.c, 0, sy, g.c.width, sh, v.cx - dw / 2, y, dw, 2.6);
      }
    }
    // 지평선 가까이는 뿌옇게
    var hz = ctx.createLinearGradient(0, v.hy - 4, 0, v.hy + (v.gy - v.hy) * 0.42);
    hz.addColorStop(0, t.haze); hz.addColorStop(1, t.haze.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = hz; ctx.fillRect(-10, v.hy - 4, W + 20, (v.gy - v.hy) * 0.42 + 4);

    // 먼 것부터 차례로 — 길가 나무 · 깃발 · 장애물 · 간식 · 다니
    var list = [], SP = 0.34, now = state.runDist + state.dist, first = Math.ceil((now - 0.3) / SP);
    for (i = first; i * SP - now < FAR; i++) list.push({ a: i * SP - now, side: i });
    for (i = 0; i < state.objects.length; i++) {
      var o = state.objects[i], oa = DANI_Y - (o.wy + state.dist);
      if (!o.done && oa < FAR && oa > -0.24) list.push({ a: oa, o: o });
    }
    var fa = DANI_Y - (state.finish + state.dist);
    if (state.objects.length && fa < FAR && fa > -0.24) { drawBand(v, fa); list.push({ a: Math.max(0.001, fa), fin: fa }); }
    list.push({ a: 0, dani: true });
    list.sort(function (p, q) { return q.a - p.a; });
    list.forEach(function (d) {
      var k = kOf(d.a), fade = Math.min(1, (FAR - d.a) / 0.7), y = py3(v, k);
      if (d.dani) return drawDani(v);
      if (d.fin !== undefined) return drawFlags(v, d.fin);
      if (d.side !== undefined) {   // 길가 — 번호로 정해지는 자리라 늘 같은 곳에
        var r = Math.abs(Math.sin(d.side * 127.1) * 43758.5) % 1, left = d.side % 2 === 0, big = r < 0.62;
        var x = px3(v, left ? -0.2 - r * 0.55 : 1.2 + r * 0.55, k), w = v.half * (big ? 1.05 : 0.5) * k;
        shadow(x, y, w * 0.6); sprite(art('side-' + t.id + (big ? 1 : 2)), x, y, w, fade, left);
        return;
      }
      var ox = px3(v, (d.o.lane + 0.5) / LANES, k), lane = v.half * 2 / LANES * k;
      if (d.o.kind === 'treat') {
        shadow(ox, y, lane * 0.5);
        ctx.save(); ctx.globalAlpha = fade;
        var gl = ctx.createRadialGradient(ox, y - lane * 0.55, 1, ox, y - lane * 0.55, lane * 0.62);
        gl.addColorStop(0, 'rgba(255, 246, 170, 0.9)'); gl.addColorStop(1, 'rgba(255, 246, 170, 0)');
        ctx.fillStyle = gl; ctx.fillRect(ox - lane, y - lane * 1.4, lane * 2, lane * 1.6);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        drawPic(d.o.emoji, ox, y - lane * (0.55 + Math.sin(state.clock * 4 + d.o.lane) * 0.06), lane * 0.72);
        ctx.restore();
      } else {
        shadow(ox, y, lane * 0.95);
        sprite(art('obs-' + t.id + d.o.look), ox, y + lane * 0.04, lane * 1.08, fade);
      }
    });

    for (i = 0; i < state.pops.length; i++) {
      var pop = state.pops[i];
      ctx.globalAlpha = 1 - pop.t / 0.8;
      drawPic('⭐', pop.x, pop.y - pop.t * H * 0.18, v.half * 0.32);
    }
    ctx.globalAlpha = 1;
    if (state.fade > 0) { ctx.fillStyle = 'rgba(255, 255, 255,' + Math.min(1, state.fade).toFixed(2) + ')'; ctx.fillRect(-10, 0, W + 20, H); }
    ctx.restore();
  }

  // 결승선 띠는 땅바닥이라 무엇보다 먼저, 깃발은 차례에 맞춰
  function drawBand(v, a) {
    var N = 10, D = 0.09, r, c;
    for (r = 0; r < 2; r++) {
      var k0 = kOf(Math.max(-0.3, a + r * D)), k1 = kOf(Math.max(-0.3, a + (r + 1) * D));
      for (c = 0; c < N; c++) {
        ctx.fillStyle = (r + c) % 2 ? '#3a3340' : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(px3(v, c / N, k0), py3(v, k0)); ctx.lineTo(px3(v, (c + 1) / N, k0), py3(v, k0));
        ctx.lineTo(px3(v, (c + 1) / N, k1), py3(v, k1)); ctx.lineTo(px3(v, c / N, k1), py3(v, k1)); ctx.fill();
      }
    }
  }
  function drawFlags(v, a) {
    var k = kOf(a), y = py3(v, k), s = v.half * 0.75 * k;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    drawPic('🏁', px3(v, -0.06, k), y - s * 0.45, s);
    drawPic('🏁', px3(v, 1.06, k), y - s * 0.45, s);
  }

  function puffDust() {
    state.dust.push({ x: (Math.random() - 0.5) * 0.12 + state.x, a: 0, t: 0, r: 0.05 + Math.random() * 0.04 });
  }

  // 등 뒤에서 본 다니 — 달리기 네 장을 걸음에 맞춰 넘김. 부딪히면 엉덩방아, 깃발에선 만세
  function drawDani(v) {
    var x = px3(v, state.x, 1), y = v.gy, i;
    for (i = 0; i < state.dust.length; i++) {
      var d = state.dust[i], q = d.t / 0.5;
      ctx.beginPath(); ctx.arc(px3(v, d.x, 1), y + q * v.half * 0.12, v.half * d.r * (1 + q * 1.4), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + theme().dust + ',' + (0.55 * (1 - q)).toFixed(2) + ')'; ctx.fill();
    }
    var fr = 'run' + (Math.floor(state.steps * 2) % 4), hop = 0;
    if (state.cheer > 0) { fr = 'jump'; hop = Math.abs(Math.sin(state.cheer * 5)) * v.half * 0.16; }
    else if (state.safe > SAFE_TIME - 0.55) fr = 'fall';
    else if (state.running) { hop = Math.abs(Math.sin(state.steps * Math.PI)) * v.half * 0.02; if (state.lean < -0.55) fr = 'left'; else if (state.lean > 0.55) fr = 'right'; }
    var im = art(fr);
    if (!ready(im)) im = art('run0');
    if (!ready(im)) return;
    shadow(x, y, v.half * 0.32);
    // 그림마다 폭이 달라서 키로 맞춤 (SCALE 은 자른 그림의 칸 높이에 대한 비율)
    var h = v.half * TALL * (SCALE[fr] || 1), w = h * im.naturalWidth / im.naturalHeight;
    ctx.save();
    if (state.safe > 0 && fr !== 'fall' && Math.floor(state.safe * 10) % 2 === 0) ctx.globalAlpha = 0.4;
    ctx.translate(x, y - hop); ctx.rotate(state.lean * 0.06);
    var tall = v.half * TALL;
    ctx.drawImage(im, -w / 2 + (NUDGE[fr] || 0) * tall, -h - (LIFT[fr] || 0) * tall, w, h);
    ctx.restore();
  }

  /* ---------- 화면에 맞추기 ----------
   * 놀이판이 ◀ ▶ 단추까지 포함해 스크롤 없이 한 화면에 들어오게 합니다. */

  function px(value) {
    var n = parseFloat(value);
    return isNaN(n) ? 0 : n;
  }

  function fit() {
    var top = el.field.getBoundingClientRect().top;
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var wrapEl = document.querySelector('.wrap');
    var ctrl = document.querySelector('.dodge-controls');
    var bottomPad = wrapEl ? px(getComputedStyle(wrapEl).paddingBottom) : 0;
    var side = !!(window.Landscape && Landscape.on());   // 눕힌 폰 — 좌우 단추가 그림 위 양쪽 구석에 뜸
    var ctrlH = ctrl && !side ? ctrl.offsetHeight + px(getComputedStyle(ctrl).marginTop) : 0;

    var H = Math.max(side ? 180 : 300, Math.floor(screenH - top - ctrlH - bottomPad - 6));
    el.field.style.height = H + 'px';
    var W = el.field.clientWidth;

    state.W = W;
    state.H = H;

    var dpr = window.devicePixelRatio || 1;
    el.canvas.width = Math.round(W * dpr);
    el.canvas.height = Math.round(H * dpr);
    el.canvas.style.width = W + 'px';
    el.canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    draw();
  }

  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  /* ---------- 손가락 · 단추 · 키보드 ---------- */

  // 길에 손가락을 대면 다니가 그 가로 자리로 달려갑니다 (떼면 멈춥니다)
  function pointToX(clientX) {
    var r = el.canvas.getBoundingClientRect();
    var v = view(), x = 0.5 + (clientX - r.left - v.W / 2) / (v.half * 2) * 1.3;   // 화면이 다니를 따라 움직여서 조금 넉넉히
    return Math.max(0, Math.min(1, x));
  }

  var touching = false;

  el.canvas.addEventListener('pointerdown', function (e) {
    touching = true;
    try { el.canvas.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    state.targetX = pointToX(e.clientX);
    e.preventDefault();
  });

  el.canvas.addEventListener('pointermove', function (e) {
    if (!touching) return;
    state.targetX = pointToX(e.clientX);
    e.preventDefault();
  });

  function letGo() {
    touching = false;
    state.targetX = null;
  }
  el.canvas.addEventListener('pointerup', letGo);
  el.canvas.addEventListener('pointercancel', letGo);

  // ◀ ▶ 는 누르고 있는 동안 계속 밉니다
  function bindHold(btn, dir) {
    function press(e) {
      state.hold = dir;
      btn.classList.add('down');
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      e.preventDefault();
    }
    function release() {
      if (state.hold === dir) state.hold = 0;
      btn.classList.remove('down');
    }
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
  }
  bindHold(el.leftBtn, -1);
  bindHold(el.rightBtn, 1);

  var keys = { ArrowLeft: -1, ArrowRight: 1, a: -1, d: 1 };

  document.addEventListener('keydown', function (e) {
    var dir = keys[e.key];
    if (dir === undefined) return;
    state.hold = dir;
    e.preventDefault();
  });

  document.addEventListener('keyup', function (e) {
    var dir = keys[e.key];
    if (dir === undefined) return;
    if (state.hold === dir) state.hold = 0;
  });
})();
