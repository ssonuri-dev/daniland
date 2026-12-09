/* =========================================================================
 * 다니랜드 - 물의 세 모습 (water.html)
 *
 * 놀이 3가지 (시작 화면에서 고릅니다)
 *   heat : 데우고 식히기 - 얼음을 불에 올리고 냉동실에 넣어 봅니다. 온도계와 🔍 돋보기(물 알갱이)가 같이 움직여요 (점수 없음)
 *   dry  : 빨래 말리기   - 두 빨래 중 어느 쪽이 먼저 마를지 맞혀 봅니다 (네 문제, ⭐ — 카드의 ⭐ 에는 안 들어감)
 *   quiz : 퀴즈         - 눈·비·김·이슬… 물의 어떤 모습일까 (열 문제, ⭐)
 *
 * 데우고 식히기는 **진짜 열량 비율**로 움직입니다(`stepHeat`) — 얼음 비열 2.1, 녹는 열 334, 물 비열 4.18,
 * 끓는 열 2257 (J/g). 그래서 녹는 동안은 0도, 끓는 동안은 100도에서 멈추고, 끓여서 다 날리는 데 가장 오래 걸립니다.
 * 불의 세기(`POWER`)만 보기 좋게 정한 값이니, 멈춰 있는 시간을 고르게 맞추겠다고 열량 숫자를 바꾸지 마세요.
 * **수증기는 그리지 않습니다** — 눈에 안 보이는 게 맞습니다. 하얀 김은 수증기가 식어서 생긴 물방울이라 물 위에서
 * 조금 떨어진 곳부터 그립니다(주둥이 바로 앞이 투명한 것과 같습니다). 물이 얼면 부피가 9% 커지는 것도 그대로입니다.
 *
 * 기록 키는 daniland.best.water(카드의 ⭐ — 퀴즈만)·daniland.best.water.quiz·daniland.best.water.dry,
 * 마지막 놀이는 daniland.waterAct.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '꼬마 과학자!'];

  var BEST_KEY = 'daniland.best.water';
  var ACT_KEY = 'daniland.waterAct';

  var ACTS = [
    { id: 'heat', name: '데우고 식히기', art: 'sci/float/ice.webp', desc: '얼음을 불에 올리면? 다시 냉동실에 넣으면? 돋보기로 물 알갱이도 봐요' },
    { id: 'dry',  name: '빨래 말리기',  art: 'sci/water/shirt-wet.webp', desc: '어느 빨래가 먼저 마를까요? 젖은 빨래의 물은 어디로 갈까요?' },
    { id: 'quiz', name: '퀴즈',        art: 'art/english/quiz.webp', desc: '눈·비·김·이슬은 물의 어떤 모습일까요?' }
  ];

  /* ---------- 열량 (1g 기준, J) ---------- */
  var C_ICE = 2.1, L_MELT = 334, C_WATER = 4.18, L_BOIL = 2257;
  var T0 = -10;                              // 처음 얼음 온도
  var E_MELT = (0 - T0) * C_ICE;             // 21 — 여기서 녹기 시작
  var E_WATER = E_MELT + L_MELT;             // 355 — 다 녹음
  var E_BOIL = E_WATER + 100 * C_WATER;      // 773 — 끓기 시작
  var E_MIN = (-18 - T0) * C_ICE;            // 냉동실 -18도
  var POWER = 120;                           // 1초에 1g 당 J (불·냉동실 세기)

  // 퀴즈 — 첫 보기가 정답 (보일 때는 섞습니다)
  var QUIZ = [
    { e: '❄️', q: '눈송이는 물의 어떤 모습일까요?', a: ['🧊 얼음', '💧 물', '💨 수증기'],
      why: '눈은 구름 속에서 수증기가 바로 얼어 생긴 아주 작은 얼음이에요.' },
    { e: '🌧️', q: '빗방울은 물의 어떤 모습일까요?', a: ['💧 물', '🧊 얼음', '💨 수증기'],
      why: '비는 하늘에서 떨어지는 물방울이에요.' },
    { e: '🧊', q: '처마 끝에 달린 고드름은 물의 어떤 모습일까요?', a: ['🧊 얼음', '💧 물', '💨 수증기'],
      why: '녹아서 떨어지던 물이 추워서 다시 얼어 고드름이 돼요.' },
    { e: '🫖', q: '주전자에서 나오는 하얀 김은 무엇일까요?', a: ['💧 아주 작은 물방울', '💨 수증기', '☁️ 연기'],
      why: '진짜 수증기는 눈에 안 보여요. 수증기가 바깥 공기에 식어서 아주 작은 물방울이 되면 하얗게 보여요.' },
    { e: '🥤', q: '차가운 컵 겉에 맺힌 물방울은 어디서 왔을까요?', a: ['💨 공기 속 수증기', '🥤 컵 안의 물이 새어서', '😓 컵이 땀을 흘려서'],
      why: '공기 속에는 보이지 않는 수증기가 있어요. 차가운 컵에 닿으면 식어서 물방울이 돼요.' },
    { e: '👕', q: '젖은 빨래가 마르면 물은 어디로 갔을까요?', a: ['💨 수증기가 되어 공기 속으로', '👕 옷 속에 숨었어요', '☀️ 해가 물을 태웠어요'],
      why: '물이 수증기가 되어 공기 속으로 날아갔어요. 이걸 증발이라고 해요.' },
    { e: '🌱', q: '아침 풀잎에 맺힌 이슬은 물의 어떤 모습일까요?', a: ['💧 물', '🧊 얼음', '💨 수증기'],
      why: '밤에 차가워진 풀잎에 공기 속 수증기가 닿아 물방울이 됐어요.' },
    { e: '🪟', q: '겨울 아침 유리창에 핀 하얀 성에는 무엇일까요?', a: ['🧊 얼음', '💧 물', '💨 수증기'],
      why: '아주 추운 날에는 공기 속 수증기가 유리창에 닿자마자 얼어서 얼음 꽃이 돼요.' },
    { e: '🌡️', q: '얼음이 녹는 동안 온도는 어떻게 될까요?', a: ['➖ 0도에서 그대로예요', '⬆️ 점점 올라가요', '⬇️ 점점 내려가요'],
      why: '얼음이 다 녹을 때까지는 0도에서 멈춰 있어요. 데우고 식히기에서 온도계를 봐요!' },
    { e: '🫧', q: '물이 펄펄 끓을 때 생기는 거품 속에는 무엇이 들어 있을까요?', a: ['💨 수증기', '🌬️ 공기', '💧 물'],
      why: '물이 끓으면 물속에서 수증기가 생겨 거품이 되어 올라와요.' },
    { e: '🍾', q: '물을 가득 채운 병을 꽁꽁 얼리면 어떻게 될까요?', a: ['💥 얼음이 커져서 병이 터질 수 있어요', '📉 얼음이 줄어들어요', '➖ 그대로예요'],
      why: '물이 얼면 부피가 조금 커져요. 그래서 얼음이 물에 뜨기도 해요.' },
    { e: '🔥', q: '물은 몇 도에서 끓을까요?', a: ['💯 100도', '🌡️ 50도', '🧊 0도'],
      why: '물은 100도에서 끓고, 0도에서 얼어요.' }
  ];
  var QUIZ_ROUNDS = 10;

  /* 빨래 말리기 — 두 쪽 중 a 가 먼저 마릅니다 (보일 때는 좌우를 섞습니다). rate 는 마르는 빠르기 비율 */
  var PAIRS = [
    { a: { label: '☀️ 햇볕', sun: true }, b: { label: '🌳 그늘', shade: true }, rate: [2.2, 1],
      why: '햇볕을 받으면 물이 따뜻해져서 더 빨리 수증기가 되어 날아가요.' },
    { a: { label: '🌬️ 바람 부는 곳', wind: true }, b: { label: '🍃 바람 없는 곳' }, rate: [2, 1],
      why: '바람이 빨래 둘레의 축축한 공기를 날려 보내서 물이 더 빨리 날아가요.' },
    { a: { label: '🙌 활짝 펴서', spread: true }, b: { label: '🧻 뭉쳐서', ball: true }, rate: [2.6, 1],
      why: '활짝 펴면 공기에 닿는 넓이가 넓어서 물이 더 빨리 날아가요.' },
    { a: { label: '☀️ 맑은 날' }, b: { label: '🌧️ 비 오는 날', rain: true }, rate: [2, 0.55],
      why: '비 오는 날은 공기 속에 수증기가 이미 가득해서 빨래의 물이 잘 못 날아가요.' }
  ];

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
    act: UI.loadValue(ACT_KEY) || 'heat',
    playing: false,
    deck: [],
    round: 0,
    stars: 0,
    locked: false,
    prompt: ''
  };

  if (!findAct(state.act)) state.act = 'heat';

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  /* ---------- 캔버스 크기 ---------- */

  var W = 0, H = 0, S = 80, dpr = 1;
  var pageEl = document.querySelector('.sci-page');

  // 데우고 식히기의 자리 — 비커(bx: 가운데, bw·bh, bot: 바닥) · 온도계(tx) · 돋보기(mx, my, mr)
  var lay = { bx: 0, bw: 0, bh: 0, bot: 0, tx: 0, ty0: 0, ty1: 0, mx: 0, my: 0, mr: 0 };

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
    S = Math.max(40, Math.min(110, w / 7, h / 4.2));

    var wide = w > h * 1.15;
    lay.bot = h * 0.78;
    lay.bh = Math.min(h * 0.5, S * 3.2);
    if (wide) {
      lay.bw = Math.min(w * 0.3, S * 3);
      lay.bx = w * 0.3;
      lay.mr = Math.min(w * 0.17, h * 0.3);
      lay.mx = w * 0.78;
      lay.my = h * 0.45;
    } else {
      lay.bw = Math.min(w * 0.42, S * 2.8);
      lay.bx = w * 0.32;
      lay.mr = Math.min(w * 0.2, h * 0.17);
      lay.mx = w - lay.mr - 10;
      lay.my = lay.mr + 12;
    }
    lay.tx = lay.bx + lay.bw / 2 + Math.max(24, S * 0.5);
    lay.ty1 = lay.bot - 6;
    lay.ty0 = lay.bot - lay.bh - S * 0.2;
  }

  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  /* ---------- 🔥 데우고 식히기 ---------- */

  var heat = {
    E: 0,           // 남은 물 1g 당 열량 (얼음 -10도 = 0)
    m: 1,           // 남은 물의 양 (처음 = 1, 끓어서 날아가면 줄어듦)
    mode: 'off',    // off · fire · cold
    form: 'cubes',  // 얼음 모양 — 처음엔 얼음 조각, 물을 얼리면 통째로
    told: {},
    bubbles: [],
    steam: [],
    parts: []
  };

  function tempOf(E) {
    if (E < E_MELT) return T0 + E / C_ICE;
    if (E < E_WATER) return 0;
    if (E < E_BOIL) return (E - E_WATER) / C_WATER;
    return 100;
  }

  // 얼음의 몫 (0~1)
  function iceOf(E) {
    if (E <= E_MELT) return 1;
    if (E >= E_WATER) return 0;
    return 1 - (E - E_MELT) / L_MELT;
  }

  function startHeat() {
    heat.E = 0;
    heat.m = 1;
    heat.mode = 'off';
    heat.form = 'cubes';
    heat.told = {};
    heat.bubbles = [];
    heat.steam = [];
    tellQueue = []; telling = false;
    makeParts();
    buildHeatCtrl();
    el.bar.style.width = '0%';
    var s = '냉동실에서 꺼낸 얼음이에요. 영하 10도예요. 불을 켜서 데워 봐요.';
    setLabel('🧊 ' + s);
    state.prompt = s;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    hideSay();
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function buildHeatCtrl() {
    var empty = heat.m <= 0;
    buildCtrl([
      { text: '🔥 불 켜기', on: heat.mode === 'fire', off: empty, fn: function () { setHeat(heat.mode === 'fire' ? 'off' : 'fire'); } },
      { text: '❄️ 냉동실', on: heat.mode === 'cold', off: empty, fn: function () { setHeat(heat.mode === 'cold' ? 'off' : 'cold'); } },
      { text: '⏸ 멈추기', on: heat.mode === 'off', off: empty, fn: function () { setHeat('off'); } },
      { text: '💧 물 다시 붓기', go: empty, fn: refill }
    ]);
  }

  function setHeat(mode) {
    heat.mode = mode;
    if (window.SFX) SFX.tap();
    buildHeatCtrl();
  }

  function refill() {
    heat.m = 1;
    heat.E = E_WATER + 20 * C_WATER;   // 20도 물
    heat.form = 'slab';
    heat.mode = 'off';
    heat.bubbles = [];
    tellQueue = []; telling = false;
    makeParts();
    if (window.SFX) SFX.splash();
    buildHeatCtrl();
    hideSay();
    var t = '20도 물을 부었어요. 끓여 볼까요, 얼려 볼까요?';
    setLabel('💧 ' + t);
    state.prompt = t;
    speak(t);
  }

  // 고비마다 하는 말 — 앞 말이 끝나기 전에 다음 고비가 오면(녹기 시작 → 다 녹음) 줄을 세워 차례로 읽습니다
  var tellQueue = [], telling = false;

  function tell(key, text, say) {
    if (heat.told[key]) return;
    heat.told[key] = true;
    var n = Object.keys(heat.told).length;
    el.bar.style.width = Math.min(100, Math.round(n / 7 * 100)) + '%';
    tellQueue.push({ text: text, say: say });
    if (!telling) tellNext();
  }

  function tellNext() {
    var t = tellQueue.shift();
    if (!t) { telling = false; return; }
    telling = true;
    if (t.say) showSay(t.say);
    setLabel(t.text);
    state.prompt = t.text;
    speak(t.text, tellNext);
  }

  // 한 번 말한 것은 거꾸로 지나가면 다시 말할 수 있게 짝을 지워 줍니다
  function untell(key) { delete heat.told[key]; }

  function stepHeat(dt) {
    var before = heat.E;
    if (heat.m <= 0) return;
    if (heat.mode === 'fire') {
      if (heat.E >= E_BOIL) {
        heat.E = E_BOIL;
        heat.m -= POWER * dt / L_BOIL;           // 끓는 동안 들어간 열은 물을 수증기로 바꾸는 데 씁니다
        if (heat.m <= 0) {
          heat.m = 0;
          heat.mode = 'off';
          buildHeatCtrl();
          tell('gone', '물이 모두 수증기가 되어 공기 속으로 날아갔어요. 물을 다시 부어 볼까요?', '💨 다 날아갔어요');
          return;
        }
      } else {
        heat.E = Math.min(E_BOIL, heat.E + POWER * dt / heat.m);
      }
    } else if (heat.mode === 'cold') {
      heat.E = Math.max(E_MIN, heat.E - POWER * dt / heat.m);
    }
    var E = heat.E;
    if (E >= E_WATER) heat.form = 'slab';

    // 지나는 고비마다 한 번씩 말해 줍니다
    if (heat.mode === 'fire') {
      if (before < E_MELT && E >= E_MELT) { untell('frozen'); tell('melt', '0도가 되자 얼음이 녹기 시작해요. 다 녹을 때까지 온도가 0도에서 멈춰 있어요!', '🧊→💧 녹아요'); }
      if (before < E_WATER && E >= E_WATER) { untell('freeze'); tell('melted', '얼음이 다 녹아서 물이 됐어요. 이제 다시 온도가 올라가요.', '💧 다 녹았어요'); }
      if (before < E_BOIL && E >= E_BOIL) tell('boil', '100도! 물이 끓어요. 거품 속에는 수증기가 들어 있어요. 끓는 동안에는 온도가 100도에서 그대로예요.', '🫧 끓어요');
      if (E >= E_BOIL && heat.m < 0.6) tell('steam', '수증기는 눈에 보이지 않아요. 물 위의 하얀 김은 수증기가 식어서 생긴 아주 작은 물방울이에요. 물이 점점 줄어들지요?', '💨 수증기는 안 보여요');
    } else if (heat.mode === 'cold') {
      if (before > E_WATER && E <= E_WATER) { untell('melt'); tell('freeze', '0도가 되자 물이 얼기 시작해요. 다 얼 때까지 0도에서 멈춰 있어요.', '💧→🧊 얼어요'); }
      if (before > E_MELT && E <= E_MELT) {
        untell('melted');
        tell('frozen', heat.form === 'slab'
          ? '꽁꽁 얼었어요! 점선이 물이었을 때의 높이예요. 물은 얼면 부피가 조금 커져요.'
          : '꽁꽁 얼었어요!', '🧊 꽁꽁');
      }
    }

    stepParts(dt);
    stepBubbles(dt);
  }

  /* ----- 비커 속 그림 ----- */

  function drawHeat() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    var cold = heat.mode === 'cold';
    bg.addColorStop(0, cold ? '#e4f3ff' : '#f1f8ff');
    bg.addColorStop(1, cold ? '#cfe6fb' : '#e3f0fb');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (cold) {
      // 냉동실 — 찬 기운 무늬
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = Math.round(S * 0.3) + 'px ' + EMOJI_FONT;
      ctx.textAlign = 'center';
      for (var i = 0; i < 7; i++) ctx.fillText('❄️', (i + 0.5) * W / 7, 18 + (i % 2) * 16);
    }

    var bx = lay.bx, bw = lay.bw, bh = lay.bh, bot = lay.bot;
    var l = bx - bw / 2, r = bx + bw / 2, top = bot - bh;

    // 가스레인지
    ctx.fillStyle = '#5b5f6a';
    ctx.fillRect(bx - bw * 0.62, bot + 10, bw * 1.24, H - bot - 10);
    ctx.fillStyle = '#3f424b';
    ctx.fillRect(bx - bw * 0.5, bot + 4, bw, 8);
    if (heat.mode === 'fire') drawFlames(bx, bot + 4, bw * 0.4);

    // 물·얼음
    var ice = iceOf(heat.E), liq = 1 - ice;
    var full = bh * 0.5;                       // 물 1 만큼의 높이
    var liqH = full * heat.m * liq;
    var level = bot - liqH;
    ctx.save();
    ctx.beginPath();
    ctx.rect(l + 3, top, bw - 6, bh - 3);
    ctx.clip();

    if (heat.form === 'slab') {
      // 물 위에 얼음판 — 얼면 9% 커집니다
      var slabT = full * heat.m * ice * 1.09;
      drawLiquid(l, r, level, bot);
      if (slabT > 0.5) drawSlab(l, r, level - slabT, level);
      if (ice >= 0.999 && heat.m > 0) {
        ctx.strokeStyle = 'rgba(40,90,150,0.7)';
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        var wasY = bot - full * heat.m;
        ctx.beginPath(); ctx.moveTo(l, wasY); ctx.lineTo(r, wasY); ctx.stroke();
        ctx.setLineDash([]);
      }
    } else {
      drawLiquid(l, r, level, bot);
      drawCubes(l, r, level, bot, ice);
    }
    // 거품
    heat.bubbles.forEach(function (b) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // 김 — 수증기가 식어서 된 물방울. 물 위 조금 떨어진 곳부터 보입니다
    heat.steam.forEach(function (s) {
      var a = Math.max(0, Math.min(1, s.age * 2.5)) * Math.max(0, 1 - s.age / s.life) * 0.55;
      var g = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
      g.addColorStop(0, 'rgba(255,255,255,' + a.toFixed(2) + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    });

    // 유리 비커
    ctx.strokeStyle = 'rgba(110,140,170,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(l - 6, top);
    ctx.lineTo(l, top + 6);
    ctx.lineTo(l, bot);
    ctx.lineTo(r, bot);
    ctx.lineTo(r, top + 6);
    ctx.lineTo(r + 6, top);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(l + 9, top + 14); ctx.lineTo(l + 9, bot - 12); ctx.stroke();

    drawThermo(tempOf(heat.E));
    drawLoupe();
  }

  function drawLiquid(l, r, level, bot) {
    if (bot - level < 0.5) return;
    var g = ctx.createLinearGradient(0, level, 0, bot);
    g.addColorStop(0, 'rgba(110,185,240,0.55)');
    g.addColorStop(1, 'rgba(50,130,215,0.7)');
    ctx.fillStyle = g;
    ctx.fillRect(l, level, r - l, bot - level);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var x = l; x <= r; x += 6) {
      var y = level + Math.sin(x * 0.08 + clock * (heat.E >= E_BOIL ? 9 : 2)) * (heat.E >= E_BOIL ? 2.5 : 0.8);
      if (x === l) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawSlab(l, r, y0, y1) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(235,248,255,0.95)');
    g.addColorStop(1, 'rgba(190,225,248,0.95)');
    ctx.fillStyle = g;
    ctx.fillRect(l, y0, r - l, y1 - y0);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      var x = l + (r - l) * (0.2 + i * 0.28);
      ctx.beginPath(); ctx.moveTo(x, y0 + 3); ctx.lineTo(x + 8, Math.min(y1 - 2, y0 + 14)); ctx.stroke();
    }
  }

  // 얼음 조각 여섯 — 녹을수록 작아지고, 물이 깊으면 둥둥 뜹니다(얼음은 92% 만 잠김)
  function drawCubes(l, r, level, bot, ice) {
    if (ice <= 0.001) return;
    var n = 6;
    var c = Math.min((r - l) / 3.4, S * 0.55) * Math.cbrt(ice) * Math.sqrt(heat.m);
    var spots = [0.2, 0.5, 0.8, 0.33, 0.67, 0.5];
    for (var i = 0; i < n; i++) {
      var row = i < 3 ? 0 : (i < 5 ? 1 : 2);
      var x = l + (r - l) * spots[i];
      var restTop = bot - c * (row + 1) - 2;
      var floatTop = level - c * 0.08 - row * c * 0.92;
      var top = Math.min(restTop, floatTop);
      ctx.save();
      ctx.translate(x, top + c / 2);
      ctx.rotate((i - 2.5) * 0.08 + (row ? 0.2 : 0));
      ctx.fillStyle = 'rgba(225,244,255,0.95)';
      roundRectPath(-c / 2, -c / 2, c, c, c * 0.18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(150,200,235,0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(-c * 0.3, -c * 0.32, c * 0.22, c * 0.08);
      ctx.restore();
    }
  }

  function roundRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawFlames(cx, y, w) {
    for (var i = -3; i <= 3; i++) {
      var x = cx + i * w / 3.5;
      var h = S * (0.28 + 0.08 * Math.sin(clock * 14 + i * 1.7));
      var g = ctx.createLinearGradient(0, y, 0, y - h);
      g.addColorStop(0, 'rgba(60,110,255,0.95)');
      g.addColorStop(0.6, 'rgba(120,170,255,0.7)');
      g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.09, y);
      ctx.quadraticCurveTo(x - w * 0.05, y - h * 0.6, x, y - h);
      ctx.quadraticCurveTo(x + w * 0.05, y - h * 0.6, x + w * 0.09, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 온도계 — -20도에서 110도까지
  function drawThermo(T) {
    var x = lay.tx, y0 = lay.ty0, y1 = lay.ty1;
    var wd = Math.max(12, S * 0.16);
    var yOf = function (t) { return y1 - wd - (t + 20) / 130 * (y1 - y0 - wd * 1.4); };
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#9aa7b5';
    ctx.lineWidth = 2;
    roundRectPath(x - wd / 2, y0, wd, y1 - y0, wd / 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8534f';
    ctx.beginPath(); ctx.arc(x, y1 - wd * 0.55, wd * 0.62, 0, Math.PI * 2); ctx.fill();
    var yt = yOf(Math.max(-20, Math.min(110, T)));
    ctx.fillRect(x - wd * 0.2, yt, wd * 0.4, y1 - wd * 0.55 - yt);
    ctx.fillStyle = 'rgba(64,50,58,0.75)';
    ctx.font = 'bold ' + Math.round(Math.max(11, S * 0.15)) + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    [100, 0].forEach(function (t) {
      var yy = yOf(t);
      ctx.fillRect(x + wd / 2, yy - 1, 6, 2);
      ctx.fillText(t + '°', x + wd / 2 + 8, yy);
    });
    // 지금 온도
    ctx.font = 'bold ' + Math.round(Math.max(15, S * 0.26)) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = T >= 99.5 ? '#d6403c' : (T <= 0.5 ? '#2f74c8' : '#40323a');
    ctx.fillText(Math.round(T) + '도', x, y0 - 6);
  }

  /* ----- 돋보기 속 물 알갱이 ----- */

  var NP = 22;

  function makeParts() {
    heat.parts = [];
    for (var i = 0; i < NP; i++) heat.parts.push({ x: 0, y: 0, vx: 0, vy: 0, gas: false, k: i });
    placeLattice(true);
  }

  // 얼음 알갱이의 제자리 — 육각형처럼 빈틈 있게 줄을 섭니다 (얼음이 물보다 성긴 까닭)
  function latticeSpot(i) {
    var cols = 5;
    var row = Math.floor(i / cols), col = i % cols;
    var sp = 0.34;
    return { x: (col - 2 + (row % 2) * 0.5 - 0.25) * sp, y: (row - 1.6) * sp * 0.9 + 0.15 };
  }

  function placeLattice(now) {
    heat.parts.forEach(function (p, i) {
      var s = latticeSpot(i);
      if (now) { p.x = s.x; p.y = s.y; }
    });
  }

  function stepParts(dt) {
    var T = tempOf(heat.E);
    var ice = iceOf(heat.E);
    var nIce = Math.round(NP * ice);
    var nGas = heat.m <= 0 ? NP : Math.round(NP * (1 - heat.m));
    var jig = 0.012 + Math.max(0, T + 20) * 0.0006;
    var speed = 0.25 + Math.max(0, T) * 0.012;
    heat.parts.forEach(function (p, i) {
      // 알갱이 i 의 모습 — 앞쪽은 얼음, 뒤쪽은 수증기가 먼저 됩니다
      var solid = i < nIce;
      var gas = i >= NP - nGas;
      if (solid) {
        var s = latticeSpot(i);
        p.x += (s.x - p.x) * Math.min(1, dt * 6) + (Math.random() - 0.5) * jig;
        p.y += (s.y - p.y) * Math.min(1, dt * 6) + (Math.random() - 0.5) * jig;
        p.vx = p.vy = 0;
      } else if (gas) {
        if (!p.gas) { p.vx = (Math.random() - 0.5) * 2.4; p.vy = -1.5 - Math.random(); }
        var sp = Math.hypot(p.vx, p.vy) || 1;
        var want = 1.6 + speed * 0.6;
        p.vx *= want / sp; p.vy *= want / sp;
        p.x += p.vx * dt; p.y += p.vy * dt;
        var d = Math.hypot(p.x, p.y);
        if (d > 0.9) {
          var nx = p.x / d, ny = p.y / d;
          var dot = p.vx * nx + p.vy * ny;
          p.vx -= 2 * dot * nx; p.vy -= 2 * dot * ny;
          p.x = nx * 0.9; p.y = ny * 0.9;
        }
      } else {
        // 물 — 이웃과 붙어서 미끄러지듯 돌아다닙니다. 아래쪽(물 안)에 머뭅니다
        p.vx += (Math.random() - 0.5) * speed * 6 * dt;
        p.vy += (Math.random() - 0.5) * speed * 6 * dt + 0.6 * dt;
        p.vx *= Math.exp(-2 * dt); p.vy *= Math.exp(-2 * dt);
        p.x += p.vx * dt * speed * 2; p.y += p.vy * dt * speed * 2;
        if (p.y < -0.1) { p.y = -0.1; p.vy = Math.abs(p.vy); }
        var d2 = Math.hypot(p.x, p.y);
        if (d2 > 0.86) { p.x *= 0.86 / d2; p.y *= 0.86 / d2; p.vx *= -0.5; p.vy *= -0.5; }
      }
      p.gas = gas;
    });
    // 물 알갱이끼리 겹치지 않게 살짝 밀어냅니다
    for (var a = 0; a < NP; a++) {
      for (var b = a + 1; b < NP; b++) {
        var pa = heat.parts[a], pb = heat.parts[b];
        if (a < nIce && b < nIce) continue;
        var dx = pb.x - pa.x, dy = pb.y - pa.y, dd = Math.hypot(dx, dy);
        var min = 0.15;
        if (dd > 0 && dd < min) {
          var push = (min - dd) / 2;
          dx /= dd; dy /= dd;
          if (a >= nIce) { pa.x -= dx * push; pa.y -= dy * push; }
          if (b >= nIce) { pb.x += dx * push; pb.y += dy * push; }
        }
      }
    }
  }

  function drawLoupe() {
    var x = lay.mx, y = lay.my, r = lay.mr;
    var ice = iceOf(heat.E);
    ctx.save();
    // 손잡이
    ctx.strokeStyle = '#7a5532';
    ctx.lineWidth = Math.max(8, r * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.72, y + r * 0.72);
    ctx.lineTo(x - r * 1.05, y + r * 1.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();
    // 물이 있으면 아래쪽을 물빛으로
    var nGas = heat.m <= 0 ? NP : Math.round(NP * (1 - heat.m));
    if (nGas < NP && ice < 0.999) {
      ctx.fillStyle = 'rgba(120,190,240,0.25)';
      ctx.fillRect(x - r, y - r * 0.18, r * 2, r * 1.2);
    }
    var pr = Math.max(4, r * 0.075);
    var nIce = Math.round(NP * ice);
    // 얼음 알갱이끼리는 손을 잡고 있어요 — 가는 선으로
    ctx.strokeStyle = 'rgba(60,120,190,0.35)';
    ctx.lineWidth = 2;
    for (var i = 0; i < nIce; i++) {
      for (var j = i + 1; j < nIce; j++) {
        var a = heat.parts[i], b = heat.parts[j];
        if (Math.hypot(a.x - b.x, a.y - b.y) < 0.4) {
          ctx.beginPath();
          ctx.moveTo(x + a.x * r, y + a.y * r);
          ctx.lineTo(x + b.x * r, y + b.y * r);
          ctx.stroke();
        }
      }
    }
    heat.parts.forEach(function (p) {
      var px = x + p.x * r, py = y + p.y * r;
      var g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, 1, px, py, pr);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#3d8be0');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    ctx.strokeStyle = '#7a5532';
    ctx.lineWidth = Math.max(6, r * 0.09);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    // 이름표
    var name = heat.m <= 0 ? '💨 수증기' : (ice > 0.5 ? '🧊 얼음' : (heat.E >= E_BOIL ? '💧 물 → 💨 수증기' : '💧 물'));
    ctx.fillStyle = 'rgba(64,50,58,0.85)';
    ctx.font = 'bold ' + Math.round(Math.max(13, S * 0.2)) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('🔍 ' + name + ' 알갱이', x, y + r + 8);
  }

  function stepBubbles(dt) {
    var bx = lay.bx, bw = lay.bw, bot = lay.bot;
    var ice = iceOf(heat.E), liqH = lay.bh * 0.5 * heat.m * (1 - ice);
    var level = bot - liqH;
    if (heat.E >= E_BOIL && heat.mode === 'fire' && heat.m > 0) {
      for (var i = 0; i < 3; i++) {
        if (Math.random() < dt * 12) heat.bubbles.push({ x: bx + (Math.random() - 0.5) * bw * 0.8, y: bot - 4, r: 2 + Math.random() * 3 });
      }
      if (Math.random() < dt * 6) {
        // 김 — 수면에서 S 만큼 떨어진 곳에서 나타납니다 (그 아래는 보이지 않는 수증기)
        heat.steam.push({ x: bx + (Math.random() - 0.5) * bw * 0.5, y: level - S * 0.5, r: S * (0.25 + Math.random() * 0.2), age: 0, life: 2.4 });
      }
    }
    heat.bubbles.forEach(function (b) { b.y -= (40 + b.r * 18) * dt; b.r += dt * 4; });
    heat.bubbles = heat.bubbles.filter(function (b) { return b.y > level; });
    heat.steam.forEach(function (s) { s.y -= 34 * dt; s.x += Math.sin(s.age * 2 + s.r) * 10 * dt; s.r += 14 * dt; s.age += dt; });
    heat.steam = heat.steam.filter(function (s) { return s.age < s.life; });
  }

  /* ---------- 👕 빨래 말리기 ---------- */

  var dry = { pair: null, flip: false, wet: [1, 1], run: false, guess: -1, drops: [] };

  function startDry() {
    state.deck = UI.shuffle(PAIRS.slice());
    state.round = 0;
    state.stars = 0;
    nextDry();
  }

  function nextDry() {
    if (state.round >= state.deck.length) return finish();
    state.locked = false;
    dry.pair = state.deck[state.round];
    dry.flip = Math.random() < 0.5;
    dry.wet = [1, 1];
    dry.run = false;
    dry.drops = [];
    hideSay();
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    var L = side(0), R = side(1);
    buildCtrl([
      { text: '⬅️ ' + L.label, big: true, fn: function (b) { pickDry(0, b); } },
      { text: R.label + ' ➡️', big: true, fn: function (b) { pickDry(1, b); } }
    ]);
    var ask = '어느 빨래가 먼저 마를까요?';
    setLabel('👕 ' + ask + ' (' + (state.round + 1) + '/' + state.deck.length + ')');
    state.prompt = ask + ' ' + plain(L.label) + ', 아니면 ' + plain(R.label) + '?';
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function plain(s) { return s.replace(/^[^가-힣]+/, ''); }

  // 화면 왼쪽(0)·오른쪽(1)의 빨래
  function side(i) {
    var a = (i === 0) !== dry.flip;
    return a ? dry.pair.a : dry.pair.b;
  }
  function rateOf(i) {
    var a = (i === 0) !== dry.flip;
    return a ? dry.pair.rate[0] : dry.pair.rate[1];
  }

  function pickDry(i, btn) {
    if (state.locked) return;
    state.locked = true;
    dry.guess = i;
    if (window.SFX) SFX.tap();
    if (window.TTS) TTS.cancel();
    btn.classList.add('picked');
    Array.prototype.forEach.call(el.ctrl.children, function (b) { b.disabled = (b !== btn); });
    dry.run = true;
  }

  function stepDry(dt) {
    if (!dry.run) return;
    for (var i = 0; i < 2; i++) {
      dry.wet[i] = Math.max(0, dry.wet[i] - rateOf(i) * dt / 9);
      if (dry.wet[i] > 0.35 && Math.random() < dt * 3 * dry.wet[i]) {
        var x = W * (i === 0 ? 0.25 : 0.75);
        dry.drops.push({ x: x + (Math.random() - 0.5) * W * 0.12, y: H * 0.55, vy: 30 });
      }
    }
    if (dry.wet[0] === 0 || dry.wet[1] === 0) {
      dry.run = false;
      dryResult(dry.wet[0] === 0 ? 0 : 1);
    }
  }

  function dryResult(first) {
    var right = (first === dry.guess);
    if (right) {
      state.stars += 1;
      if (window.SFX) SFX.correct();
      UI.confettiAt(el.stage);
    }
    updateScore();
    state.round += 1;
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    var s = side(first);
    showSay((right ? '⭕ ' : '') + s.label + ' 빨래가 먼저 말랐어요');
    var text = (right ? '맞았어요! ' : '') + dry.pair.why;
    setLabel(text);
    state.prompt = text;
    el.speakBtn.hidden = true;
    speak(plain(s.label) + ' 빨래가 먼저 말랐어요. ' + text, function () { setTimeout(nextDry, 900); });
  }

  function drawDry() {
    for (var i = 0; i < 2; i++) drawDryPanel(i, side(i), dry.wet[i]);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(W / 2 - 2, 0, 4, H);
    ctx.fillStyle = 'rgba(90,150,220,0.8)';
    dry.drops.forEach(function (d) {
      ctx.beginPath(); ctx.arc(d.x, d.y, 3, 0, Math.PI * 2); ctx.fill();
    });
  }

  // 그림 (사용자가 그려 줌, sci/water/ — 2026-12-08 WebP): 빨랫줄 마당 넷(햇볕·그늘·비·맑음)과 티셔츠(펼침/뭉침 × 젖음/마름).
  // 빨랫줄은 마당 그림 높이의 LINE_V 에 있습니다 — 그림을 바꾸면 다시 재세요.
  var DIMG = {};
  function dimg(n) { if (!DIMG[n]) { var im = new Image(); im.src = 'sci/water/' + n + '.webp'; DIMG[n] = im; } return DIMG[n]; }
  function dok(im) { return im && im.complete && im.naturalWidth; }
  ['yard-sun', 'yard-shade', 'yard-rain', 'yard-clear', 'shirt-wet', 'shirt-dry', 'ball-wet', 'ball-dry'].forEach(dimg);
  var LINE_V = 0.252;
  function drawDryPanel(i, o, wet) {
    var x0 = i * W / 2, w = W / 2, cx = x0 + w / 2;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, 0, w, H); ctx.clip();
    var yard = dimg(o.rain ? 'yard-rain' : (o.shade ? 'yard-shade' : (o.sun ? 'yard-sun' : 'yard-clear')));
    var ly = H * 0.26;
    if (dok(yard)) {   // 마당 그림을 이 반쪽에 덮어 그림 — 빨랫줄 가운데(u 0.45)가 반쪽 가운데로
      var k = Math.max(w / yard.naturalWidth, H / yard.naturalHeight), yw = yard.naturalWidth * k, yh = yard.naturalHeight * k;
      var yx = Math.min(x0, Math.max(x0 + w - yw, cx - 0.45 * yw)), yy = (H - yh) * 0.3;
      ctx.drawImage(yard, yx, yy, yw, yh);
      ly = yy + LINE_V * yh;
    } else { ctx.fillStyle = '#cfe8fb'; ctx.fillRect(x0, 0, w, H); }
    if (o.rain) {   // 빗줄기 (그림의 비 위에 살짝 움직이게)
      ctx.strokeStyle = 'rgba(80,110,160,0.45)';
      ctx.lineWidth = 2;
      for (var k2 = 0; k2 < 18; k2++) {
        var rx = x0 + ((k2 * 53 + clock * 140) % w);
        var ry = H * 0.05 + ((k2 * 97 + clock * 400) % (H * 0.8));
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 12); ctx.stroke();
      }
    }
    if (o.wind) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      for (var j = 0; j < 4; j++) {
        var wx = x0 + ((j * 71 + clock * 160) % (w + 60)) - 30, wy = H * (0.2 + j * 0.15);
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 25, wy - 8, wx + 50, wy); ctx.stroke();
      }
    }
    // 티셔츠 — 젖은 그림에서 마른 그림으로 스르르 (젖은 정도 wet)
    var sway = o.wind ? Math.sin(clock * 5) * 0.12 : Math.sin(clock * 1.2) * 0.02;
    var wetI = dimg(o.ball ? 'ball-wet' : 'shirt-wet'), dryI = dimg(o.ball ? 'ball-dry' : 'shirt-dry');
    ctx.save();
    ctx.translate(cx, ly);
    ctx.rotate(sway);
    if (dok(wetI) && dok(dryI)) {
      var sh = Math.min(H * 0.48, w * 0.7) * (o.ball ? 0.8 : 1), sw = sh * wetI.naturalWidth / wetI.naturalHeight;
      ctx.drawImage(dryI, -sw / 2, -sh * 0.04, sw, sh);   // 마른 옷을 다 그리고 그 위에 젖은 옷이 옅어짐 (둘 다 반투명이면 비쳐 보임)
      ctx.globalAlpha = wet; ctx.drawImage(wetI, -sw / 2, -sh * 0.04, sw, sh);
      ctx.globalAlpha = 1;
      // 나무 빨래집게 둘
      ctx.fillStyle = '#c98f55'; ctx.strokeStyle = '#7a5232'; ctx.lineWidth = 1.5;
      [-sw * 0.28, sw * 0.28].forEach(function (px) { ctx.beginPath(); ctx.rect(px - 4, -10, 8, 20); ctx.fill(); ctx.stroke(); });
    }
    ctx.restore();
    // 이름표와 젖은 정도 — 그림 위에서도 읽히게 흰 바탕
    var barW = w * 0.6, by = H * 0.8;
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    roundRectPath(cx - barW / 2 - 10, by - 26, barW + 20, H * 0.18 + 22, 12); ctx.fill();
    ctx.fillStyle = 'rgba(40,40,60,0.9)';
    ctx.font = 'bold ' + Math.round(Math.max(14, S * 0.22)) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(o.label, cx, H * 0.97);
    ctx.fillStyle = 'rgba(200,215,230,0.9)';
    ctx.fillRect(cx - barW / 2, by, barW, 10);
    ctx.fillStyle = '#4c97e8';
    ctx.fillRect(cx - barW / 2, by, barW * wet, 10);
    ctx.fillStyle = 'rgba(40,40,60,0.75)';
    ctx.font = 'bold ' + Math.round(Math.max(11, S * 0.16)) + 'px sans-serif';
    ctx.textBaseline = 'bottom';
    ctx.fillText(wet > 0 ? '💧 젖은 정도' : '✨ 다 말랐어요', cx, by - 2);
    ctx.restore();
  }

  function mixRgb(a, b, t) {
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }

  /* ---------- ❓ 퀴즈 ---------- */

  var quiz = { item: null, shown: [] };

  function startQuiz() {
    state.deck = UI.shuffle(QUIZ.slice()).slice(0, QUIZ_ROUNDS);
    state.round = 0;
    state.stars = 0;
    nextQuiz();
  }

  function nextQuiz() {
    if (state.round >= state.deck.length) return finish();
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
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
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
    if (quiz.firstTry) {
      state.stars += 1;
      UI.confettiAt(el.stage);
    }
    if (window.SFX) SFX.correct();
    updateScore();
    state.round += 1;
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    showSay('⭕ ' + text);
    var t = (quiz.firstTry ? '맞았어요! ' : '') + quiz.item.why;
    setLabel(t);
    state.prompt = t;
    el.speakBtn.hidden = true;
    speak(t, function () { setTimeout(nextQuiz, 900); });
  }

  function drawQuiz() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#f1f8ff');
    bg.addColorStop(1, '#e3f0fb');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (!quiz.item) return;
    var size = Math.min(H * 0.55, W * 0.4);
    var bob = Math.sin(clock * 2) * size * 0.03;
    ctx.font = Math.round(size) + 'px ' + EMOJI_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(quiz.item.e, W / 2, H * 0.55 + bob);
  }

  /* ---------- 그리기 · 흐름 ---------- */

  var clock = 0, last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    if (state.act === 'heat') {
      if (state.playing) stepHeat(dt);
      else stepParts(dt);
    } else if (state.act === 'dry' && state.playing) {
      stepDry(dt);
    }
    dry.drops.forEach(function (d) { d.vy += 500 * dt; d.y += d.vy * dt; });
    dry.drops = dry.drops.filter(function (d) { return d.y < H * 0.86; });
    draw();
  }

  function draw() {
    if (!W) return;
    if (state.act === 'heat') drawHeat();
    else if (state.act === 'dry') { if (dry.pair) drawDry(); else drawQuiz(); }
    else drawQuiz();
  }

  function startGame() {
    state.playing = true;
    state.stars = 0;
    el.bar.style.width = '0%';
    el.speakBtn.hidden = true;
    hideSay();
    fit();
    updateScore();
    if (state.act === 'heat') return startHeat();
    if (state.act === 'dry') return startDry();
    startQuiz();
  }

  function finish() {
    state.playing = false;
    var total = state.deck.length;
    el.bar.style.width = '100%';
    UI.saveBest(BEST_KEY + '.' + state.act, state.stars, total);
    // 카드의 ⭐ 는 퀴즈만 — 빨래 말리기(네 문제)와 섞으면 별 수끼리 견줄 수 없습니다
    if (state.act === 'quiz') UI.saveBest(BEST_KEY, state.stars, total);
    UI.scienceStars(el.endStars, state.stars, total);
    el.endTitle.textContent = (state.stars === total)
      ? PRAISE[Math.floor(Math.random() * PRAISE.length)]
      : '잘했어요!';
    el.endText.textContent = total + '개 중에 ' + state.stars + '개를 맞혔어요!';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  function buildCtrl(list) {
    el.ctrl.innerHTML = '';
    list.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'chip' + (o.big ? ' big' : '') + (o.go ? ' go' : '') + (o.on ? ' on' : '');
      UI.scienceControl(b, o.text);
      if (o.off) b.disabled = true;
      b.addEventListener('click', function () { o.fn(b); });
      el.ctrl.appendChild(b);
    });
    setTimeout(fit, 0);
  }

  function showSay(text) { el.say.textContent = text; el.say.hidden = false; }
  function hideSay() { el.say.hidden = true; }
  function setLabel(text) { el.label.textContent = text; }

  function updateScore() {
    if (state.act === 'heat') el.score.textContent = '💧';
    else el.score.textContent = '⭐ ' + state.stars;
  }

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + ((a.id === state.act) ? ' on' : '');
      var best = (a.id !== 'heat') ? UI.readBest(BEST_KEY + '.' + a.id) : null;
      b.innerHTML = '<img class="mode-art" src="' + a.art + '" alt="">' +
                    '<span class="mn">' + a.name + '</span>' +
                    '<span class="mb">' + (best ? ('⭐ ' + best.stars + '/' + best.total) : '') + '</span>';
      b.addEventListener('click', function () {
        state.act = a.id;
        UI.saveValue(ACT_KEY, a.id);
        Array.prototype.forEach.call(el.modeRow.children, function (x) { x.classList.toggle('on', x === b); });
        el.modeDesc.textContent = a.desc;
        updateScore();
      });
      el.modeRow.appendChild(b);
    });
    el.modeDesc.textContent = findAct(state.act).desc;
  }

  buildModeRow();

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

  el.speakBtn.addEventListener('click', function () { speak(state.prompt); });

  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '물의 세 모습 놀이예요.'; } });
  });

  var back = Catalog.backHref('water.html');
  bindGo(el.backBtn, back);
  bindGo(el.startHome, back);
  bindGo(el.endModes, back);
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
    var seq = ++speakSeq;
    var called = false;
    function once() {
      if (called) return;
      called = true;
      if (seq !== speakSeq) return;
      el.speakBtn.classList.remove('speaking');
      if (then) then();
    }
    if (!text || !window.TTS || !TTS.supported) {
      setTimeout(once, Math.min(12000, 900 + (text || '').length * 90));
      return;
    }
    el.speakBtn.classList.add('speaking');
    TTS.speak(text, LANG, { onend: once, wait: !!then });
    setTimeout(once, TTS.holdMs ? TTS.holdMs(text, 1000 + text.length * 200) : 1000 + text.length * 200);
  }

  /* ---------- 시작 ---------- */

  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(el.stage);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  fit();
  makeParts();
  updateScore();
  setLabel('💧 얼음 · 물 · 수증기');
  requestAnimationFrame(frame);
})();
