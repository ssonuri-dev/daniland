/* =========================================================================
 * 다니랜드 - 물의 순환 (cycle.html) — 과학 › 🌋 지구
 *
 * 할 일 목록에 있던 과학 카드를 사용자가 '만들어 줘' 해서 만들었습니다 (2026-12-06). 지진과 화산과 같은 묶음(지구)·같은 뼈대입니다.
 * 글은 짧게, 그림 위주 — 물방울 하나('방울이')를 따라가며 아이가 해·바람·구름을 직접 움직입니다.
 *
 * 놀이 3가지
 *   trip : 💧 방울이 여행 — 바다에서 ☀️ 해를 꾹 비추면 증발 → 하늘에서 식어 구름(응결) → 🌬️ 바람으로 산 쪽 →
 *          ☁️ 톡톡 모으면 무거워져 🌧️ 비 / ❄️ 눈(봄 햇볕에 녹음) → 🏞️ 강 / 🟫 땅속 / 🌳 나무(잎에서 다시 하늘로) → 바다.
 *          가 본 길(비·눈·강·땅속·나무)을 daniland.cycle.paths 에 모읍니다 (🧭 n/5, 점수 아님)
 *   pot  : 🍲 작은 하늘 — 냄비 물(바다)을 🔥(해)로 데우면 차가운 뚜껑(높은 하늘)에 물방울이 맺히고 커져서 떨어집니다(비).
 *          🧊 뚜껑 위 얼음을 켜고 끄면 맺히는 빠르기가 달라집니다
 *   quiz : 퀴즈 열 문제 — 카드의 ⭐ 는 이것만
 *
 * 지킬 것
 *   - 수증기는 눈에 안 보입니다. 방울이가 수증기일 때는 점선 테두리로만 그리고 '보이지 않는' 이라고 말합니다 (물의 세 모습과 같은 규칙).
 *     냄비 위 하얀 김은 수증기가 아니라 식어서 된 아주 작은 물방울입니다.
 *   - 구름은 수증기가 아니라 아주 작은 물방울(얼음 알갱이)입니다.
 *   - 길은 어느 쪽으로 가도 결국 바다·하늘로 돌아옵니다 — 물이 '없어지는' 길을 만들지 마세요.
 *
 * 기록 키: daniland.best.cycle.quiz · daniland.best.cycle(카드의 ⭐), 가 본 길 daniland.cycle.paths, 마지막 놀이 daniland.cycleAct.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var BEST_KEY = 'daniland.best.cycle';
  var ACT_KEY = 'daniland.cycleAct';
  var PATHS_KEY = 'daniland.cycle.paths';
  var TWO_PI = Math.PI * 2;
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var PRAISE = ['물 박사!', '최고예요!', '척척박사!'];

  var ACTS = [
    { id: 'trip', name: '방울이 여행', icon: '💧', desc: '물방울 방울이를 따라 바다 → 하늘 → 땅 → 바다로' },
    { id: 'pot',  name: '작은 하늘',   icon: '🍲', desc: '냄비와 차가운 뚜껑으로 비를 만들어 봐요' },
    { id: 'quiz', name: '퀴즈',       icon: '❓', desc: '열 문제 — 맞히면 ⭐' }
  ];

  var ALL_PATHS = [
    { id: 'rain', icon: '🌧️' }, { id: 'snow', icon: '❄️' },
    { id: 'river', icon: '🏞️' }, { id: 'ground', icon: '🟫' }, { id: 'tree', icon: '🌳' }
  ];

  // 퀴즈 — 첫 보기가 정답 (보일 때는 섞습니다)
  var QUIZ = [
    { e: '☀️', q: '바닷물이 해에 데워져서 보이지 않는 수증기가 되는 것을 뭐라고 할까요?', a: ['☀️ 증발', '🧊 얼기', '🌧️ 비'],
      why: '물이 수증기가 되어 공기 속으로 날아가는 것을 증발이라고 해요.' },
    { e: '💧', q: '하늘 높이 올라간 수증기가 식어서 다시 작은 물방울이 되는 것을 뭐라고 할까요?', a: ['💧 응결', '☀️ 증발', '🧊 녹기'],
      why: '수증기가 식어서 물방울이 되는 것을 응결이라고 해요. 이렇게 구름이 생겨요.' },
    { e: '☁️', q: '구름은 무엇으로 되어 있을까요?', a: ['💧 아주 작은 물방울과 얼음 알갱이', '🍭 솜사탕', '💨 연기'],
      why: '구름은 아주아주 작은 물방울과 얼음 알갱이가 잔뜩 모인 거예요.' },
    { e: '🧂', q: '바닷물은 짠데, 빗물은 왜 안 짤까요?', a: ['🧂 소금은 바다에 남고 물만 올라가서', '🍬 하늘에서 설탕을 섞어서', '🌈 무지개가 소금을 먹어서'],
      why: '물이 증발할 때 소금은 따라가지 못하고 바다에 남아요. 그래서 빗물은 짜지 않아요.' },
    { e: '🌧️', q: '구름 속 작은 물방울이 서로 모여 무거워지면 어떻게 될까요?', a: ['🌧️ 비나 눈이 되어 떨어져요', '🎈 더 높이 올라가요', '💨 그냥 사라져요'],
      why: '작은 물방울 아주 많이가 모여야 빗방울 하나가 돼요. 무거워지면 땅으로 떨어져요.' },
    { e: '❄️', q: '아주 추운 날 구름에서 내리는 것은 무엇일까요?', a: ['❄️ 눈', '🌧️ 따뜻한 비', '🧃 주스'],
      why: '추운 날에는 구름 속 얼음 알갱이가 녹지 않고 그대로 내려와 눈이 돼요.' },
    { e: '🏞️', q: '땅에 내린 빗물은 어디로 갈까요?', a: ['🏞️ 강과 땅속을 지나 바다로', '🚀 우주로', '🕳️ 그냥 없어져요'],
      why: '빗물은 강을 따라 흐르거나 땅속으로 스며들어 천천히 흘러서, 결국 바다로 돌아가요.' },
    { e: '🌳', q: '나무는 뿌리로 마신 물을 어디로 내보낼까요?', a: ['🍃 잎에서 수증기로', '🌸 꽃에서 비로', '🪵 줄기로 흘려요'],
      why: '나무는 잎의 아주 작은 구멍으로 수증기를 내보내요. 그 물이 다시 하늘로 가요.' },
    { e: '🌊', q: '지구의 물은 대부분 어디에 있을까요?', a: ['🌊 바다', '🏞️ 강', '☁️ 구름'],
      why: '지구의 물 100방울 가운데 97방울쯤이 바닷물이에요.' },
    { e: '🌫️', q: '땅 가까이에 생긴 구름을 뭐라고 할까요?', a: ['🌫️ 안개', '🌈 무지개', '⚡ 번개'],
      why: '안개는 땅 가까이에 생긴 구름이에요. 안개 속을 걸으면 구름 속을 걷는 셈이에요.' },
    { e: '🔆', q: '물을 하늘로 올려 보내는 힘은 어디서 올까요?', a: ['☀️ 해의 열', '🌙 달빛', '🚗 자동차'],
      why: '해가 물을 데워 하늘로 올리고, 지구가 끌어당겨서 비와 눈으로 내려요.' },
    { e: '🦖', q: '아주 옛날 공룡이 마시던 물은 지금 어디 있을까요?', a: ['🔄 돌고 돌아 지금도 지구에 있어요', '🦖 공룡이 다 마셔서 없어요', '🚀 모두 우주로 날아갔어요'],
      why: '지구의 물은 없어지지 않고 계속 돌아요. 우리가 마시는 물도 공룡이 마시던 물일 수 있어요.' },
    { e: '🥤', q: '차가운 컵 겉에 물방울이 맺히는 것은 무엇이 생기는 것과 같을까요?', a: ['☁️ 구름', '🌋 화산', '🌊 쓰나미'],
      why: '공기 속 수증기가 차가운 곳에서 물방울이 되는 것 — 구름이 생기는 것과 같은 일이에요.' }
  ];
  var QUIZ_ROUNDS = 10;

  var el = {
    stage: document.getElementById('stage'),
    canvas: document.getElementById('canvas'),
    say: document.getElementById('say'),
    ctrl: document.getElementById('ctrl'),
    label: document.getElementById('questLabel'),
    speakBtn: document.getElementById('speakBtn'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    backBtn: document.getElementById('backBtn'),
    voiceBtn: document.getElementById('voiceBtn'),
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

  var ctx = el.canvas.getContext('2d');

  var state = {
    act: UI.loadValue(ACT_KEY) || 'trip',
    playing: false,
    deck: [], round: 0, stars: 0, locked: false,
    prompt: ''
  };
  if (!findAct(state.act)) state.act = 'trip';

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }

  /* ---------- 캔버스 ---------- */

  var W = 0, H = 0, dpr = 1;
  var pageEl = document.querySelector('.sci-page');

  function fit() {
    if (pageEl) pageEl.style.height = (document.documentElement.clientHeight || window.innerHeight) + 'px';
    var w = el.stage.clientWidth, h = el.stage.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w; H = h;
    el.canvas.width = Math.round(w * dpr);
    el.canvas.height = Math.round(h * dpr);
    el.canvas.style.width = w + 'px';
    el.canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function emoji(ch, x, y, size) {
    ctx.font = Math.round(size) + 'px ' + EMOJI_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, x, y);
  }

  function roundRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function tag(text, x, y, opt) {
    opt = opt || {};
    var size = opt.size || 13;
    ctx.font = (opt.bold === false ? '' : '700 ') + size + 'px "Nanum Gothic", sans-serif';
    var w = ctx.measureText(text).width + 14, h = size + 10;
    var bx = opt.align === 'right' ? x - w : (opt.align === 'left' ? x : x - w / 2);
    bx = clamp(bx, 4, Math.max(4, W - w - 4));
    ctx.fillStyle = opt.bg || 'rgba(255,255,255,0.9)';
    roundRect(bx, y - h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = opt.color || '#3a2f3a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 7, y + 1);
    return { x: bx, y: y - h / 2, w: w, h: h };
  }

  /* =====================================================================
   * 💧 방울이 여행
   * ===================================================================== */

  var trip = {
    step: 'sea',      // sea → rise → cloud → wind → gather → choose → fall → ground → (river·soak·tree) → home  (눈: snow → melt)
    form: 'drop',     // drop · vapor · snow
    x: 0, y: 0, size: 1,
    heat: 0, melt: 0, gather: 0,
    hold: false,
    mv: null,         // { pts, dur, t, cb }
    cloud: null,      // { x, y, k(0~1 나타남), dark }
    snowcap: 0,
    rain: [],
    stage: '',        // 바탕 화살 중 밝힐 것: evap · cond · fall · flow
    seen: loadPaths()
  };

  function loadPaths() {
    try { var v = JSON.parse(UI.loadValue(PATHS_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function markPath(id) {
    if (trip.seen.indexOf(id) < 0) { trip.seen.push(id); UI.saveValue(PATHS_KEY, JSON.stringify(trip.seen)); }
    el.score.textContent = '🧭 ' + trip.seen.length + '/' + ALL_PATHS.length;
  }

  // 풍경 — 왼쪽 바다, 가운데 들판과 나무, 오른쪽 산
  function geo() {
    var seaY = H * 0.66;
    return {
      seaY: seaY, shoreX: W * 0.36, fieldY: seaY - H * 0.04,
      peakX: W * 0.8, peakY: H * 0.3, treeX: W * 0.53,
      cloudY: H * 0.17, sunX: Math.min(W * 0.1, 60) + 10, sunY: Math.min(H * 0.12, 50) + 6
    };
  }

  function landY(g, x) {
    if (x < g.shoreX) return g.seaY + 6;
    if (x < W * 0.43) return lerp(g.seaY, g.fieldY, ease((x - g.shoreX) / (W * 0.43 - g.shoreX)));
    if (x < W * 0.62) return g.fieldY;
    if (x < g.peakX) return lerp(g.fieldY, g.peakY, ease((x - W * 0.62) / (g.peakX - W * 0.62)));
    return lerp(g.peakY, g.seaY - H * 0.12, ease((x - g.peakX) / (W - g.peakX)));
  }

  function riverPts(g, fromPeak) {
    var pts = [];
    var xs = fromPeak ? [g.peakX - W * 0.03, W * 0.72, W * 0.66, W * 0.6] : [];
    xs = xs.concat([W * 0.56, W * 0.48, W * 0.42, g.shoreX + 4, g.shoreX - W * 0.05]);
    xs.forEach(function (x) { pts.push([x, x < g.shoreX ? g.seaY + 14 : landY(g, x) - 3]); });
    return pts;
  }

  function startTrip() {
    var g = geo();
    trip.step = 'sea'; trip.form = 'drop'; trip.heat = 0; trip.melt = 0; trip.gather = 0; trip.hold = false;
    trip.mv = null; trip.cloud = null; trip.snowcap = 0; trip.rain = []; trip.stage = '';
    trip.x = W * 0.18; trip.y = g.seaY + 16; trip.size = 1;
    el.score.textContent = '🧭 ' + trip.seen.length + '/' + ALL_PATHS.length;
    hideSay();
    say('나는 바닷물 방울이야! 해를 꾹 비춰 줄래?');
    ctrlTrip();
  }

  function ctrlTrip() {
    var s = trip.step;
    if (s === 'sea') buildCtrl([{ text: '☀️ 꾹 해 비추기', big: true, go: true, hold: function (on) { trip.hold = on; } }]);
    else if (s === 'wind') buildCtrl([{ text: '🌬️ 바람 불기', big: true, go: true, fn: blowWind }]);
    else if (s === 'gather') buildCtrl([{ text: '☁️ 톡톡 모으기 (' + trip.gather + '/5)', big: true, go: true, fn: gatherTap }]);
    else if (s === 'choose') buildCtrl([
      { text: '🌧️ 들판에 비', big: true, fn: function () { fall('rain'); } },
      { text: '❄️ 산꼭대기에 눈', big: true, fn: function () { fall('snow'); } }
    ]);
    else if (s === 'melt') buildCtrl([{ text: '🌸 꾹 봄 햇볕', big: true, go: true, hold: function (on) { trip.hold = on; } }]);
    else if (s === 'ground') buildCtrl([
      { text: '🏞️ 강물 따라', big: true, fn: goRiver },
      { text: '🟫 땅속으로', big: true, fn: goSoak },
      { text: '🌳 나무 뿌리로', big: true, fn: goTree }
    ]);
    else if (s === 'home') buildCtrl([{ text: '🔁 한 바퀴 더', big: true, go: true, fn: startTrip }]);
    else buildCtrl([]);
  }

  function moveAlong(pts, dur, cb) {
    var lens = [], total = 0;
    for (var i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
    trip.mv = { pts: pts, lens: lens, total: total || 1, dur: dur, t: 0, cb: cb };
    trip.step = 'move';
    ctrlTrip();
  }

  function stepMove(dt) {
    var m = trip.mv;
    if (!m) return;
    m.t += dt;
    var u = ease(m.t / m.dur) * m.total, i = 0;
    while (i < m.lens.length - 1 && u > m.lens[i]) { u -= m.lens[i]; i++; }
    var a = m.pts[i], b = m.pts[i + 1], k = m.lens[i] ? clamp(u / m.lens[i], 0, 1) : 1;
    trip.x = lerp(a[0], b[0], k); trip.y = lerp(a[1], b[1], k);
    if (m.t >= m.dur) { trip.mv = null; if (m.cb) m.cb(); }
  }

  function stepTrip(dt) {
    var g = geo();
    if (trip.step === 'sea' && trip.hold) {
      trip.heat = Math.min(1, trip.heat + dt * 0.4);
      if (trip.heat >= 1) evaporate(g, trip.x, trip.y);
    }
    if (trip.step === 'melt' && trip.hold) {
      trip.melt = Math.min(1, trip.melt + dt * 0.4);
      trip.snowcap = 1 - trip.melt;
      if (trip.melt >= 1) {
        trip.form = 'drop';
        trip.stage = 'flow';
        say('눈이 녹아 물이 됐어요! 산에서 강물을 따라 졸졸 내려가요.');
        moveAlong(riverPts(g, true), 6, home);
      }
    }
    if (trip.step === 'sea' && !trip.hold) trip.heat = Math.max(0, trip.heat - dt * 0.15);
    if (trip.mv) stepMove(dt);
    if (trip.cloud) {
      trip.cloud.k = Math.min(1, trip.cloud.k + dt * 0.6);
      if (trip.cloudFollow) { trip.cloud.x = trip.x; }
    }
    trip.rain.forEach(function (r) { r.y += r.vy * dt; });
    trip.rain = trip.rain.filter(function (r) { return r.y < landY(g, r.x); });
  }

  function evaporate(g, x, y) {
    trip.form = 'vapor';
    trip.stage = 'evap';
    say('따뜻해진 방울이가 보이지 않는 수증기가 되어 하늘로 올라가요. 이걸 증발이라고 해요. 소금은 바다에 남아요!');
    moveAlong([[x, y], [x + W * 0.03, H * 0.42], [x + W * 0.05, g.cloudY]], 4.5, function () { makeCloud(g); });
  }

  function makeCloud(g) {
    trip.form = 'drop';
    trip.size = 0.55;
    trip.cloud = { x: trip.x, y: g.cloudY, k: 0, dark: 0 };
    trip.stage = 'cond';
    var overSea = trip.x < g.shoreX + W * 0.05;
    say('높은 하늘은 추워요. 수증기가 식어서 아주 작은 물방울이 됐어요. 이걸 응결이라고 해요. 작은 물방울이 잔뜩 모이면 구름!');
    trip.step = overSea ? 'wind' : 'gather';
    ctrlTrip();
  }

  function blowWind() {
    var g = geo();
    if (window.SFX) SFX.tap();
    trip.cloudFollow = true;
    trip.wind = 1;
    say('바람이 구름을 산 쪽으로 데려가요. 쌩쌩!');
    moveAlong([[trip.x, trip.y], [W * 0.7, g.cloudY]], 3.5, function () {
      trip.cloudFollow = false;
      trip.wind = 0;
      trip.step = 'gather';
      trip.gather = 0;
      say('구름 속 작은 물방울들을 모아 봐요. 톡톡!');
      ctrlTrip();
    });
  }

  function gatherTap() {
    if (trip.step !== 'gather') return;
    trip.gather += 1;
    trip.size = 0.55 + trip.gather * 0.12;
    if (trip.cloud) trip.cloud.dark = trip.gather / 5;
    if (window.SFX) SFX.pop();
    if (trip.gather >= 5) {
      trip.step = 'choose';
      say('작은 물방울들이 모여 방울이가 커지고 무거워졌어요! 어디로 내릴까요?');
    }
    ctrlTrip();
  }

  function fall(kind) {
    var g = geo();
    trip.stage = 'fall';
    trip.size = 1;
    if (window.SFX) SFX.tap();
    for (var i = 0; i < 26; i++) {
      trip.rain.push({ x: trip.cloud.x + (Math.random() - 0.5) * W * 0.18, y: trip.cloud.y + Math.random() * 30, vy: kind === 'snow' ? 40 + Math.random() * 30 : 160 + Math.random() * 80, snow: kind === 'snow' });
    }
    markPath(kind);
    if (kind === 'rain') {
      trip.form = 'drop';
      say('비가 되어 톡톡 떨어져요!');
      moveAlong([[trip.x, trip.y], [W * 0.57, g.fieldY - 10]], 1.8, function () {
        trip.cloud = null;
        trip.step = 'ground';
        trip.stage = 'flow';
        say('들판에 톡! 이제 어디로 갈까요?');
        ctrlTrip();
      });
    } else {
      trip.form = 'snow';
      say('추운 산꼭대기에는 눈이 되어 펄펄 내려요.');
      moveAlong([[trip.x, trip.y], [g.peakX, g.peakY - 10]], 3.5, function () {
        trip.cloud = null;
        trip.snowcap = 1;
        trip.melt = 0;
        trip.step = 'melt';
        say('하얗게 쌓였어요. 겨울이 지나 봄이 오면? 봄 햇볕을 꾹 비춰 봐요.');
        ctrlTrip();
      });
    }
  }

  function goRiver() {
    var g = geo();
    markPath('river');
    say('강물을 따라 졸졸 흘러서 바다로 가요.');
    moveAlong([[trip.x, trip.y]].concat(riverPts(g, false).slice(1)), 5, home);
  }

  function goSoak() {
    var g = geo();
    markPath('ground');
    trip.under = true;
    say('땅속으로 스며들었어요. 흙과 돌 틈으로 아주 천천히 흘러요. 우물물과 샘물이 이 물이에요.');
    moveAlong([[trip.x, trip.y], [trip.x, g.fieldY + H * 0.12], [g.shoreX, g.seaY + H * 0.14], [g.shoreX - W * 0.08, g.seaY + H * 0.1], [g.shoreX - W * 0.1, g.seaY + 16]], 8, function () { trip.under = false; home(); });
  }

  function goTree() {
    var g = geo();
    markPath('tree');
    trip.under = true;
    say('나무가 뿌리로 쭉 마셨어요. 줄기를 타고 잎까지 올라가요.');
    var top = g.fieldY - treeH(g);
    moveAlong([[trip.x, trip.y], [g.treeX, g.fieldY + H * 0.05], [g.treeX, top + 10]], 3.5, function () {
      trip.under = false;
      trip.form = 'vapor';
      trip.stage = 'evap';
      say('잎의 아주 작은 구멍으로 수증기가 되어 나갔어요. 다시 하늘로!');
      moveAlong([[trip.x, trip.y], [g.treeX + W * 0.04, g.cloudY]], 4, function () { makeCloud(g); });
    });
  }

  function home() {
    var g = geo();
    trip.step = 'home';
    trip.form = 'drop';
    trip.stage = '';
    trip.x = clamp(trip.x, 20, g.shoreX - 20);
    trip.y = g.seaY + 16;
    if (window.SFX) SFX.correct();
    say('바다로 돌아왔어요! 한 바퀴! 물은 이렇게 끝없이 돌고 돌아요. 이걸 물의 순환이라고 해요.');
    showSay('🔄 한 바퀴!');
    ctrlTrip();
  }

  function treeH(g) { return Math.min(H * 0.2, 110); }

  /* ---------- 방울이 여행 그리기 ---------- */

  function drawTrip() {
    var g = geo();
    // 하늘
    var sky = ctx.createLinearGradient(0, 0, 0, g.seaY);
    sky.addColorStop(0, '#9fd3ff');
    sky.addColorStop(1, '#e3f4ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    // 해
    var hot = (trip.step === 'sea' || trip.step === 'melt') && trip.hold;
    var sr = Math.min(28, W * 0.06) * (hot ? 1.15 + Math.sin(clock * 10) * 0.05 : 1);
    ctx.fillStyle = 'rgba(255,210,80,' + (hot ? 0.45 : 0.25) + ')';
    ctx.beginPath(); ctx.arc(g.sunX, g.sunY, sr * 1.7, 0, TWO_PI); ctx.fill();
    ctx.fillStyle = '#ffcf3a';
    ctx.beginPath(); ctx.arc(g.sunX, g.sunY, sr, 0, TWO_PI); ctx.fill();
    if (hot) {
      ctx.strokeStyle = 'rgba(255,190,60,0.6)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -clock * 40;
      ctx.beginPath(); ctx.moveTo(g.sunX, g.sunY); ctx.lineTo(trip.x, trip.y); ctx.stroke();
      ctx.setLineDash([]);
    }

    drawCycleArrows(g);

    // 바다
    ctx.fillStyle = '#4a9ad8';
    ctx.beginPath();
    ctx.moveTo(0, g.seaY);
    for (var x = 0; x <= g.shoreX + 10; x += 6) ctx.lineTo(x, g.seaY + Math.sin(x * 0.05 + clock * 2) * 2);
    ctx.lineTo(g.shoreX + 10, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    // 땅
    ctx.fillStyle = '#9b7b5c';
    ctx.beginPath();
    ctx.moveTo(g.shoreX - 4, H);
    for (var x1 = g.shoreX - 4; x1 <= W; x1 += 5) ctx.lineTo(x1, landY(g, x1));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    // 풀
    ctx.strokeStyle = '#6fbf4a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (var x2 = W * 0.4; x2 <= W; x2 += 5) { var y2 = landY(g, x2); if (x2 === W * 0.4) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2); }
    ctx.stroke();
    // 땅속 물 (지하수) — 옅은 파란 띠
    ctx.fillStyle = 'rgba(70,150,235,0.55)';
    ctx.beginPath();
    ctx.moveTo(g.shoreX - 4, g.seaY + H * 0.08);
    ctx.lineTo(W * 0.75, g.fieldY + H * 0.1);
    ctx.lineTo(W * 0.75, g.fieldY + H * 0.16);
    ctx.lineTo(g.shoreX - 4, g.seaY + H * 0.2);
    ctx.closePath(); ctx.fill();
    tag('땅속 물', W * 0.66, g.fieldY + H * 0.13, { size: 11, bold: false });
    // 산꼭대기 눈
    if (trip.snowcap > 0) {
      ctx.fillStyle = 'rgba(255,255,255,' + trip.snowcap + ')';
      ctx.beginPath();
      var sw = W * 0.07;
      ctx.moveTo(g.peakX - sw, landY(g, g.peakX - sw) - 1);
      for (var x3 = g.peakX - sw; x3 <= g.peakX + sw; x3 += 4) ctx.lineTo(x3, landY(g, x3) - 5);
      ctx.lineTo(g.peakX + sw, landY(g, g.peakX + sw) + 4);
      ctx.lineTo(g.peakX - sw, landY(g, g.peakX - sw) + 4);
      ctx.closePath(); ctx.fill();
    }
    // 강
    var rp = riverPts(g, true);
    ctx.strokeStyle = '#5aa7e0';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    rp.forEach(function (p, i) { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
    ctx.stroke();
    // 나무
    drawTree(g);
    // 비·눈
    trip.rain.forEach(function (r) {
      if (r.snow) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r.x + Math.sin(r.y * 0.05) * 4, r.y, 3, 0, TWO_PI); ctx.fill(); }
      else { ctx.strokeStyle = '#4a8fd0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 1, r.y + 8); ctx.stroke(); }
    });
    // 구름
    if (trip.cloud) drawCloud(trip.cloud.x, trip.cloud.y, ease(trip.cloud.k), trip.cloud.dark);
    // 바람 줄
    if (trip.wind) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2.5;
      for (var i = 0; i < 4; i++) {
        var wx = ((clock * 160 + i * 120) % (W + 100)) - 50, wy = g.cloudY - 30 + i * 18;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 30, wy - 8, wx + 60, wy); ctx.stroke();
      }
    }
    // 방울이
    drawDroplet(trip.x, trip.y + (trip.step === 'sea' || trip.step === 'home' ? Math.sin(clock * 2) * 3 : 0), trip.size, trip.form, trip.under);
    // 가 본 길
    var gx = W - 12;
    for (var j = ALL_PATHS.length - 1; j >= 0; j--) {
      ctx.globalAlpha = trip.seen.indexOf(ALL_PATHS[j].id) >= 0 ? 1 : 0.25;
      emoji(ALL_PATHS[j].icon, gx - 11, 18, 16);
      gx -= 24;
    }
    ctx.globalAlpha = 1;
    // 지금 하는 일 낱말
    var stageWord = { evap: '☀️ 증발', cond: '☁️ 응결', fall: '🌧️ 비·눈', flow: '🏞️ 흘러가기' }[trip.stage];
    if (stageWord) tag(stageWord, W / 2, H - 18, { size: 14 });
  }

  // 바탕의 큰 동그라미 화살 — 지금 단계를 밝힙니다
  function drawCycleArrows(g) {
    var parts = [
      { id: 'evap', x0: W * 0.12, y0: g.seaY - 20, x1: W * 0.2, y1: g.cloudY + 40, label: '증발' },
      { id: 'cond', x0: W * 0.26, y0: g.cloudY + 10, x1: W * 0.58, y1: g.cloudY - 6, label: '응결' },
      { id: 'fall', x0: W * 0.68, y0: g.cloudY + 40, x1: W * 0.7, y1: landY(g, W * 0.7) - 30, label: '비·눈' },
      { id: 'flow', x0: W * 0.6, y0: g.fieldY + 26, x1: W * 0.3, y1: g.seaY + 30, label: '흘러가기' }
    ];
    parts.forEach(function (p) {
      var on = trip.stage === p.id;
      ctx.strokeStyle = on ? 'rgba(255,120,60,0.9)' : 'rgba(255,255,255,0.55)';
      ctx.lineWidth = on ? 4 : 3;
      ctx.setLineDash(on ? [] : [6, 6]);
      ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1); ctx.stroke();
      ctx.setLineDash([]);
      var a = Math.atan2(p.y1 - p.y0, p.x1 - p.x0);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.moveTo(p.x1, p.y1);
      ctx.lineTo(p.x1 - Math.cos(a - 0.4) * 12, p.y1 - Math.sin(a - 0.4) * 12);
      ctx.lineTo(p.x1 - Math.cos(a + 0.4) * 12, p.y1 - Math.sin(a + 0.4) * 12);
      ctx.closePath(); ctx.fill();
    });
  }

  function drawTree(g) {
    var x = g.treeX, base = g.fieldY, th = treeH(g);
    ctx.strokeStyle = '#7a5a3a';
    ctx.lineWidth = 2;
    for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + i * 8, base + 14, x + i * 14, base + 26); ctx.stroke(); }
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(x - 5, base - th * 0.5, 10, th * 0.5);
    ctx.fillStyle = '#4f9f4a';
    [[0, 0.7, 0.3], [-0.22, 0.55, 0.22], [0.22, 0.55, 0.22]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(x + c[0] * th, base - c[1] * th, c[2] * th, 0, TWO_PI); ctx.fill();
    });
  }

  function drawCloud(x, y, k, dark) {
    if (k <= 0) return;
    var s = Math.min(W * 0.11, 70) * k;
    var c = Math.round(255 - dark * 90);
    ctx.fillStyle = 'rgba(' + c + ',' + c + ',' + (c + 5 > 255 ? 255 : c + 5) + ',0.95)';
    ctx.beginPath();
    ctx.arc(x - s * 0.9, y + s * 0.15, s * 0.55, 0, TWO_PI);
    ctx.arc(x - s * 0.3, y - s * 0.2, s * 0.7, 0, TWO_PI);
    ctx.arc(x + s * 0.45, y - s * 0.05, s * 0.6, 0, TWO_PI);
    ctx.arc(x + s * 1.0, y + s * 0.2, s * 0.45, 0, TWO_PI);
    ctx.arc(x, y + s * 0.3, s * 0.6, 0, TWO_PI);
    ctx.fill();
    // 구름 속 작은 물방울 알갱이
    ctx.fillStyle = 'rgba(90,160,230,0.5)';
    for (var i = 0; i < 14; i++) {
      ctx.beginPath(); ctx.arc(x + Math.sin(i * 7.1) * s * 1.1, y + Math.cos(i * 3.3) * s * 0.35, 1.6, 0, TWO_PI); ctx.fill();
    }
  }

  // 방울이 — 눈 둘·웃는 입. 수증기일 땐 점선 테두리(보이지 않는다는 뜻), 눈송이일 땐 하얀 별
  function drawDroplet(x, y, k, form, under) {
    var r = 13 * k;
    ctx.save();
    if (under) ctx.globalAlpha = 0.85;
    if (form === 'vapor') {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(70,130,200,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r * 1.1, 0, TWO_PI); ctx.stroke();
      ctx.setLineDash([]);
      tag('보이지 않는 수증기', x + r + 6, y, { align: 'left', size: 11, bold: false });
    } else if (form === 'snow') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3 + clock;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = '#9cc9ef'; ctx.lineWidth = 1.5; ctx.stroke();
    } else {
      ctx.fillStyle = '#3d8fe0';
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.5);
      ctx.bezierCurveTo(x + r * 0.4, y - r * 0.8, x + r, y - r * 0.2, x + r, y + r * 0.2);
      ctx.arc(x, y + r * 0.2, r, 0, Math.PI);
      ctx.bezierCurveTo(x - r, y - r * 0.2, x - r * 0.4, y - r * 0.8, x, y - r * 1.5);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.45, y - r * 0.2, r * 0.18, r * 0.3, -0.4, 0, TWO_PI); ctx.fill();
    }
    if (form !== 'vapor') {
      ctx.fillStyle = '#20304a';
      ctx.beginPath(); ctx.arc(x - r * 0.32, y + r * 0.1, Math.max(1.5, r * 0.12), 0, TWO_PI); ctx.arc(x + r * 0.32, y + r * 0.1, Math.max(1.5, r * 0.12), 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = '#20304a';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y + r * 0.35, r * 0.25, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    ctx.restore();
  }

  /* =====================================================================
   * 🍲 작은 하늘 — 냄비 물을 데우면 차가운 뚜껑에 맺혀 떨어집니다
   * ===================================================================== */

  var pot = { temp: 20, fire: false, ice: true, drops: [], falling: [], mist: [], count: 0, told: {} };

  function startPot() {
    pot.temp = 20; pot.fire = false; pot.ice = true; pot.drops = []; pot.falling = []; pot.mist = []; pot.count = 0; pot.told = {};
    el.score.textContent = '🍲';
    hideSay();
    say('냄비 속 물은 바다, 불은 해, 얼음을 올린 차가운 뚜껑은 높은 하늘이에요. 불을 꾹 눌러 데워 봐요.');
    ctrlPot();
  }

  function ctrlPot() {
    buildCtrl([
      { text: '🔥 꾹 데우기', big: true, go: true, hold: function (on) { pot.fire = on; } },
      { text: pot.ice ? '🧊 얼음 치우기' : '🧊 얼음 올리기', on: pot.ice, fn: function () {
        pot.ice = !pot.ice;
        if (window.SFX) SFX.tap();
        ctrlPot();
        say(pot.ice ? '얼음을 올렸어요. 뚜껑이 차가워져서 물방울이 더 잘 맺혀요.' : '얼음을 치웠어요. 뚜껑이 덜 차가워서 물방울이 천천히 맺혀요.');
      } }
    ]);
  }

  function potGeom() {
    // 좁은 화면은 냄비를 왼쪽으로 붙여 이름표 자리를 오른쪽에 둡니다 (온도계는 맨 왼쪽)
    var narrow = W < 560, pw = narrow ? W * 0.44 : Math.min(W * 0.55, 320), cx = narrow ? 40 + pw / 2 : W * 0.42;
    var bottom = H * 0.8, ph = Math.min(H * 0.3, pw * 0.6);
    return { cx: cx, left: cx - pw / 2, right: cx + pw / 2, bottom: bottom, top: bottom - ph, water: bottom - ph * 0.55, lid: Math.max(H * 0.2, bottom - ph - H * 0.2) };
  }

  function stepPot(dt) {
    var g = potGeom();
    if (pot.fire) pot.temp = Math.min(100, pot.temp + dt * 22);
    else pot.temp = Math.max(20, pot.temp - dt * 6);
    var e = clamp((pot.temp - 35) / 65, 0, 1);
    // 김(아주 작은 물방울) — 물 위에서 조금 떨어진 곳부터
    if (e > 0.3 && Math.random() < dt * 8 * e) pot.mist.push({ x: lerp(g.left + 20, g.right - 20, Math.random()), y: g.water - 14, life: 1.4 });
    pot.mist.forEach(function (m) { m.y -= dt * 30; m.life -= dt; });
    pot.mist = pot.mist.filter(function (m) { return m.life > 0 && m.y > g.lid + 6; });
    // 뚜껑에 맺히기
    var rate = e * (pot.ice ? 3 : 0.9);
    if (Math.random() < dt * rate * 3) pot.drops.push({ x: lerp(g.left + 12, g.right - 12, Math.random()), r: 0.8 });
    var grow = e * (pot.ice ? 1.4 : 0.5) + (pot.ice ? 0.15 : 0.05) * (pot.temp > 25 ? 1 : 0);
    pot.drops.forEach(function (d) { d.r += dt * grow * (0.6 + Math.random() * 0.8); });
    // 가까운 방울끼리 합치기
    for (var i = 0; i < pot.drops.length; i++) for (var j = i + 1; j < pot.drops.length; j++) {
      var a = pot.drops[i], b = pot.drops[j];
      if (a.r > 0 && b.r > 0 && Math.abs(a.x - b.x) < (a.r + b.r) * 0.9) { a.r = Math.sqrt(a.r * a.r + b.r * b.r); a.x = (a.x + b.x) / 2; b.r = 0; }
    }
    pot.drops = pot.drops.filter(function (d) { return d.r > 0; });
    if (pot.drops.length && !pot.told.form) { pot.told.form = true; say('뚜껑 안쪽에 물방울이 맺혀요! 보이지 않는 수증기가 차가운 뚜껑에 닿아 다시 물이 됐어요. 구름이 생기는 것과 같아요.'); }
    for (var k = pot.drops.length - 1; k >= 0; k--) {
      if (pot.drops[k].r > 5) { pot.falling.push({ x: pot.drops[k].x, y: g.lid + 6, r: pot.drops[k].r, vy: 0 }); pot.drops.splice(k, 1); }
    }
    pot.falling.forEach(function (f) { f.vy += 500 * dt; f.y += f.vy * dt; });
    for (var m = pot.falling.length - 1; m >= 0; m--) {
      if (pot.falling[m].y >= g.water) {
        pot.falling.splice(m, 1);
        pot.count += 1;
        if (window.SFX && pot.count % 3 === 1) SFX.pop();
        if (!pot.told.fall) { pot.told.fall = true; say('톡! 물방울이 커지고 무거워져서 떨어졌어요. 하늘에서 비가 내리는 것과 똑같아요.'); }
      }
    }
  }

  function drawPot() {
    var g = potGeom();
    ctx.fillStyle = '#f3f8ff';
    ctx.fillRect(0, 0, W, H);
    // 가스레인지·불
    ctx.fillStyle = '#5a5f70';
    ctx.fillRect(g.left - 20, g.bottom + 14, g.right - g.left + 40, 14);
    if (pot.fire) {
      for (var i = 0; i < 7; i++) {
        var fx = lerp(g.left + 20, g.right - 20, i / 6), fh = 14 + Math.random() * 8;
        ctx.fillStyle = 'rgba(80,140,255,0.85)';
        ctx.beginPath(); ctx.moveTo(fx - 6, g.bottom + 14); ctx.quadraticCurveTo(fx, g.bottom + 14 - fh * 1.4, fx + 6, g.bottom + 14); ctx.fill();
      }
    }
    // 냄비
    ctx.fillStyle = '#b9c2d3';
    roundRect(g.left, g.top, g.right - g.left, g.bottom - g.top, 10); ctx.fill();
    ctx.fillStyle = '#e9eef6';
    roundRect(g.left + 6, g.top, g.right - g.left - 12, g.bottom - g.top - 6, 8); ctx.fill();
    // 물 (데워질수록 살짝 붉게)
    var warm = clamp((pot.temp - 20) / 80, 0, 1);
    ctx.fillStyle = 'rgb(' + Math.round(lerp(74, 110, warm)) + ',' + Math.round(lerp(154, 150, warm)) + ',' + Math.round(lerp(216, 210, warm)) + ')';
    ctx.fillRect(g.left + 6, g.water, g.right - g.left - 12, g.bottom - 6 - g.water);
    if (pot.temp > 95) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (var b = 0; b < 8; b++) { ctx.beginPath(); ctx.arc(lerp(g.left + 20, g.right - 20, (b * 0.37 + clock * 0.3) % 1), g.water + 6 + ((clock * 30 + b * 13) % 30), 3, 0, TWO_PI); ctx.fill(); }
    }
    // 냄비 위 벽 (뚜껑까지 이어진 투명한 통)
    ctx.strokeStyle = 'rgba(150,170,200,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(g.left + 3, g.top); ctx.lineTo(g.left + 3, g.lid); ctx.moveTo(g.right - 3, g.top); ctx.lineTo(g.right - 3, g.lid); ctx.stroke();
    // 김
    pot.mist.forEach(function (m) {
      ctx.fillStyle = 'rgba(255,255,255,' + (m.life / 1.4 * 0.7) + ')';
      ctx.beginPath(); ctx.arc(m.x, m.y, 6, 0, TWO_PI); ctx.fill();
    });
    // 뚜껑 + 얼음
    ctx.fillStyle = pot.ice ? '#cfe7ff' : '#dde6f2';
    ctx.fillRect(g.left - 10, g.lid - 8, g.right - g.left + 20, 8);
    if (pot.ice) for (var c = 0; c < 4; c++) emoji('🧊', lerp(g.left + 20, g.right - 20, c / 3), g.lid - 22, 24);
    // 맺힌 물방울·떨어지는 방울
    ctx.fillStyle = '#4a9ad8';
    pot.drops.forEach(function (d) { ctx.beginPath(); ctx.arc(d.x, g.lid + d.r, d.r, 0, TWO_PI); ctx.fill(); });
    pot.falling.forEach(function (f) {
      ctx.beginPath(); ctx.moveTo(f.x, f.y - f.r * 1.8); ctx.quadraticCurveTo(f.x + f.r, f.y, f.x, f.y + f.r); ctx.quadraticCurveTo(f.x - f.r, f.y, f.x, f.y - f.r * 1.8); ctx.fill();
    });
    // 이름표 — 무엇이 무엇과 같은지
    var room = W - g.right > 110, tx = room ? g.right + 10 : g.left - 10, al = room ? 'left' : 'right';
    if (!room && g.left < 110) { tx = g.right - 6; al = 'right'; }
    tag('🧊 차가운 뚜껑 = ☁️ 하늘', tx, g.lid - 4, { align: al, size: 12 });
    tag('🌊 냄비 물 = 바다', tx, g.water + 18, { align: al, size: 12 });
    tag('🔥 불 = ☀️ 해', tx, g.bottom + 22, { align: al, size: 12 });
    if (pot.count) tag('🌧️ 비 ' + pot.count + '방울', 10, 18, { align: 'left', size: 13 });
    // 온도계
    var thRight = room && W >= 560;   // 좁은 화면은 이름표가 오른쪽을 쓰니 온도계는 왼쪽
    var thX = thRight ? W - 24 : 18, t0 = g.lid, t1 = g.bottom;
    ctx.fillStyle = '#fff';
    roundRect(thX - 6, t0, 12, t1 - t0, 6); ctx.fill();
    ctx.fillStyle = '#ff6b6b';
    var lv = (pot.temp - 0) / 100;
    roundRect(thX - 3, lerp(t1, t0, lv), 6, (t1 - t0) * lv - 3, 3); ctx.fill();
    ctx.font = '700 12px "Nanum Gothic", sans-serif';
    ctx.fillStyle = '#3a2f3a';
    ctx.textAlign = thRight ? 'right' : 'left';
    ctx.fillText(Math.round(pot.temp) + '도', thRight ? thX - 10 : thX + 10, lerp(t1, t0, lv));
  }

  /* =====================================================================
   * ❓ 퀴즈
   * ===================================================================== */

  var quiz = { item: null, firstTry: true };

  function startQuiz() {
    state.deck = UI.shuffle(QUIZ.slice()).slice(0, QUIZ_ROUNDS);
    state.round = 0;
    state.stars = 0;
    el.score.textContent = '⭐ 0';
    nextQuiz();
  }

  function nextQuiz() {
    if (state.round >= state.deck.length) return finishQuiz();
    state.locked = false;
    quiz.item = state.deck[state.round];
    quiz.firstTry = true;
    hideSay();
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    var right = quiz.item.a[0];
    buildCtrl(UI.shuffle(quiz.item.a.slice()).map(function (t) {
      return { text: t, big: true, fn: function (b) { pickQuiz(t === right, t, b); } };
    }));
    setLabel(quiz.item.q + ' (' + (state.round + 1) + '/' + state.deck.length + ')');
    state.prompt = quiz.item.q;
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  // 틀리면 그 보기만 흐리게 두고 다시 고르게 합니다 (별은 첫 번에 맞혔을 때만)
  function pickQuiz(ok, text, btn) {
    if (state.locked) return;
    if (window.TTS) TTS.cancel();
    if (!ok) {
      quiz.firstTry = false;
      btn.disabled = true;
      if (window.SFX) SFX.wrong();
      showSay('다시 골라 봐요');
      return;
    }
    state.locked = true;
    btn.classList.add('picked');
    Array.prototype.forEach.call(el.ctrl.children, function (b) { b.disabled = (b !== btn); });
    if (quiz.firstTry) { state.stars += 1; UI.confettiAt(el.stage); }
    if (window.SFX) SFX.correct();
    el.score.textContent = '⭐ ' + state.stars;
    state.round += 1;
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    showSay('⭕ ' + text);
    var t = (quiz.firstTry ? '맞았어요! ' : '') + quiz.item.why;
    setLabel(t);
    state.prompt = t;
    speak(t, function () { setTimeout(nextQuiz, 900); });
  }

  function finishQuiz() {
    if (!state.playing || state.act !== 'quiz') return;
    state.playing = false;
    var total = state.deck.length;
    el.bar.style.width = '100%';
    UI.saveBest(BEST_KEY + '.quiz', state.stars, total);
    UI.saveBest(BEST_KEY, state.stars, total);
    el.endStars.textContent = UI.starLine(state.stars, total);
    el.endTitle.textContent = state.stars === total ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '잘했어요!';
    el.endText.textContent = total + '개 중에 ' + state.stars + '개를 맞혔어요!';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  function drawQuiz() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#f1f8ff');
    bg.addColorStop(1, '#e3f0fb');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (!quiz.item) return;
    var size = Math.min(H * 0.55, W * 0.4);
    emoji(quiz.item.e, W / 2, H * 0.55 + Math.sin(clock * 2) * size * 0.03, size);
  }

  /* ---------- 누르기 — 방울이 여행에서 구름을 톡톡 ---------- */

  el.stage.addEventListener('pointerdown', function (e) {
    if (!state.playing || state.act !== 'trip' || trip.step !== 'gather' || !trip.cloud) return;
    var r = el.stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    var s = Math.min(W * 0.11, 70) * 1.6;
    if (Math.abs(x - trip.cloud.x) < s && Math.abs(y - trip.cloud.y) < s) gatherTap();
  });

  /* ---------- 그리기 · 흐름 ---------- */

  var clock = 0, last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    if (state.playing) {
      if (state.act === 'trip') stepTrip(dt);
      else if (state.act === 'pot') stepPot(dt);
    }
    if (!W) return;
    if (state.act === 'trip') { if (!trip.x) { trip.x = W * 0.18; trip.y = geo().seaY + 16; } drawTrip(); }
    else if (state.act === 'pot') drawPot();
    else drawQuiz();
  }

  // 단추 — fn(누르기) 또는 hold(꾹 누르는 동안 true)
  function buildCtrl(list) {
    el.ctrl.innerHTML = '';
    list.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'chip' + (o.big ? ' big' : '') + (o.go ? ' go' : '') + (o.on ? ' on' : '');
      b.textContent = o.text;
      if (o.off) b.disabled = true;
      if (o.hold) {
        b.classList.add('hold');
        var on = function (e) { if (e) e.preventDefault(); b.classList.add('pressing'); o.hold(true); };
        var off = function () { b.classList.remove('pressing'); o.hold(false); };
        b.addEventListener('pointerdown', on);
        b.addEventListener('pointerup', off);
        b.addEventListener('pointerleave', off);
        b.addEventListener('pointercancel', off);
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      } else {
        b.addEventListener('click', function () { o.fn(b); });
      }
      el.ctrl.appendChild(b);
    });
    setTimeout(fit, 0);
  }

  function showSay(text) { el.say.textContent = text; el.say.hidden = false; clearTimeout(showSay.t); showSay.t = setTimeout(hideSay, 2500); }
  function hideSay() { el.say.hidden = true; }
  function setLabel(text) { el.label.textContent = text; }
  function say(text) { state.prompt = text; setLabel(text); speak(text); }

  /* ---------- 놀이 진행 ---------- */

  function startGame() {
    state.playing = true;
    el.endOverlay.hidden = true;
    el.bar.style.width = '0%';
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    fit();
    if (state.act === 'trip') return startTrip();
    if (state.act === 'pot') return startPot();
    startQuiz();
  }

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + (a.id === state.act ? ' on' : '');
      var mark = '';
      if (a.id === 'quiz') { var best = UI.readBest(BEST_KEY + '.quiz'); if (best) mark = '⭐ ' + best.stars + '/' + best.total; }
      if (a.id === 'trip' && trip.seen.length) mark = '🧭 ' + trip.seen.length + '/' + ALL_PATHS.length;
      b.innerHTML = '<span class="mi">' + a.icon + '</span><span class="mn">' + a.name + '</span><span class="mb">' + mark + '</span>';
      b.addEventListener('click', function () {
        state.act = a.id;
        UI.saveValue(ACT_KEY, a.id);
        Array.prototype.forEach.call(el.modeRow.children, function (x) { x.classList.toggle('on', x === b); });
        el.modeDesc.textContent = a.desc;
      });
      el.modeRow.appendChild(b);
    });
    el.modeDesc.textContent = findAct(state.act).desc;
  }

  el.startBtn.addEventListener('click', function () {
    if (window.TTS) TTS.unlock();
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    startGame();
  });
  el.againBtn.addEventListener('click', function () { startGame(); });
  el.endModes.addEventListener('click', function () {
    if (window.TTS) TTS.cancel();
    el.endOverlay.hidden = true;
    state.playing = false;
    el.ctrl.innerHTML = '';
    hideSay();
    buildModeRow();
    el.startOverlay.hidden = false;
  });
  el.speakBtn.addEventListener('click', function () { speak(state.prompt); });
  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '비는 어디서 올까요?'; } });
  });

  var back = Catalog.backHref('cycle.html');
  bindGo(el.backBtn, back);
  bindGo(el.startHome, back);
  bindGo(el.endHome, 'index.html');

  function bindGo(btn, href) {
    btn.addEventListener('click', function () {
      if (window.TTS) TTS.cancel();
      window.location.href = href;
    });
  }

  /* ---------- 소리 ---------- */

  var speakSeq = 0;
  function speak(text, then) {
    var seq = ++speakSeq, called = false;
    function once() {
      if (called) return;
      called = true;
      if (seq !== speakSeq) return;
      el.speakBtn.classList.remove('speaking');
      if (then) then();
    }
    if (!text || !window.TTS || !TTS.supported) { setTimeout(once, 900 + (text || '').length * 110); return; }
    el.speakBtn.classList.add('speaking');
    TTS.speak(text, LANG, { onend: once });
    setTimeout(once, 1000 + text.length * 200);
  }

  /* ---------- 시작 ---------- */

  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(el.stage);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  buildModeRow();
  fit();
  setLabel('🔄 물의 순환');
  requestAnimationFrame(frame);
})();
