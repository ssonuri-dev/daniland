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
 *          2026-12-07 그림·효과·할 거리·방울이 표정을 다시 만들었습니다 (아래 '방울이 여행' 머리 주석)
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
    { id: 'trip', name: '방울이 여행', art: 'art/study/rainy.webp', desc: '물방울 방울이를 따라 바다 → 하늘 → 땅 → 바다로' },
    { id: 'pot',  name: '작은 하늘',   art: 'art/water.webp', desc: '냄비와 차가운 뚜껑으로 비를 만들어 봐요' },
    { id: 'quiz', name: '퀴즈',       art: 'art/english/quiz.webp', desc: '열 문제를 풀어요' }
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
   *
   * 2026-12-07 다시 만들었습니다 — 사용자: '너무 허접해' (그림이 엉성함 · 움직임이 약함 · 할 거리가 단조로움 ·
   * 방울이에게 정이 안 감). 이야기 차례와 과학 규칙은 그대로 두고:
   *   - 그림: 물결·모래·배·물고기가 있는 바다, 뒷산과 바위산, 땅속 단면(흙켜·자갈·흐르는 지하수), 마을·꽃밭·흔들리는 나무
   *   - 효과: 해를 비추면 바다 곳곳에서 수증기(점선)가 피어오름, 구름 속 번개와 우르르, 빗방울이 튀는 고리, 비 갠 뒤 무지개,
   *           눈이 차츰 쌓였다 녹음, 바다에 돌아오면 친구들이 퐁퐁 뛰어오름
   *   - 할 거리: ☀️ 해(또는 바다)를 직접 꾹 · 구름을 손가락으로 끌어 산으로(바람) · 구름 속 작은 물방울을 하나씩 톡
   *     (단추로도 다 됩니다 — 손이 서툴러도 막히면 안 됨)
   *   - 방울이: 크게, 눈 깜빡임 · 표정(기쁨·더움·추움·무거움·놀람·깜깜) · 말풍선 · 늘어나고 찌부러지기, 바다 친구 셋
   * ===================================================================== */

  var trip = {
    step: 'sea',      // sea → move → wind → gather → choose → (move) → ground/melt → (move) → home
    form: 'drop',     // drop · vapor · snow
    x: 0, y: 0, size: 1,
    heat: 0, melt: 0, gather: 0,
    hold: false,
    mv: null,
    cloud: null,      // { x, y, k(0~1 나타남), dark }
    snowcap: 0, snowTarget: 0,
    rain: [], splashes: [], wisps: [], minis: [], flyers: [], fx: [],
    stage: '',        // 바탕 화살 중 밝힐 것: evap · cond · fall · flow
    mood: 'happy', bub: null, squash: 0, stretch: 0,
    windK: 0, gloom: 0, flash: 0, rainbow: 0, cheer: 0,
    drag: null, under: false, told: {}, run: 0,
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
  /* 그림 (Codex, sci/cycle/ — 2026-12-20 사용자: 물의 순환도 그림으로). 방울이는 표정마다 한 장(drop-<표정>), 눈송이·작은 친구 셋·해·구름·나무·집·배·물고기·갈매기·
     냄비 놀이의 가스버너. 땅·바다·강·땅속 물·화살은 길을 계산해 그리는 그림이라 캔버스 그대로이고, 그림을 못 받으면 예전 캔버스 그림으로 그립니다 */
  var CI = {};
  ['drop-happy', 'drop-blink', 'drop-hot', 'drop-cold', 'drop-heavy', 'drop-wow', 'drop-dark', 'snow', 'mini1', 'mini2', 'mini3', 'sun',
   'cloud', 'cloud-dark', 'tree', 'house1', 'house2', 'boat', 'pine', 'flowers', 'fish', 'stove', 'gull'].forEach(function (n) {
    var im = new Image(); im.src = 'sci/cycle/' + n + '.webp'; CI[n] = im;
  });
  CI.ice = new Image(); CI.ice.src = 'sci/float/ice.webp';
  function ok(n) { var im = CI[n]; return !!(im && im.complete && im.naturalWidth); }
  // 그림 한 장 — 가운데 (x, y), 너비 w. 그린 높이를 돌려줌
  function pic(n, x, y, w, flip) {
    var im = CI[n], h = w * im.naturalHeight / im.naturalWidth;
    if (flip) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
    else ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
    return h;
  }
  // 밑동 (x, bottom) 에 너비 w
  function picOn(n, x, bottom, w) { var im = CI[n], h = w * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, x - w / 2, bottom - h, w, h); return h; }

  function geo() {
    var seaY = H * 0.66;
    return {
      seaY: seaY, shoreX: W * 0.36, fieldY: seaY - H * 0.04,
      peakX: W * 0.8, peakY: H * 0.3, treeX: W * 0.53,
      cloudY: H * 0.17, sunX: Math.min(W * 0.1, 60) + 14, sunY: Math.min(H * 0.12, 50) + 10,
      R: clamp(Math.min(W, H) * 0.045, 15, 26)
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

  // 방울이의 말풍선
  function talk(text, mood) {
    trip.bub = { text: text, t: 0 };
    if (mood) trip.mood = mood;
  }

  function startTrip() {
    var g = geo();
    trip.step = 'sea'; trip.form = 'drop'; trip.heat = 0; trip.melt = 0; trip.gather = 0; trip.hold = false;
    trip.mv = null; trip.cloud = null; trip.snowcap = 0; trip.snowTarget = 0;
    trip.rain = []; trip.splashes = []; trip.wisps = []; trip.minis = []; trip.flyers = []; trip.fx = [];
    trip.stage = ''; trip.windK = 0; trip.gloom = 0; trip.flash = 0; trip.rainbow = 0; trip.cheer = 0;
    trip.drag = null; trip.under = false; trip.squash = 0; trip.stretch = 0; trip.told = {};
    trip.run = (trip.run || 0) + 1; trip.raining = false; trip.inTree = false; trip.wind = 0; trip.cloudFollow = false;
    trip.x = W * 0.2; trip.y = g.seaY + g.R * 1.1; trip.size = 1;
    el.score.textContent = '🧭 ' + trip.seen.length + '/' + ALL_PATHS.length;
    hideSay();
    talk('안녕! 나는 방울이야!', 'happy');
    say('나는 바닷물 방울이야! 해를 꾹 눌러서 비춰 줄래?');
    ctrlTrip();
  }

  function ctrlTrip() {
    var s = trip.step;
    if (s === 'sea') buildCtrl([{ text: '☀️ 꾹 해 비추기', big: true, go: true, hold: function (on) { trip.hold = on; } }]);
    else if (s === 'wind') buildCtrl([{ text: '🌬️ 바람 불기', big: true, go: true, fn: blowWind }]);
    else if (s === 'gather') buildCtrl([{ text: '☁️ 톡톡 모으기 (' + trip.gather + '/5)', big: true, go: true, fn: function () { gatherTap(-1); } }]);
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
    if (trip.bub) { trip.bub.t += dt; if (trip.bub.t > 2.8) trip.bub = null; }
    trip.squash = Math.max(0, trip.squash - dt * 3);
    trip.flash = Math.max(0, trip.flash - dt * 2.5);
    trip.cheer = Math.max(0, trip.cheer - dt * 0.4);
    var windGoal = trip.drag || trip.wind ? 1 : 0;
    trip.windK += (windGoal - trip.windK) * Math.min(1, dt * 3);
    var gloomGoal = (trip.step === 'gather' || trip.step === 'choose') ? trip.gather / 5 * 0.6 : (trip.raining ? 0.6 : 0);
    trip.gloom += (gloomGoal - trip.gloom) * Math.min(1, dt * 1.5);
    if (trip.rainbowOn) trip.rainbow = Math.min(1, trip.rainbow + dt * 0.5);
    else trip.rainbow = Math.max(0, trip.rainbow - dt * 0.5);

    // ☀️ 바다 데우기 — 바다 곳곳에서도 수증기가 피어오릅니다
    if (trip.step === 'sea') {
      if (trip.hold) {
        trip.heat = Math.min(1, trip.heat + dt * 0.35);
        if (!trip.told.h1) { trip.told.h1 = true; talk('으쌰, 따뜻해~', 'hot'); }
        if (trip.heat > 0.6 && !trip.told.h2) { trip.told.h2 = true; talk('몸이 가벼워져!', 'hot'); }
        if (Math.random() < dt * 14 * trip.heat) {
          trip.wisps.push({ x: Math.random() * (g.shoreX - 10), y: g.seaY + 2, t: 0, life: 2.2 + Math.random(), r: 4 + Math.random() * 4, ph: Math.random() * 6 });
        }
        if (trip.heat >= 1) evaporate(g, trip.x, trip.y);
      } else trip.heat = Math.max(0, trip.heat - dt * 0.15);
    }
    if (trip.step === 'melt' && trip.hold) {
      trip.melt = Math.min(1, trip.melt + dt * 0.35);
      trip.snowcap = 1 - trip.melt;
      if (Math.random() < dt * 10) trip.fx.push({ kind: 'drip', x: g.peakX + (Math.random() - 0.5) * W * 0.12, y: g.peakY + 6, vy: 30, t: 0, life: 0.8 });
      if (!trip.told.m1) { trip.told.m1 = true; talk('녹는다~ 간질간질!', 'happy'); }
      if (trip.melt >= 1) {
        trip.form = 'drop';
        trip.stage = 'flow';
        talk('졸졸졸~ 내려가자!', 'wow');
        say('눈이 녹아 물이 됐어요! 산에서 강물을 따라 졸졸 내려가요.');
        moveAlong(riverPts(g, true), 6, home);
      }
    }
    if (trip.snowcap < trip.snowTarget) trip.snowcap = Math.min(trip.snowTarget, trip.snowcap + dt * 0.35);
    if (trip.mv) stepMove(dt);
    if (trip.cloud) {
      trip.cloud.k = Math.min(1, trip.cloud.k + dt * 0.6);
      if (trip.cloudFollow) trip.cloud.x = trip.x;
    }
    // 수증기 줄기
    trip.wisps.forEach(function (w) { w.t += dt; w.y -= dt * 38; w.x += Math.sin(w.t * 3 + w.ph) * dt * 10; });
    trip.wisps = trip.wisps.filter(function (w) { return w.t < w.life; });
    // 모여드는 작은 물방울 (구름이 생길 때 · 톡 눌렀을 때)
    trip.flyers.forEach(function (f) { f.t += dt; });
    trip.flyers = trip.flyers.filter(function (f) { if (f.t >= f.dur) { if (f.cb) f.cb(); return false; } return true; });
    // 비·눈
    trip.rain.forEach(function (r) { r.y += r.vy * dt; if (r.snow) r.x += Math.sin(r.y * 0.04 + r.ph) * dt * 30; });
    trip.rain = trip.rain.filter(function (r) {
      var gy = landY(g, r.x);
      if (r.y < gy) return true;
      if (!r.snow) trip.splashes.push({ x: r.x, y: gy, t: 0 });
      return false;
    });
    if (trip.raining && trip.cloud && trip.rain.length < 90) {
      for (var i = 0; i < 3; i++) trip.rain.push(newDrop(trip.raining === 'snow'));
    }
    trip.splashes.forEach(function (s) { s.t += dt; });
    trip.splashes = trip.splashes.filter(function (s) { return s.t < 0.45; });
    trip.fx.forEach(function (p) { p.t += dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.kind !== 'drip') p.vy += 500 * dt; });
    trip.fx = trip.fx.filter(function (p) { return p.t < p.life; });
  }

  function newDrop(snow) {
    var c = trip.cloud, s = cloudSize();
    return { x: c.x + (Math.random() - 0.5) * s * 2.6, y: c.y + s * 0.3 + Math.random() * 10, vy: snow ? 40 + Math.random() * 30 : 260 + Math.random() * 120,
             snow: snow, ph: Math.random() * 6 };
  }

  function evaporate(g, x, y) {
    trip.form = 'vapor';
    trip.stage = 'evap';
    talk('날아간다~!', 'wow');
    if (window.SFX) SFX.pop();
    for (var i = 0; i < 6; i++) trip.wisps.push({ x: x + (Math.random() - 0.5) * 40, y: y, t: 0, life: 2.4, r: 5 + Math.random() * 4, ph: Math.random() * 6 });
    say('따뜻해진 방울이가 보이지 않는 수증기가 되어 하늘로 올라가요. 이걸 증발이라고 해요. 소금은 바다에 남아요!');
    moveAlong([[x, y], [x + W * 0.03, H * 0.42], [x + W * 0.05, g.cloudY]], 4.5, function () { makeCloud(g); });
  }

  function cloudSize() { return Math.min(W * 0.11, 70) * (1 + trip.gather * 0.06); }

  function makeCloud(g) {
    trip.form = 'drop';
    trip.size = 0.55;
    trip.cloud = { x: trip.x, y: g.cloudY, k: 0, dark: 0 };
    trip.stage = 'cond';
    talk('으, 추워! 몸이 작아졌어', 'cold');
    // 둘레의 수증기 친구들도 식어서 작은 물방울이 되어 모여듭니다
    for (var i = 0; i < 18; i++) {
      var a = Math.random() * TWO_PI, d = 70 + Math.random() * 90;
      trip.flyers.push({ x0: trip.x + Math.cos(a) * d, y0: g.cloudY + Math.sin(a) * d * 0.6, x1: trip.x + (Math.random() - 0.5) * 80, y1: g.cloudY + (Math.random() - 0.5) * 24,
                         t: -Math.random() * 1.2, dur: 1.4 });
    }
    var overSea = trip.x < g.shoreX + W * 0.05;
    makeMinis();
    if (overSea) {
      trip.step = 'wind';
      say('높은 하늘은 추워요. 수증기가 식어서 아주 작은 물방울이 됐어요. 이걸 응결이라고 해요. 작은 물방울이 잔뜩 모이면 구름! 구름을 손가락으로 밀어서 산 쪽으로 보내 봐요.');
    } else {
      trip.step = 'gather';
      trip.gather = 0;
      say('높은 하늘은 추워요. 수증기가 식어서 아주 작은 물방울이 됐어요. 이걸 응결이라고 해요. 구름 속 작은 물방울 친구를 톡톡 눌러 모아 봐요.');
    }
    ctrlTrip();
  }

  // 구름 속 작은 물방울 다섯 — 눌러서 모읍니다
  function makeMinis() {
    trip.minis = [];
    for (var i = 0; i < 5; i++) trip.minis.push({ ox: [-1.15, -0.55, 0.6, 1.15, 0.1][i], oy: [0.1, -0.35, -0.3, 0.15, 0.4][i], ph: i * 1.3, joined: false });
  }

  function blowWind() {
    if (trip.step !== 'wind') return;
    var g = geo();
    if (window.SFX) SFX.tap();
    trip.cloudFollow = true;
    trip.wind = 1;
    talk('바람이다, 쌩쌩!', 'wow');
    say('바람이 구름을 산 쪽으로 데려가요. 쌩쌩!');
    moveAlong([[trip.x, trip.y], [W * 0.7, g.cloudY]], 3.5, windDone);
  }

  function windDone() {
    trip.cloudFollow = false;
    trip.wind = 0;
    trip.drag = null;
    trip.step = 'gather';
    trip.gather = 0;
    talk('친구들아, 모여라!', 'happy');
    say('구름 속 작은 물방울 친구를 톡톡 눌러 모아 봐요.');
    ctrlTrip();
  }

  function miniPos(m) {
    var s = cloudSize();
    return { x: trip.cloud.x + m.ox * s * 0.8 + Math.sin(clock * 1.5 + m.ph) * 4, y: trip.cloud.y + m.oy * s * 0.7 + Math.cos(clock * 1.8 + m.ph) * 3 };
  }

  // idx: 누른 작은 물방울 (−1 이면 남은 것 중 아무거나)
  function gatherTap(idx) {
    if (trip.step !== 'gather') return;
    if (idx < 0) for (var i = 0; i < trip.minis.length; i++) if (!trip.minis[i].joined) { idx = i; break; }
    var m = trip.minis[idx];
    if (!m || m.joined) return;
    m.joined = true;
    var p = miniPos(m);
    if (window.SFX) SFX.pop();
    trip.flyers.push({ x0: p.x, y0: p.y, x1: trip.x, y1: trip.y, t: 0, dur: 0.45, big: true, cb: function () {
      trip.gather += 1;
      trip.size = 0.55 + trip.gather * 0.12;
      trip.squash = 1;
      if (trip.cloud) trip.cloud.dark = trip.gather / 5;
      var lines = ['하나 더!', '퐁!', '나 커진다!', '조금 무거워…'];
      if (trip.gather < 5) talk(lines[trip.gather - 1], trip.gather >= 3 ? 'heavy' : 'happy');
      if (trip.gather >= 5) {
        trip.flash = 1;
        if (window.SFX) SFX.rumble();
        talk('무거워~ 떨어진다!', 'heavy');
        trip.step = 'choose';
        say('우르르 쾅! 작은 물방울들이 모여 방울이가 커지고 무거워졌어요! 어디로 내릴까요?');
      }
      ctrlTrip();
    } });
  }

  function fall(kind) {
    var g = geo();
    if (trip.step !== 'choose') return;
    trip.stage = 'fall';
    trip.size = 1;
    trip.raining = kind;
    if (window.SFX) SFX.tap();
    markPath(kind);
    if (kind === 'rain') {
      trip.form = 'drop';
      talk('꺄아~!', 'wow');
      say('비가 되어 톡톡 떨어져요!');
      moveAlong([[trip.x, trip.y], [W * 0.57, g.fieldY - geo().R]], 1.8, function () {
        landSplash(trip.x, g.fieldY);
        trip.raining = false;
        var run = trip.run;
        setTimeout(function () { if (run !== trip.run || trip.step !== 'ground') return; trip.cloud = null; trip.rainbowOn = true; talk('와, 무지개다!', 'wow'); }, 900);
        trip.step = 'ground';
        trip.stage = 'flow';
        say('들판에 톡! 비가 그치고 해가 나면 무지개가 떠요. 이제 어디로 갈까요?');
        ctrlTrip();
      });
    } else {
      trip.form = 'snow';
      trip.snowTarget = 1;
      talk('펄펄~ 하얗다!', 'cold');
      say('추운 산꼭대기에는 눈이 되어 펄펄 내려요.');
      moveAlong([[trip.x, trip.y], [g.peakX - 30, g.peakY - 40], [g.peakX, g.peakY - 10]], 3.5, function () {
        trip.raining = false;
        trip.cloud = null;
        trip.melt = 0;
        trip.step = 'melt';
        trip.squash = 0.6;
        talk('쿨쿨… 겨울잠', 'cold');
        say('하얗게 쌓였어요. 겨울이 지나 봄이 오면? 봄 햇볕을 꾹 비춰 봐요.');
        ctrlTrip();
      });
    }
  }

  function landSplash(x, y) {
    trip.squash = 1;
    if (window.SFX) SFX.splash();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI * (0.15 + Math.random() * 0.7);
      trip.fx.push({ kind: 'spray', x: x, y: y - 4, vx: Math.cos(a) * (60 + Math.random() * 80), vy: Math.sin(a) * (120 + Math.random() * 100), t: 0, life: 0.7 });
    }
    trip.splashes.push({ x: x, y: y, t: 0, big: true });
  }

  function goRiver() {
    if (trip.step !== 'ground') return;
    var g = geo();
    markPath('river');
    trip.rainbowOn = false;
    talk('미끄럼 타자~ 슝!', 'wow');
    say('강물을 따라 졸졸 흘러서 바다로 가요.');
    moveAlong([[trip.x, trip.y]].concat(riverPts(g, false).slice(1)), 5, home);
  }

  function goSoak() {
    if (trip.step !== 'ground') return;
    var g = geo();
    markPath('ground');
    trip.rainbowOn = false;
    trip.under = true;
    talk('깜깜하고 좁아… 천천히~', 'dark');
    say('땅속으로 스며들었어요. 흙과 돌 틈으로 아주 천천히 흘러요. 우물물과 샘물이 이 물이에요.');
    moveAlong([[trip.x, trip.y], [trip.x, g.fieldY + H * 0.12], [g.shoreX, g.seaY + H * 0.14], [g.shoreX - W * 0.08, g.seaY + H * 0.1], [g.shoreX - W * 0.1, g.seaY + 16]], 8, function () { trip.under = false; home(); });
  }

  function goTree() {
    if (trip.step !== 'ground') return;
    var g = geo();
    markPath('tree');
    trip.rainbowOn = false;
    trip.under = true;
    trip.inTree = true;
    talk('쭈우욱~ 빨려 간다!', 'wow');
    say('나무가 뿌리로 쭉 마셨어요. 줄기를 타고 잎까지 올라가요.');
    var top = g.fieldY - treeH(g);
    moveAlong([[trip.x, trip.y], [g.treeX, g.fieldY + H * 0.05], [g.treeX, top + 10]], 3.5, function () {
      trip.under = false;
      trip.inTree = false;
      trip.form = 'vapor';
      trip.stage = 'evap';
      talk('잎 구멍으로 슝!', 'wow');
      say('잎의 아주 작은 구멍으로 수증기가 되어 나갔어요. 다시 하늘로!');
      moveAlong([[trip.x, trip.y], [g.treeX + W * 0.04, g.cloudY]], 4, function () { makeCloud(g); });
    });
  }

  function home() {
    var g = geo();
    trip.step = 'home';
    trip.form = 'drop';
    trip.stage = '';
    trip.rainbowOn = false;
    trip.x = clamp(trip.x, 30, g.shoreX - 30);
    trip.y = g.seaY + g.R * 1.1;
    landSplash(trip.x, g.seaY);
    trip.cheer = 1;
    if (window.SFX) SFX.correct();
    talk('집이다! 한 바퀴!', 'happy');
    say('바다로 돌아왔어요! 한 바퀴! 물은 이렇게 끝없이 돌고 돌아요. 이걸 물의 순환이라고 해요.');
    showSay('🔄 한 바퀴!');
    ctrlTrip();
  }

  function treeH(g) { return Math.min(H * 0.22, 120); }

  /* ---------- 방울이 여행 — 누르기 · 끌기 ---------- */

  function tripDown(x, y) {
    var g = geo();
    if (trip.step === 'sea') {
      // 해나 바다를 꾹 눌러도 해가 비칩니다
      if (Math.hypot(x - g.sunX, y - g.sunY) < 60 || (x < g.shoreX + 20 && y > g.seaY - 30)) { trip.hold = true; trip.holdByTouch = true; }
      return;
    }
    if (trip.step === 'melt') { trip.hold = true; trip.holdByTouch = true; return; }
    if (trip.step === 'wind' && trip.cloud) {
      var s = cloudSize() * 1.6;
      if (Math.abs(x - trip.cloud.x) < s && Math.abs(y - trip.cloud.y) < s) {
        trip.drag = { dx: x - trip.cloud.x };
        if (!trip.told.drag) { trip.told.drag = true; talk('바람이다, 쌩쌩!', 'wow'); }
      }
      return;
    }
    if (trip.step === 'gather' && trip.cloud) {
      var best = -1, bd = Math.max(30, g.R * 1.6);
      trip.minis.forEach(function (m, i) {
        if (m.joined) return;
        var p = miniPos(m), d = Math.hypot(x - p.x, y - p.y);
        if (d < bd) { bd = d; best = i; }
      });
      if (best < 0) {   // 구름 어디를 눌러도 하나는 모입니다 (작은 손가락이 막히지 않게)
        var s2 = cloudSize() * 1.6;
        if (Math.abs(x - trip.cloud.x) < s2 && Math.abs(y - trip.cloud.y) < s2) best = -1; else return;
      }
      gatherTap(best);
    }
  }

  function tripMove(x) {
    if (!trip.drag || trip.step !== 'wind' || !trip.cloud) return;
    var nx = clamp(x - trip.drag.dx, trip.cloud.x, W * 0.72);   // 산 쪽으로만
    trip.cloud.x = nx;
    trip.x = nx;
    if (nx >= W * 0.68) windDone();
  }

  function tripUp() {
    trip.drag = null;
    if (trip.holdByTouch) { trip.hold = false; trip.holdByTouch = false; }
  }

  /* ---------- 방울이 여행 그리기 ---------- */

  function drawTrip() {
    var g = geo();
    drawSky(g);
    drawSun(g);
    drawCycleArrows(g);
    drawBackHills(g);
    drawSea(g);
    drawLand(g);
    drawRiver(g);
    drawVillage(g);
    drawTree(g);
    if (trip.rainbow > 0) drawRainbow(g);
    // 수증기 (점선 — 보이지 않는다는 뜻)
    trip.wisps.forEach(function (w) {
      var k = w.t / w.life;
      ctx.strokeStyle = 'rgba(80,140,210,' + (0.55 * (1 - k)) + ')';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(w.x, w.y, w.r * (1 + k * 0.6), 0, TWO_PI); ctx.stroke();
      ctx.setLineDash([]);
    });
    // 비·눈
    trip.rain.forEach(function (r) {
      if (r.snow) {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
        for (var i = 0; i < 3; i++) {
          var a = i * Math.PI / 3 + r.ph + clock;
          ctx.beginPath(); ctx.moveTo(r.x - Math.cos(a) * 4, r.y - Math.sin(a) * 4); ctx.lineTo(r.x + Math.cos(a) * 4, r.y + Math.sin(a) * 4); ctx.stroke();
        }
      } else {
        ctx.strokeStyle = 'rgba(70,140,215,0.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 2, r.y + 12); ctx.stroke();
      }
    });
    trip.splashes.forEach(function (s) {
      var k = s.t / 0.45, rr = (s.big ? 26 : 7) * (0.3 + k);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - k)) + ')'; ctx.lineWidth = s.big ? 3 : 1.5;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, rr, rr * 0.3, 0, 0, TWO_PI); ctx.stroke();
    });
    trip.fx.forEach(function (p) {
      var k = p.t / p.life;
      ctx.fillStyle = p.kind === 'drip' ? 'rgba(140,200,255,' + (1 - k) + ')' : 'rgba(120,190,255,' + (1 - k) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.kind === 'drip' ? 2.5 : 3.5, 0, TWO_PI); ctx.fill();
    });
    // 구름 (속에 작은 물방울 친구)
    if (trip.cloud) drawCloud(trip.cloud.x, trip.cloud.y, ease(trip.cloud.k), trip.cloud.dark);
    if (trip.flash > 0) drawBolt(g);
    // 모여드는 작은 물방울
    trip.flyers.forEach(function (f) {
      if (f.t < 0) return;
      var k = ease(f.t / f.dur);
      var x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k) - Math.sin(k * Math.PI) * (f.big ? 20 : 0);
      if (f.big) drawMini(x, y, g.R * 0.45, 0);
      else { ctx.fillStyle = 'rgba(90,160,230,' + (0.8 * (1 - k * 0.5)) + ')'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, TWO_PI); ctx.fill(); }
    });
    // 바람 줄
    if (trip.windK > 0.05) {
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * trip.windK) + ')';
      ctx.lineWidth = 2.5;
      for (var i = 0; i < 5; i++) {
        var wx = ((clock * 220 + i * 140) % (W + 120)) - 60, wy = g.cloudY - 40 + i * 20;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 30, wy - 10, wx + 60, wy); ctx.quadraticCurveTo(wx + 75, wy + 6, wx + 68, wy + 10); ctx.stroke();
      }
    }
    // 바다 친구들 · 방울이
    drawFriends(g);
    var bob = (trip.step === 'sea' || trip.step === 'home' || trip.step === 'ground') ? Math.sin(clock * 2.2) * 3 : 0;
    drawDroplet(trip.x, trip.y + bob, trip.size, trip.form, trip.under);
    if (trip.bub) drawTalk(trip.x, trip.y - g.R * trip.size * 1.9 - 18 + bob, trip.bub.text, trip.bub.t);
    // 비 올 때 하늘이 어둑해지고 번개가 번쩍
    if (trip.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (trip.flash * 0.55) + ')'; ctx.fillRect(0, 0, W, H); }
    // 가 본 길
    var gx = W - 12;
    for (var j = ALL_PATHS.length - 1; j >= 0; j--) {
      ctx.globalAlpha = trip.seen.indexOf(ALL_PATHS[j].id) >= 0 ? 1 : 0.25;
      ctx.fillStyle = '#000';
      emoji(ALL_PATHS[j].icon, gx - 11, 18, 16);
      gx -= 24;
    }
    ctx.globalAlpha = 1;
    // 할 일 안내 (손가락)
    var hint = null;
    if (trip.step === 'wind' && trip.cloud && !trip.drag) hint = [trip.cloud.x + cloudSize() * 1.3 + Math.sin(clock * 3) * 14, trip.cloud.y + 10, '👉 밀어요'];
    if (trip.step === 'sea' && !trip.hold && trip.heat < 0.05) hint = [g.sunX + 44, g.sunY + 22 + Math.sin(clock * 3) * 5, '👆 꾹'];
    if (hint) { ctx.fillStyle = '#000'; tag(hint[2], hint[0], hint[1], { size: 13 }); }
    // 지금 하는 일 낱말
    var stageWord = { evap: '☀️ 증발', cond: '☁️ 응결', fall: '🌧️ 비·눈', flow: '🏞️ 흘러가기' }[trip.stage];
    if (stageWord) tag(stageWord, W / 2, H - 18, { size: 14 });
  }

  function drawSky(g) {
    var sky = ctx.createLinearGradient(0, 0, 0, g.seaY);
    var gl = trip.gloom;
    sky.addColorStop(0, mixc([120, 195, 255], [110, 125, 150], gl));
    sky.addColorStop(1, mixc([228, 245, 255], [180, 190, 205], gl));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    // 멀리 흘러가는 옅은 구름 (방울이 구름과 헷갈리지 않게 얇고 흐리게)
    ctx.fillStyle = 'rgba(255,255,255,' + (0.45 - gl * 0.3) + ')';
    for (var i = 0; i < 3; i++) {
      var cx = ((clock * (6 + i * 3) + i * W * 0.4) % (W + 160)) - 80, cy = H * (0.06 + i * 0.05);
      ctx.beginPath(); ctx.ellipse(cx, cy, 46, 9, 0, 0, TWO_PI); ctx.ellipse(cx + 22, cy - 5, 26, 8, 0, 0, TWO_PI); ctx.fill();
    }
    // 새
    ctx.strokeStyle = 'rgba(60,60,80,0.6)'; ctx.lineWidth = 1.8;
    for (var b = 0; b < 2; b++) {
      var bx = ((clock * 30 + b * 50) % (W + 100)) - 50, by = H * 0.1 + b * 14 + Math.sin(clock + b) * 4, fl = Math.sin(clock * 8 + b) * 4;
      if (ok('gull')) {
        ctx.save(); ctx.translate(bx, by); ctx.scale(1, 1 - Math.abs(Math.sin(clock * 5 + b)) * 0.35);
        pic('gull', 0, 0, 24 - b * 4, true); ctx.restore();
        continue;
      }
      ctx.beginPath(); ctx.moveTo(bx - 7, by - fl); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by); ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by - fl); ctx.stroke();
    }
  }

  function mixc(a, b, k) {
    return 'rgb(' + Math.round(lerp(a[0], b[0], k)) + ',' + Math.round(lerp(a[1], b[1], k)) + ',' + Math.round(lerp(a[2], b[2], k)) + ')';
  }

  function drawSun(g) {
    var hot = (trip.step === 'sea' || trip.step === 'melt') && trip.hold;
    var sr = Math.min(30, W * 0.065) * (hot ? 1.15 + Math.sin(clock * 10) * 0.04 : 1);
    var x = g.sunX, y = g.sunY;
    ctx.globalAlpha = 1 - trip.gloom * 0.8;
    var gl = ctx.createRadialGradient(x, y, sr * 0.5, x, y, sr * (hot ? 2.6 : 2));
    gl.addColorStop(0, 'rgba(255,220,90,0.55)');
    gl.addColorStop(1, 'rgba(255,220,90,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, sr * 2.6, 0, TWO_PI); ctx.fill();
    ctx.strokeStyle = '#ffc928'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (var i = 0; i < (ok('sun') ? 0 : 12); i++) {
      var a = i * TWO_PI / 12 + clock * (hot ? 1.2 : 0.3), r1 = sr * 1.25, r2 = sr * (i % 2 ? 1.55 : 1.8) * (hot ? 1.2 : 1);
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); ctx.stroke();
    }
    if (ok('sun')) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(clock * (hot ? 6 : 1)) * (hot ? 0.12 : 0.05));
      pic('sun', 0, 0, sr * 2.9);
      ctx.restore();
    } else {
    var body = ctx.createRadialGradient(x - sr * 0.3, y - sr * 0.3, 2, x, y, sr);
    body.addColorStop(0, '#fff3a0'); body.addColorStop(1, '#ffc21a');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(x, y, sr, 0, TWO_PI); ctx.fill();
    // 해님 얼굴
    ctx.fillStyle = '#b5651d';
    ctx.beginPath(); ctx.arc(x - sr * 0.32, y - sr * 0.1, sr * 0.09, 0, TWO_PI); ctx.arc(x + sr * 0.32, y - sr * 0.1, sr * 0.09, 0, TWO_PI); ctx.fill();
    ctx.strokeStyle = '#b5651d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y + sr * 0.12, sr * 0.3, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,80,0.35)';
    ctx.beginPath(); ctx.arc(x - sr * 0.55, y + sr * 0.18, sr * 0.14, 0, TWO_PI); ctx.arc(x + sr * 0.55, y + sr * 0.18, sr * 0.14, 0, TWO_PI); ctx.fill();
    }
    // 데우는 빛줄기
    if (hot && trip.step === 'sea') {
      ctx.strokeStyle = 'rgba(255,190,60,0.55)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 10]);
      ctx.lineDashOffset = -clock * 50;
      for (var k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(trip.x + k * 40, g.seaY); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
  }

  function drawBackHills(g) {
    ctx.fillStyle = 'rgba(140,170,200,0.55)';
    ctx.beginPath(); ctx.moveTo(W * 0.3, g.fieldY);
    ctx.quadraticCurveTo(W * 0.5, g.fieldY - H * 0.2, W * 0.66, g.fieldY - H * 0.12);
    ctx.quadraticCurveTo(W * 0.86, g.peakY - H * 0.06, W, g.fieldY - H * 0.16);
    ctx.lineTo(W, g.fieldY); ctx.closePath(); ctx.fill();
  }

  function drawSea(g) {
    var grd = ctx.createLinearGradient(0, g.seaY, 0, H);
    grd.addColorStop(0, '#4fa6e6'); grd.addColorStop(1, '#1d5fa8');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.moveTo(0, g.seaY);
    for (var x = 0; x <= g.shoreX + 12; x += 6) ctx.lineTo(x, g.seaY + Math.sin(x * 0.05 + clock * 2) * 2.5);
    ctx.lineTo(g.shoreX + 12, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    // 데우면 바다가 반짝반짝
    var sp = 0.35 + trip.heat * 0.6;
    for (var i = 0; i < 9; i++) {
      var sx = (rndc(i, 1) * g.shoreX + clock * 8) % g.shoreX, sy = g.seaY + 10 + rndc(i, 2) * (H - g.seaY - 20);
      var a = Math.max(0, Math.sin(clock * 3 + i * 2)) * sp;
      ctx.fillStyle = 'rgba(255,255,255,' + a + ')';
      ctx.fillRect(sx - 6, sy, 12, 2);
    }
    // 물결 세 줄
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    for (var r = 0; r < 3; r++) {
      var yy = g.seaY + 18 + r * (H - g.seaY) * 0.25;
      ctx.beginPath();
      for (var x2 = 0; x2 <= g.shoreX; x2 += 4) {
        var y2 = yy + Math.sin(x2 * 0.08 + clock * (1.5 + r * 0.3) + r) * 3;
        if (x2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
      }
      ctx.stroke();
    }
    // 배
    var bx = g.shoreX * (0.35 + 0.15 * Math.sin(clock * 0.15)), by = g.seaY - 2 + Math.sin(clock * 2) * 2;
    if (ok('boat')) {
      ctx.save(); ctx.translate(bx, by + 8); ctx.rotate(Math.sin(clock * 2) * 0.05);
      picOn('boat', 0, 0, Math.min(56, W * 0.08)); ctx.restore();
    } else {
    ctx.fillStyle = '#e85d4a';
    ctx.beginPath(); ctx.moveTo(bx - 18, by); ctx.lineTo(bx + 18, by); ctx.lineTo(bx + 12, by + 8); ctx.lineTo(bx - 12, by + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 24); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(bx + 1, by - 23); ctx.lineTo(bx + 15, by - 6); ctx.lineTo(bx + 1, by - 6); ctx.closePath(); ctx.fill();
    }
    // 뛰어오르는 물고기
    var fp = (clock * 0.25) % 1;
    if (fp < 0.25) {
      var k = fp / 0.25, fx = g.shoreX * 0.62 + k * 40, fy = g.seaY + 4 - Math.sin(k * Math.PI) * 30;
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(-Math.cos(k * Math.PI) * 0.9);
      if (ok('fish')) { ctx.rotate(0.5); pic('fish', 0, 0, 30); ctx.restore(); return; }
      ctx.fillStyle = '#ff9f43';
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 5, 0, 0, TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-15, -5); ctx.lineTo(-15, 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(4, -1, 1.3, 0, TWO_PI); ctx.fill();
      ctx.restore();
    }
  }

  function rndc(b, k) { var s = Math.sin(b * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }

  function drawLand(g) {
    // 땅속 단면 — 흙켜
    var bands = ['#a8835e', '#97724f', '#87643f', '#7a5838'];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(g.shoreX - 4, H);
    for (var x1 = g.shoreX - 4; x1 <= W; x1 += 5) ctx.lineTo(x1, landY(g, x1));
    ctx.lineTo(W, H); ctx.closePath();
    ctx.clip();
    // 산 — 아래는 풀, 위로 갈수록 바위
    var mg = ctx.createLinearGradient(0, g.peakY, 0, g.fieldY);
    mg.addColorStop(0, '#9c938a');
    mg.addColorStop(0.45, '#8f9a6a');
    mg.addColorStop(1, '#6fae4a');
    ctx.fillStyle = mg;
    ctx.fillRect(0, g.peakY - 10, W, g.fieldY - g.peakY + 14);
    // 땅속 단면 — 흙켜 (들판 아래부터)
    for (var b = 0; b < bands.length; b++) {
      ctx.fillStyle = bands[b];
      ctx.fillRect(0, g.fieldY + 4 + (H - g.fieldY) * b / bands.length, W, H);
    }
    ctx.strokeStyle = '#5e9a3e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, g.fieldY + 4); ctx.lineTo(W, g.fieldY + 4); ctx.stroke();
    // 바위 결 · 산의 나무
    ctx.strokeStyle = 'rgba(80,70,65,0.35)'; ctx.lineWidth = 2;
    [[0.02, 0.1], [0.05, 0.22], [-0.03, 0.16], [0.09, 0.32]].forEach(function (r) {
      var rx = g.peakX + r[0] * W, ry = landY(g, rx) + r[1] * (g.fieldY - g.peakY);
      ctx.beginPath(); ctx.moveTo(rx - 8, ry); ctx.lineTo(rx + 2, ry - 6); ctx.lineTo(rx + 10, ry - 2); ctx.stroke();
    });
    [0.66, 0.7, 0.88, 0.93, 0.74].forEach(function (fx, i) {
      var tx = W * fx, ty = landY(g, tx) + 6, ts = Math.min(W, H) * 0.022;
      if (ok('pine')) { picOn('pine', tx, ty + 2, ts * 2.4); return; }
      ctx.fillStyle = '#3f7d3a';
      ctx.beginPath(); ctx.moveTo(tx, ty - ts * 2.6); ctx.lineTo(tx + ts, ty); ctx.lineTo(tx - ts, ty); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b4a2c'; ctx.fillRect(tx - 1.5, ty, 3, ts * 0.5);
    });
    // 자갈
    for (var i = 0; i < 26; i++) {
      var px = g.shoreX + rndc(i, 3) * (W - g.shoreX), py = g.fieldY + 14 + rndc(i, 4) * (H - g.fieldY - 14);
      ctx.fillStyle = 'rgba(60,40,25,0.3)';
      ctx.beginPath(); ctx.ellipse(px, py, 3 + rndc(i, 5) * 5, 2 + rndc(i, 6) * 3, rndc(i, 7) * 3, 0, TWO_PI); ctx.fill();
    }
    // 지하수 — 바다 쪽으로 천천히 흐르는 물 알갱이
    var aq = function (x) { return lerp(g.fieldY + H * 0.12, g.seaY + H * 0.14, (W * 0.78 - x) / (W * 0.78 - g.shoreX)); };
    ctx.fillStyle = 'rgba(77,163,232,0.85)';
    ctx.beginPath(); ctx.moveTo(g.shoreX - 4, aq(g.shoreX) - 10);
    for (var x2 = g.shoreX; x2 <= W * 0.78; x2 += 10) ctx.lineTo(x2, aq(x2) - 10 + Math.sin(x2 * 0.05) * 3);
    for (var x3 = W * 0.78; x3 >= g.shoreX; x3 -= 10) ctx.lineTo(x3, aq(x3) + 10 + Math.sin(x3 * 0.05 + 1) * 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(200,230,255,0.8)';
    for (var d = 0; d < 10; d++) {
      var dx = W * 0.78 - ((clock * 10 + d * (W * 0.42) / 10) % (W * 0.78 - g.shoreX));
      ctx.beginPath(); ctx.arc(dx, aq(dx) + Math.sin(d * 2) * 5, 2, 0, TWO_PI); ctx.fill();
    }
    ctx.restore();
    tag('땅속 물', W * 0.62, lerp(g.fieldY + H * 0.12, g.seaY + H * 0.14, (W * 0.78 - W * 0.62) / (W * 0.78 - g.shoreX)), { size: 11, bold: false });
    // 모래사장
    ctx.fillStyle = '#f2dca4';
    ctx.beginPath(); ctx.moveTo(g.shoreX - 6, g.seaY + 6);
    for (var x4 = g.shoreX - 6; x4 <= W * 0.43; x4 += 4) ctx.lineTo(x4, landY(g, x4) - 1);
    ctx.lineTo(W * 0.43, landY(g, W * 0.43) + 7); ctx.lineTo(g.shoreX - 6, g.seaY + 12); ctx.closePath(); ctx.fill();
    // 풀밭 띠
    ctx.strokeStyle = '#6fbf4a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    for (var x5 = W * 0.42; x5 <= W; x5 += 5) { var y5 = landY(g, x5) + 2; if (x5 === W * 0.42) ctx.moveTo(x5, y5); else ctx.lineTo(x5, y5); }
    ctx.stroke();
    // 꽃 · 풀잎
    if (ok('flowers')) {
      [0.45, 0.5, 0.57, 0.64].forEach(function (u, i) {
        var fx = W * u, fy = landY(g, fx) + 4, k = 1 + Math.sin(clock * 2 + i) * 0.03 * (1 + trip.windK * 4);
        ctx.save(); ctx.translate(fx, fy); ctx.transform(1, 0, (k - 1) * 3, 1, 0, 0); picOn('flowers', 0, 0, Math.min(W, H) * 0.07); ctx.restore();
      });
    } else for (var f = 0; f < 12; f++) {
      var fx = W * 0.44 + rndc(f, 8) * W * 0.24, fy = landY(g, fx) - 2, sway = Math.sin(clock * 2 + f) * (1 + trip.windK * 4);
      ctx.strokeStyle = '#4e9a3a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + sway, fy - 8); ctx.stroke();
      ctx.fillStyle = ['#ff6b8b', '#ffd23f', '#ffffff', '#b78bff'][f % 4];
      ctx.beginPath(); ctx.arc(fx + sway, fy - 9, 2.6, 0, TWO_PI); ctx.fill();
    }
    // 산꼭대기 눈
    if (trip.snowcap > 0) {
      var sw = W * 0.075 * (0.4 + 0.6 * trip.snowcap);
      ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, trip.snowcap * 1.5) + ')';
      ctx.beginPath();
      ctx.moveTo(g.peakX - sw, landY(g, g.peakX - sw) + 2);
      for (var x6 = g.peakX - sw; x6 <= g.peakX + sw; x6 += 4) ctx.lineTo(x6, landY(g, x6) - 5);
      ctx.lineTo(g.peakX + sw, landY(g, g.peakX + sw) + 2);
      for (var x7 = g.peakX + sw; x7 >= g.peakX - sw; x7 -= 8) ctx.lineTo(x7, landY(g, x7) + 6 + Math.sin(x7) * 4);
      ctx.closePath(); ctx.fill();
    }
  }

  function drawRiver(g) {
    var rp = riverPts(g, true);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = '#3f8fd6'; ctx.lineWidth = 9;
    ctx.beginPath(); rp.forEach(function (p, i) { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }); ctx.stroke();
    ctx.strokeStyle = '#7cc4f5'; ctx.lineWidth = 5;
    ctx.stroke();
    // 흐르는 물살
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    ctx.setLineDash([5, 12]);
    ctx.lineDashOffset = -clock * 30;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawVillage(g) {
    if (ok('house1') && ok('house2')) {
      [[0.6, 1, 'house1'], [0.665, 0.85, 'house2']].forEach(function (h) {
        var x = W * h[0], y = landY(g, x) + 2, s = Math.min(W, H) * 0.035 * h[1];
        picOn(h[2], x, y, s * 2.8);
      });
      return;
    }
    [[0.6, 1], [0.66, 0.85]].forEach(function (h) {
      var x = W * h[0], y = landY(g, x) - 1, s = Math.min(W, H) * 0.035 * h[1];
      ctx.fillStyle = '#fff6e8'; ctx.fillRect(x - s, y - s * 1.3, s * 2, s * 1.3);
      ctx.fillStyle = '#e8604c';
      ctx.beginPath(); ctx.moveTo(x - s * 1.25, y - s * 1.25); ctx.lineTo(x, y - s * 2.2); ctx.lineTo(x + s * 1.25, y - s * 1.25); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x - s * 0.25, y - s * 0.75, s * 0.5, s * 0.75);
      ctx.fillStyle = '#8fd0ff'; ctx.fillRect(x + s * 0.45, y - s * 1.0, s * 0.35, s * 0.35);
    });
  }

  function drawRainbow(g) {
    var cols = ['#ff4b4b', '#ff9f2e', '#ffe14b', '#5cd65c', '#4ba8ff', '#5b6fd6'];   // 보라 띠는 뺌(사용자가 자주색을 아주 싫어함)
    var cx = W * 0.6, cy = g.fieldY + 10, r0 = Math.min(W * 0.3, H * 0.45);
    ctx.globalAlpha = trip.rainbow * 0.55;
    ctx.lineWidth = Math.max(4, r0 * 0.035);
    cols.forEach(function (c, i) {
      ctx.strokeStyle = c;
      ctx.beginPath(); ctx.arc(cx, cy, r0 - i * ctx.lineWidth, Math.PI, TWO_PI); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  function drawBolt(g) {
    if (!trip.cloud) return;
    var x = trip.cloud.x + cloudSize() * 0.6, y = trip.cloud.y + cloudSize() * 0.5;
    ctx.strokeStyle = 'rgba(255,240,120,' + trip.flash + ')';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y);
    var gy = landY(g, x + 20);
    for (var i = 1; i <= 5; i++) ctx.lineTo(x + (i % 2 ? 14 : -6) + i * 4, lerp(y, gy, i / 5));
    ctx.stroke();
  }

  // 바다에서 함께 사는 친구 셋 — 다녀오면 퐁퐁 뛰며 반깁니다
  function drawFriends(g) {
    var xs = [0.08, 0.3, 0.5];
    xs.forEach(function (fx, i) {
      var x = g.shoreX * fx + 14, jump = trip.cheer > 0 ? Math.abs(Math.sin(clock * 6 + i)) * 26 * trip.cheer : 0;
      var y = g.seaY + g.R * 0.9 + Math.sin(clock * 2 + i * 2) * 3 - jump;
      if (Math.abs(x - trip.x) < g.R * 1.6 && trip.step !== 'move') x += g.R * 2;
      drawMini(x, y, g.R * 0.62, i);
    });
  }

  // 작은 물방울 (친구들 · 구름 속) — 얼굴이 있습니다
  function drawMini(x, y, r, i) {
    var mn = 'mini' + (i % 3 + 1);
    if (ok(mn)) { pic(mn, x, y - r * 0.1, r * 2.3); return; }
    ctx.fillStyle = '#6fb6f0';
    dropPath(x, y, r);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 0.1, r * 0.15, r * 0.25, -0.4, 0, TWO_PI); ctx.fill();
    var blink = ((clock + i * 1.7) % 3.3) < 0.12;
    ctx.fillStyle = '#20304a';
    if (blink) { ctx.fillRect(x - r * 0.42, y + r * 0.1, r * 0.22, 1.2); ctx.fillRect(x + r * 0.2, y + r * 0.1, r * 0.22, 1.2); }
    else { ctx.beginPath(); ctx.arc(x - r * 0.3, y + r * 0.1, Math.max(1.2, r * 0.11), 0, TWO_PI); ctx.arc(x + r * 0.3, y + r * 0.1, Math.max(1.2, r * 0.11), 0, TWO_PI); ctx.fill(); }
    ctx.strokeStyle = '#20304a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y + r * 0.32, r * 0.2, 0.2, Math.PI - 0.2); ctx.stroke();
  }

  function dropPath(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.5);
    ctx.bezierCurveTo(x + r * 0.4, y - r * 0.8, x + r, y - r * 0.2, x + r, y + r * 0.2);
    ctx.arc(x, y + r * 0.2, r, 0, Math.PI);
    ctx.bezierCurveTo(x - r, y - r * 0.2, x - r * 0.4, y - r * 0.8, x, y - r * 1.5);
    ctx.closePath();
  }

  // 바탕의 큰 화살 — 지금 단계를 밝힙니다
  function drawCycleArrows(g) {
    var parts = [
      { id: 'evap', x0: W * 0.12, y0: g.seaY - 20, cx: W * 0.08, cy: H * 0.4, x1: W * 0.2, y1: g.cloudY + 40 },
      { id: 'cond', x0: W * 0.26, y0: g.cloudY + 14, cx: W * 0.42, cy: g.cloudY - 30, x1: W * 0.58, y1: g.cloudY - 4 },
      { id: 'fall', x0: W * 0.68, y0: g.cloudY + 40, cx: W * 0.71, cy: H * 0.32, x1: W * 0.7, y1: landY(g, W * 0.7) - 30 },
      { id: 'flow', x0: W * 0.6, y0: g.fieldY + 26, cx: W * 0.45, cy: g.fieldY + 50, x1: W * 0.3, y1: g.seaY + 30 }
    ];
    parts.forEach(function (p) {
      var on = trip.stage === p.id;
      ctx.strokeStyle = on ? 'rgba(255,120,60,0.95)' : 'rgba(255,255,255,0.5)';
      ctx.lineWidth = on ? 5 : 3;
      ctx.setLineDash(on ? [14, 8] : [6, 6]);
      ctx.lineDashOffset = on ? -clock * 30 : 0;
      ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.quadraticCurveTo(p.cx, p.cy, p.x1, p.y1); ctx.stroke();
      ctx.setLineDash([]);
      var a = Math.atan2(p.y1 - p.cy, p.x1 - p.cx), hl = on ? 16 : 12;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.moveTo(p.x1, p.y1);
      ctx.lineTo(p.x1 - Math.cos(a - 0.45) * hl, p.y1 - Math.sin(a - 0.45) * hl);
      ctx.lineTo(p.x1 - Math.cos(a + 0.45) * hl, p.y1 - Math.sin(a + 0.45) * hl);
      ctx.closePath(); ctx.fill();
    });
  }

  function drawTree(g) {
    var x = g.treeX, base = g.fieldY, th = treeH(g);
    var sway = Math.sin(clock * 1.5) * 0.02 + trip.windK * 0.08 * (0.7 + 0.3 * Math.sin(clock * 6));
    // 뿌리
    ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2.5;
    for (var i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + i * 7, base + 14, x + i * 13, base + 28 + Math.abs(i) * 2); ctx.stroke(); }
    ctx.save();
    ctx.translate(x, base);
    ctx.rotate(sway);
    if (ok('tree')) {
      var tim = CI.tree, tww = th * 1.05 * tim.naturalWidth / tim.naturalHeight;
      ctx.drawImage(tim, -tww / 2, -th * 1.05, tww, th * 1.05);
      if (trip.inTree) {     // 물관 — 나무 속을 지날 때 파랗게 빛남
        ctx.strokeStyle = 'rgba(120,200,255,' + (0.6 + 0.3 * Math.sin(clock * 8)) + ')'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -th * 0.5); ctx.stroke();
      }
      ctx.restore();
      return;
    }
    var tw = Math.max(9, th * 0.1);
    var trunk = ctx.createLinearGradient(-tw / 2, 0, tw / 2, 0);
    trunk.addColorStop(0, '#6b4a2c'); trunk.addColorStop(1, '#9a6e44');
    ctx.fillStyle = trunk;
    ctx.beginPath(); ctx.moveTo(-tw * 0.7, 0); ctx.lineTo(-tw * 0.4, -th * 0.55); ctx.lineTo(tw * 0.4, -th * 0.55); ctx.lineTo(tw * 0.7, 0); ctx.closePath(); ctx.fill();
    // 물관 — 나무 속을 지날 때 파랗게 빛남
    if (trip.inTree) {
      ctx.strokeStyle = 'rgba(120,200,255,' + (0.6 + 0.3 * Math.sin(clock * 8)) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -th * 0.6); ctx.stroke();
    }
    [[0, 0.72, 0.3, '#3f8f3c'], [-0.24, 0.56, 0.22, '#4f9f4a'], [0.24, 0.56, 0.22, '#4f9f4a'], [-0.1, 0.86, 0.2, '#5cb055'], [0.14, 0.8, 0.18, '#5cb055']].forEach(function (c) {
      ctx.fillStyle = c[3];
      ctx.beginPath(); ctx.arc(c[0] * th, -c[1] * th, c[2] * th, 0, TWO_PI); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.arc(-0.08 * th, -0.82 * th, 0.12 * th, 0, TWO_PI); ctx.fill();
    // 열매
    ctx.fillStyle = '#ff5a4a';
    [[-0.2, 0.6], [0.18, 0.66], [0.02, 0.5]].forEach(function (a) { ctx.beginPath(); ctx.arc(a[0] * th, -a[1] * th, Math.max(2.5, th * 0.03), 0, TWO_PI); ctx.fill(); });
    ctx.restore();
  }

  function drawCloud(x, y, k, dark) {
    if (k <= 0) return;
    var s = cloudSize() * k;
    var c = Math.round(255 - dark * 95);
    if (ok('cloud') && ok('cloud-dark')) {
      var cw = s * 2.9, by = Math.sin(clock * 1.3) * 2;
      ctx.save(); ctx.translate(x, y + by); var sq = 1 + Math.sin(clock * 2) * 0.02; ctx.scale(sq, 1 / sq);
      if (dark < 1) pic('cloud', 0, 0, cw);
      if (dark > 0) { ctx.globalAlpha = Math.min(1, dark); pic('cloud-dark', 0, 0, cw); ctx.globalAlpha = 1; }
      ctx.restore();
    } else {
    var puffs = [[-0.9, 0.15, 0.55], [-0.3, -0.2, 0.7], [0.45, -0.05, 0.6], [1.0, 0.2, 0.45], [0, 0.3, 0.6]];
    // 아래 그늘
    ctx.fillStyle = 'rgba(' + (c - 50) + ',' + (c - 45) + ',' + (c - 30) + ',0.9)';
    ctx.beginPath();
    puffs.forEach(function (p) { ctx.arc(x + p[0] * s, y + p[1] * s + s * 0.08, p[2] * s, 0, TWO_PI); });
    ctx.fill();
    ctx.fillStyle = 'rgba(' + c + ',' + c + ',' + Math.min(255, c + 6) + ',0.97)';
    ctx.beginPath();
    puffs.forEach(function (p) { ctx.arc(x + p[0] * s, y + p[1] * s, p[2] * s * 0.95, 0, TWO_PI); });
    ctx.fill();
    }
    // 구름 속 아주 작은 물방울 알갱이
    ctx.fillStyle = 'rgba(90,160,230,0.45)';
    for (var i = 0; i < 16; i++) {
      ctx.beginPath(); ctx.arc(x + Math.sin(i * 7.1 + clock * 0.3) * s * 1.1, y + Math.cos(i * 3.3) * s * 0.35, 1.6, 0, TWO_PI); ctx.fill();
    }
    // 모을 수 있는 작은 물방울 친구
    if (trip.step === 'gather' || trip.step === 'wind') {
      trip.minis.forEach(function (m, i) {
        if (m.joined) return;
        var p = miniPos(m);
        if (trip.step === 'gather') {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * Math.sin(clock * 5 + i)) + ')'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x, p.y, geo().R * 0.62, 0, TWO_PI); ctx.stroke();
        }
        drawMini(p.x, p.y, geo().R * 0.38, i + 3);
      });
    }
  }

  // 방울이 — 표정이 바뀌고 눈을 깜빡입니다. 수증기일 땐 점선 테두리(보이지 않는다는 뜻), 눈송이일 땐 하얀 별
  function drawDroplet(x, y, k, form, under) {
    var g = geo(), r = g.R * k;
    var falling = trip.step === 'move' && trip.stage === 'fall' && form === 'drop';
    var sq = trip.squash * 0.35, st = falling ? 0.25 : 0;
    ctx.save();
    ctx.translate(x, y + r * 0.6);
    ctx.scale(1 + sq - st * 0.5, 1 - sq + st);
    ctx.translate(-x, -(y + r * 0.6));
    if (under) ctx.globalAlpha = 0.9;
    if (trip.mood === 'cold' && form !== 'vapor') ctx.translate(Math.sin(clock * 40) * 1.2, 0);
    var dn = 'drop-' + (((clock % 3.1) < 0.12 && trip.mood !== 'dark' && trip.mood !== 'heavy') ? 'blink' : ({ happy: 'happy', hot: 'hot', cold: 'cold', heavy: 'heavy', wow: 'wow', dark: 'dark' }[trip.mood] || 'happy'));
    if (form === 'vapor' && ok('drop-happy')) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(70,130,200,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, TWO_PI); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.3;
      pic('drop-wow', x, y - r * 0.15, r * 1.6);
      ctx.globalAlpha = 1;
      tag('보이지 않는 수증기', x + r * 1.2 + 6, y + r * 0.8, { align: 'left', size: 11, bold: false });
    } else if (form === 'snow' && ok('snow')) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(clock * 0.8) * 0.25);
      pic('snow', 0, 0, r * 3); ctx.restore();
    } else if (form !== 'vapor' && form !== 'snow' && ok(dn)) {
      pic(dn, x, y - r * 0.15, r * 2.25);
    } else if (form === 'vapor') {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(70,130,200,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, TWO_PI); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.35;
      face(x, y - r * 0.15, r, 'wow');
      ctx.globalAlpha = 1;
      tag('보이지 않는 수증기', x + r * 1.2 + 6, y + r * 0.8, { align: 'left', size: 11, bold: false });
    } else if (form === 'snow') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3 + clock;
        var ex = x + Math.cos(a) * r * 1.4, ey = y + Math.sin(a) * r * 1.4;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.beginPath(); ctx.arc(ex, ey, 2.2, 0, TWO_PI); ctx.fillStyle = '#fff'; ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = '#9cc9ef'; ctx.lineWidth = 1.5; ctx.stroke();
      face(x, y - r * 0.2, r, trip.mood);
    } else {
      var body = ctx.createRadialGradient(x - r * 0.4, y - r * 0.3, r * 0.2, x, y, r * 1.4);
      var hot = trip.mood === 'hot' ? trip.heat : 0;
      body.addColorStop(0, mixc([140, 205, 255], [255, 190, 170], hot * 0.6));
      body.addColorStop(1, mixc([40, 130, 220], [230, 110, 120], hot * 0.5));
      ctx.fillStyle = body;
      dropPath(x, y, r);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,70,140,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.45, y - r * 0.25, r * 0.16, r * 0.3, -0.4, 0, TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.75, r * 0.07, 0, TWO_PI); ctx.fill();
      face(x, y, r, trip.mood);
      if (trip.mood === 'hot' && trip.heat > 0.2) {      // 땀
        var sp = (clock * 0.9) % 1;
        ctx.fillStyle = 'rgba(180,230,255,' + (1 - sp) + ')';
        dropPath(x + r * 0.95, y - r * 0.3 + sp * r * 0.6, r * 0.13); ctx.fill();
      }
    }
    ctx.restore();
  }

  // 얼굴 — mood: happy · hot · cold · heavy · wow · dark
  function face(x, y, r, mood) {
    var blink = (clock % 3.1) < 0.12;
    var ey = y + r * 0.08, ex = r * 0.34, er = Math.max(2, r * 0.15);
    ctx.fillStyle = '#20304a';
    if (blink || mood === 'dark') {
      ctx.strokeStyle = '#20304a'; ctx.lineWidth = Math.max(1.5, r * 0.07);
      ctx.beginPath(); ctx.arc(x - ex, ey, er * 0.8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + ex, ey, er * 0.8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    } else if (mood === 'heavy') {
      ctx.strokeStyle = '#20304a'; ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.beginPath(); ctx.moveTo(x - ex - er, ey - er * 0.6); ctx.lineTo(x - ex + er * 0.6, ey); ctx.lineTo(x - ex - er, ey + er * 0.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + ex + er, ey - er * 0.6); ctx.lineTo(x + ex - er * 0.6, ey); ctx.lineTo(x + ex + er, ey + er * 0.6); ctx.stroke();
    } else {
      var big = mood === 'wow' ? 1.25 : 1;
      ctx.beginPath(); ctx.arc(x - ex, ey, er * big, 0, TWO_PI); ctx.arc(x + ex, ey, er * big, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x - ex + er * 0.35, ey - er * 0.35, er * 0.38, 0, TWO_PI); ctx.arc(x + ex + er * 0.35, ey - er * 0.35, er * 0.38, 0, TWO_PI); ctx.fill();
    }
    // 볼
    ctx.fillStyle = mood === 'cold' ? 'rgba(120,170,255,0.45)' : 'rgba(255,110,130,' + (mood === 'hot' ? 0.6 : 0.35) + ')';
    ctx.beginPath(); ctx.ellipse(x - r * 0.6, y + r * 0.35, r * 0.15, r * 0.09, 0, 0, TWO_PI); ctx.ellipse(x + r * 0.6, y + r * 0.35, r * 0.15, r * 0.09, 0, 0, TWO_PI); ctx.fill();
    // 입
    ctx.strokeStyle = '#20304a'; ctx.fillStyle = '#c0485a'; ctx.lineWidth = Math.max(1.5, r * 0.07);
    var my = y + r * 0.42;
    if (mood === 'wow') { ctx.beginPath(); ctx.ellipse(x, my, r * 0.13, r * 0.17, 0, 0, TWO_PI); ctx.fill(); }
    else if (mood === 'cold') {
      ctx.beginPath(); ctx.moveTo(x - r * 0.25, my);
      for (var i = 1; i <= 4; i++) ctx.lineTo(x - r * 0.25 + i * r * 0.125, my + (i % 2 ? -r * 0.06 : r * 0.06));
      ctx.stroke();
    } else if (mood === 'heavy') { ctx.beginPath(); ctx.arc(x, my + r * 0.12, r * 0.18, Math.PI + 0.3, -0.3); ctx.stroke(); }
    else if (mood === 'dark') { ctx.beginPath(); ctx.moveTo(x - r * 0.12, my); ctx.lineTo(x + r * 0.12, my); ctx.stroke(); }
    else {
      ctx.beginPath(); ctx.arc(x, my - r * 0.08, r * 0.24, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(x, my - r * 0.08, r * 0.24, 0.15, Math.PI - 0.15); ctx.stroke();
    }
  }

  // 방울이 말풍선 — 머리 위
  function drawTalk(x, y, text, t) {
    var size = 16;
    ctx.font = size + 'px "Jua", "Nanum Gothic", sans-serif';
    var w = ctx.measureText(text).width + 22, h = size + 14;
    var sc = t < 0.15 ? 0.6 + t / 0.15 * 0.4 : 1;
    var bx = clamp(x - w / 2, 4, W - w - 4), by = clamp(y, h / 2 + 4, H - h);
    ctx.save();
    ctx.translate(x, by); ctx.scale(sc, sc); ctx.translate(-x, -by);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(40,80,140,0.3)';
    ctx.lineWidth = 2;
    roundRect(bx, by - h / 2, w, h, h / 2);
    ctx.fill(); ctx.stroke();
    var tx = clamp(x, bx + 12, bx + w - 12);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(tx - 6, by + h / 2 - 1); ctx.lineTo(tx, by + h / 2 + 9); ctx.lineTo(tx + 6, by + h / 2 - 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#20304a';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 11, by + 1);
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
    if (ok('stove')) {
      var sw = (g.right - g.left) * 0.5, sim = CI.stove;   // 버너 윗면이 냄비 바닥에 닿게
      ctx.drawImage(sim, (g.left + g.right) / 2 - sw / 2, g.bottom - 2, sw, sw * sim.naturalHeight / sim.naturalWidth);
    } else {
      ctx.fillStyle = '#5a5f70';
      ctx.fillRect(g.left - 20, g.bottom + 14, g.right - g.left + 40, 14);
    }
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
    if (pot.ice) for (var c = 0; c < 4; c++) {
      var icx = lerp(g.left + 20, g.right - 20, c / 3);
      if (ok('ice')) picOn('ice', icx, g.lid - 6, 30); else emoji('🧊', icx, g.lid - 22, 24);
    }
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
    UI.scienceStars(el.endStars, state.stars, total);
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

  /* ---------- 누르기 — 방울이 여행: 해 꾹 · 구름 끌기 · 작은 물방울 톡 ---------- */

  function stagePt(e) { var r = el.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  el.stage.addEventListener('pointerdown', function (e) {
    if (!state.playing || state.act !== 'trip') return;
    var p = stagePt(e);
    tripDown(p.x, p.y);
  });
  el.stage.addEventListener('pointermove', function (e) {
    if (!state.playing || state.act !== 'trip') return;
    tripMove(stagePt(e).x);
  });
  window.addEventListener('pointerup', function () { if (state.act === 'trip') tripUp(); });
  window.addEventListener('pointercancel', function () { if (state.act === 'trip') tripUp(); });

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
      UI.scienceControl(b, o.text);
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
      b.innerHTML = '<img class="mode-art" src="' + a.art + '" alt=""><span class="mn">' + a.name + '</span><span class="mb">' + mark + '</span>';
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
    TTS.speak(text, LANG, { onend: once, wait: !!then });
    setTimeout(once, TTS.holdMs ? TTS.holdMs(text, 1000 + text.length * 200) : 1000 + text.length * 200);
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
