/* =========================================================================
 * 다니랜드 - 아이스크림 가게 (놀이, 2026-12-27 다은이 부탁)
 *
 * 붕어빵 가게와 같은 짜임(캔버스 한 장 + 아래 고르는 단추 + 하루 끝 가게 꾸리기)에 놀이 둘 — 사용자와 정한 것:
 *   · 손님 받기 — 손님이 한 명씩 와서 그림으로 주문하고, 콘 → 맛(아래부터) → 토핑을 그대로 쌓아 줍니다.
 *     ⚠️ 시간 제한이 없습니다(다은이가 아직 손이 느려서 기다리는 손님을 힘들어함) — 기다림 막대·떠나는 손님을 넣지 마세요.
 *     고를 때가 된 것만 아래에 나옵니다. 다른 것을 누르면 쌓이지 않고 맞는 단추가 반짝일 뿐입니다(벌 없음). 8초 동안 가만히 있어도 반짝.
 *     손님 여섯이 하루, 별은 한 번도 안 틀리고 만든 손님 수. 번 돈으로 새 콘·맛·토핑을 삽니다(산 것은 다음 날 첫 손님이 주문).
 *   · 마음대로 만들기 — 모든 맛·토핑을 다 쓰고 다섯 덩이까지 쌓음. 다니나 아이스크림을 누르면 위에서부터 냠냠.
 *
 * 그림은 Codex(icecream/): 배경 bg-wide·tall(아래는 빈 대리석 판), 콘·컵 b-*, 한 덩이 s-*(모두 같은 크기), 토핑 t-*.
 * 판의 뒤 끝 높이(COUNTER_V)는 배경 그림에서 잰 비율이라 그림을 바꾸면 다시 재세요. 손님은 사람 그림(people/), 동전은 shop/coin500.webp.
 * ========================================================================= */

(function () {
  var SAVE_KEY = 'daniland.icecream';
  var BEST_KEY = 'daniland.best.icecream';
  var PRICE = 500, PER_DAY = 6, FREE_MAX = 5, HINT_AFTER = 8;
  var COUNTER_V = { wide: 0.555, tall: 0.4565 };

  // buy: 처음엔 없고 이 값에 삼
  var BASES = [
    { id: 'b-cone', name: '콘' },
    { id: 'b-cup', name: '컵' },
    { id: 'b-choco', name: '초코 콘', buy: 3000 }
  ];
  var SCOOPS = [
    { id: 's-berry', name: '딸기' },
    { id: 's-choco', name: '초코' },
    { id: 's-vanilla', name: '바닐라' },
    { id: 's-mint', name: '민트', buy: 2000 },
    { id: 's-mango', name: '망고', buy: 2500 },
    { id: 's-soda', name: '소다', buy: 3000 },
    { id: 's-cookie', name: '쿠키', buy: 3500 },
    { id: 's-rainbow', name: '무지개', buy: 5000 }
  ];
  // coat: 덩이를 덮는 것 · 나머지는 위에 얹는 것
  var TOPS = [
    { id: 't-cherry', name: '체리' },
    { id: 't-sprinkle', name: '사탕 가루', coat: true },
    { id: 't-syrup', name: '초코 시럽', coat: true, buy: 2000 },
    { id: 't-wafer', name: '막대 과자', buy: 2500 },
    { id: 't-cream', name: '생크림', buy: 3000 },
    { id: 't-star', name: '별 과자', buy: 3000 },
    { id: 't-bear', name: '곰 젤리', buy: 3500 },
    { id: 't-berry', name: '통딸기', buy: 3500 }
  ];
  var GROUPS = { base: BASES, scoop: SCOOPS, top: TOPS };
  var ITEM = {};
  ['base', 'scoop', 'top'].forEach(function (k) { GROUPS[k].forEach(function (o) { o.kind = k; ITEM[o.id] = o; }); });

  // 손님 그림(people/) — 머리끝·발끝·좌우 끝은 그림 크기에 대한 비율 (붕어빵 가게와 같음)
  var GUESTS = [
    { src: 'people/happy-boy.webp',  box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-girl.webp', box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-cap.webp',  box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-band.webp', box: [0, 0, 1, 1], kid: true },
    { src: 'people/grandma-wave.png',   box: [0.158, 0.059, 0.842, 0.957] },
    { src: 'people/grandpa.webp',       box: [0.197, 0.054, 0.785, 0.970] },
    { src: 'people/mom.png',            box: [0.277, 0.059, 0.723, 0.957] }
  ];

  var canvas = document.getElementById('canvas');
  var ctx = canvas.getContext('2d');
  function $(id) { return document.getElementById(id); }
  var el = {
    stage: $('stage'), tools: $('tools'), tabs: $('tabs'), quest: $('questLabel'), moneyBox: $('money'), money: $('moneyNum'), bar: $('bar'),
    backBtn: $('backBtn'), start: $('startOverlay'), shopBtn: $('shopBtn'), freeBtn: $('freeBtn'),
    end: $('endOverlay'), endTitle: $('endTitle'), endStars: $('endStars'), buyRow: $('buyRow'), againBtn: $('againBtn')
  };

  var IMG = {};
  function img(src) {
    if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; }
    return IMG[src];
  }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function art(name) { return img('icecream/' + name + '.webp'); }
  ['bg-wide', 'bg-tall', 'stand'].concat(Object.keys(ITEM)).forEach(art);
  GUESTS.forEach(function (g) { img(g.src); });
  img('shop/coin500.webp');
  if (window.Dani) Dani.preload('dani', 'chef');

  /* ---------- 저장 ---------- */

  var shopData = load();
  function load() {
    var d = { money: 0, day: 1, own: [] };
    try {
      var v = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (v) {
        if (isFinite(v.money) && v.money >= 0) d.money = Math.floor(v.money);
        if (v.day >= 1) d.day = Math.floor(v.day);
        if (Array.isArray(v.own)) d.own = v.own.filter(function (id) { return ITEM[id] && ITEM[id].buy; });
      }
    } catch (e) { /* 무시 */ }
    return d;
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(shopData)); } catch (e) { /* 무시 */ } }

  /* ---------- 놀이 상태 ---------- */

  function blank() { return { base: null, scoops: [], tops: [], at: {} }; }
  var state = {
    act: 'shop', playing: false, group: 'base',
    made: blank(),      // { base, scoops: [id…] 아래부터, tops: [id…], at: { 자리: 놓은 때 } }
    guest: null,        // { g, order, x, leaving, enterAt, missed }
    served: 0, stars: 0, earned: 0, nextAt: 0,
    touchAt: 0, hint: false,
    coins: [], t: 0, hopAt: -9, shakeAt: -9, biteAt: -9,
    say: '', sayAt: -9, W: 0, H: 0, dpr: 1
  };
  function has(o) { return state.act === 'free' || !o.buy || shopData.own.indexOf(o.id) >= 0; }
  function open(kind) { return GROUPS[kind].filter(has); }

  function begin(act) {
    unlock();
    el.start.hidden = true; el.end.hidden = true;
    state.act = act;
    state.made = blank(); state.guest = null; state.coins = [];
    state.served = 0; state.stars = 0; state.earned = 0; state.nextAt = state.t + 0.6;
    state.hint = false; state.touchAt = state.t; state.say = '';
    el.moneyBox.style.visibility = act === 'free' ? 'hidden' : '';
    el.bar.parentNode.style.visibility = act === 'free' ? 'hidden' : '';
    el.tabs.hidden = act !== 'free';
    setQuest(act === 'free' ? '마음대로 만들어요' : '손님이 말한 대로 쌓아요');
    showMoney(); updateBar();
    setGroup('base');
    fit();
    state.playing = true;
  }

  /* ---------- 고르는 단추 ---------- */

  function setGroup(kind) {
    state.group = kind;
    el.tools.innerHTML = '';
    open(kind).forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'ic-tool';
      b.dataset.k = o.id;
      b.innerHTML = '<img src="icecream/' + o.id + '.webp" alt="" draggable="false"><span>' + o.name + '</span>';
      b.addEventListener('click', function () { unlock(); choose(o); });
      el.tools.appendChild(b);
    });
    buildTabs();
    sync();
  }
  // 세 묶음 가운데 가장 많은 것에 맞춰 높이를 잡아 둠 — 묶음이 바뀌어도 그림 칸 크기가 그대로
  function toolsHeight() {
    var n = Math.max(open('base').length, open('scoop').length, open('top').length);
    var phone = (window.innerWidth || 800) <= 600;
    var cols = phone ? 4 : 8, rows = Math.ceil(n / cols);
    return rows * (phone ? 78 : 88) + (rows - 1) * (phone ? 6 : 8);
  }
  function buildTabs() {
    if (state.act !== 'free') return;
    el.tabs.innerHTML = '';
    function add(src, name, on, fn, cls) {
      var b = document.createElement('button');
      b.className = (on ? 'on ' : '') + (cls || '');
      b.setAttribute('aria-label', name);
      b.innerHTML = '<img src="' + src + '" alt="" draggable="false">';
      b.addEventListener('click', function () { unlock(); if (window.SFX) SFX.tap(); fn(); });
      el.tabs.appendChild(b);
    }
    add('icecream/b-cone.webp', '콘', state.group === 'base', function () { setGroup('base'); });
    add('icecream/s-berry.webp', '맛', state.group === 'scoop', function () { setGroup('scoop'); });
    add('icecream/t-cherry.webp', '토핑', state.group === 'top', function () { setGroup('top'); });
    add('art/play/undo.webp', '되돌리기', false, undo, 'gap');
    add('art/play/trash.webp', '새로 만들기', false, function () { state.made = blank(); setGroup('base'); });
  }
  function sync() {
    var need = state.hint ? nextNeed() : null;
    Array.prototype.forEach.call(el.tools.children, function (b) {
      b.classList.toggle('next', b.dataset.k === need);
      b.classList.toggle('on', state.act === 'free' && (state.made.base === b.dataset.k || state.made.tops.indexOf(b.dataset.k) >= 0));
    });
  }

  function choose(o) {
    if (!state.playing) return;
    state.touchAt = state.t;
    if (state.act === 'free') return chooseFree(o);
    var q = state.guest;
    if (!q || q.leaving) return;
    var ok = o.kind === 'top' ? q.order.tops.indexOf(o.id) >= 0 && state.made.tops.indexOf(o.id) < 0 : o.id === nextNeed();
    if (!ok) {
      q.missed = true; state.hint = true; state.shakeAt = state.t;
      if (window.SFX) SFX.creak();
      sync();
      return;
    }
    state.hint = false;
    put(o);
    var need = nextNeed();
    if (!need) { el.tools.innerHTML = ''; setQuest('손님을 눌러서 주어요'); if (window.SFX) SFX.bubble(); }
    else if (ITEM[need].kind !== state.group) setGroup(ITEM[need].kind);
    else sync();
  }
  function chooseFree(o) {
    var m = state.made;
    if (o.kind === 'scoop' && m.scoops.length >= FREE_MAX) { state.shakeAt = state.t; if (window.SFX) SFX.creak(); return; }
    if (o.kind === 'top' && m.tops.indexOf(o.id) >= 0) { m.tops.splice(m.tops.indexOf(o.id), 1); if (window.SFX) SFX.tap(); sync(); return; }
    if (o.kind === 'top' && !m.scoops.length) { setGroup('scoop'); return; }
    if (o.kind === 'scoop' && !m.base) put(ITEM['b-cone']);
    put(o);
    if (o.kind === 'base' && !m.scoops.length) setGroup('scoop'); else sync();
  }
  function put(o) {
    var m = state.made;
    if (o.kind === 'base') { m.base = o.id; m.at.base = state.t; }
    else if (o.kind === 'scoop') { m.at['s' + m.scoops.length] = state.t; m.scoops.push(o.id); }
    else { m.tops.push(o.id); m.at[o.id] = state.t; }
    if (window.SFX) { if (o.kind === 'scoop') SFX.pop(); else SFX.tap(); }
  }
  function undo() {
    var m = state.made;
    if (m.tops.length) m.tops.pop();
    else if (m.scoops.length) m.scoops.pop();
    else m.base = null;
    sync();
  }
  // 냠냠 — 위에서부터 하나씩 사라짐
  function bite() {
    var m = state.made;
    if (!m.base || state.t - state.biteAt < 0.25) return;
    undo();
    state.biteAt = state.t; state.hopAt = state.t;
    if (window.SFX) SFX.pop();
    say('냠냠!', true);
    if (!m.base) setGroup('base');
  }

  // 다음에 쌓을 것 (토핑은 순서 상관없이 남은 것 중 첫째) — 없으면 다 된 것
  function nextNeed() {
    var q = state.guest, m = state.made;
    if (!q || q.leaving) return null;
    if (!m.base) return q.order.base;
    if (m.scoops.length < q.order.scoops.length) return q.order.scoops[m.scoops.length];
    for (var i = 0; i < q.order.tops.length; i++) if (m.tops.indexOf(q.order.tops[i]) < 0) return q.order.tops[i];
    return null;
  }
  function done() { return !!(state.guest && !state.guest.leaving && state.made.base && !nextNeed()); }

  /* ---------- 손님 ---------- */

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function makeOrder() {
    var day = shopData.day, late = state.served >= PER_DAY / 2;
    var maxS = Math.min(3, 1 + Math.floor(day / 2) + (late ? 1 : 0)), n = 1 + Math.floor(Math.random() * maxS);
    var o = { base: pick(open('base')).id, scoops: [], tops: [], at: {} };
    while (o.scoops.length < n) o.scoops.push(pick(open('scoop')).id);
    // 새로 산 것이 바로 나오게 — 하루 첫 손님은 가장 최근에 산 것을 꼭 넣음
    var fresh = shopData.own.length && state.served === 0 ? ITEM[shopData.own[shopData.own.length - 1]] : null;
    if (fresh && fresh.kind === 'base') o.base = fresh.id;
    if (fresh && fresh.kind === 'scoop') o.scoops[0] = fresh.id;
    if (fresh && fresh.kind === 'top') o.tops.push(fresh.id);
    var want = Math.floor(Math.random() * (day >= 3 ? 3 : 2));
    if (state.served === 1) want = Math.max(want, 1);
    // 덮는 것 하나 + 얹는 것 하나까지 — 그림에서 무엇인지 잘 보이게
    var list = open('top').slice();
    while (list.length && o.tops.length < want) {
      var t = list.splice(Math.floor(Math.random() * list.length), 1)[0];
      if (!o.tops.some(function (id) { return !!ITEM[id].coat === !!t.coat; })) o.tops.push(t.id);
    }
    return o;
  }
  function spawn() {
    var who = pick(GUESTS);
    if (state.last === who) who = GUESTS[(GUESTS.indexOf(who) + 1) % GUESTS.length];
    state.last = who;
    state.guest = { g: who, order: makeOrder(), x: state.W * 1.2, leaving: false, missed: false, enterAt: state.t };
    state.made = blank();
    state.hint = shopData.day === 1 && state.served === 0;   // 맨 처음 손님은 무엇을 누를지 보여 줌
    state.touchAt = state.t;
    setQuest('손님이 말한 대로 쌓아요');
    setGroup('base');
    readOrder();
  }
  function readOrder() {
    var o = state.guest.order;
    voice(o.scoops.concat(o.tops).map(function (id) { return ITEM[id].name; }).join(', ') + ' 주세요!');
  }
  function serve() {
    var q = state.guest;
    var pay = (q.order.scoops.length + q.order.tops.length) * PRICE;
    q.leaving = true; q.leaveAt = state.t; q.made = state.made;
    state.made = blank();
    state.served++;
    if (!q.missed) state.stars++;
    state.earned += pay; shopData.money += pay; save();
    var p = guestPos(geom(), q);
    for (var i = 0; i < pay / PRICE; i++) state.coins.push({ x: p.x + (i - 0.5) * 12, y: p.head, t: state.t + i * 0.18, n: PRICE });
    state.hopAt = state.t;
    if (window.SFX) SFX.correct();
    say('고맙습니다!', true);
    updateBar();
    state.nextAt = state.t + 2.6;
  }

  /* ---------- 진행 ---------- */

  function step(dt) {
    if (state.act === 'free') return;
    var g = geom(), q = state.guest;
    if (q && q.leaving) {
      if (state.t - q.leaveAt > 0.9) q.x += g.W * 0.4 * dt;
      if (q.x > g.W * 1.3) state.guest = null;
    } else if (q) q.x += (g.gx - q.x) * Math.min(1, dt * 3);
    if (!state.guest && state.served < PER_DAY && state.t >= state.nextAt) spawn();
    if (!state.hint && nextNeed() && state.t - state.touchAt > HINT_AFTER) { state.hint = true; sync(); }
    state.coins = state.coins.filter(function (c) {
      if (state.t - c.t > 0.8) { if (window.SFX) SFX.ping(); return false; }
      return true;
    });
    showMoney();
    if (state.served >= PER_DAY && !state.guest && !state.coins.length) endDay();
  }
  function updateBar() { el.bar.style.width = (state.served / PER_DAY * 100) + '%'; }
  function showMoney() {
    var fly = 0;
    state.coins.forEach(function (c) { fly += c.n; });
    var t = won(shopData.money - fly);
    if (el.money.textContent !== t) el.money.textContent = t;
  }
  function won(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  function setQuest(t) { if (el.quest.textContent !== t) el.quest.textContent = t; }

  /* ---------- 하루 끝 ---------- */

  function endDay() {
    if (!state.playing) return;
    state.playing = false;
    UI.saveBest(BEST_KEY, state.stars, PER_DAY);
    shopData.day++; save();
    el.endTitle.textContent = '오늘 번 돈 ' + won(state.earned);
    el.endStars.textContent = UI.starLine(state.stars, PER_DAY);
    buildBuy();
    el.end.hidden = false;
    if (window.SFX) SFX.finish();
  }
  // 살 것 — 묶음마다 아직 없는 것 가운데 가장 싼 하나씩 (한꺼번에 많이 보여 주지 않음)
  function buildBuy() {
    el.buyRow.innerHTML = '';
    var items = [];
    ['scoop', 'top', 'base'].forEach(function (k) {
      var left = GROUPS[k].filter(function (o) { return o.buy && shopData.own.indexOf(o.id) < 0; });
      if (left.length) items.push(left[0]);
    });
    el.buyRow.hidden = !items.length;
    if (!items.length) return;
    var have = document.createElement('div');
    have.className = 'bg-have';
    have.innerHTML = '<img src="shop/coin500.webp" alt="">' + won(shopData.money);
    el.buyRow.appendChild(have);
    items.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'bg-buy-btn';
      b.disabled = shopData.money < o.buy;
      b.innerHTML = '<img src="icecream/' + o.id + '.webp" alt=""><span>' + o.name + ' ' + won(o.buy) + '</span>';
      b.addEventListener('click', function () {
        if (shopData.money < o.buy) return;
        shopData.money -= o.buy; shopData.own.push(o.id); save();
        if (window.SFX) SFX.correct();
        showMoney(); buildBuy();
      });
      el.buyRow.appendChild(b);
    });
  }

  /* ---------- 자리 ---------- */

  function fit() {
    var side = !!(window.Landscape && Landscape.on());   // 눕힌 폰 — 단추가 옆에 섬
    el.tools.style.height = side ? '' : toolsHeight() + 'px';
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0);
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var under = side ? 0 : el.tools.offsetHeight + 8 + (el.tabs.hidden ? 0 : el.tabs.offsetHeight + 8);
    var wrap = document.querySelector('.wrap'), pad = wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0;
    var h = Math.round(Math.max(side ? 180 : 250, screenH - top - under - pad - 4)), w = el.stage.clientWidth;
    el.stage.style.height = h + 'px';
    w = el.stage.clientWidth;   // 높이를 줄여 세로 스크롤 막대가 사라지면 폭이 달라짐
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    state.W = w; state.H = h; state.dpr = dpr;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  // 왼쪽 앞 다니 · 가운데 만드는 아이스크림 · 판 뒤에 손님, 주문 말풍선은 손님 옆
  function geom() {
    var W = state.W, H = state.H, tall = H > W * 1.05, bg = art(tall ? 'bg-tall' : 'bg-wide');
    var iw = tall ? 1024 : 1536, ih = tall ? 1536 : 1024, cv = tall ? COUNTER_V.tall : COUNTER_V.wide;
    var s = Math.max(W / iw, H / ih), bw = iw * s, bh = ih * s;
    var by = Math.max(H - bh, Math.min(0, H * (tall ? 0.46 : 0.56) - cv * bh));
    var g = { W: W, H: H, tall: tall, bg: bg, bx: (W - bw) / 2, by: by, bw: bw, bh: bh, cy: by + cv * bh };
    if (tall) {
      g.dh = Math.min(H * 0.4, W * 0.62); g.dx = W * 0.19;
      g.ix = W * 0.62; g.ibase = H - H * 0.03; g.imax = H * 0.5;
      g.gx = W * 0.27; g.gh = Math.min(g.cy * 1.15, W * 0.72);
      g.bub = { x: W * 0.52, y: 8, w: W * 0.45, h: Math.min(g.cy * 0.9, W * 0.62) };
      g.sw = Math.min(W * 0.3, H * 0.17);
    } else {
      g.dh = Math.min(H * 0.8, W * 0.36); g.dx = Math.max(g.dh * 0.24, W * 0.12);
      g.ix = W * 0.4; g.ibase = H - H * 0.04; g.imax = H * 0.9;
      g.gx = W * 0.62; g.gh = Math.min(g.cy * 1.35, W * 0.36);
      g.bub = { x: W * 0.77, y: 8, w: W * 0.215, h: Math.min(H * 0.62, W * 0.34) };
      g.sw = Math.min(W * 0.15, H * 0.27);
    }
    if (state.act === 'free') { g.ix = W * (tall ? 0.62 : 0.52); g.imax = H * 0.93; g.sw = Math.min(W * (tall ? 0.36 : 0.2), H * 0.32); }
    g.dfoot = H + g.dh * 0.05;
    return g;
  }
  function guestPos(g, q) {
    var im = img(q.g.src), ratio = ready(im) ? im.naturalWidth / im.naturalHeight : 2 / 3, b = q.g.box;
    var h = g.gh * (q.g.kid ? 0.9 : 1), full = h / (b[3] - b[1]), foot = g.cy + h * 0.42;
    return { x: q.x, foot: foot, h: h, full: full, fw: full * ratio, head: foot - h, img: im };
  }

  /* ---------- 아이스크림 그리기 ---------- */

  // 덩이 폭을 1 로 본 크기 — 콘은 덩이의 물결 끝이 앞 테두리를 덮게 푹 얹고, 컵은 덩이를 안에 담은 뒤 컵 앞쪽을 그 위에 다시 그림
  // (2026-12-27 사용자: 컵·콘과 아이스크림이 떨어져 보임 — SIT 을 줄이면 안쪽 구멍이 보이며 다시 떠 보입니다)
  var LIFT = 0.6;
  var BASE_W = { 'b-cone': 0.84, 'b-choco': 0.93, 'b-cup': 1.2 }, SIT = { 'b-cone': 0.35, 'b-choco': 0.33, 'b-cup': 0.48 };
  var MOUTH = { x: 0.502, y: 0.192, rx: 0.434, ry: 0.161 };   // 컵 그림에서 안쪽 구멍 타원 (그림 폭·높이 비율)
  var TOP_W = { 't-cherry': 0.34, 't-bear': 0.4, 't-star': 0.44, 't-berry': 0.42, 't-cream': 0.62, 't-wafer': 0.44, 't-syrup': 0.93, 't-sprinkle': 0.74 };
  var SITS = ['t-cherry', 't-star', 't-bear', 't-berry'];
  function sizeOf(id, w) { var im = art(id); return { im: im, w: w, h: ready(im) ? w * im.naturalHeight / im.naturalWidth : w }; }
  function on(m, id) { return m.tops.indexOf(id) >= 0; }
  function heightOf(m) {   // 폭이 1 일 때 전체 높이
    var id = m.base || 'b-cone', h = sizeOf(id, BASE_W[id]).h;
    if (m.scoops.length) h += 0.97 - SIT[id] + (m.scoops.length - 1) * LIFT;
    if (SITS.some(function (s) { return on(m, s); })) h += 0.42;
    if (on(m, 't-cream')) h += 0.36;
    return h;
  }
  function drawIce(c, m, x, baseY, sw, live) {
    // 놓은 뒤 0.28초 동안 위에서 톡 떨어짐
    function drop(key) {
      if (!live || m.at[key] === undefined) return 0;
      var k = (state.t - m.at[key]) / 0.28;
      return k >= 1 ? 0 : -(1 - k) * (1 - k) * sw * 0.9;
    }
    function set(id, w, cx, bottom, key, rot) {
      var s = sizeOf(id, w * sw), y = bottom + drop(key);
      if (!ready(s.im)) return s;
      c.save(); c.translate(cx, y - s.h / 2); if (rot) c.rotate(rot);
      c.drawImage(s.im, -s.w / 2, -s.h / 2, s.w, s.h); c.restore();
      return s;
    }
    // 컵 앞쪽(구멍의 아래 곡선보다 아래)만 다시 — 덩이가 컵 안에 들어간 것처럼
    function cupFront() {
      var s = sizeOf('b-cup', BASE_W['b-cup'] * sw), l = x - s.w / 2, t = baseY - s.h;
      if (!ready(s.im)) return;
      c.save(); c.beginPath();
      c.moveTo(l - 2, t + s.h * MOUTH.y);
      c.lineTo(l + s.w * (MOUTH.x - MOUTH.rx), t + s.h * MOUTH.y);
      c.ellipse(l + s.w * MOUTH.x, t + s.h * MOUTH.y, s.w * MOUTH.rx, s.h * MOUTH.ry, 0, Math.PI, 0, true);
      c.lineTo(l + s.w + 2, t + s.h * MOUTH.y); c.lineTo(l + s.w + 2, baseY + 2); c.lineTo(l - 2, baseY + 2); c.closePath(); c.clip();
      c.drawImage(s.im, l, t, s.w, s.h); c.restore();
    }
    if (!m.base) return;
    var rim = baseY - set(m.base, BASE_W[m.base], x, baseY, 'base').h;
    var bottom = rim + SIT[m.base] * sw, n = m.scoops.length, topY = 0;
    for (var i = 0; i < n; i++) {
      var by = bottom - i * LIFT * sw;
      if (i === n - 1 && on(m, 't-wafer')) set('t-wafer', TOP_W['t-wafer'], x + sw * 0.34, by - sw * 0.52, 't-wafer', 0.05);
      topY = by - set(m.scoops[i], 1, x, by, 's' + i).h;
      if (i === 0 && m.base === 'b-cup') cupFront();
    }
    if (!n) return;
    if (on(m, 't-syrup')) set('t-syrup', TOP_W['t-syrup'], x, topY - sw * 0.02 + sizeOf('t-syrup', TOP_W['t-syrup'] * sw).h, 't-syrup');
    if (on(m, 't-sprinkle')) set('t-sprinkle', TOP_W['t-sprinkle'], x, topY + sw * 0.07 + sizeOf('t-sprinkle', TOP_W['t-sprinkle'] * sw).h, 't-sprinkle');
    var sitY = topY + sw * 0.1;
    if (on(m, 't-cream')) sitY = topY + sw * 0.17 - set('t-cream', TOP_W['t-cream'], x, topY + sw * 0.17, 't-cream').h * 0.72;
    var sit = m.tops.filter(function (id) { return SITS.indexOf(id) >= 0; });
    sit.forEach(function (id, k) {
      var off = (k - (sit.length - 1) / 2) * (sit.length > 2 ? 0.27 : 0.36);
      set(id, TOP_W[id], x + off * sw, sitY + Math.abs(off) * sw * 0.3, id, off * 0.5);
    });
  }

  /* ---------- 그리기 ---------- */

  function draw() {
    var g = geom(), q = state.guest;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#f7ece2'; ctx.fillRect(0, 0, g.W, g.H);
    if (ready(g.bg)) ctx.drawImage(g.bg, g.bx, g.by, g.bw, g.bh);

    if (q) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, g.W, g.cy); ctx.clip();
      drawGuest(g, q);
      ctx.restore();
      if (!q.leaving && Math.abs(g.gx - q.x) < 24) drawOrder(g, q);
    }

    // 만드는 아이스크림 — 콘은 받침에 꽂고 컵은 판 위에
    var m = state.made, cup = m.base === 'b-cup', sw = g.sw, H1 = heightOf(m);
    if (sw * H1 > g.imax) sw = g.imax / H1;   // 높이 쌓으면 조금 작아져서 다 보임
    var base = g.ibase, st = sizeOf('stand', sw * 0.9);
    if (done()) glow(g.ix, base - sw * H1 * 0.55, sw * 1.05);
    if (!cup && ready(st.im)) ctx.drawImage(st.im, g.ix - st.w / 2, base - st.h, st.w, st.h);
    if (cup) drawIce(ctx, m, g.ix, base - sw * 0.02, sw, true);
    else if (m.base) {
      drawIce(ctx, m, g.ix, base - st.h * 0.3, sw, true);
      // 받침 앞쪽을 다시 그려 콘 끝이 구멍에 들어간 것처럼
      if (ready(st.im)) {
        ctx.save(); ctx.beginPath(); ctx.rect(g.ix - st.w / 2, base - st.h * 0.7, st.w, st.h * 0.7); ctx.clip();
        ctx.drawImage(st.im, g.ix - st.w / 2, base - st.h, st.w, st.h); ctx.restore();
      }
    }

    if (window.Dani) {
      var shake = Math.max(0, 1 - (state.t - state.shakeAt) / 0.7);
      Dani.draw(ctx, g.dx, g.dfoot, g.dh, { wear: 'chef', jump: Dani.hop(state.t - state.hopAt, g.dh * 0.1, 0.5), shake: shake });
      if (state.say) Dani.bubble(ctx, g.dx + g.dh * 0.1, g.dfoot - g.dh * 1.02, state.say, 1, state.t - state.sayAt, g.W);
    }

    var coin = img('shop/coin500.webp');
    state.coins.forEach(function (c) {
      var k = (state.t - c.t) / 0.8;
      if (k < 0 || !ready(coin)) return;
      var e = k * k, r = 18 - 6 * k;
      ctx.drawImage(coin, c.x + (g.W - 40 - c.x) * e - r, c.y - 40 * Math.sin(k * Math.PI) + (-10 - c.y) * e - r, r * 2, r * 2);
    });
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
    if (q.made) { var H1 = heightOf(q.made), sw = Math.min(p.h * 0.17, p.h * 0.42 / H1); drawIce(ctx, q.made, q.x + p.h * 0.17, g.cy - bob - 2, sw); }
  }

  // 주문 — 다 만든 모습 그대로 크게
  function drawOrder(g, q) {
    var b = g.bub, H1 = heightOf(q.order), my = b.y + b.h * 0.5;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (state.t - q.enterAt) / 0.8);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = done() ? '#7cc49a' : '#e2d6c8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(b.x + 4, my - 12); ctx.lineTo(b.x - 16, my + 6); ctx.lineTo(b.x + 4, my + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRect(b.x, b.y, b.w, b.h, 22); ctx.fill(); ctx.stroke();
    ctx.fillRect(b.x - 2, my - 9, 6, 22);
    var sw = Math.min((b.h - 24) / H1, b.w * 0.62), top = b.y + (b.h - sw * H1) / 2;
    drawIce(ctx, q.order, b.x + b.w / 2, top + sw * H1, sw);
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
    if (!state.playing) return;
    var r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = geom();
    if (state.act === 'free') {
      if (Math.abs(x - g.ix) < g.sw * 0.8 || Math.abs(x - g.dx) < g.dh * 0.3) bite();
      return;
    }
    var q = state.guest;
    if (!q || q.leaving) return;
    var onGuest = y < g.cy + 10 && x > g.gx - g.gh * 0.45;
    // 다 됐으면 손님·말풍선·아이스크림 어디를 눌러도 건넴, 아직이면 손님을 눌러 다시 듣기
    if (done()) { if (onGuest || Math.abs(x - g.ix) < g.sw) serve(); }
    else if (onGuest) { state.touchAt = state.t; readOrder(); }
  });

  function say(text, speak) { state.say = text; state.sayAt = state.t; if (speak) voice(text); }
  function voice(text) { if (window.TTS && TTS.supported) TTS.speak(text, 'ko-KR', { wait: false }); }
  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (window.TTS && TTS.unlock) TTS.unlock();
    if (window.SFX && SFX.unlock) SFX.unlock();
  }

  /* ---------- 단추 ---------- */

  function back() { window.location.href = Catalog.backHref('icecream.html'); }
  [el.backBtn, $('startHome'), $('endHome')].forEach(function (b) { if (b) b.addEventListener('click', back); });
  el.shopBtn.addEventListener('click', function () { begin('shop'); });
  el.freeBtn.addEventListener('click', function () { begin('free'); });
  el.againBtn.addEventListener('click', function () { begin('shop'); });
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
  setGroup('base');
  fit();
  requestAnimationFrame(frame);
})();
