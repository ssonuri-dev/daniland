/* =========================================================================
 * 다니랜드 - 다니의 채소 가게 (놀이, 2026-12-30 사용자: 밭에서 키운 것을 팔고 싶어)
 *
 * 다니 마을의 밭에서 거둔 것(village.js 의 '가게에서 팔기' 가 daniland.market 의 stock 에 넣음)을 이웃에게 직접 팝니다.
 *   손님이 '딸기 세 개 주세요' → 상자를 톡톡 눌러 바구니에 세어 담기 → 손님을 눌러 건네기 → 동전을 하나씩 눌러 받기.
 *   · 배우는 것은 수 세기입니다. 다 담았는지는 아이가 정합니다 — 개수가 맞아도 저절로 넘어가거나 미리 반짝이지 마세요.
 *     모자라면 '한 개 더', 많으면 '한 개는 빼 주세요' 라고 말해 줄 뿐 벌이 없습니다(바구니를 누르면 하나 빠짐).
 *   · 시간 제한 없음 — 손님은 떠나지 않습니다(다은이가 손이 느림). 오래 가만히 있으면 다음에 누를 곳이 빛납니다.
 *   · 있는 것만 주문합니다. 하루 여섯 명까지, 다 팔리면 일찍 끝남. 남은 것은 시들지 않고 다음 날에.
 *   · 하나 100원 = 밭 하나 600원 (밭에서 '바로 팔기' 는 500원). 여섯 개 이상 판 날만 가게 하루(Purse.dayDone: 이자·밭 자람)로 침 —
 *     한 개씩 팔아 이자를 여러 번 받지 못하게.
 * 마을에 밭이 하나라도 생기면 가게 건물이 서고(village.js 의 OPENS) 놀이 목록에도 카드가 보입니다(data.js 의 town: 'market').
 * 그림은 Codex(market/): 배경 bg-wide·tall, 상자 crate. 판 높이 COUNTER_V·상자 앞판 CRATE_LIP 은 그림에서 잰 비율이라 바꾸면 다시 재세요.
 * 작물·바구니는 마을 그림(village/).
 * ========================================================================= */

(function () {
  var SAVE_KEY = 'daniland.market';
  var BEST_KEY = 'daniland.best.market';
  var PRICE = 100, PER_DAY = 6, FULL_DAY = 6, BAG_MAX = 9, HINT_AFTER = 9;
  var COUNTER_V = { wide: 0.555, tall: 0.453 }, CRATE_LIP = 0.315, BASKET_LIP = 0.44;   // LIP: 위에서 앞판이 시작하는 높이

  var CROPS = { berry: '딸기', carrot: '당근', corn: '옥수수', pumpkin: '호박' }, KINDS = Object.keys(CROPS);
  var COUNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
  var NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  var MONEY = ['', '백', '이백', '삼백', '사백', '오백', '육백', '칠백', '팔백', '구백'];

  // 손님 그림(people/) — 머리끝·발끝·좌우 끝은 그림 크기에 대한 비율 (붕어빵 가게와 같음)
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
  function $(id) { return document.getElementById(id); }
  var el = {
    stage: $('stage'), quest: $('questLabel'), money: $('moneyNum'), bar: $('bar'), backBtn: $('backBtn'),
    start: $('startOverlay'), startStock: $('startStock'), startSay: $('startSay'), startTown: $('startTown'), shopBtn: $('shopBtn'),
    end: $('endOverlay'), endTitle: $('endTitle'), endStars: $('endStars'), endStock: $('endStock'), againBtn: $('againBtn')
  };

  var IMG = {};
  function img(src) {
    if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; }
    return IMG[src];
  }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function art(n) { return img('market/' + n + '.webp'); }
  function crop(k) { return img('village/' + k + '.webp'); }
  ['bg-wide', 'bg-tall', 'crate'].forEach(art);
  KINDS.concat(['basket']).forEach(crop);
  GUESTS.forEach(function (g) { img(g.src); });
  img('shop/coin100.webp');
  if (window.Dani) Dani.preload('dani');

  /* ---------- 저장 ---------- */

  function load() {
    var d = Purse.bind({ day: 1, stock: {} }), v = null;   // money 는 지갑(js/purse.js)
    try { v = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { /* 무시 */ }
    v = v || {};
    if (v.day >= 1) d.day = Math.floor(v.day);
    KINDS.forEach(function (k) { d.stock[k] = Math.max(0, Math.floor(v.stock && Number(v.stock[k]) || 0)); });
    return d;
  }
  var shopData = load();
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(shopData)); } catch (e) { /* 무시 */ } }
  function total(o) { return KINDS.reduce(function (n, k) { return n + (o[k] || 0); }, 0); }

  /* ---------- 놀이 상태 ---------- */

  var state = {
    playing: false, kinds: [],       // kinds: 오늘 내놓은 작물 (다 팔려도 빈 상자는 남음)
    bag: [],                         // 바구니에 담은 것 [{ k, at, i: 상자 번호 }]
    guest: null,                     // { g, want: [[작물, 개수], …], x, paying, leaving, enterAt, missed }
    pay: [], paid: 0,                // 판 위에 놓인 동전 [{ x, y, at }] — 누르면 지갑으로
    served: 0, stars: 0, earned: 0, sold: 0, first: 0, nextAt: 0,
    touchAt: 0, hint: false, coins: [], t: 0, hopAt: -9, shakeAt: -9, bumpAt: -9, bump: -1,
    say: '', sayAt: -9, W: 0, H: 0, dpr: 1
  };
  function inBag(k) { return state.bag.filter(function (b) { return b.k === k; }).length; }
  function left(k) { return shopData.stock[k] - inBag(k); }

  function begin() {
    unlock();
    shopData = load();
    if (!total(shopData.stock)) return showStart();
    el.start.hidden = true; el.end.hidden = true;
    state.kinds = KINDS.filter(function (k) { return shopData.stock[k] > 0; });
    state.bag = []; state.guest = null; state.pay = []; state.coins = [];
    state.served = 0; state.stars = 0; state.earned = 0; state.sold = 0; state.first = total(shopData.stock);
    state.nextAt = state.t + 0.6; state.hint = false; state.touchAt = state.t; state.say = '';
    setQuest('바구니에 담아요');
    showMoney(); updateBar(); fit();
    state.playing = true;
  }

  /* ---------- 담기 · 건네기 · 돈 받기 ---------- */

  function wanted(k) { var n = 0; state.guest.want.forEach(function (w) { if (w[0] === k) n = w[1]; }); return n; }
  // 무엇이 모자라거나 많은가 — [작물, 차이] (모자라면 +, 많은 것이 먼저), 딱 맞으면 null
  function gap() {
    var r = null;
    state.kinds.forEach(function (k) { var d = wanted(k) - inBag(k); if (d && (!r || d < 0)) r = [k, d]; });
    return r;
  }
  function miss() { state.guest.missed = true; state.hint = true; state.shakeAt = state.t; if (window.SFX) SFX.creak(); }
  function packing() { var q = state.guest; return q && !q.leaving && !q.paying; }

  function take(i) {   // 상자 하나를 누름
    var k = state.kinds[i];
    if (!packing()) return;
    state.touchAt = state.t; state.bump = i; state.bumpAt = state.t;
    if (!wanted(k)) { miss(); return readOrder(); }
    if (!left(k) || state.bag.length >= BAG_MAX) { if (window.SFX) SFX.creak(); return; }
    if (state.served || shopData.day > 1) state.hint = false;   // 맨 처음 손님은 끝까지 짚어 줌
    state.bag.push({ k: k, at: state.t, i: i });
    if (window.SFX) SFX.pop();
    voice(NUM[inBag(k)]);
    setQuest('다 담으면 손님을 눌러요');
  }
  function putBack() {   // 많이 담은 것 하나 빼기
    var k = gap()[0], i;
    for (i = state.bag.length - 1; i >= 0; i--) if (state.bag[i].k === k) { state.bag.splice(i, 1); break; }
    state.hint = false; if (window.SFX) SFX.tap();
    voice(NUM[inBag(k)]);
    setQuest('다 담으면 손님을 눌러요');
  }
  function give() {
    state.touchAt = state.t;
    if (!state.bag.length) return readOrder();
    var d = gap(), t;
    if (!d) return sell();
    miss();
    t = CROPS[d[0]] + ' ' + COUNT[Math.abs(d[1])] + ' 개' + (d[1] > 0 ? ' 더 주세요!' : '는 빼 주세요!');
    setQuest(t); voice(t);
  }
  // 건넨 순간 저장까지 끝냄 — 동전을 받다가 나가도 돈이 사라지지 않게 (화면의 지갑은 받은 만큼만 올라감)
  function sell() {
    var q = state.guest, n = state.bag.length, g = geom(), i, gx = Math.min(g.coin * 1.12, g.payW / n);
    q.paying = true; q.got = state.bag; q.gotAt = state.t; state.bag = []; state.hint = false;
    q.got.forEach(function (b) { shopData.stock[b.k]--; });
    state.earned += n * PRICE; state.sold += n; shopData.money += n * PRICE; save();
    for (i = 0; i < n; i++) state.pay.push({ x: g.ix + (i - (n - 1) / 2) * gx, y: g.ibase - g.coin * (0.55 + i % 2 * 0.18), at: state.t + 0.35 + i * 0.12 });
    state.paid = 0;
    if (window.SFX) SFX.correct();
    setQuest('돈을 받아요');
  }
  function collect(x, y) {   // 어디를 눌러도 가장 가까운 동전 하나
    var best = null, bd = 1e9, q = state.guest;
    state.pay.forEach(function (c) { var d = Math.pow(c.x - x, 2) + Math.pow(c.y - y, 2); if (state.t > c.at + 0.2 && d < bd) { bd = d; best = c; } });
    if (!best) return;
    state.touchAt = state.t; state.hint = false;
    state.pay.splice(state.pay.indexOf(best), 1);
    state.coins.push({ x: best.x, y: best.y, t: state.t });
    state.paid++;
    if (window.SFX) SFX.tap();
    voice(MONEY[state.paid] + ' 원');
    if (state.pay.length) return;
    q.paying = false; q.leaving = true; q.leaveAt = state.t;
    state.served++; if (!q.missed) state.stars++;
    state.hopAt = state.t; updateBar();
    setTimeout(function () { say('고맙습니다!', true); }, 700);
    state.nextAt = state.t + 2.6;
  }

  /* ---------- 손님 ---------- */

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function some(k, max) { return 1 + Math.floor(Math.random() * Math.min(max, shopData.stock[k])); }
  function makeOrder() {
    var have = state.kinds.filter(function (k) { return shopData.stock[k] > 0; }), day = shopData.day, a, b;
    var rest = have.filter(function (k) { return k !== state.lastKind; });
    a = pick(rest.length ? rest : have); state.lastKind = a;
    if (day < 2 || have.length < 2 || !state.served || Math.random() > 0.4) return [[a, some(a, Math.min(5, day + 2))]];
    b = pick(have.filter(function (k) { return k !== a; }));
    return [[a, some(a, 3)], [b, some(b, 3)]];
  }
  function spawn() {
    var who = pick(GUESTS);
    if (state.last === who) who = GUESTS[(GUESTS.indexOf(who) + 1) % GUESTS.length];
    state.last = who;
    state.guest = { g: who, want: makeOrder(), x: state.W * 1.2, leaving: false, missed: false, enterAt: state.t };
    state.bag = [];
    state.hint = shopData.day === 1 && !state.served;
    state.touchAt = state.t;
    setQuest('바구니에 담아요');
    readOrder();
  }
  function readOrder() { voice(state.guest.want.map(function (w) { return CROPS[w[0]] + ' ' + COUNT[w[1]] + ' 개'; }).join(', ') + ' 주세요!'); }

  /* ---------- 진행 ---------- */

  function step(dt) {
    var g = geom(), q = state.guest, over = state.served >= PER_DAY || !total(shopData.stock);
    if (q && q.leaving) {
      if (state.t - q.leaveAt > 0.9) q.x += g.W * 0.4 * dt;
      if (q.x > g.W * 1.3) state.guest = null;
    } else if (q) q.x += (g.gx - q.x) * Math.min(1, dt * 3);
    if (!state.guest && !over && state.t >= state.nextAt) spawn();
    if (!state.hint && state.guest && !state.guest.leaving && state.t - state.touchAt > HINT_AFTER) state.hint = true;
    state.coins = state.coins.filter(function (c) {
      if (state.t - c.t > 0.8) { if (window.SFX) SFX.ping(); return false; }
      return true;
    });
    showMoney();
    if (over && !state.guest && !state.coins.length) endDay();
  }
  function updateBar() { el.bar.style.width = Math.round(100 * Math.max(state.served / PER_DAY, 1 - total(shopData.stock) / (state.first || 1))) + '%'; }
  function showMoney() {
    var t = Purse.won(shopData.money - (state.coins.length + state.pay.length) * PRICE);
    if (el.money.textContent !== t) el.money.textContent = t;
  }
  function setQuest(t) { if (el.quest.textContent !== t) el.quest.textContent = t; }

  /* ---------- 시작 · 하루 끝 ---------- */

  function stockRow(box) {
    box.innerHTML = '';
    KINDS.forEach(function (k) {
      if (shopData.stock[k] > 0) box.insertAdjacentHTML('beforeend', '<span class="mk-stock"><img src="village/' + k + '.webp" alt="' + CROPS[k] + '"><b>' + shopData.stock[k] + '</b></span>');
    });
    box.hidden = !box.children.length;
    return !box.hidden;
  }
  function showStart() {   // 팔 것이 없으면 마을로
    shopData = load();
    var any = stockRow(el.startStock);
    el.startSay.hidden = any; el.startTown.hidden = any; el.shopBtn.hidden = !any;
    el.end.hidden = true; el.start.hidden = false;
    showMoney();
  }
  function endDay() {
    if (!state.playing) return;
    state.playing = false;
    UI.saveBest(BEST_KEY, state.stars, state.served);
    shopData.day++; save();
    if (state.sold >= FULL_DAY) Purse.dayDone();
    el.endTitle.textContent = '오늘 번 돈 ' + Purse.won(state.earned);
    el.endStars.textContent = UI.starLine(state.stars, state.served);
    el.againBtn.hidden = !stockRow(el.endStock);
    el.end.hidden = false;
    if (window.SFX) SFX.finish();
  }

  /* ---------- 자리 ---------- */

  function fit() {
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0);
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var wrap = document.querySelector('.wrap'), pad = wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0;
    var h = Math.round(Math.max(180, screenH - top - pad - 4)), w;
    el.stage.style.height = h + 'px';
    w = el.stage.clientWidth;   // 높이를 줄여 세로 스크롤 막대가 사라지면 폭이 달라짐
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    state.W = w; state.H = h; state.dpr = dpr;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  // 판 뒤에 손님, 판 앞 줄에 작물 상자(k…), 그 위에 바구니(건넨 뒤엔 동전), 왼쪽에 다니
  function geom() {
    var W = state.W, H = state.H, tall = H > W * 1.05, bg = art(tall ? 'bg-tall' : 'bg-wide'), n = Math.max(1, state.kinds.length), i;
    var iw = tall ? 1024 : 1536, ih = tall ? 1536 : 1024, cv = tall ? COUNTER_V.tall : COUNTER_V.wide;
    var s = Math.max(W / iw, H / ih), bw = iw * s, bh = ih * s, cr = art('crate'), r = ready(cr) ? cr.naturalHeight / cr.naturalWidth : 0.6;
    var by = Math.max(H - bh, Math.min(0, H * (tall ? 0.45 : 0.5) - cv * bh));
    var g = { W: W, H: H, tall: tall, bg: bg, bx: (W - bw) / 2, by: by, bw: bw, bh: bh, cy: by + cv * bh, kx: [] };
    var x0 = tall ? W * 0.02 : W * 0.28, x1 = W * 0.985, cell = (x1 - x0) / n;
    g.kw = Math.min(cell * 0.94, tall ? W * 0.36 : W * 0.22, H * (tall ? 0.16 : 0.24) / r); g.kh = g.kw * r;
    cell = Math.min(cell, g.kw * 1.18); g.kbase = H * 0.98; g.ktop = g.kbase - g.kh * 1.42;
    for (i = 0; i < n; i++) g.kx.push((x0 + x1) / 2 + (i - (n - 1) / 2) * cell);
    if (tall) {
      g.dh = Math.min(H * 0.4, W * 0.62); g.dx = W * 0.19; g.dfoot = g.ktop + g.dh * 0.3;
      g.ix = W * 0.66; g.ibase = g.ktop - H * 0.015; g.bk = Math.min(W * 0.36, (g.ibase - g.cy) * 0.95); g.payW = W * 0.58;
      g.gx = W * 0.27; g.gh = Math.min(g.cy * 1.15, W * 0.72);
      g.bub = { x: W * 0.52, y: 8, w: W * 0.45, h: Math.min(g.cy * 0.8, W * 0.5) };
    } else {
      g.dh = Math.min(H * 0.8, W * 0.34); g.dx = Math.max(g.dh * 0.24, W * 0.12); g.dfoot = H + g.dh * 0.05;
      g.ix = W * 0.46; g.ibase = g.ktop - H * 0.01; g.bk = Math.min(H * 0.26, W * 0.18); g.payW = W * 0.4;
      g.gx = W * 0.62; g.gh = Math.min(g.cy * 1.35, W * 0.36);
      g.bub = { x: W * 0.77, y: 8, w: W * 0.215, h: Math.min(g.cy * 0.9, W * 0.26) };
    }
    g.coin = Math.max(34, Math.min(W * 0.11, H * 0.1, 64));   // 동전 지름
    return g;
  }
  function guestPos(g, q) {
    var im = img(q.g.src), ratio = ready(im) ? im.naturalWidth / im.naturalHeight : 2 / 3, b = q.g.box;
    var h = g.gh * (q.g.kid ? 0.9 : 1), full = h / (b[3] - b[1]), foot = g.cy + h * 0.42;
    return { x: q.x, foot: foot, h: h, full: full, fw: full * ratio, head: foot - h, img: im };
  }

  /* ---------- 그리기 ---------- */

  // 작물 쌓기 — 맨 아랫줄 발끝이 y, 폭 w 안에 per 개씩 뒤에서 앞으로. move: 자리를 바꾸는 움직임
  function heap(list, x, y, w, per, size, move) {
    for (var r = Math.ceil(list.length / per) - 1; r >= 0; r--) for (var i = 0; i < per; i++) {
      var o = list[r * per + i], im = o && crop(o.k || o), h = size, pw, p;
      if (!o || !ready(im)) continue;
      pw = h * im.naturalWidth / im.naturalHeight;
      if (pw > size * 1.15) { h *= size * 1.15 / pw; pw = size * 1.15; }
      p = { x: x + (i - (per - 1) / 2 + (r % 2 ? 0.2 : 0)) * w / per, y: y - r * size * 0.42 };
      if (move) move(o, p);
      ctx.drawImage(im, p.x - pw / 2, p.y - h, pw, h);
    }
  }
  function drawCrate(g, i) {
    var k = state.kinds[i], im = art('crate'), n = left(k), b = g.kbase, e = state.bump === i ? Math.max(0, 1 - (state.t - state.bumpAt) / 0.25) : 0;
    var x = g.kx[i] + Math.sin(e * 9) * e * 4, list = [], j, r = Math.max(13, g.kw * 0.13), ny = b - g.kh * (1 - CRATE_LIP) * 0.5;
    if (!ready(im)) return;
    ctx.fillStyle = 'rgba(120, 84, 50, 0.18)'; ctx.beginPath(); ctx.ellipse(x, b - 2, g.kw * 0.5, g.kh * 0.1, 0, 0, 7); ctx.fill();
    ctx.drawImage(im, x - g.kw / 2, b - g.kh, g.kw, g.kh);
    for (j = 0; j < Math.min(9, n); j++) list.push(k);
    heap(list, x, b - g.kh * 0.5, g.kw * 0.84, 3, g.kw * 0.36);
    ctx.save(); ctx.beginPath(); ctx.rect(x - g.kw, b - g.kh * (1 - CRATE_LIP), g.kw * 2, g.kh); ctx.clip(); ctx.drawImage(im, x - g.kw / 2, b - g.kh, g.kw, g.kh); ctx.restore();   // 앞판을 다시
    ctx.fillStyle = '#fffefa'; ctx.beginPath(); ctx.arc(x, ny, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a4636'; ctx.font = Math.round(r * 1.25) + 'px Jua, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, x, ny + r * 0.08);
  }
  function drawBasket(g, list, x, base, w, fly) {
    var im = crop('basket'), h;
    if (!ready(im)) return;
    h = w * im.naturalHeight / im.naturalWidth;
    ctx.drawImage(im, x - w / 2, base - h, w, h);
    heap(list, x, base - h * 0.36, w * 0.74, 3, w * 0.36, fly && function (b, p) {   // 상자에서 바구니로 폴짝
      var k = Math.min(1, (state.t - b.at) / 0.35), e = 1 - k;
      p.x += (g.kx[b.i] - p.x) * e; p.y += (g.ktop + g.kh * 0.4 - p.y) * e - Math.sin(k * Math.PI) * g.kh * 0.9;
    });
    ctx.save(); ctx.beginPath(); ctx.rect(x - w, base - h * (1 - BASKET_LIP), w * 2, h); ctx.clip(); ctx.drawImage(im, x - w / 2, base - h, w, h); ctx.restore();
  }

  function draw() {
    var g = geom(), q = state.guest, d = null, coin = img('shop/coin100.webp'), k, e;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#eef3dc'; ctx.fillRect(0, 0, g.W, g.H);
    if (ready(g.bg)) ctx.drawImage(g.bg, g.bx, g.by, g.bw, g.bh);
    if (q) {
      if (packing() && state.hint) d = gap();
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, g.W, g.cy); ctx.clip();
      if (packing() && state.hint && !d) glow(q.x, g.cy - g.gh * 0.3, g.gh * 0.5);
      drawGuest(g, q);
      ctx.restore();
      if (q.got) {   // 받은 바구니는 손님 앞 판 위로, 갈 때 같이 감
        k = Math.min(1, (state.t - q.gotAt) / 0.4); e = 1 - (1 - k) * (1 - k);
        drawBasket(g, q.got, g.ix + (q.x + g.gh * 0.12 - g.ix) * e, g.ibase + (g.cy + g.gh * 0.05 - g.ibase) * e, g.bk + (g.gh * 0.34 - g.bk) * e);
      }
      if (packing() && Math.abs(g.gx - q.x) < 24) drawOrder(g, q);
    }
    if (window.Dani) Dani.draw(ctx, g.dx, g.dfoot, g.dh, { jump: Dani.hop(state.t - state.hopAt, g.dh * 0.1, 0.5), shake: Math.max(0, 1 - (state.t - state.shakeAt) / 0.7) });
    state.kinds.forEach(function (c, i) { if (d && d[1] > 0 && d[0] === c) glow(g.kx[i], g.kbase - g.kh * 0.6, g.kw * 0.65); });
    state.kinds.forEach(function (_, i) { drawCrate(g, i); });
    if (packing()) {
      if (d && d[1] < 0) glow(g.ix, g.ibase - g.bk * 0.4, g.bk * 0.65);
      drawBasket(g, state.bag, g.ix, g.ibase, g.bk, true);
    }
    if (state.pay.length && state.hint) glow(g.ix, g.ibase - g.coin * 0.5, g.coin * 1.6);
    if (ready(coin)) {
      state.pay.forEach(function (c) {
        var k = Math.min(1, (state.t - c.at) / 0.3);
        if (k > 0) coinAt(coin, c.x, c.y - Math.sin(k * Math.PI) * 26, g.coin / 2);
      });
      state.coins.forEach(function (c) {
        var k = (state.t - c.t) / 0.8, e = k * k;
        coinAt(coin, c.x + (g.W - 40 - c.x) * e, c.y - 40 * Math.sin(k * Math.PI) + (-10 - c.y) * e, g.coin / 2 * (1 - 0.4 * k));
      });
    }
    if (window.Dani && state.say) Dani.bubble(ctx, g.dx + g.dh * 0.1, g.dfoot - g.dh * 1.02, state.say, 1, state.t - state.sayAt, g.W);
  }
  function coinAt(im, x, y, r) {
    ctx.drawImage(im, x - r, y - r, r * 2, r * 2);
    ctx.fillStyle = '#6b5a4a'; ctx.font = Math.round(r * 0.72) + 'px Jua, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('100', x, y + r * 0.06);
  }

  function glow(x, y, r) {
    var a = 0.6 + 0.25 * Math.sin(state.t * 5), gr = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.3);
    gr.addColorStop(0, 'rgba(255, 224, 110,' + a.toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255, 224, 110, 0)');
    ctx.fillStyle = gr; ctx.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  }

  function drawGuest(g, q) {
    var p = guestPos(g, q);
    if (!ready(p.img)) return;
    var walking = q.leaving ? state.t - q.leaveAt > 0.9 : Math.abs(g.gx - q.x) > 4;
    var bob = walking ? Math.abs(Math.sin(state.t * 8)) * p.h * 0.02 : q.leaving ? Math.abs(Math.sin((state.t - q.leaveAt) * 7)) * p.h * 0.05 : 0;
    var b = q.g.box;
    ctx.drawImage(p.img, q.x - (b[0] + b[2]) / 2 * p.fw, p.foot - b[3] * p.full - bob, p.fw, p.full);
  }

  // 주문 — 줄마다 숫자와 그 개수만큼의 그림 (글도 숫자도 몰라도 세어 볼 수 있게)
  function drawOrder(g, q) {
    var b = { x: g.bub.x, y: g.bub.y, w: g.bub.w, h: g.bub.h * (q.want.length > 1 ? 1 : 0.66) }, my = b.y + b.h * 0.5, rh = (b.h - 16) / q.want.length;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (state.t - q.enterAt) / 0.8);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#e2d6c8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(b.x + 4, my - 12); ctx.lineTo(b.x - 16, my + 6); ctx.lineTo(b.x + 4, my + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRect(b.x, b.y, b.w, b.h, 22); ctx.fill(); ctx.stroke();
    ctx.fillRect(b.x - 2, my - 9, 6, 22);
    q.want.forEach(function (w, i) {
      var y = b.y + 8 + rh * (i + 0.5), nw = b.w * 0.27, room = b.w - nw - 18, per = w[1] > 3 ? Math.ceil(w[1] / 2) : w[1], rows = Math.ceil(w[1] / per);
      var s = Math.min(room / Math.max(2, per), rh * 0.92 / rows), im = crop(w[0]), h = s * 0.9, pw, j, r, c;
      ctx.fillStyle = '#5a4636'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = Math.round(Math.min(nw * 1.15, rh * 0.8)) + 'px Jua, sans-serif'; ctx.fillText(w[1], b.x + 6 + nw / 2, y + 2);
      if (!ready(im)) return;
      pw = h * im.naturalWidth / im.naturalHeight;
      if (pw > s * 0.94) { h *= s * 0.94 / pw; pw = s * 0.94; }
      for (j = 0; j < w[1]; j++) {
        r = Math.floor(j / per); c = j % per;
        ctx.drawImage(im, b.x + nw + 8 + room / 2 + (c - (Math.min(per, w[1] - r * per) - 1) / 2) * s - pw / 2, y + (r - (rows - 1) / 2) * s - h / 2, pw, h);
      }
    });
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* ---------- 누르기 ---------- */

  canvas.addEventListener('pointerdown', function (e) {
    unlock();
    var r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = geom(), q = state.guest, i, d;
    if (!state.playing || !q || q.leaving) return;
    if (q.paying) return collect(x, y);
    if (y > g.ktop - 6) for (i = 0; i < g.kx.length; i++) if (Math.abs(x - g.kx[i]) < g.kw * 0.56) return take(i);
    if (Math.abs(x - g.ix) < g.bk * 0.6 && y > g.ibase - g.bk * 1.1 && y < g.ibase + 8) {   // 바구니 — 많으면 하나 빼고, 아니면 손님을 누른 것과 같음
      d = gap();
      if (!d || d[1] > 0) return give();
      state.touchAt = state.t;
      return putBack();
    }
    if (y < g.cy + 10 && x > g.gx - g.gh * 0.45) give();   // 손님이나 말풍선
  });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function say(text, speak) { state.say = text; state.sayAt = state.t; if (speak) voice(text); }
  function voice(text) { if (text && window.TTS && TTS.supported) TTS.speak(text, 'ko-KR', { wait: false }); }
  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (window.TTS && TTS.unlock) TTS.unlock();
    if (window.SFX && SFX.unlock) SFX.unlock();
  }

  /* ---------- 단추 ---------- */

  function back() { window.location.href = Catalog.backHref('market.html'); }
  [el.backBtn, $('startHome'), $('endHome')].forEach(function (b) { if (b) b.addEventListener('click', back); });
  el.shopBtn.addEventListener('click', begin);
  el.againBtn.addEventListener('click', begin);
  window.addEventListener('pageshow', function () { if (!state.playing && el.end.hidden) showStart(); });
  window.addEventListener('pagehide', function () { if (window.TTS) TTS.cancel(); });

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; state.t += dt;
    if (state.playing) step(dt);
    draw();
  }

  showMoney();
  fit();
  document.getElementById('money').addEventListener('click', Purse.open);
  requestAnimationFrame(frame);
})();
