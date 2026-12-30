/* =========================================================================
 * 다니랜드 - 붕어빵 가게 (놀이, 2026-12-18 사용자: '붕어빵 타이쿤')
 *
 * 다니 사장님의 포장마차 — 손님이 주문하면 붕어빵을 차례대로 구워 팝니다. 사용자와 정한 것:
 *   · 굽기는 차례대로 — 도구(반죽·팥·슈크림·초코)를 고르고 틀 칸을 누름: 반죽 붓기 → 속 넣기 → 반죽 덮기.
 *     덮으면 저절로 익고, 노릇해지면 칸을 눌러 뒤집고, 또 노릇해지면 눌러 꺼냄(쟁반으로). 오래 두면 탐 — 눌러서 버림(벌 없음).
 *     잘못된 도구로 누르면 막지 않고 안내 줄과 필요한 도구 단추로 알려 주기만 합니다.
 *   · 손님은 한 번에 셋까지, 주문은 말풍선에 그림(속이 보이는 붕어빵) × 개수. 손님을 누르면 쟁반에서 맞는 것을 건넴(모자라면 있는 만큼).
 *     다 받으면 동전(하나 100원), 오래 기다리면 아쉬워하며 감. 기다리는 시간은 넉넉하게.
 *   · 손님 여덟 명이 하루. 결과 화면은 오늘 번 돈 + 별(웃으며 간 손님 수) + 가게 꾸리기(틀 늘리기·초코 사기).
 *   · 틀 칸 수·초코·날은 기기에 남습니다(daniland.bungeo). 돈은 2026-12-28 부터 모든 가게가 같이 쓰는 지갑(js/purse.js)에 모여 다니 마을에서 씁니다. 날이 갈수록 손님이 조금 빨리 오고 주문이 조금 커짐.
 *   · 계산 문제는 없음(돈 벌기만 — 사용자가 고름).
 *
 * 그림은 Codex(2026-12-18, bungeo/): 포장마차 bg-wide·tall(아래는 빈 나무 판), 틀 한 칸의 단계 그림 m-*.webp(같은 자리),
 * 그릇·반죽 주전자·속이 보이는 붕어빵 bite-*·쟁반 rack·봉투 bag. 손님은 이미 있는 사람 그림(people/)을 다시 씀.
 * 판의 뒤 끝 높이(COUNTER_V)는 배경 그림에서 잰 비율이라 그림을 바꾸면 다시 재세요. 동전은 시장 보기의 shop/coin100.webp.
 * ========================================================================= */

(function () {
  var SAVE_KEY = 'daniland.bungeo';
  var BEST_KEY = 'daniland.best.bungeo';
  var PRICE = 100;
  var PER_DAY = 8;
  var COUNTER_V = { wide: 0.56, tall: 0.40 };   // 배경 그림에서 나무 판 뒤 끝의 높이 (그림 높이 비율)

  var FILLS = [
    { id: 'red',   name: '팥' },
    { id: 'cream', name: '슈크림' },
    { id: 'choco', name: '초코', buy: 400 }
  ];
  var FILL = {};
  FILLS.forEach(function (f) { FILL[f.id] = f; });
  var SLOT_COST = { 4: 400, 5: 600, 6: 800 };   // 틀을 그 칸 수로 늘리는 값

  // 익는 시간(초) — 다섯 살이 느긋하게 해도 되게 넉넉히. 노릇한 뒤 BURN 초가 지나면 탐
  var COOK = 6, BURN = 20;   // 2026-12-27 다은이가 아직 손이 느려서 타는 시간·손님 기다림을 두 배 넘게 늘림

  // 손님 그림(people/) — 머리끝·발끝·좌우 끝은 그림 크기에 대한 비율(투명 테두리를 뺀 자리)
  var GUESTS = [
    { src: 'people/happy-boy.webp',  box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-girl.webp', box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-cap.webp',  box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-band.webp', box: [0, 0, 1, 1], kid: true },
    { src: 'people/grandma-wave.webp',   box: [0.158, 0.059, 0.842, 0.957] },
    { src: 'people/grandpa.webp',       box: [0.197, 0.054, 0.785, 0.970] },
    { src: 'people/mom.webp',            box: [0.277, 0.059, 0.723, 0.957] }
  ];

  var canvas = document.getElementById('canvas');
  var ctx = canvas.getContext('2d');
  var el = {
    stage: document.getElementById('stage'),
    tools: document.getElementById('tools'),
    quest: document.getElementById('questLabel'),
    money: document.getElementById('moneyNum'),
    bar: document.getElementById('bar'),
    backBtn: document.getElementById('backBtn'),
    start: document.getElementById('startOverlay'),
    startBtn: document.getElementById('startBtn'),
    end: document.getElementById('endOverlay'),
    endTitle: document.getElementById('endTitle'),
    endStars: document.getElementById('endStars'),
    buyRow: document.getElementById('buyRow'),
    againBtn: document.getElementById('againBtn')
  };

  var IMG = {};
  function img(src) {
    if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; }
    return IMG[src];
  }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function art(name) { return img('bungeo/' + name + '.webp'); }
  ['bg-wide', 'bg-tall', 'mold', 'm-batter', 'm-red', 'm-cream', 'm-choco', 'm-cover', 'm-gold', 'm-burnt',
    'kettle', 'bowl-red', 'bowl-cream', 'bowl-choco', 'bite-red', 'bite-cream', 'bite-choco', 'rack', 'bag'].forEach(art);
  GUESTS.forEach(function (g) { img(g.src); });
  img('shop/coin100.webp');
  if (window.Dani) Dani.preload('dani', 'chef');

  /* ---------- 저장 ---------- */

  var shopData = load();
  function load() {
    var d = Purse.bind({ slots: 3, choco: false, day: 1 });   // money 는 지갑(js/purse.js)
    try {
      var v = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (v) {
        if (v.slots >= 3 && v.slots <= 6) d.slots = Math.floor(v.slots);
        d.choco = !!v.choco;
        if (v.day >= 1) d.day = Math.floor(v.day);
      }
    } catch (e) { /* 무시 */ }
    return d;
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(shopData)); } catch (e) { /* 무시 */ }
  }

  /* ---------- 놀이 상태 ---------- */

  var state = {
    playing: false,
    tool: 'batter',
    slots: [],          // { st: 'empty'|'batter'|'filled'|'cookA'|'cookB'|'burnt', fill, t(그 단계에서 흐른 초), flipAt, shakeAt }
    tray: { red: 0, cream: 0, choco: 0 },
    guests: [],         // { g(그림), order: {red:n…}, got: {…}, x, tx, wait, waited, leaving, happy, enterAt, bagAt }
    spawned: 0, done: 0, happy: 0, earned: 0,
    nextAt: 0,
    coins: [],          // 날아가는 동전 { x, y, t }
    t: 0, hopAt: -9, shakeAt: -9,
    say: '', sayAt: -9,
    W: 0, H: 0, dpr: 1
  };

  function fillsOpen() { return FILLS.filter(function (f) { return f.id !== 'choco' || shopData.choco; }); }

  function newDay() {
    state.slots = [];
    for (var i = 0; i < shopData.slots; i++) state.slots.push({ st: 'empty', fill: null, t: 0, flipAt: -9, shakeAt: -9 });
    state.tray = { red: 0, cream: 0, choco: 0 };
    state.guests = []; state.coins = [];
    state.spawned = 0; state.done = 0; state.happy = 0; state.earned = 0;
    state.nextAt = state.t + 1.5;
    state.tool = 'batter';
    buildTools();
    showMoney();
    updateBar();
  }

  /* ---------- 도구 단추 ---------- */

  function buildTools() {
    el.tools.innerHTML = '';
    var list = [{ id: 'batter', name: '반죽', art: 'kettle' }].concat(fillsOpen().map(function (f) { return { id: f.id, name: f.name, art: 'bowl-' + f.id }; }));
    list.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'bg-tool';
      b.dataset.k = o.id;
      b.setAttribute('aria-label', o.name);
      b.innerHTML = '<img src="bungeo/' + o.art + '.webp" alt="" draggable="false"><span>' + o.name + '</span>';
      b.addEventListener('click', function () {
        unlock();
        state.tool = o.id;
        syncTools();
        if (window.SFX) SFX.tap();
      });
      el.tools.appendChild(b);
    });
    el.tools.style.setProperty('--n', list.length);
    syncTools();
  }
  function syncTools() {
    var need = neededTool();
    Array.prototype.forEach.call(el.tools.children, function (b) {
      b.classList.toggle('on', b.dataset.k === state.tool);
      b.classList.toggle('bg-next', !!need && need !== state.tool && (b.dataset.k === need || (need === 'fill' && FILL[b.dataset.k])));
    });
  }

  /* ---------- 틀 칸 누르기 ---------- */

  function tapSlot(i) {
    var s = state.slots[i], tool = state.tool, isFill = !!FILL[tool];
    if (s.st === 'empty') {
      if (tool === 'batter') { s.st = 'batter'; s.t = 0; pour(); return; }
      return nudge(s);
    }
    if (s.st === 'batter') {
      if (isFill) { s.st = 'filled'; s.fill = tool; s.t = 0; pour(); return; }
      return nudge(s);
    }
    if (s.st === 'filled') {
      if (tool === 'batter') { s.st = 'cookA'; s.t = 0; pour(); return; }
      return nudge(s);
    }
    if (s.st === 'cookA') {
      if (s.t >= COOK) { s.st = 'cookB'; s.t = 0; s.flipAt = state.t; if (window.SFX) SFX.thud(); return; }
      return nudge(s, true);
    }
    if (s.st === 'cookB') {
      if (s.t >= COOK) {
        state.tray[s.fill]++;
        s.st = 'empty'; s.fill = null; s.t = 0;
        if (window.SFX) SFX.ping();
        return;
      }
      return nudge(s, true);
    }
    if (s.st === 'burnt') {
      s.st = 'empty'; s.fill = null; s.t = 0;
      if (window.SFX) SFX.pop();
    }
  }
  function pour() { if (window.SFX) SFX.tap(); }
  // 안 되는 누르기 — 벌하지 않고 칸을 살짝 흔들어 안내 줄·도구 단추로 알려 줍니다
  function nudge(s, cooking) {
    s.shakeAt = state.t;
    if (!cooking && window.SFX) SFX.creak();
  }

  /* ---------- 손님 ---------- */

  function spawnGuest() {
    var g = geom();
    var free = [0, 1, 2].filter(function (k) { return !state.guests.some(function (q) { return !q.leaving && q.spot === k; }); });
    if (!free.length) return false;
    var spot = free[Math.floor(Math.random() * free.length)];
    var day = shopData.day;
    // 주문 — 첫날은 한두 개, 날이 갈수록 조금 커짐(최대 넷). 속은 열린 것 중에서
    var maxN = Math.min(4, 2 + Math.floor((day - 1) / 2));
    var n = 1 + Math.floor(Math.random() * maxN);
    var open = fillsOpen(), order = {};
    var kinds = n > 1 && day >= 2 && Math.random() < 0.5 ? 2 : 1;
    var pick = shuffle(open.slice()).slice(0, kinds);
    for (var i = 0; i < n; i++) { var f = pick[i % pick.length].id; order[f] = (order[f] || 0) + 1; }
    var who = GUESTS[Math.floor(Math.random() * GUESTS.length)];
    var last = state.guests.length ? state.guests[state.guests.length - 1].g : null;
    if (last === who) who = GUESTS[(GUESTS.indexOf(who) + 1) % GUESTS.length];
    var fromLeft = Math.random() < 0.5;
    state.guests.push({
      g: who, spot: spot, order: order, got: { red: 0, cream: 0, choco: 0 },
      x: fromLeft ? -g.W * 0.2 : g.W * 1.2, wait: Math.max(120, 180 - (day - 1) * 2), waited: 0,
      leaving: false, happy: false, enterAt: state.t, bagAt: -9, shakeAt: -9
    });
    state.spawned++;
    say('어서 오세요!', true);
    return true;
  }

  function need(q, f) { return (q.order[f] || 0) - q.got[f]; }
  function wants(q) { return FILLS.some(function (f) { return need(q, f.id) > 0; }); }
  function canGive(q) { return FILLS.some(function (f) { return need(q, f.id) > 0 && state.tray[f.id] > 0; }); }

  function tapGuest(q) {
    if (q.leaving) return;
    if (!canGive(q)) { q.shakeAt = state.t; if (window.SFX) SFX.creak(); return; }
    FILLS.forEach(function (f) {
      var k = Math.min(need(q, f.id), state.tray[f.id]);
      if (k > 0) { q.got[f.id] += k; state.tray[f.id] -= k; }
    });
    if (window.SFX) SFX.tap();
    if (!wants(q)) {
      // 다 받음 — 웃으며 동전을 내고 갑니다
      var pay = 0;
      FILLS.forEach(function (f) { pay += (q.order[f.id] || 0) * PRICE; });
      q.leaving = true; q.happy = true; q.bagAt = state.t;
      state.happy++; state.done++;
      state.earned += pay; shopData.money += pay; save();
      var p = guestPos(geom(), q);
      for (var i = 0; i < pay / PRICE; i++) state.coins.push({ x: p.x + (i - 0.5) * 12, y: p.head, t: state.t + i * 0.18, n: PRICE });
      state.hopAt = state.t;
      if (window.SFX) SFX.correct();
      say('고맙습니다!', true);
      updateBar();
    }
  }

  /* ---------- 진행 ---------- */

  function step(dt) {
    var g = geom();
    state.slots.forEach(function (s) {
      if (s.st === 'cookA' || s.st === 'cookB') {
        var was = s.t;
        s.t += dt;
        if (s.t >= COOK && was < COOK && window.SFX) SFX.bubble();   // 노릇해짐 — 뒤집을 때
        if (s.t >= COOK + BURN) { s.st = 'burnt'; s.t = 0; say('앗, 탔다!', true); state.shakeAt = state.t; }
      }
    });
    // 손님 오기 — 자리가 있고 하루 몫이 남았으면
    if (state.spawned < PER_DAY && state.t >= state.nextAt) {
      if (spawnGuest()) state.nextAt = state.t + Math.max(7, 15 - shopData.day) + Math.random() * 4;
      else state.nextAt = state.t + 1;
    }
    // 손님 걷기·기다리기
    state.guests.forEach(function (q) {
      var p = guestPos(g, q);
      if (q.leaving) {
        var out = q.x < g.W / 2 ? -g.W * 0.3 : g.W * 1.3;
        q.x += (out > q.x ? 1 : -1) * g.W * 0.35 * dt;
      } else {
        q.x += (p.tx - q.x) * Math.min(1, dt * 3);
        q.waited += dt;
        if (q.waited >= q.wait) { q.leaving = true; state.done++; updateBar(); }
      }
    });
    state.guests = state.guests.filter(function (q) { return !q.leaving || (q.x > -g.W * 0.28 && q.x < g.W * 1.28); });
    // 동전이 다 날아가면 돈 칸을 바꿉니다
    state.coins = state.coins.filter(function (c) {
      if (state.t - c.t > 0.8) { showMoney(); if (window.SFX) SFX.ping(); return false; }
      return true;
    });
    // 하루 끝 — 여덟 명이 다 왔다 갔고 동전도 다 날아감
    if (state.done >= PER_DAY && !state.guests.length && !state.coins.length) endDay();
    updateQuest();
  }

  function updateBar() { el.bar.style.width = (state.done / PER_DAY * 100) + '%'; }
  function showMoney() {
    var flying = 0;
    state.coins.forEach(function (c) { flying += c.n; });
    el.money.textContent = won(shopData.money - flying);
  }
  function won(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }

  // 지금 할 일을 안내 줄에 — 급한 것(뒤집기·꺼내기·탄 것)부터
  var questText = '';
  function neededTool() {
    var s = state.slots;
    function any(st) { return s.some(function (x) { return x.st === st; }); }
    if (any('filled')) return 'batter';
    if (any('batter')) return 'fill';
    if (any('empty')) return 'batter';
    return null;
  }
  function updateQuest() {
    var s = state.slots, txt;
    function any(f) { return s.some(f); }
    if (any(function (x) { return x.st === 'cookA' && x.t >= COOK; })) txt = '노릇해지면 뒤집어요';
    else if (any(function (x) { return x.st === 'cookB' && x.t >= COOK; })) txt = '다 익으면 꺼내요';
    else if (state.guests.some(function (q) { return !q.leaving && canGive(q); })) txt = '손님을 눌러서 주어요';
    else if (any(function (x) { return x.st === 'filled'; })) txt = '반죽을 덮어요';
    else if (any(function (x) { return x.st === 'batter'; })) txt = '속을 넣어요';
    else if (any(function (x) { return x.st === 'empty'; })) txt = '반죽을 부어요';
    else txt = '노릇해지면 뒤집어요';
    if (txt !== questText) {
      questText = txt;
      if (!el.quest.classList.contains('tts-said')) el.quest.textContent = txt;
    }
    syncTools();
  }

  /* ---------- 하루 끝·가게 꾸리기 ---------- */

  function endDay() {
    if (!state.playing) return;
    state.playing = false;
    UI.saveBest(BEST_KEY, state.happy, PER_DAY);
    shopData.day++; save(); Purse.dayDone();
    el.endTitle.textContent = '오늘 번 돈 ' + won(state.earned);
    el.endStars.textContent = UI.starLine(state.happy, PER_DAY);
    buildBuy();
    el.end.hidden = false;
    if (window.SFX) SFX.finish();
  }

  function buildBuy() {
    el.buyRow.innerHTML = '';
    var items = [];
    if (shopData.slots < 6) items.push({ id: 'slot', label: '틀 늘리기', cost: SLOT_COST[shopData.slots + 1], art: 'bungeo/mold.webp' });
    if (!shopData.choco) items.push({ id: 'choco', label: '초코', cost: FILL.choco.buy, art: 'bungeo/bowl-choco.webp' });
    if (!items.length) { el.buyRow.hidden = true; return; }
    el.buyRow.hidden = false;
    var have = document.createElement('div');
    have.className = 'bg-have';
    have.innerHTML = '<img src="village/wallet.webp" alt="">' + won(shopData.money);
    el.buyRow.appendChild(have);
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.className = 'bg-buy-btn';
      b.disabled = shopData.money < it.cost;
      b.innerHTML = '<img src="' + it.art + '" alt=""><span>' + it.label + ' ' + won(it.cost) + '</span>';
      b.addEventListener('click', function () {
        if (shopData.money < it.cost) return;
        shopData.money -= it.cost;
        if (it.id === 'slot') shopData.slots++;
        else shopData.choco = true;
        save();
        if (window.SFX) SFX.correct();
        showMoney();
        buildBuy();
      });
      el.buyRow.appendChild(b);
    });
  }

  /* ---------- 자리 ---------- */

  function fit() {
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0);
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var side = !!(window.Landscape && Landscape.on());   // 눕힌 폰 — 단추가 옆에 섬
    var toolsH = side ? 0 : el.tools.offsetHeight + 10;
    var wrap = document.querySelector('.wrap');
    var pad = wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0;
    var h = Math.max(side ? 180 : 260, screenH - top - toolsH - pad - 4);
    var w = el.stage.clientWidth;
    el.stage.style.height = Math.round(h) + 'px';
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = Math.round(h) + 'px';
    state.W = w; state.H = Math.round(h); state.dpr = dpr;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  // 배경을 꽉 채우되 나무 판 뒤 끝이 무대 높이의 counterAt 쯤에 오게. 판 위에 틀·쟁반, 판 뒤에 손님, 앞 왼쪽에 다니
  function geom() {
    var W = state.W, H = state.H, tall = H > W * 1.05;
    var bg = art(tall ? 'bg-tall' : 'bg-wide');
    var iw = ready(bg) ? bg.naturalWidth : (tall ? 1024 : 1536), ih = ready(bg) ? bg.naturalHeight : (tall ? 1536 : 1024);
    var cv = tall ? COUNTER_V.tall : COUNTER_V.wide;
    var s = Math.max(W / iw, H / ih), bw = iw * s, bh = ih * s;
    var want = H * (tall ? 0.36 : 0.44);
    var by = Math.max(H - bh, Math.min(0, want - cv * bh)), bx = (W - bw) / 2;
    var cy = by + cv * bh;   // 판 뒤 끝
    var n = state.slots.length || shopData.slots;
    var cols = Math.min(3, n), rows = Math.ceil(n / 3);
    var g = { W: W, H: H, tall: tall, bg: bg, bx: bx, by: by, bw: bw, bh: bh, cy: cy, cols: cols, rows: rows };
    var below = H - cy;
    if (tall) {
      // 위(판 뒤)에 손님 셋, 판 위 가운데 틀, 그 아래 왼쪽 다니 · 오른쪽 쟁반
      g.mold = { x: W * 0.04, y: cy + below * 0.04, w: W * 0.92, h: below * (rows > 1 ? 0.56 : 0.4) };
      var ty = g.mold.y + g.mold.h + below * 0.02;
      g.tray = { x: W * 0.34, y: ty, w: W * 0.64, h: H - ty - 6 };
      g.dh = Math.min(H * 0.34, (H - cy) * 0.62, (H - g.mold.y - g.mold.h) * 1.02);   // 틀이 두 줄이면 다니를 작게 — 머리가 아래 줄 틀을 가리지 않게(2026-12-27 사용자)
       g.dx = W * 0.17; g.dfoot = H + g.dh * 0.04;
      g.spots = [W * 0.2, W * 0.5, W * 0.8];
      g.gh = Math.min(cy * 1.5, W * 0.5);
    } else {
      // 왼쪽 앞 다니, 가운데 틀, 오른쪽 쟁반, 판 뒤에 손님 셋
      g.dh = Math.min(H * 0.66, W * 0.3); g.dx = Math.max(g.dh * 0.2 + 4, W * 0.1); g.dfoot = H + g.dh * 0.05;
      var mx = g.dx + g.dh * 0.26;
      g.mold = { x: mx, y: cy + below * 0.06, w: W * 0.72 - mx, h: below * 0.9 };
      g.tray = { x: W * 0.74, y: cy + below * 0.08, w: W * 0.25, h: below * 0.86 };
      g.spots = [W * 0.36, W * 0.6, W * 0.84];
      g.gh = Math.min(cy * 1.55, W * 0.3);
    }
    // 틀 칸
    var cw = g.mold.w / cols, ch = g.mold.h / rows;
    var mi = art('mold'), mr = ready(mi) ? mi.naturalWidth / mi.naturalHeight : 1.7;
    var sw = Math.min(cw * 0.94, ch * 0.92 * mr), sh = sw / mr;
    g.cells = [];
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / 3), c = i % 3, inRow = Math.min(3, n - r * 3);
      var ox = g.mold.x + (g.mold.w - inRow * cw) / 2;
      g.cells.push({ x: ox + c * cw + (cw - sw) / 2, y: g.mold.y + r * ch + (ch - sh) / 2, w: sw, h: sh });
    }
    return g;
  }

  function guestPos(g, q) {
    var tx = g.spots[q.spot];
    var im = img(q.g.src), ratio = ready(im) ? im.naturalWidth / im.naturalHeight : 2 / 3;
    var b = q.g.box, h = g.gh * (q.g.kid ? 0.86 : 1);
    var full = h / (b[3] - b[1]);                       // 그림 전체 높이
    var foot = g.cy + h * 0.5;                          // 판 뒤에 서서 허리 아래가 가려짐
    return { tx: tx, x: q.x, foot: foot, h: h, full: full, fw: full * ratio, head: foot - h, img: im };
  }

  /* ---------- 그리기 ---------- */

  function draw() {
    var g = geom();
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.clearRect(0, 0, g.W, g.H);
    ctx.fillStyle = '#e9d2b4'; ctx.fillRect(0, 0, g.W, g.H);
    if (ready(g.bg)) ctx.drawImage(g.bg, g.bx, g.by, g.bw, g.bh);

    // 손님 — 판 뒤 끝에서 잘라 그려 판 뒤에 선 것처럼
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, g.W, g.cy); ctx.clip();
    state.guests.forEach(function (q) { drawGuest(g, q); });
    ctx.restore();
    state.guests.forEach(function (q) { if (!q.leaving) drawOrder(g, q); });

    // 틀 칸
    state.slots.forEach(function (s, i) { drawSlot(g.cells[i], s); });

    drawTray(g);

    // 다니 사장님 — 앞 왼쪽, 팔면 폴짝 · 타면 도리도리
    if (window.Dani) {
      var sh = Math.max(0, 1 - (state.t - state.shakeAt) / 0.9);
      Dani.draw(ctx, g.dx, g.dfoot, g.dh, { wear: 'chef', jump: Dani.hop(state.t - state.hopAt, g.dh * 0.1, 0.5), shake: sh });
      if (state.say) Dani.bubble(ctx, g.dx + g.dh * 0.1, g.dfoot - g.dh * 1.02, state.say, 1, state.t - state.sayAt, g.W);
    }

    // 날아가는 동전 — 손님에게서 위 돈 칸으로
    var coin = img('shop/coin100.webp');
    state.coins.forEach(function (c) {
      var k = (state.t - c.t) / 0.8;
      if (k < 0 || !ready(coin)) return;
      var tx = g.W - 40, ty = -10, e = k * k;
      var x = c.x + (tx - c.x) * e, y = c.y - 40 * Math.sin(k * Math.PI) + (ty - c.y) * e, r = 18 - 6 * k;
      ctx.drawImage(coin, x - r, y - r, r * 2, r * 2);
    });
  }

  function drawGuest(g, q) {
    var p = guestPos(g, q), im = p.img;
    if (!ready(im)) return;
    var bob = q.leaving || Math.abs(p.tx - q.x) > 4 ? Math.abs(Math.sin(state.t * 8)) * p.h * 0.02 : 0;
    var shake = Math.max(0, 1 - (state.t - q.shakeAt) / 0.5) * Math.sin(state.t * 40) * 5;
    var b = q.g.box;
    var left = q.x + shake - (b[0] + b[2]) / 2 * p.fw, top = p.foot - b[3] * p.full - bob;
    ctx.drawImage(im, left, top, p.fw, p.full);
    // 다 받은 손님 — 붕어빵 봉투를 안고 감
    if (q.happy) {
      var bag = art('bag');
      if (ready(bag)) { var s = p.h * 0.3; ctx.drawImage(bag, q.x - s * 0.5, p.foot - p.h * 0.62 - bob, s, s * bag.naturalHeight / bag.naturalWidth); }
    }
  }

  // 주문 말풍선 — 속이 보이는 붕어빵 × 개수, 아래에 기다림 막대
  function drawOrder(g, q) {
    var p = guestPos(g, q);
    if (Math.abs(p.tx - q.x) > 20) return;
    var kinds = FILLS.filter(function (f) { return need(q, f.id) > 0; });
    if (!kinds.length) return;
    var ic = Math.max(30, Math.min(52, g.W * (g.tall ? 0.1 : 0.05)));
    var rowH = ic * 0.8, w = ic * 2.3, h = kinds.length * rowH + 22;
    // 머리 위에 자리가 있으면 위, 없으면 얼굴 옆(무대 가운데 쪽)
    var above = p.head - h - 12 >= 4, x, y, side = q.x > g.W * 0.6 ? -1 : 1;
    if (above) { x = Math.max(4, Math.min(g.W - w - 4, q.x - w / 2)); y = p.head - h - 12; }
    else { x = side > 0 ? q.x + p.h * 0.2 : q.x - p.h * 0.2 - w; y = Math.max(4, p.head); x = Math.max(4, Math.min(g.W - w - 4, x)); }
    ctx.save();
    ctx.fillStyle = canGive(q) ? '#f2fbf5' : '#ffffff';
    ctx.strokeStyle = canGive(q) ? '#7cc49a' : '#e2d6c8'; ctx.lineWidth = 2;
    roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    if (above) { ctx.moveTo(q.x - 8, y + h); ctx.lineTo(q.x, y + h + 10); ctx.lineTo(q.x + 8, y + h); }
    else { var ex = side > 0 ? x : x + w; ctx.moveTo(ex, y + 14); ctx.lineTo(ex - side * 10, y + 22); ctx.lineTo(ex, y + 30); }
    ctx.closePath(); ctx.fill();
    ctx.font = Math.round(ic * 0.48) + 'px "Jua", "Nanum Gothic", sans-serif';
    ctx.textBaseline = 'middle'; ctx.fillStyle = '#5a4636';
    kinds.forEach(function (f, i) {
      var im = art('bite-' + f.id), cy = y + 8 + rowH * (i + 0.5);
      if (ready(im)) { var ih = ic * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, x + 8, cy - ih / 2, ic, ih); }
      ctx.fillText('×' + need(q, f.id), x + 12 + ic, cy);
    });
    // 기다림 막대 — 초록에서 주황으로
    var left = Math.max(0, 1 - q.waited / q.wait);
    ctx.fillStyle = '#efe6da'; roundRect(x + 10, y + h - 11, w - 20, 6, 3); ctx.fill();
    ctx.fillStyle = left > 0.35 ? '#7cc49a' : '#f5a65b'; roundRect(x + 10, y + h - 11, (w - 20) * left, 6, 3); ctx.fill();
    ctx.restore();
  }

  function drawSlot(c, s) {
    if (!c) return;
    var shake = Math.max(0, 1 - (state.t - s.shakeAt) / 0.4) * Math.sin(state.t * 50) * 4;
    var x = c.x + shake, y = c.y;
    var mold = art('mold');
    if (ready(mold)) ctx.drawImage(mold, x, y, c.w, c.h);
    function put(name, a) {
      var im = art(name);
      if (!ready(im) || a <= 0) return;
      ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.drawImage(im, x, y, c.w, c.h); ctx.restore();
    }
    if (s.st === 'batter') put('m-batter', 1);
    else if (s.st === 'filled') put('m-' + s.fill, 1);
    else if (s.st === 'cookA' || s.st === 'cookB') {
      // 뒤집는 순간 — 붕어빵이 납작해졌다 펴짐
      var fk = state.t - s.flipAt;
      if (fk < 0.35) {
        ctx.save();
        var sy = Math.abs(Math.cos(fk / 0.35 * Math.PI));
        ctx.translate(0, y + c.h / 2); ctx.scale(1, Math.max(0.08, sy)); ctx.translate(0, -(y + c.h / 2));
        put(fk < 0.175 ? 'm-gold' : 'm-cover', 1);
        ctx.restore();
      } else {
        var k = Math.min(1, s.t / COOK);
        put('m-cover', 1);
        put('m-gold', k);
        if (s.t > COOK) put('m-burnt', (s.t - COOK) / BURN * 0.55);   // 노릇한 뒤엔 조금씩 짙어짐
        // 노릇함 — 반짝 테두리로 '지금 눌러요'
        if (s.t >= COOK) {
          var pulse = 0.5 + 0.5 * Math.sin(state.t * 6);
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 216, 77,' + (0.55 + 0.4 * pulse).toFixed(2) + ')';
          ctx.lineWidth = 4;
          roundRect(x + 2, y + 2, c.w - 4, c.h - 4, 14); ctx.stroke();
          ctx.restore();
        }
      }
      drawSteam(x + c.w * 0.45, y + c.h * 0.2, c.w, s.t);
      if (s.st === 'cookB') drawMark(x + c.w - 16, y + 14);
    } else if (s.st === 'burnt') {
      put('m-burnt', 1);
      drawSteam(x + c.w * 0.45, y + c.h * 0.2, c.w, state.t, true);
    }
  }
  // 뒤집은 칸 — 오른쪽 위 작은 표시(한 번 뒤집었어요)
  function drawMark(x, y) {
    ctx.save();
    ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 3.2, 0.3, Math.PI * 1.7); ctx.stroke();
    ctx.restore();
  }
  function drawSteam(x, y, w, t, smoke) {
    ctx.save();
    for (var i = 0; i < 3; i++) {
      var k = ((state.t * 0.7 + i / 3) % 1);
      ctx.globalAlpha = (1 - k) * (smoke ? 0.55 : 0.4);
      ctx.fillStyle = smoke ? '#6b6b6b' : '#ffffff';
      ctx.beginPath();
      ctx.arc(x + (i - 1) * w * 0.12 + Math.sin(k * 6 + i) * 4, y - k * w * 0.22, w * (0.035 + k * 0.03), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 쟁반 — 다 구운 붕어빵을 속마다 한 줄씩(속이 보이는 그림 × 개수)
  function drawTray(g) {
    var r = g.tray, rack = art('rack');
    if (ready(rack)) {
      var rh = Math.min(r.h, r.w * rack.naturalHeight / rack.naturalWidth), rw = rh * rack.naturalWidth / rack.naturalHeight;
      ctx.drawImage(rack, r.x + (r.w - rw) / 2, r.y + (r.h - rh) / 2, rw, rh);
    }
    var have = FILLS.filter(function (f) { return state.tray[f.id] > 0; });
    if (!have.length) return;
    var rowH = Math.min(r.h / 3, r.w * 0.36), ic = rowH * 0.95;
    var y0 = r.y + (r.h - rowH * have.length) / 2;
    ctx.save();
    ctx.font = Math.round(ic * 0.42) + 'px "Jua", "Nanum Gothic", sans-serif';
    ctx.textBaseline = 'middle';
    have.forEach(function (f, i) {
      var im = art('bite-' + f.id), cy = y0 + rowH * (i + 0.5), x = r.x + r.w * 0.12;
      if (ready(im)) { var ih = ic * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, x, cy - ih / 2, ic, ih); }
      var t = '×' + state.tray[f.id];
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.strokeText(t, x + ic + 6, cy);
      ctx.fillStyle = '#5a4636'; ctx.fillText(t, x + ic + 6, cy);
    });
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- 누르기 ---------- */

  canvas.addEventListener('pointerdown', function (e) {
    unlock();
    if (!state.playing) return;
    var b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    var g = geom();
    for (var i = 0; i < g.cells.length; i++) {
      var c = g.cells[i], m = 6;
      if (x >= c.x - m && x <= c.x + c.w + m && y >= c.y - m && y <= c.y + c.h + m) { tapSlot(i); return; }
    }
    // 손님 — 몸이나 말풍선 어디든
    var hit = null, best = 1e9;
    state.guests.forEach(function (q) {
      if (q.leaving) return;
      var p = guestPos(g, q), half = Math.max(p.h * 0.32, 44);
      if (y < g.cy + 10 && Math.abs(x - q.x) < half) {
        var d = Math.abs(x - q.x);
        if (d < best) { best = d; hit = q; }
      }
    });
    if (hit) tapGuest(hit);
  });

  function say(text, speak) {
    state.say = text; state.sayAt = state.t;
    if (speak && window.TTS && TTS.supported) TTS.speak(text, 'ko-KR', { wait: false });
  }
  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (window.TTS && TTS.unlock) TTS.unlock();
    if (window.SFX && SFX.unlock) SFX.unlock();
  }

  /* ---------- 단추 ---------- */

  function back() { window.location.href = Catalog.backHref('bungeo.html'); }
  el.backBtn.addEventListener('click', back);
  var startHome = document.getElementById('startHome'), endHome = document.getElementById('endHome');
  if (startHome) startHome.addEventListener('click', back);
  if (endHome) endHome.addEventListener('click', back);

  function begin(overlay) {
    unlock();
    overlay.hidden = true;
    newDay();
    fit();
    state.playing = true;
  }
  el.startBtn.addEventListener('click', function () { begin(el.start); });
  el.againBtn.addEventListener('click', function () { begin(el.end); });
  window.addEventListener('pagehide', function () { if (window.TTS) TTS.cancel(); });

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; state.t += dt;
    if (state.playing) step(dt);
    draw();
  }

  newDay();
  fit();
  document.getElementById('money').addEventListener('click', Purse.open);
  requestAnimationFrame(frame);
})();
