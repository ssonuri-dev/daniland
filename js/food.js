/* =========================================================================
 * 다니랜드 - 먹이사슬 (food.html) — 과학 › 🌱 생명
 *
 * 2026-12-01 사용자가 남긴 할 일(과학 카드 '먹이사슬')을 2026-12-08 만들었습니다. 놀이 넷은 사용자가 다 골랐습니다.
 * 뼈대는 다른 과학 화면과 같습니다(.sci-page · 캔버스 한 장 · .sci-ctrl). 다니(js/dani.js, 온몸)가 그림 안에 서서 말풍선으로 거들고,
 * 맞히면 폴짝 · 틀리면 도리도리 · 들판에는 토끼·여우를 휙 던져 넣습니다 (사용자 '재밌게, 다니 캐릭터 넣으면 베스트', 2026-12-08).
 *
 * 놀이 4가지
 *   chain  : 누가 누구를 먹을까 — 흩어진 생물을 '먹히는 것 → 먹는 것' 차례로 누르면 화살표가 이어집니다.
 *            들판·숲·바다·초원 중 셋. 틀리지 않고 이은 사슬 수가 ⭐ (daniland.best.food.chain)
 *   vanish : 하나가 사라지면? — 풀·토끼·여우 들판에서 하나가 떠나면 어떻게 될지 먼저 맞히고, 계산으로 지켜봅니다.
 *            네 문제, 맞힌 수가 ⭐ (daniland.best.food.vanish)
 *   eco    : 다니의 들판 — 풀만 있는 들판에 토끼·여우를 데려와 셋이 50일 함께 살게 합니다 (daniland.best.food.eco 1/1)
 *   quiz   : 퀴즈 열 문제 — 카드의 ⭐ 는 이것만 (daniland.best.food.quiz · daniland.best.food)
 *
 * 들판의 수는 손으로 정하지 않고 계산합니다(`stepSim`) — 풀은 스스로 자라고(로지스틱), 토끼는 풀을, 여우는 토끼를 먹고
 * 먹은 만큼 늘며 저절로 줄어드는 몫이 있습니다(로트카-볼테라에 풀의 한계를 더한 것). 숫자(`SIM`)는 평형이 풀 60 · 토끼 20 · 여우 5 가
 * 되게 맞췄고, 이 숫자로 돌리면 '여우가 떠나면 토끼가 크게 늘었다가 풀이 모자라 조금 줄어 멈춤 · 토끼가 떠나면 여우도 떠나고 풀이 무성 ·
 * 가뭄(풀의 한계 반)이면 여우가 줄어듦' 이 저절로 나옵니다. 문제 답과 어긋나지 않게, 숫자를 바꾸면 이 셋을 다시 확인하세요.
 * 사슬은 우리나라 교과서에서 흔한 것(풀→메뚜기→개구리→뱀)이고, 맨 위는 그 먹이를 진짜로 먹는 동물로 골랐습니다
 * (뱀을 먹는 수리부엉이 · 작은 새를 먹는 참매 — '매' 는 뱀을 잘 먹지 않아 뺐습니다).
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var BEST_KEY = 'daniland.best.food';
  var ACT_KEY = 'daniland.foodAct';
  var TWO_PI = Math.PI * 2;
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var PRAISE = ['생태 박사!', '최고예요!', '척척박사!'];

  var ACTS = [
    { id: 'chain',  name: '누가 누구를 먹을까', art: 'art/study/frog.webp', desc: '먹히는 것부터 먹는 것까지 차례로 눌러 화살표를 이어요' },
    { id: 'vanish', name: '하나가 사라지면?',  art: 'art/study/fox.webp', desc: '여우나 토끼가 떠나면 들판은 어떻게 될까? 먼저 맞혀 봐요' },
    { id: 'eco',    name: '다니의 들판',      art: 'art/study/rabbit.webp', desc: '토끼와 여우를 데려와 셋이 50일 동안 함께 살게 해 봐요' },
    { id: 'quiz',   name: '퀴즈',            art: 'art/english/quiz.webp', desc: '열 문제 — 맞히면 ⭐' }
  ];

  // 먹이사슬 — 먹히는 것부터. draw 가 있으면 이모지 대신 캔버스로 그립니다
  var CHAINS = [
    { id: 'field', name: '들판', bg: ['#cfeeff', '#bfe7a0'],
      items: [{ e: '🌿', n: '풀' }, { e: '🦗', n: '메뚜기' }, { e: '🐸', n: '개구리' }, { e: '🐍', n: '뱀' }, { e: '🦉', n: '수리부엉이' }] },
    { id: 'forest', name: '숲', bg: ['#d8f0dc', '#8fc98f'],
      items: [{ e: '🍃', n: '나뭇잎' }, { e: '🐛', n: '애벌레' }, { e: '🐦', n: '박새' }, { e: '🦅', n: '참매' }] },
    { id: 'sea', name: '바다', bg: ['#bfe8ff', '#4aa3dd'],
      items: [{ draw: 'phyto', n: '식물 플랑크톤' }, { e: '🦐', n: '동물 플랑크톤' }, { draw: 'anchovy', n: '멸치' }, { draw: 'mackerel', n: '고등어' }, { e: '🦈', n: '상어' }] },
    { id: 'savanna', name: '초원', bg: ['#fff1c9', '#e6cf7a'],
      items: [{ e: '🌾', n: '풀' }, { e: '🦓', n: '얼룩말' }, { e: '🦁', n: '사자' }] }
  ];
  var CHAIN_ROUNDS = 3;

  // 하나가 사라지면? — 첫 보기가 정답
  var VANISH = [
    { change: 'fox', q: '여우가 모두 다른 곳으로 떠나면 토끼는 어떻게 될까요?', a: ['⬆️ 늘어나요', '⬇️ 줄어들어요', '➖ 그대로예요'],
      why: '잡아먹는 여우가 없어서 토끼가 크게 늘어요. 그런데 늘어난 토끼가 풀을 많이 먹어서 풀이 줄고, 토끼도 조금 줄어든 채로 멈춰요.' },
    { change: 'rabbit', q: '토끼가 모두 다른 곳으로 떠나면 여우는 어떻게 될까요?', a: ['⬇️ 줄어들어요', '⬆️ 늘어나요', '➖ 그대로예요'],
      why: '여우가 먹을 토끼가 없어서 여우도 배가 고파 하나둘 떠나요.' },
    { change: 'rabbit', q: '토끼가 모두 떠나면 풀은 어떻게 될까요?', a: ['⬆️ 무성해져요', '⬇️ 줄어들어요', '➖ 그대로예요'],
      why: '풀을 먹는 토끼가 없어서 풀이 들판 가득 자라요.' },
    { change: 'drought', q: '비가 안 와서 풀이 잘 자라지 못하면 여우는 어떻게 될까요?', a: ['⬇️ 줄어들어요', '⬆️ 늘어나요', '➖ 그대로예요'],
      why: '풀이 줄면 먹을 게 모자란 토끼가 먼저 줄고, 그러면 여우도 먹을 토끼가 모자라 줄어요. 풀에서 시작한 힘이 위로 갈수록 모자라져요.' }
  ];

  var QUIZ = [
    { e: '🌿', q: '먹이사슬은 보통 무엇부터 시작할까요?', a: ['🌿 햇빛으로 스스로 양분을 만드는 식물', '🦁 힘센 사자', '🪨 돌멩이'],
      why: '식물은 햇빛으로 스스로 양분을 만들어요. 동물은 그 식물이나 다른 동물을 먹어야 해요.' },
    { e: '➡️', q: '먹이사슬 그림에서 화살표는 어느 쪽을 가리킬까요?', a: ['🍽️ 먹는 동물 쪽', '🌿 먹히는 쪽', '🎲 아무 쪽이나'],
      why: '먹힌 것이 가진 힘이 먹는 쪽으로 옮겨 가서, 화살표는 먹는 동물 쪽을 가리켜요.' },
    { e: '🦊', q: '여우가 모두 사라지면 토끼는 처음에 어떻게 될까요?', a: ['⬆️ 늘어나요', '⬇️ 줄어들어요', '➖ 그대로예요'],
      why: '잡아먹는 여우가 없어서 토끼가 늘어나요. 너무 많아지면 풀이 모자라게 돼요.' },
    { e: '🐛', q: '애벌레를 잡아먹는 동물은 누구일까요?', a: ['🐦 박새 같은 작은 새', '🐄 소', '🐇 토끼'],
      why: '박새 같은 작은 새는 애벌레를 아주 좋아해요. 새끼를 키울 때는 하루에 수백 마리를 잡아 와요.' },
    { e: '🍄', q: '죽은 동물과 떨어진 낙엽을 흙으로 돌려보내는 것은?', a: ['🍄 버섯과 세균 (분해자)', '🦁 사자', '☁️ 구름'],
      why: '버섯과 아주 작은 세균이 죽은 것을 잘게 나눠 흙으로 돌려보내요. 그 흙에서 다시 풀이 자라요.' },
    { e: '🌊', q: '바다 먹이사슬의 맨 처음, 아주 작은 식물은 무엇일까요?', a: ['🟢 식물 플랑크톤', '🦈 상어', '🐚 조개껍데기'],
      why: '식물 플랑크톤은 눈에 잘 안 보이는 아주 작은 식물이에요. 햇빛으로 양분을 만들어 바다 생물을 먹여 살려요.' },
    { e: '🔺', q: '먹이사슬 맨 위에 있는 동물은 수가 어떨까요?', a: ['🔻 적어요', '🔺 아주 많아요', '🌿 풀보다 많아요'],
      why: '위로 갈수록 먹이로 받는 힘이 적어져서, 맨 위의 동물은 수가 적어요.' },
    { e: '🌧️', q: '가뭄으로 풀이 줄면 여우는 어떻게 될까요?', a: ['⬇️ 줄어들어요', '⬆️ 늘어나요', '➖ 그대로예요'],
      why: '풀이 줄면 토끼가 줄고, 그러면 여우도 먹을 토끼가 모자라서 줄어요.' },
    { e: '🐼', q: '판다가 주로 먹는 것은 무엇일까요?', a: ['🎋 대나무', '🐟 물고기', '🍯 꿀'],
      why: '판다는 하루의 반 넘게 대나무를 먹으며 보내요.' },
    { e: '🐄', q: '소처럼 식물만 먹는 동물을 뭐라고 할까요?', a: ['🌿 초식동물', '🥩 육식동물', '🍱 잡식동물'],
      why: '식물만 먹으면 초식동물, 고기만 먹으면 육식동물, 둘 다 먹으면 잡식동물이에요.' },
    { e: '🦁', q: '사자처럼 다른 동물을 잡아먹는 동물을 뭐라고 할까요?', a: ['🥩 육식동물', '🌿 초식동물', '🌱 식물'],
      why: '사자는 얼룩말 같은 동물을 잡아먹는 육식동물이에요.' },
    { e: '🐻', q: '곰처럼 열매도 먹고 물고기도 먹는 동물은?', a: ['🍱 잡식동물', '🌿 초식동물', '🥩 육식동물'],
      why: '곰은 열매·풀·꿀도 먹고 물고기도 잡아먹어요. 식물과 동물을 다 먹는 잡식동물이에요.' },
    { e: '🐝', q: '꿀벌이 모두 사라지면 무슨 일이 생길까요?', a: ['🍎 꽃가루를 못 옮겨 열매가 줄어요', '😴 아무 일도 없어요', '🌧️ 비가 안 와요'],
      why: '꿀벌은 꽃가루를 옮겨 열매가 맺히게 도와요. 꿀벌이 없으면 사과·딸기 같은 열매가 줄어요.' },
    { e: '🙋', q: '사람도 먹이사슬에 들어 있을까요?', a: ['🍚 네, 식물도 동물도 먹으니까요', '🙅 아니요, 아무것도 안 먹어요', '🦁 사자만 들어 있어요'],
      why: '사람도 밥과 채소, 고기와 생선을 먹으니까 먹이사슬 안에 있어요.' }
  ];
  var QUIZ_ROUNDS = 10;

  // 들판 계산 — 하루 단위. 평형: 풀 60 · 토끼 20 · 여우 5
  var SIM = { rg: 0.3, K: 100, a: 0.006, e: 0.4167, mR: 0.05, p: 0.02, f: 0.25, mF: 0.1 };
  var EQ = { G: 60, R: 20, F: 5 };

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
    act: UI.loadValue(ACT_KEY) || 'chain',
    playing: false,
    deck: [], round: 0, stars: 0, locked: false,
    prompt: ''
  };
  if (!findAct(state.act)) state.act = 'chain';

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function rnd(b, k) { var s = Math.sin(b * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }

  // 받침이 있으면 a(을·은·이), 없으면 b(를·는·가)
  function josa(word, a, b) {
    var c = word.charCodeAt(word.length - 1);
    if (c < 0xac00 || c > 0xd7a3) return word + b;
    return word + ((c - 0xac00) % 28 ? a : b);
  }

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
    ctx.fillStyle = '#000';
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

  function blob(x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TWO_PI); ctx.fill(); }
  function poly(pts, fill) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }

  /* ---------- 다니 (온몸 — js/dani.js) ---------- */

  // act: 'jump' 폴짝 · 'cheer' 세 번 폴짝 · 'shake' 도리도리
  var dani = { text: '', t: 99, jumpT: 9, jumps: 0, shakeT: 9, toss: [] };

  function daniSay(text, act) {
    dani.text = text; dani.t = 0;
    if (act === 'jump') { dani.jumpT = 0; dani.jumps = 1; }
    else if (act === 'cheer') { dani.jumpT = 0; dani.jumps = 3; }
    else if (act === 'shake') dani.shakeT = 0;
  }

  function daniLift() {
    var n = Math.floor(dani.jumpT / 0.45);
    return n >= dani.jumps ? 0 : Dani.hop(dani.jumpT - n * 0.45, 1, 0.45);
  }

  // 발끝 (x, footY), 키 h. side 는 말풍선이 뻗는 쪽 (1 오른쪽 · -1 왼쪽)
  function drawDaniAt(x, footY, h, side) {
    var lift = daniLift() * h * 0.18;
    Dani.draw(ctx, x, footY, h, { jump: lift, shake: dani.shakeT < 0.6 ? 1 - dani.shakeT / 0.6 : 0, clock: clock });
    Dani.bubble(ctx, x + side * h * 0.12, footY - h - 18 - lift, dani.text, side, dani.t, W);
  }

  function chainDaniH() { return W > H * 1.2 ? clamp(H * 0.5, 100, 260) : clamp(H * 0.3, 90, 180); }

  /* ---------- 생물 그림 ---------- */

  function drawFishShape(x, y, s, body, belly, stripes) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 40, s / 40);
    var wag = Math.sin(clock * 6 + x) * 0.25;
    ctx.save(); ctx.translate(-22, 0); ctx.rotate(wag); poly([4, 0, -12, -10, -12, 10], body); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 10, 0, 0, TWO_PI); ctx.fillStyle = body; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = belly; ctx.fillRect(-30, 2, 60, 12);
    if (stripes) {
      ctx.strokeStyle = '#1d3f6a'; ctx.lineWidth = 2;
      for (var i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-14 + i * 5, -10); ctx.quadraticCurveTo(-10 + i * 5, -4, -14 + i * 5, 0); ctx.stroke(); }
    }
    ctx.restore();
    blob(16, -2, 3, 3, '#fff'); blob(16.8, -2, 1.6, 1.6, '#111');
    ctx.restore();
  }

  function drawCreature(c, x, y, r) {
    if (c.draw === 'phyto') {
      for (var i = 0; i < 7; i++) {
        var a = i * TWO_PI / 7 + clock * 0.3, d = i === 0 ? 0 : r * 0.5;
        var px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8;
        blob(px, py, r * 0.22, r * 0.22, i % 2 ? '#6fcf5a' : '#9be07a');
        ctx.strokeStyle = 'rgba(40,110,40,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
        blob(px - r * 0.06, py - r * 0.06, r * 0.06, r * 0.06, 'rgba(255,255,255,0.7)');
      }
    } else if (c.draw === 'anchovy') {
      drawFishShape(x, y, r * 1.2, '#9fb3c4', '#e6eef4', false);
    } else if (c.draw === 'mackerel') {
      drawFishShape(x, y, r * 1.7, '#3f7fb5', '#eef3f6', true);
    } else {
      emoji(c.e, x, y, r * 1.5);
    }
  }

  /* =====================================================================
   * 🐸 누가 누구를 먹을까
   * ===================================================================== */

  var ch = { list: [], idx: 0, chain: null, slots: [], order: [], step: 0, mistakes: 0, shake: {}, done: false, flowT: 0, chomp: {} };

  function startChain() {
    ch.list = UI.shuffle(CHAINS.slice()).slice(0, CHAIN_ROUNDS);
    ch.idx = 0;
    state.stars = 0;
    el.score.textContent = '⭐ 0';
    nextChain();
  }

  function nextChain() {
    if (ch.idx >= ch.list.length) return finishChain();
    ch.chain = ch.list[ch.idx];
    var n = ch.chain.items.length;
    // 자리를 섞어 둡니다 — 먹이 차례대로 놓이지 않게
    var order = [];
    for (var i = 0; i < n; i++) order.push(i);
    do { order = UI.shuffle(order); } while (n > 2 && order.every(function (v, k) { return v === k; }));
    ch.slots = order;
    ch.order = [];
    ch.step = 0;
    ch.mistakes = 0;
    ch.shake = {};
    ch.chomp = {};
    ch.done = false;
    ch.flowT = 0;
    el.bar.style.width = Math.round(ch.idx / ch.list.length * 100) + '%';
    buildCtrl([]);
    var t = ch.chain.name + '의 먹이사슬이에요. 먹이사슬은 누구부터 시작할까요? 햇빛으로 스스로 양분을 만드는 것을 눌러요.';
    setLabel('👆 ' + ch.chain.name + ' — 누구부터 시작할까요?');
    state.prompt = t;
    daniSay('햇빛으로 자라는 건 누구?');
    setTimeout(function () { speak(t); }, 300);
  }

  function chainGeom() {
    var n = ch.chain.items.length;
    var cols = W > H * 1.2 ? n : Math.ceil(n / 2) + (n % 2 ? 0 : 0);
    var rows = W > H * 1.2 ? 1 : 2;
    if (n <= 3) { cols = n; rows = 1; }
    // 가로 화면은 다니가 왼쪽에 서고, 세로 화면은 다니가 아래에 섭니다
    var dh = chainDaniH(), wide = W > H * 1.2;
    var left = wide ? dh * 0.5 + 16 : 0;
    var top = H * 0.16, bottom = wide ? H - 24 : H - dh - 30;
    var cw = (W - left) / cols, rh = (bottom - top) / rows;
    var r = clamp(Math.min(cw, rh) * 0.3, 26, 70);
    var pts = [];
    for (var k = 0; k < n; k++) {
      var row = rows === 1 ? 0 : (k < cols ? 0 : 1);
      var col = rows === 1 ? k : (k < cols ? k : k - cols);
      var inRow = rows === 1 ? n : (row === 0 ? cols : n - cols);
      var x = left + (col + 0.5) * (W - left) / inRow;
      // 지그재그로 살짝 흔들어 놓기 (줄을 맞춰 놓으면 순서처럼 보임)
      var y = top + (row + 0.5) * rh + (rnd(k, ch.idx + 3) - 0.5) * rh * 0.25;
      pts.push({ x: x, y: y });
    }
    return { r: r, pts: pts };
  }

  function posOf(g, item) { return g.pts[ch.slots[item]]; }

  function tapChain(x, y) {
    if (ch.done || state.locked) return;
    var g = chainGeom();
    for (var i = 0; i < ch.chain.items.length; i++) {
      if (ch.order.indexOf(i) >= 0) continue;
      var p = posOf(g, i);
      if (Math.pow(x - p.x, 2) + Math.pow(y - p.y, 2) > Math.pow(g.r * 1.25, 2)) continue;
      pickChain(i);
      return;
    }
  }

  function pickChain(i) {
    var items = ch.chain.items;
    if (i !== ch.step) {
      ch.mistakes += 1;
      ch.shake[i] = clock;
      if (window.SFX) SFX.wrong();
      if (ch.step === 0) daniSay(josa(items[i].n, '은', '는') + ' 스스로 양분을 못 만들어요', 'shake');
      else daniSay('음… ' + josa(items[ch.step - 1].n, '을', '를') + ' 먹는 건 누굴까?', 'shake');
      return;
    }
    ch.order.push(i);
    ch.chomp[i] = clock;
    ch.step += 1;
    if (window.SFX) SFX.pop();
    if (ch.step >= items.length) return doneChain();
    var prev = items[i].n;
    var t = josa(prev, '을', '를') + ' 먹는 것은 누구일까요?';
    setLabel('👆 ' + t);
    state.prompt = t;
    daniSay(ch.step === 1 ? '맞아, ' + josa(prev, '이', '가') + ' 처음이야!' : '냠냠! 다음은?', 'jump');
    speak(t);
  }

  function doneChain() {
    ch.done = true;
    ch.flowT = 0;
    var clean = ch.mistakes === 0;
    if (clean) { state.stars += 1; UI.confettiAt(el.stage); }
    if (window.SFX) SFX.correct();
    el.score.textContent = '⭐ ' + state.stars;
    var names = ch.chain.items.map(function (c) { return c.n; });
    var t = '햇빛, ' + names.join(', ') + '. 화살표는 먹혀서 힘이 옮겨 가는 쪽이에요. 햇빛에서 온 힘이 차례로 옮겨 가요!';
    setLabel('☀️ → ' + names.join(' → '));
    state.prompt = t;
    daniSay(clean ? '한 번에 다 이었어!' : '다 이었다!', 'cheer');
    speak(t, function () {
      buildCtrl([{ text: ch.idx + 1 >= ch.list.length ? '끝 ▶' : '다음 먹이사슬 ▶', big: true, go: true, fn: function () {
        if (window.SFX) SFX.tap();
        ch.idx += 1;
        nextChain();
      } }]);
    });
  }

  function finishChain() {
    if (!state.playing) return;
    state.playing = false;
    var total = ch.list.length;
    el.bar.style.width = '100%';
    UI.saveBest(BEST_KEY + '.chain', state.stars, total);
    showEnd(state.stars, total, '틀리지 않고 이은 먹이사슬이 ' + total + '개 중에 ' + state.stars + '개예요!');
  }

  function arrow(x1, y1, x2, y2, r, color, lw) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L;
    var sx = x1 + ux * r, sy = y1 + uy * r, ex = x2 - ux * (r + 4), ey = y2 - uy * (r + 4);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    var hw = lw * 2.4;
    poly([ex + ux * hw, ey + uy * hw, ex - uy * hw, ey + ux * hw, ex + uy * hw, ey - ux * hw], color);
    return { sx: sx, sy: sy, ex: ex, ey: ey };
  }

  function drawChain() {
    var c = ch.chain;
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, c ? c.bg[0] : '#e8f7e8');
    bg.addColorStop(1, c ? c.bg[1] : '#bfe7a0');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (!c) return;
    var g = chainGeom();
    // 해
    var sunX = W - 40, sunY = 34;
    emoji('☀️', sunX, sunY, 40);
    // 이은 화살표 (햇빛 → 첫째 → …)
    var segs = [];
    if (ch.order.length) {
      var p0 = posOf(g, ch.order[0]);
      segs.push(arrow(sunX, sunY, p0.x, p0.y, g.r * 0.9, 'rgba(255,190,40,0.9)', 4));
    }
    for (var k = 1; k < ch.order.length; k++) {
      var a = posOf(g, ch.order[k - 1]), b = posOf(g, ch.order[k]);
      segs.push(arrow(a.x, a.y, b.x, b.y, g.r * 1.05, '#e8553a', 5));
    }
    // 다 이으면 힘(빛나는 알갱이)이 화살표를 따라 흐릅니다
    if (ch.done) {
      ch.flowT += 1 / 60;
      segs.forEach(function (s, si) {
        for (var q = 0; q < 3; q++) {
          var f = ((clock * 0.6 + q / 3 + si * 0.1) % 1);
          blob(lerp(s.sx, s.ex, f), lerp(s.sy, s.ey, f), 5, 5, 'rgba(255,230,90,0.95)');
        }
      });
    }
    // 생물
    for (var i = 0; i < c.items.length; i++) {
      var p = posOf(g, i), it = c.items[i];
      var picked = ch.order.indexOf(i);
      var sx = 0;
      if (ch.shake[i] && clock - ch.shake[i] < 0.5) sx = Math.sin((clock - ch.shake[i]) * 40) * 8 * (1 - (clock - ch.shake[i]) / 0.5);
      var cs = 1;
      if (ch.chomp[i] != null && clock - ch.chomp[i] < 0.4) cs = 1 + 0.25 * Math.sin((clock - ch.chomp[i]) / 0.4 * Math.PI);
      var bob = Math.sin(clock * 2 + i) * 3;
      ctx.fillStyle = picked >= 0 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(p.x + sx, p.y + bob, g.r * cs, 0, TWO_PI); ctx.fill();
      if (picked >= 0) { ctx.strokeStyle = '#e8553a'; ctx.lineWidth = 3; ctx.stroke(); }
      drawCreature(it, p.x + sx, p.y + bob, g.r * 0.7 * cs);
      tag(it.n, p.x + sx, p.y + bob + g.r + 12, { size: W < 500 ? 12 : 14 });
      if (picked >= 0) {
        blob(p.x + g.r * 0.75, p.y + bob - g.r * 0.75, 12, 12, '#e8553a');
        ctx.fillStyle = '#fff'; ctx.font = '700 13px "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(picked + 1), p.x + g.r * 0.75, p.y + bob - g.r * 0.75 + 1);
      }
    }
    tag('🌱 ' + c.name, 8, 18, { align: 'left', size: 14 });
    var dh = chainDaniH();
    drawDaniAt(W > H * 1.2 ? dh * 0.3 + 8 : dh * 0.3 + 10, H - 6, dh, 1);
  }

  /* =====================================================================
   * 들판 계산 (하나가 사라지면? · 다니의 들판 같이 씀)
   * ===================================================================== */

  function stepSim(s, days, K) {
    var n = Math.max(1, Math.ceil(days / 0.05)), dt = days / n;
    for (var i = 0; i < n; i++) {
      var G = s.G, R = s.R, F = s.F;
      var dG = SIM.rg * G * (1 - G / K) - SIM.a * G * R;
      var dR = SIM.e * SIM.a * G * R - SIM.mR * R - SIM.p * R * F;
      var dF = SIM.f * SIM.p * R * F - SIM.mF * F;
      s.G = Math.max(0, G + dG * dt);
      s.R = Math.max(0, R + dR * dt);
      s.F = Math.max(0, F + dF * dt);
    }
  }

  // 들판 그림 — 풀 포기 · 토끼 · 여우 (수는 계산 값을 반올림해서)
  function drawField(s, top, h, opt) {
    opt = opt || {};
    var dry = opt.dry || 0;
    var sky = ctx.createLinearGradient(0, top, 0, top + h * 0.3);
    sky.addColorStop(0, dry ? '#f6e3b8' : '#cdeeff');
    sky.addColorStop(1, dry ? '#fbefd2' : '#eaf8ff');
    ctx.fillStyle = sky; ctx.fillRect(0, top, W, h * 0.3);
    emoji('☀️', W - 34, top + 26, dry ? 40 : 32);
    var gr = ctx.createLinearGradient(0, top + h * 0.3, 0, top + h);
    gr.addColorStop(0, dry ? '#d8c47a' : '#a8dc7a');
    gr.addColorStop(1, dry ? '#c4a95e' : '#7cbf5a');
    ctx.fillStyle = gr; ctx.fillRect(0, top + h * 0.3, W, h * 0.7);
    var fy = top + h * 0.34, fh = h * 0.6;
    function spot(i, k) { return { x: 20 + rnd(i, k) * (W - 40), y: fy + rnd(i, k + 1) * fh }; }
    // 풀 — 100 이 40포기
    var nG = Math.round(s.G / 100 * 40);
    for (var g = 0; g < nG; g++) {
      var p = spot(g, 1), sw = Math.sin(clock * 1.5 + g) * 2;
      ctx.strokeStyle = dry ? '#8f9a3a' : '#3f8f2a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (var b = -1; b <= 1; b++) {
        ctx.beginPath(); ctx.moveTo(p.x + b * 3, p.y); ctx.quadraticCurveTo(p.x + b * 5, p.y - 8, p.x + b * 7 + sw, p.y - 14); ctx.stroke();
      }
    }
    // 토끼 · 여우 — 떠나는 중이면 흐려집니다
    var size = clamp(W * 0.035, 16, 26);
    var nR = Math.min(70, Math.round(s.R));
    ctx.globalAlpha = opt.fadeR != null ? opt.fadeR : 1;
    for (var r = 0; r < nR; r++) {
      var q = spot(r, 7), hop = Math.abs(Math.sin(clock * 3 + r * 1.7)) * 5;
      emoji('🐇', q.x + Math.sin(clock * 0.4 + r) * 10, q.y - hop, size);
    }
    ctx.globalAlpha = opt.fadeF != null ? opt.fadeF : 1;
    var nF = Math.min(25, Math.round(s.F));
    for (var f = 0; f < nF; f++) {
      var u = spot(f, 13);
      emoji('🦊', u.x + Math.sin(clock * 0.3 + f * 2) * 24, u.y, size * 1.5);
    }
    ctx.globalAlpha = 1;
    // 수
    tag('🌿 풀 ' + Math.round(s.G), 8, top + 16, { align: 'left', size: 13, color: '#2f7a20' });
    tag('🐇 토끼 ' + Math.round(s.R), 8, top + 44, { align: 'left', size: 13, color: '#8a6440' });
    tag('🦊 여우 ' + Math.round(s.F), 8, top + 72, { align: 'left', size: 13, color: '#d0601a' });
  }

  // 그래프 — 날마다 남긴 수 (풀 ÷100 · 토끼 ÷60 · 여우 ÷15 로 같은 높이에 맞춤)
  function drawGraph(hist, x, y, w, h, days) {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    roundRect(x, y, w, h, 10); ctx.fill();
    var px = x + 10, pw = w - 20, py = y + 8, ph = h - 26;
    ctx.strokeStyle = 'rgba(58,47,58,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.stroke();
    var lines = [['G', 100, '#3f9f2a'], ['R', 60, '#a07a50'], ['F', 15, '#f07a1a']];
    lines.forEach(function (L) {
      if (!hist.length) return;
      ctx.strokeStyle = L[2]; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath();
      for (var i = 0; i < hist.length; i++) {
        var hx = px + pw * hist[i].d / days, hy = py + ph * (1 - clamp(hist[i][L[0]] / L[1], 0, 1));
        if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.stroke();
    });
    ctx.font = '700 11px "Nanum Gothic", sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    var lx = px + 4;
    [['🌿 풀', '#3f9f2a'], ['🐇 토끼', '#a07a50'], ['🦊 여우', '#f07a1a']].forEach(function (L) {
      ctx.fillStyle = L[1]; ctx.fillText(L[0], lx, y + h - 9); lx += ctx.measureText(L[0]).width + 12;
    });
    ctx.fillStyle = 'rgba(58,47,58,0.6)'; ctx.textAlign = 'right';
    ctx.fillText('날짜 →', x + w - 8, y + h - 9);
  }

  /* =====================================================================
   * 🦊 하나가 사라지면?
   * ===================================================================== */

  var VAN_DAYS = 70, VAN_SPEED = 9;     // 70일을 9일/초로
  var van = { rounds: [], idx: 0, s: null, hist: [], day: 0, phase: 'watch', t: 0, K: 100, fade: 1, item: null, right: false };

  function startVanish() {
    van.rounds = VANISH.slice();
    van.idx = 0;
    state.stars = 0;
    el.score.textContent = '⭐ 0';
    nextVanish();
  }

  function nextVanish() {
    if (van.idx >= van.rounds.length) return finishVanish();
    van.item = van.rounds[van.idx];
    van.s = { G: EQ.G, R: EQ.R, F: EQ.F };
    van.hist = [];
    van.day = 0;
    van.K = 100;
    van.fade = 1;
    van.phase = 'ask';
    el.bar.style.width = Math.round(van.idx / van.rounds.length * 100) + '%';
    var right = van.item.a[0];
    buildCtrl(UI.shuffle(van.item.a.slice()).map(function (t) {
      return { text: t, big: true, fn: function (b) { pickVanish(t === right, t, b); } };
    }));
    setLabel(van.item.q + ' (' + (van.idx + 1) + '/' + van.rounds.length + ')');
    state.prompt = '풀, 토끼, 여우가 사이좋게 사는 들판이에요. ' + van.item.q;
    daniSay('어떻게 될까?');
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function pickVanish(ok, text, btn) {
    if (van.phase !== 'ask') return;
    if (window.TTS) TTS.cancel();
    van.right = ok;
    van.phase = 'go';
    btn.classList.add('picked');
    Array.prototype.forEach.call(el.ctrl.children, function (b) { b.disabled = true; });
    if (window.SFX) SFX.tap();
    var c = van.item.change;
    var t = c === 'fox' ? '여우가 모두 떠나요. 지켜봐요!' : (c === 'rabbit' ? '토끼가 모두 떠나요. 지켜봐요!' : '비가 안 와요. 풀이 잘 안 자라요. 지켜봐요!');
    setLabel('👀 ' + t);
    daniSay(text.replace(/^\S+\s/, '') + '?');
    speak(t);
    van.t = 0;
  }

  function stepVanish(dt) {
    if (van.phase === 'ask') {        // 평형 — 가만히 머물러 있는 모습
      van.day = (van.day + dt * 2) % 10;
      return;
    }
    if (van.phase === 'go') {         // 떠나는 1초
      van.t += dt;
      van.fade = Math.max(0, 1 - van.t);
      if (van.t >= 1) {
        var c = van.item.change;
        if (c === 'fox') van.s.F = 0;
        if (c === 'rabbit') van.s.R = 0;
        if (c === 'drought') van.K = 50;
        van.fade = 1;
        van.phase = 'run';
        van.day = 0;
        van.hist = [{ d: 0, G: van.s.G, R: van.s.R, F: van.s.F }];
      }
      return;
    }
    if (van.phase !== 'run') return;
    var step = Math.min(dt * VAN_SPEED, VAN_DAYS - van.day);
    stepSim(van.s, step, van.K);
    van.day += step;
    van.hist.push({ d: van.day, G: van.s.G, R: van.s.R, F: van.s.F });
    if (van.day >= VAN_DAYS) {
      van.phase = 'done';
      if (van.right) { state.stars += 1; UI.confettiAt(el.stage); if (window.SFX) SFX.correct(); }
      else if (window.SFX) SFX.tap();
      el.score.textContent = '⭐ ' + state.stars;
      var t = (van.right ? '맞았어요! ' : '정답은 ' + van.item.a[0].replace(/^\S+\s/, '') + '. ') + van.item.why;
      setLabel(t);
      state.prompt = t;
      daniSay(van.right ? '내 생각이 맞았어!' : '아하, 그렇구나!', van.right ? 'cheer' : 'jump');
      speak(t, function () {
        buildCtrl([{ text: van.idx + 1 >= van.rounds.length ? '끝 ▶' : '다음 ▶', big: true, go: true, fn: function () {
          if (window.SFX) SFX.tap();
          van.idx += 1;
          nextVanish();
        } }]);
      });
    }
  }

  function finishVanish() {
    if (!state.playing) return;
    state.playing = false;
    var total = van.rounds.length;
    el.bar.style.width = '100%';
    UI.saveBest(BEST_KEY + '.vanish', state.stars, total);
    showEnd(state.stars, total, total + '문제 중에 ' + state.stars + '개를 맞혔어요!');
  }

  function drawVanish() {
    ctx.fillStyle = '#f4fbef'; ctx.fillRect(0, 0, W, H);
    if (!van.s) return;
    var gh = clamp(H * 0.3, 90, 170);
    var fh = H - gh - 10;
    var c = van.item.change;
    var fadeR = van.phase === 'go' && c === 'rabbit' ? van.fade : 1;
    var fadeF = van.phase === 'go' && c === 'fox' ? van.fade : 1;
    drawField(van.s, 0, fh, { dry: van.K < 100 || (van.phase === 'go' && c === 'drought') ? 1 : 0, fadeR: fadeR, fadeF: fadeF });
    drawGraph(van.hist, 8, fh + 4, W - 16, gh - 8, VAN_DAYS);
    if (van.phase === 'run' || van.phase === 'done') tag('📅 ' + Math.round(van.day) + '일', W / 2, 16, { size: 14 });
    var d = fieldDani(fh);
    drawDaniAt(d.x, d.foot, d.h, -1);
  }

  /* =====================================================================
   * 🌿 다니의 들판 — 셋이 50일 함께 살게
   * ===================================================================== */

  var ECO_GOAL = 50, ECO_SPEED = 4, ECO_DAYS = 120;   // 그래프는 마지막 120일
  var eco = { s: null, day: 0, together: 0, hist: [], done: false, hintT: 0, lastHint: '', had: {} };

  function startEco() {
    eco.s = { G: 30, R: 0, F: 0 };
    eco.day = 0; eco.together = 0; eco.hist = []; eco.done = false; eco.hintT = 3; eco.lastHint = ''; eco.had = {};
    el.score.textContent = '🌿 0/' + ECO_GOAL + '일';
    el.bar.style.width = '0%';
    ctrlEco();
    var t = '다니의 들판에는 풀만 조금 있어요. 토끼와 여우를 데려와서, 풀과 토끼와 여우 셋이 50일 동안 함께 살게 해 봐요.';
    setLabel('🌿 셋이 ' + ECO_GOAL + '일 함께 살게 해 봐요');
    state.prompt = t;
    daniSay('누구부터 데려올까?');
    setTimeout(function () { speak(t); }, 300);
  }

  function ctrlEco() {
    if (eco.done) {
      buildCtrl([{ text: '🔁 처음부터', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); startEco(); } }]);
      return;
    }
    buildCtrl([
      { text: '🌿 풀 심기', big: true, fn: function () { eco.s.G = Math.min(100, eco.s.G + 20); toss('🌱', 3); if (window.SFX) SFX.pop(); daniSay('쑥쑥 자라라!', 'jump'); } },
      { text: '🐇 토끼 두 마리', big: true, fn: function () { eco.s.R = Math.min(80, eco.s.R + 2); eco.had.R = true; toss('🐇', 2); if (window.SFX) SFX.pop(); daniSay('깡충깡충!', 'jump'); } },
      { text: '🦊 여우 한 마리', big: true, fn: function () { eco.s.F = Math.min(25, eco.s.F + 1); eco.had.F = true; toss('🦊', 1); if (window.SFX) SFX.pop(); daniSay('여우야, 안녕!', 'jump'); } },
      { text: '🔁', fn: function () { if (window.SFX) SFX.tap(); startEco(); } }
    ]);
  }

  function ecoHint() {
    var s = eco.s;
    if (s.R === 0 && eco.had.R) return '토끼가 모두 사라졌어요… 다시 데려와 봐요';
    if (s.F === 0 && eco.had.F) return '여우가 먹을 토끼가 모자라서 떠났어요';
    if (s.R === 0) return '풀을 먹을 토끼를 데려와 봐요';
    if (s.G < 12) return '풀이 거의 없어요! 토끼가 너무 많아요';
    if (s.F === 0 && s.R < 20) return '토끼가 더 많아지면 여우를 데려와요';
    if (s.F === 0) return '토끼가 많아졌어요! 이제 여우를 데려와 봐요';
    if (s.F > 0 && s.R < 8) return '여우가 너무 많아서 토끼가 모자라요';
    if (s.R > 45) return '토끼가 너무 많아서 풀이 모자라요';
    return '셋이 사이좋게 살고 있어요!';
  }

  // 다니가 들판에 서는 자리 (하나가 사라지면? · 다니의 들판)
  function fieldDani(fh) { var h = clamp(fh * 0.55, 80, 240); return { x: W - h * 0.3 - 8, foot: fh - 6, h: h }; }

  // 다니가 데려온 것을 들판으로 휙 던집니다 (보이기만 — 수는 이미 더했음)
  function toss(e, n) {
    for (var i = 0; i < n; i++) dani.toss.push({ e: e, t: -i * 0.12, tx: 30 + Math.random() * (W * 0.6), ty: 0.45 + Math.random() * 0.45 });
  }

  function drawToss(fh, d) {
    var hp = Dani.hand(d.x, d.foot, d.h, 'l');
    dani.toss = dani.toss.filter(function (p) { return p.t < 0.8; });
    dani.toss.forEach(function (p) {
      if (p.t < 0) return;
      var k = p.t / 0.8, ty = p.ty * fh;
      var x = lerp(hp.x, p.tx, k), y = lerp(hp.y, ty, k) - Math.sin(k * Math.PI) * fh * 0.35;
      emoji(p.e, x, y, 26 + 6 * Math.sin(k * Math.PI));
    });
  }

  function stepEco(dt) {
    if (!eco.s || eco.done) return;
    var step = dt * ECO_SPEED;
    stepSim(eco.s, step, 100);
    // 아주 적어지면 들판을 떠난 것으로 칩니다
    if (eco.s.R < 0.5 && eco.s.R > 0) eco.s.R = 0;
    if (eco.s.F < 0.3 && eco.s.F > 0) eco.s.F = 0;
    if (eco.s.G < 0.5) eco.s.G = 0.5;           // 풀씨는 땅에 남아 있습니다
    eco.day += step;
    eco.hist.push({ d: eco.day, G: eco.s.G, R: eco.s.R, F: eco.s.F });
    while (eco.hist.length && eco.hist[0].d < eco.day - ECO_DAYS) eco.hist.shift();
    var all = eco.s.R > 0 && eco.s.F > 0;
    eco.together = all ? eco.together + step : 0;
    el.score.textContent = '🌿 ' + Math.floor(eco.together) + '/' + ECO_GOAL + '일';
    el.bar.style.width = Math.round(clamp(eco.together / ECO_GOAL, 0, 1) * 100) + '%';
    eco.hintT -= dt;
    if (eco.hintT <= 0) {
      eco.hintT = 2.5;
      var h = ecoHint();
      if (h !== eco.lastHint) { eco.lastHint = h; daniSay(h, /사이좋게|많아졌어요/.test(h) ? 'jump' : (/사라졌|모자라|너무|없어요/.test(h) ? 'shake' : null)); setLabel('🌿 ' + h); state.prompt = h; }
    }
    if (eco.together >= ECO_GOAL) {
      eco.done = true;
      UI.saveBest(BEST_KEY + '.eco', 1, 1);
      UI.confettiAt(el.stage);
      if (window.SFX) SFX.finish();
      ctrlEco();
      var t = '50일 동안 풀과 토끼와 여우가 함께 살았어요! 먹고 먹히면서 수가 알맞게 맞춰졌어요. 이렇게 맞춰진 것을 균형이라고 해요.';
      setLabel('🏆 균형을 맞췄어요!');
      state.prompt = t;
      daniSay('우리 들판 최고!', 'cheer');
      speak(t);
    }
  }

  function drawEco() {
    ctx.fillStyle = '#f4fbef'; ctx.fillRect(0, 0, W, H);
    if (!eco.s) return;
    var gh = clamp(H * 0.3, 90, 170);
    var fh = H - gh - 10;
    drawField(eco.s, 0, fh);
    var shown = eco.hist.length ? eco.hist.map(function (p) { return { d: p.d - Math.max(0, eco.day - ECO_DAYS), G: p.G, R: p.R, F: p.F }; }) : [];
    drawGraph(shown, 8, fh + 4, W - 16, gh - 8, ECO_DAYS);
    tag('📅 ' + Math.floor(eco.day) + '일째', W / 2, 16, { size: 14 });
    var d = fieldDani(fh);
    drawDaniAt(d.x, d.foot, d.h, -1);
    drawToss(fh, d);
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
    showEnd(state.stars, total, total + '개 중에 ' + state.stars + '개를 맞혔어요!');
  }

  function drawQuiz() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#f1fbe9');
    bg.addColorStop(1, '#d6f0c4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (!quiz.item) return;
    var size = Math.min(H * 0.55, W * 0.4);
    emoji(quiz.item.e, W / 2, H * 0.55 + Math.sin(clock * 2) * size * 0.03, size);
  }

  function showEnd(stars, total, text) {
    UI.scienceStars(el.endStars, stars, total);
    el.endTitle.textContent = stars === total ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '잘했어요!';
    el.endText.textContent = text;
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  /* ---------- 누르기 ---------- */

  el.stage.addEventListener('pointerdown', function (e) {
    if (!state.playing || state.act !== 'chain') return;
    var r = el.stage.getBoundingClientRect();
    tapChain(e.clientX - r.left, e.clientY - r.top);
  });

  /* ---------- 그리기 · 흐름 ---------- */

  var clock = 0, last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    dani.t += dt; dani.jumpT += dt; dani.shakeT += dt;
    dani.toss.forEach(function (p) { p.t += dt; });
    if (state.playing) {
      if (state.act === 'vanish') stepVanish(dt);
      else if (state.act === 'eco') stepEco(dt);
    }
    if (!W) return;
    if (state.act === 'chain') drawChain();
    else if (state.act === 'vanish') drawVanish();
    else if (state.act === 'eco') drawEco();
    else drawQuiz();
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

  function showSay(text) { el.say.textContent = text; el.say.hidden = false; clearTimeout(showSay.t); showSay.t = setTimeout(hideSay, 2500); }
  function hideSay() { el.say.hidden = true; }
  function setLabel(text) { el.label.textContent = text; }

  /* ---------- 놀이 진행 ---------- */

  function startGame() {
    state.playing = true;
    state.locked = false;
    el.endOverlay.hidden = true;
    el.bar.style.width = '0%';
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    hideSay();
    fit();
    if (state.act === 'chain') return startChain();
    if (state.act === 'vanish') return startVanish();
    if (state.act === 'eco') return startEco();
    startQuiz();
  }

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function bestText(id) {
    if (id === 'eco') return UI.readBest(BEST_KEY + '.eco') ? '🏆' : '';
    var b = UI.readBest(BEST_KEY + '.' + id);
    return b ? '⭐ ' + b.stars + '/' + b.total : '';
  }

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + (a.id === state.act ? ' on' : '');
      b.innerHTML = '<img class="mode-art" src="' + a.art + '" alt=""><span class="mn">' + a.name + '</span>' +
                    '<span class="mb">' + bestText(a.id) + '</span>';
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
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '누가 누구를 먹을까요?'; } });
  });

  var back = Catalog.backHref('food.html');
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
  setLabel('🐸 먹이사슬');
  requestAnimationFrame(frame);
})();
