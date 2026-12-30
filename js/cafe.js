/* =========================================================================
 * 다니랜드 - 다니의 카페 (놀이, 2026-12-29 다은이: 카페에서는 음료 만들기 · 케이크 가게는 따로 만들 것)
 *
 * 아이스크림 가게와 같은 짜임(캔버스 한 장 + 아래 고르는 단추 + 하루 끝 가게 꾸리기)에 놀이 둘:
 *   · 손님 받기 — 컵 → 얼음 톡톡 → 음료를 꾹 눌러 따르기 → 위에 올리기 → 빨대. 하루 여섯 명, 번 돈으로 새 음료.
 *     ⚠️ 시간 제한이 없습니다(다은이가 손이 느림) — 기다림 막대·떠나는 손님을 넣지 마세요. 따르기는 선까지 차면 저절로 멈춥니다(넘치지 않음).
 *     손님은 음료마다 어울리는 컵·얼음·토핑만 주문합니다(DRINKS). 다른 것을 누르면 맞는 단추가 반짝일 뿐입니다(벌 없음).
 *   · 마음대로 만들기 — 음료를 섞으면 색도 섞임(colorOf). 다니나 컵을 누르면 위에 올린 것부터 냠냠, 그다음 쭉 마심.
 * 마을(village.js)에 이웃이 셋이 되면 카페 건물이 생기고, 그때부터 놀이 목록에도 카드가 보입니다(data.js 의 town: 'cafe').
 *
 * 한 잔 m = { cup, ice: 개수, mix: { 음료 id: 양 }, level: 0~1(선까지), tops: [], straw, at: { 자리: 놓은 때 } }
 * 그림은 Codex(cafe/): 배경 bg-wide·tall, 컵 c-*(속이 흰 불투명 유리 — 음료를 칠한 뒤 컵을 곱하기로 다시 얹어 유리 명암을 살림),
 * 주전자 d-*(주둥이가 왼쪽 위), 토핑 t-*. 컵 속 모양 CUP_IN·주둥이 SPOUT·판 높이 COUNTER_V 는 그림에서 잰 비율이라 그림을 바꾸면 다시 재세요.
 * ========================================================================= */

(function () {
  var SAVE_KEY = 'daniland.cafe';
  var BEST_KEY = 'daniland.best.cafe';
  var PRICE = 100, DRINK_PAY = 2, PER_DAY = 6, ICE_MAX = 4, HINT_AFTER = 8, POUR = 0.42;   // POUR: 1초에 차는 몫
  var COUNTER_V = { wide: 0.557, tall: 0.4565 };

  var CUPS = [{ id: 'c-tall', name: '긴 컵' }, { id: 'c-round', name: '둥근 컵' }, { id: 'c-mug', name: '손잡이 컵' }];
  var ICE = [{ id: 'ice', name: '얼음', pic: 'bucket' }];
  // 손님은 진짜 카페에서 볼 법한 것만 주문함 (2026-12-29 사용자: 수박 주스에 생크림은 이상함) — 음료마다 어울리는 것을 적음.
  // c: 음료 색 · cups: 담는 컵 · ice: [적게, 많이] · tops: 어울리는 토핑 · hot: 따뜻한 것(손잡이 컵, 얼음·빨대 없음 — 'both' 는 반반)
  // adult: 어른 손님만 주문 · buy: 처음엔 없고 이 값에 삼. 마음대로 만들기에서는 무엇이든 섞고 올릴 수 있음
  var ANY = ['c-tall', 'c-round'];
  var DRINKS = [
    { id: 'd-coffee', name: '커피', c: [96, 56, 38], cups: ANY, ice: [2, 3], tops: ['t-cream'], hot: 'both', adult: true },
    { id: 'd-berry', name: '딸기 우유', c: [250, 172, 190], cups: ANY, ice: [0, 2], tops: ['t-cream', 't-cherry'] },
    { id: 'd-choco', name: '초코 우유', c: [186, 128, 98], cups: ANY, ice: [0, 2], tops: ['t-cream', 't-marsh'] },
    { id: 'd-orange', name: '오렌지 주스', c: [255, 164, 32], cups: ANY, ice: [1, 3], tops: ['t-slice'] },
    { id: 'd-lemon', name: '레모네이드', c: [253, 230, 124], cups: ANY, ice: [2, 3], tops: ['t-lemon'] },
    { id: 'd-latte', name: '카페라떼', c: [196, 148, 112], cups: ANY, ice: [2, 3], tops: ['t-cream'], hot: 'both', adult: true, buy: 500 },
    { id: 'd-cocoa', name: '코코아', c: [138, 82, 58], tops: ['t-cream', 't-marsh'], hot: true, buy: 600 },
    { id: 'd-melon', name: '수박 주스', c: [240, 82, 76], cups: ANY, ice: [1, 3], tops: [], buy: 700 },
    { id: 'd-soda', name: '소다', c: [84, 186, 246], cups: ANY, ice: [2, 3], tops: ['t-cherry', 't-lemon'], buy: 800 },
    { id: 'd-boba', name: '버블티', c: [226, 186, 150], cups: ['c-tall'], ice: [1, 2], tops: [], buy: 1000 }
  ];
  var TOPS = [
    { id: 't-cream', name: '생크림' },
    { id: 't-cherry', name: '체리' },
    { id: 't-slice', name: '오렌지 조각' },
    { id: 't-lemon', name: '레몬 조각' },
    { id: 't-marsh', name: '마시멜로' }
  ];
  var STRAW = [{ id: 'straw', name: '빨대' }];
  var GROUPS = { cup: CUPS, ice: ICE, drink: DRINKS, top: TOPS, straw: STRAW };
  var QUEST = { cup: '컵을 골라요', ice: '얼음을 넣어요', drink: '꾹 눌러 따라요', top: '위에 올려요', straw: '빨대를 꽂아요' };
  var COUNT = ['', '한', '두', '세'];
  var ITEM = {};
  Object.keys(GROUPS).forEach(function (k) { GROUPS[k].forEach(function (o) { o.kind = k; ITEM[o.id] = o; }); });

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
  function art(n) { return img('cafe/' + n + '.webp'); }
  ['bg-wide', 'bg-tall', 'bucket', 'pearl'].concat(Object.keys(ITEM)).forEach(art);
  GUESTS.forEach(function (g) { img(g.src); });
  img('shop/coin100.webp');
  if (window.Dani) Dani.preload('dani', 'chef');

  /* ---------- 저장 ---------- */

  var shopData = load();
  function load() {
    var d = Purse.bind({ day: 1, own: [] });   // money 는 지갑(js/purse.js)
    try {
      var v = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (v) {
        if (v.day >= 1) d.day = Math.floor(v.day);
        if (Array.isArray(v.own)) d.own = v.own.filter(function (id) { return ITEM[id] && ITEM[id].buy; });
      }
    } catch (e) { /* 무시 */ }
    return d;
  }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(shopData)); } catch (e) { /* 무시 */ } }

  /* ---------- 놀이 상태 ---------- */

  function blank() { return { cup: null, ice: 0, mix: {}, level: 0, tops: [], straw: false, at: {} }; }
  var state = {
    act: 'shop', playing: false, group: 'cup',
    made: blank(),
    pour: null, tilt: 0, jug: null, glugAt: 0,   // pour: 따르고 있는 음료 id · tilt: 주전자가 기운 정도 0~1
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
    state.made = blank(); state.guest = null; state.coins = []; stopPour();
    state.served = 0; state.shownNew = false; state.stars = 0; state.earned = 0; state.nextAt = state.t + 0.6;
    state.hint = false; state.touchAt = state.t; state.say = '';
    el.moneyBox.style.visibility = act === 'free' ? 'hidden' : '';
    el.bar.parentNode.style.visibility = act === 'free' ? 'hidden' : '';
    el.tabs.hidden = act !== 'free';
    showMoney(); updateBar();
    setGroup('cup');
    fit();
    state.playing = true;
  }

  /* ---------- 고르는 단추 ---------- */

  function setGroup(kind) {
    state.group = kind;
    el.tools.innerHTML = '';
    open(kind).forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'ic-tool cf-tool';
      b.dataset.k = o.id;
      b.innerHTML = '<img src="cafe/' + (o.pic || o.id) + '.webp" alt="" draggable="false"><span>' + o.name + '</span>';
      if (kind === 'drink') {   // 꾹 누르는 동안 따름
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); unlock(); pourStart(o); });
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        b.addEventListener('keydown', function (e) { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) pourStart(o); });
      } else b.addEventListener('click', function () { unlock(); choose(o); });
      el.tools.appendChild(b);
    });
    setQuest(state.act === 'free' ? '마음대로 만들어요' : QUEST[kind]);
    buildTabs();
    sync();
  }
  // 가장 많은 묶음(음료)에 맞춰 높이를 잡아 둠 — 묶음이 바뀌어도 그림 칸 크기가 그대로
  function toolsHeight() {
    var n = Math.max(open('drink').length, TOPS.length), phone = (window.innerWidth || 800) <= 600;
    var cols = phone ? 5 : 8, rows = Math.ceil(n / cols);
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
    [['cup', 'c-tall', '컵'], ['ice', 'ice', '얼음'], ['drink', 'd-berry', '음료'], ['top', 't-cherry', '토핑'], ['straw', 'straw', '빨대']].forEach(function (a) {
      add('cafe/' + a[1] + '.webp', a[2], state.group === a[0], function () { setGroup(a[0]); });
    });
    add('art/play/trash.webp', '새로 만들기', false, function () { state.made = blank(); setGroup('cup'); }, 'gap');
  }
  function sync() {
    var need = state.hint ? nextNeed() : null, m = state.made;
    Array.prototype.forEach.call(el.tools.children, function (b) {
      var k = b.dataset.k;
      b.classList.toggle('next', k === need);
      b.classList.toggle('on', state.act === 'free' && (m.cup === k || m.tops.indexOf(k) >= 0 || k === 'straw' && m.straw));
    });
  }

  function wrong() {
    state.guest.missed = true; state.hint = true; state.shakeAt = state.t;
    if (window.SFX) SFX.creak();
    sync();
  }
  function choose(o) {
    if (!state.playing) return;
    state.touchAt = state.t;
    if (state.act === 'free') return chooseFree(o);
    var q = state.guest, m = state.made;
    if (!q || q.leaving) return;
    if (!(o.kind === 'top' ? q.order.tops.indexOf(o.id) >= 0 && m.tops.indexOf(o.id) < 0 : o.id === nextNeed())) return wrong();
    state.hint = false;
    put(o);
    advance();
  }
  function advance() {
    var need = nextNeed();
    if (!need) { el.tools.innerHTML = ''; setQuest('손님을 눌러서 주어요'); if (window.SFX) SFX.bubble(); }
    else if (ITEM[need].kind !== state.group) setGroup(ITEM[need].kind);
    else sync();
  }
  function chooseFree(o) {
    var m = state.made;
    if (o.kind !== 'cup' && !m.cup) put(CUPS[0]);
    if (o.kind === 'top' && m.tops.indexOf(o.id) >= 0) { m.tops.splice(m.tops.indexOf(o.id), 1); if (window.SFX) SFX.tap(); return sync(); }
    if (o.kind === 'straw' && m.straw) { m.straw = false; if (window.SFX) SFX.tap(); return sync(); }
    if (o.kind === 'ice' && m.ice >= ICE_MAX) { state.shakeAt = state.t; if (window.SFX) SFX.creak(); return; }
    put(o);
    if (o.kind === 'cup' && !m.ice && !m.level) setGroup('ice'); else sync();
  }
  function put(o) {
    var m = state.made;
    if (o.kind === 'cup') { m.cup = o.id; m.at.cup = state.t; }
    else if (o.kind === 'ice') { m.at['i' + m.ice] = state.t; m.ice++; }
    else if (o.kind === 'straw') { m.straw = true; m.at.straw = state.t; }
    else { m.tops.push(o.id); m.at[o.id] = state.t; }
    if (window.SFX) { if (o.kind === 'ice') SFX.ping(); else SFX.tap(); }
  }

  /* ---------- 따르기 — 꾹 누르는 동안, 선까지 차면 저절로 멈춤 ---------- */

  function pourStart(o) {
    if (!state.playing) return;
    state.touchAt = state.t;
    var m = state.made, q = state.guest;
    if (state.act === 'shop') {
      if (!q || q.leaving) return;
      if (o.id !== nextNeed()) return wrong();
      state.hint = false; sync();
    } else {
      if (!m.cup) put(CUPS[0]);
      if (m.level >= 1) { state.shakeAt = state.t; if (window.SFX) SFX.creak(); return; }
    }
    state.pour = o.id; state.jug = o.id; state.glugAt = 0;
  }
  function stopPour() { state.pour = null; }
  ['pointerup', 'pointercancel', 'keyup'].forEach(function (n) { document.addEventListener(n, stopPour); });
  window.addEventListener('blur', stopPour);
  function pouring(dt) {
    state.tilt = Math.max(0, Math.min(1, state.tilt + (state.pour ? dt * 5 : -dt * 5)));
    if (!state.pour) return;
    state.touchAt = state.t;
    if (state.tilt < 1) return;
    var m = state.made, add = Math.min(1 - m.level, POUR * dt);
    m.level += add; m.mix[state.pour] = (m.mix[state.pour] || 0) + add;
    if (state.t > state.glugAt) { state.glugAt = state.t + 0.17; if (window.SFX) SFX.glug(m.level); }
    if (m.level > 0.999) {
      m.level = 1; stopPour();
      if (window.SFX) SFX.bubble();
      if (state.act === 'shop') advance();
    }
  }

  // 냠냠 · 쭉 — 위에 올린 것부터 하나씩, 그다음 조금씩 마심
  function bite() {
    var m = state.made, to, k;
    if (!m.cup || state.t - state.biteAt < 0.25 || !(m.tops.length || m.level || m.ice)) return;
    state.biteAt = state.t; state.hopAt = state.t;
    if (m.tops.length) { m.tops.pop(); if (window.SFX) SFX.pop(); say('냠냠!', true); }
    else if (m.level) {
      to = m.level - 0.34;
      if (to < 0.05) to = 0;
      for (k in m.mix) m.mix[k] *= to / m.level;
      m.drink = { from: m.level, at: state.t, col: colorOf(m) }; m.level = to;
      if (!to) m.mix = {};
      if (window.SFX) SFX.glug(1 - to);
      say('쭉!', true);
    } else { state.made = blank(); return setGroup('cup'); }
    sync();
  }

  // 다음에 할 것 (토핑은 순서 상관없이 남은 것 중 첫째) — 없으면 다 된 것
  function nextNeed() {
    var q = state.guest, m = state.made, o;
    if (!q || q.leaving) return null;
    o = q.order;
    if (!m.cup) return o.cup;
    if (m.ice < o.ice) return 'ice';
    if (m.level < 1) return o.drink;
    for (var i = 0; i < o.tops.length; i++) if (m.tops.indexOf(o.tops[i]) < 0) return o.tops[i];
    return o.straw && !m.straw ? 'straw' : null;
  }
  function done() { return !!(state.guest && !state.guest.leaving && state.made.cup && !nextNeed()); }

  /* ---------- 손님 ---------- */

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function makeOrder(who) {
    var day = shopData.day, o = blank(), want, list, d, hot;
    var can = open('drink').filter(function (x) { return !(x.adult && who.kid); }), rest = can.filter(function (x) { return x.id !== state.lastDrink; });
    var fresh = shopData.own.length && !state.shownNew ? ITEM[shopData.own[shopData.own.length - 1]] : null;   // 새로 산 것은 그날 첫 번째로 마실 만한 손님이 주문
    d = fresh && can.indexOf(fresh) >= 0 ? fresh : pick(rest);
    if (d === fresh) state.shownNew = true;
    state.lastDrink = d.id;
    hot = d.hot === true || d.hot === 'both' && Math.random() < 0.5;
    o.drink = d.id; o.mix[d.id] = 1; o.level = 1; o.hot = hot;
    o.cup = hot ? 'c-mug' : pick(d.cups);
    o.ice = hot ? 0 : d.ice[0] + Math.floor(Math.random() * (d.ice[1] - d.ice[0] + 1));
    o.straw = !hot;
    list = d.tops.slice();
    want = Math.min(list.length, Math.floor(Math.random() * (day >= 3 ? 3 : 2)));
    if (state.served < 2) want = Math.min(list.length, Math.max(want, 1));
    while (o.tops.length < want) o.tops.push(list.splice(Math.floor(Math.random() * list.length), 1)[0]);
    return o;
  }
  function spawn() {
    var who = pick(GUESTS);
    if (state.last === who) who = GUESTS[(GUESTS.indexOf(who) + 1) % GUESTS.length];
    state.last = who;
    state.guest = { g: who, order: makeOrder(who), x: state.W * 1.2, leaving: false, missed: false, enterAt: state.t };
    state.made = blank();
    state.hint = shopData.day === 1 && state.served === 0;   // 맨 처음 손님은 무엇을 누를지 보여 줌
    state.touchAt = state.t;
    setGroup('cup');
    readOrder();
  }
  function readOrder() {
    var o = state.guest.order, a = [(ITEM[o.drink].hot === 'both' ? (o.hot ? '따뜻한 ' : '아이스 ') : '') + ITEM[o.drink].name];
    if (o.ice) a.push('얼음 ' + COUNT[o.ice] + ' 개');
    voice(a.concat(o.tops.map(function (id) { return ITEM[id].name; })).join(', ') + ' 주세요!');
  }
  function serve() {
    var q = state.guest, n = DRINK_PAY + q.order.tops.length, pay = n * PRICE;
    q.leaving = true; q.leaveAt = state.t; q.made = state.made;
    state.made = blank();
    state.served++;
    if (!q.missed) state.stars++;
    state.earned += pay; shopData.money += pay; save();
    var p = guestPos(geom(), q);
    for (var i = 0; i < n; i++) state.coins.push({ x: p.x + (i - 0.5) * 12, y: p.head, t: state.t + i * 0.18, n: PRICE });
    state.hopAt = state.t;
    if (window.SFX) SFX.correct();
    say('고맙습니다!', true);
    updateBar();
    state.nextAt = state.t + 2.6;
  }

  /* ---------- 진행 ---------- */

  function step(dt) {
    pouring(dt);
    if (state.act === 'free') return;
    var g = geom(), q = state.guest;
    if (q && q.leaving) {
      if (state.t - q.leaveAt > 0.9) q.x += g.W * 0.4 * dt;
      if (q.x > g.W * 1.3) state.guest = null;
    } else if (q) q.x += (g.gx - q.x) * Math.min(1, dt * 3);
    if (!state.guest && state.served < PER_DAY && state.t >= state.nextAt) spawn();
    if (!state.hint && !state.pour && nextNeed() && state.t - state.touchAt > HINT_AFTER) { state.hint = true; sync(); }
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
    shopData.day++; save(); Purse.dayDone();
    el.endTitle.textContent = '오늘 번 돈 ' + won(state.earned);
    el.endStars.textContent = UI.starLine(state.stars, PER_DAY);
    buildBuy();
    el.end.hidden = false;
    if (window.SFX) SFX.finish();
  }
  // 살 것 — 아직 없는 음료 가운데 싼 것부터 둘
  function buildBuy() {
    el.buyRow.innerHTML = '';
    var items = DRINKS.filter(function (o) { return o.buy && shopData.own.indexOf(o.id) < 0; }).slice(0, 2);
    el.buyRow.hidden = !items.length;
    if (!items.length) return;
    var have = document.createElement('div');
    have.className = 'bg-have';
    have.innerHTML = '<img src="village/wallet.webp" alt="">' + won(shopData.money);
    el.buyRow.appendChild(have);
    items.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'bg-buy-btn';
      b.disabled = shopData.money < o.buy;
      b.innerHTML = '<img src="cafe/' + o.id + '.webp" alt=""><span>' + o.name + ' ' + won(o.buy) + '</span>';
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

  // 왼쪽 앞 다니 · 가운데 만드는 음료 · 판 뒤에 손님, 주문 말풍선은 손님 옆. ch: 컵 높이
  function geom() {
    var W = state.W, H = state.H, tall = H > W * 1.05, bg = art(tall ? 'bg-tall' : 'bg-wide');
    var iw = tall ? 1024 : 1536, ih = tall ? 1536 : 1024, cv = tall ? COUNTER_V.tall : COUNTER_V.wide;
    var s = Math.max(W / iw, H / ih), bw = iw * s, bh = ih * s;
    var by = Math.max(H - bh, Math.min(0, H * (tall ? 0.46 : 0.56) - cv * bh));
    var g = { W: W, H: H, tall: tall, bg: bg, bx: (W - bw) / 2, by: by, bw: bw, bh: bh, cy: by + cv * bh };
    if (tall) {
      g.dh = Math.min(H * 0.4, W * 0.62); g.dx = W * 0.19;
      g.ix = W * 0.62; g.ibase = H - H * 0.03; g.ch = Math.min(H * 0.32, W * 0.5);
      g.gx = W * 0.27; g.gh = Math.min(g.cy * 1.15, W * 0.72);
      g.bub = { x: W * 0.52, y: 8, w: W * 0.45, h: Math.min(g.cy * 0.95, W * 0.62) };
    } else {
      g.dh = Math.min(H * 0.8, W * 0.36); g.dx = Math.max(g.dh * 0.24, W * 0.12);
      g.ix = W * 0.4; g.ibase = H - H * 0.04; g.ch = Math.min(H * 0.48, W * 0.24);
      g.gx = W * 0.62; g.gh = Math.min(g.cy * 1.35, W * 0.36);
      g.bub = { x: W * 0.77, y: 8, w: W * 0.215, h: Math.min(H * 0.72, W * 0.36) };
    }
    if (state.act === 'free') { g.ix = W * (tall ? 0.62 : 0.5); g.ch = Math.min(H * (tall ? 0.46 : 0.54), W * 0.56); }
    g.dfoot = H + g.dh * 0.05;
    return g;
  }
  function guestPos(g, q) {
    var im = img(q.g.src), ratio = ready(im) ? im.naturalWidth / im.naturalHeight : 2 / 3, b = q.g.box;
    var h = g.gh * (q.g.kid ? 0.9 : 1), full = h / (b[3] - b[1]), foot = g.cy + h * 0.42;
    return { x: q.x, foot: foot, h: h, full: full, fw: full * ratio, head: foot - h, img: im };
  }

  /* ---------- 음료 그리기 ---------- */

  // 컵 속 — 그림 폭·높이 비율. rim: 위 타원 가운데 높이, ry: 그 세로 반지름, line: 다 찬 높이, box: [높이, 왼쪽, 오른쪽] 위에서 바닥까지
  var CUP_IN = {
    'c-tall':  { rim: 0.075, ry: 0.045, line: 0.25, box: [[0.075, 0.045, 0.955], [0.88, 0.2, 0.805]] },
    'c-round': { rim: 0.09, ry: 0.05, line: 0.26, box: [[0.09, 0.035, 0.97], [0.7, 0.075, 0.925], [0.8, 0.105, 0.895], [0.87, 0.15, 0.855]] },
    'c-mug':   { rim: 0.09, ry: 0.05, line: 0.26, box: [[0.09, 0.025, 0.72], [0.88, 0.045, 0.7]] }
  };
  var SPOUT = { x: 0.07, y: 0.03 };

  function colorOf(m) {   // 물감처럼 섞임 — 색마다 양만큼 곱한 평균
    var sum = 0, r = [0, 0, 0], k, i;
    for (k in m.mix) { sum += m.mix[k]; for (i = 0; i < 3; i++) r[i] += Math.log(ITEM[k].c[i]) * m.mix[k]; }
    return sum ? r.map(function (v) { return Math.round(Math.exp(v / sum)); }) : m.drink ? m.drink.col : [255, 255, 255];
  }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function share(m, id) { return m.level && m.mix[id] ? m.mix[id] / m.level : 0; }

  // 위에 올린 것까지의 높이 (컵 높이 1)
  function heightOf(m) {
    function on(id) { return m.tops.indexOf(id) >= 0; }
    var wide = m.cup === 'c-tall' ? 0.75 : 1;
    return 1 + Math.max(0.02, m.straw ? (on('t-cream') ? 0.3 + 0.34 * wide : 0.32) : 0, on('t-slice') || on('t-lemon') ? 0.2 : 0, on('t-cream') ? 0.32 * wide : 0, on('t-cherry') ? (on('t-cream') ? 0.62 : 0.16) * wide : 0, on('t-marsh') && on('t-cream') ? 0.45 * wide : 0);
  }

  // x 는 컵 몸통 가운데(손잡이 빼고), t: 지금 시각 (없으면 움직임 없이)
  function drawDrink(c, m, x, baseY, ch, t) {
    if (!m.cup) return null;
    var im = art(m.cup), I = CUP_IN[m.cup], B = I.box, last = B[B.length - 1], i;
    if (!ready(im)) return null;
    function drop(key) {
      if (t == null || m.at[key] === undefined) return 0;
      var k = (t - m.at[key]) / 0.28;
      return k >= 1 ? 0 : -(1 - k) * (1 - k) * ch * 0.6;
    }
    var cw = ch * im.naturalWidth / im.naturalHeight;
    var L = x - (B[0][1] + B[0][2]) / 2 * cw, T = baseY - ch + drop('cup');
    function side(y, s) {   // 높이 y(비율)에서 속의 왼쪽(1)·오른쪽(2) x
      for (var n = 1; n < B.length; n++) {
        var a = B[n - 1], b = B[n];
        if (y <= b[0] || n === B.length - 1) return L + cw * (a[s] + (b[s] - a[s]) * Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))));
      }
    }
    var floorY = T + last[0] * ch, lv = m.level;
    if (m.drink && t != null && t - m.drink.at < 0.4) lv = m.drink.from + (lv - m.drink.from) * (t - m.drink.at) / 0.4;
    var sy = last[0] + (I.line - last[0]) * lv, Y = T + sy * ch, l = side(sy, 1), r = side(sy, 2), w = r - l;
    var rimW = side(0, 2) - side(0, 1), ry = I.ry * ch * w / rimW, col = colorOf(m);
    function inside() {   // 컵 속으로 자르기 (위는 열려 있음)
      c.beginPath(); c.moveTo(side(0, 1), T - ch);
      B.forEach(function (p) { c.lineTo(L + p[1] * cw, T + p[0] * ch); });
      c.quadraticCurveTo(x, floorY + I.ry * 2 * ch, L + last[2] * cw, floorY);
      for (var n = B.length - 1; n >= 0; n--) c.lineTo(L + B[n][2] * cw, T + B[n][0] * ch);
      c.lineTo(side(0, 2), T - ch); c.closePath(); c.clip();
    }
    function pic(id, px, py, pw, rot, key, up) {   // up: 아래 끝을 py 에 맞춤 · 그린 높이를 돌려줌
      var g = art(id); if (!ready(g)) return 0;
      var ph = pw * g.naturalHeight / g.naturalWidth;
      c.save(); c.translate(px, py + drop(key) - (up ? ph / 2 : 0)); if (rot) c.rotate(rot); c.drawImage(g, -pw / 2, -ph / 2, pw, ph); c.restore();
      return ph;
    }

    c.drawImage(im, L, T, cw, ch);
    c.save(); inside();
    if (lv > 0.002) {
      c.fillStyle = rgba(col, 1); c.beginPath(); c.ellipse(x, Y, w / 2, ry, 0, 0, 7); c.fill();
      c.fillRect(L - 2, Y, cw + 4, ch);
    }
    c.restore();
    if (m.straw) {   // 바닥에서 오른쪽으로 기대어
      var si = art('straw'), sh = ch * (m.tops.indexOf('t-cream') >= 0 ? 1.18 + 0.5 * Math.min(1, w / ch / 0.8) : 1.18), sw = ready(si) ? sh * si.naturalWidth / si.naturalHeight : 0;
      c.save(); c.translate(x - w * 0.08, floorY + drop('straw')); c.rotate(m.tops.indexOf('t-cream') >= 0 ? 0.26 : 0.2); if (sw) c.drawImage(si, -sw / 2, -sh, sw, sh); c.restore();
    }
    c.save(); inside();
    // 얼음 — 음료가 없으면 바닥에 쌓이고, 차오르면 떠오름
    var is = Math.min(rimW * 0.38, ch * 0.25);
    for (i = 0; i < m.ice; i++) {
      var row = i >> 1, bx = x + (i % 2 ? 1 : -1) * is * 0.52 + (row ? is * 0.14 : 0);
      var rest = floorY - is * (0.36 + row * 0.8), fl = Y + is * (0.08 + row * 0.62) + (t != null ? Math.sin(t * 2 + i * 2) * is * 0.05 : 0);
      pic('ice', bx, lv > 0.02 ? Math.min(rest, fl) : rest, is, (i % 2 ? 0.16 : -0.14) + row * 0.2, 'i' + i);
    }
    if (lv > 0.002) {   // 음료 앞쪽 — 잠긴 얼음과 빨대가 비쳐 보임
      var gr = c.createLinearGradient(0, Y, 0, T + ch);
      gr.addColorStop(0, rgba(col, 0.62)); gr.addColorStop(1, rgba(col, 0.86));
      c.fillStyle = gr; c.beginPath(); c.moveTo(L - 2, Y); c.lineTo(l, Y); c.ellipse(x, Y, w / 2, ry, 0, Math.PI, 0, true);
      c.lineTo(L + cw + 2, Y); c.lineTo(L + cw + 2, T + ch * 1.1); c.lineTo(L - 2, T + ch * 1.1); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = Math.max(1, ch * 0.008); c.beginPath(); c.ellipse(x, Y, Math.max(1, w / 2 - 1), ry, 0, 0.15, Math.PI - 0.15); c.stroke();
      if (share(m, 'd-soda') > 0.25) for (i = 0; i < 9; i++) {
        var up = ((t || 0) * 0.35 + i * 0.37) % 1;
        c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(x + Math.sin(i * 2.4) * w * 0.36, floorY - (floorY - Y) * up, ch * (0.008 + i % 3 * 0.004), 0, 7); c.fill();
      }
      if (share(m, 'd-boba') > 0.1) [-0.3, 0, 0.3].forEach(function (d) { pic('pearl', x + d * w * 0.72, floorY + I.ry * ch * (d ? 0.3 : 0.7), w * 0.3, 0, '', true); });
    }
    c.restore();

    // 유리 — 앞 테두리 아래쪽만 곱하기로 다시 얹음
    c.save();
    c.beginPath(); c.moveTo(L - 2, T + I.rim * ch); c.lineTo(side(0, 1), T + I.rim * ch);
    c.ellipse(x, T + I.rim * ch, rimW / 2, I.ry * ch, 0, Math.PI, 0, true);
    c.lineTo(L + cw + 2, T + I.rim * ch); c.lineTo(L + cw + 2, T + ch + 2); c.lineTo(L - 2, T + ch + 2); c.closePath(); c.clip();
    c.globalCompositeOperation = 'multiply'; c.drawImage(im, L, T, cw, ch);
    c.restore();
    c.save(); c.globalAlpha *= 0.4; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = rimW * 0.055;
    c.beginPath(); c.moveTo(side(0.27, 1) + rimW * 0.11, T + ch * 0.27); c.lineTo(side(0.6, 1) + rimW * 0.11, T + ch * 0.6); c.stroke(); c.restore();

    // 위에 올린 것 — 과일 조각은 컵 테두리에, 나머지는 음료나 생크림 위에
    function on(id) { return m.tops.indexOf(id) >= 0; }
    var top = Y + ry * 0.4, cherry = on('t-cherry'), marsh = on('t-marsh');
    if (on('t-cream')) top -= pic('t-cream', x, Y + ry, w * 1.02, 0, 't-cream', true) * 0.72;
    if (marsh) pic('t-marsh', x - (cherry ? w * 0.13 : 0), top + ch * 0.05, w * 0.6, 0, 't-marsh', true);
    if (cherry) pic('t-cherry', x + w * (marsh ? 0.25 : -0.05), top + ch * 0.05, w * 0.3, 0, 't-cherry', true);
    [['t-slice', side(0, 1) + rimW * 0.04, -0.25], ['t-lemon', on('t-slice') ? side(0, 2) - rimW * 0.04 : side(0, 1) + rimW * 0.04, on('t-slice') ? 0.25 : -0.25]].forEach(function (a) {
      if (on(a[0])) pic(a[0], a[1], T + ch * (I.rim + 0.01), Math.min(rimW * 0.5, ch * 0.38), a[2], a[0]);
    });
    if (!m.ice && share(m, 'd-cocoa') + share(m, 'd-coffee') + share(m, 'd-latte') > 0.4 && t != null) for (i = 0; i < 3; i++) {   // 김
      var k = (t * 0.4 + i / 3) % 1, gx = x + (i - 1) * w * 0.25 + Math.sin(t * 1.5 + i * 2) * w * 0.06, gy = Math.min(top, T) - k * ch * 0.35, rr = ch * (0.05 + 0.05 * k);
      var st = c.createRadialGradient(gx, gy, 0, gx, gy, rr);
      st.addColorStop(0, 'rgba(255,255,255,' + (0.6 * Math.sin(k * 3.14)).toFixed(2) + ')'); st.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = st; c.fillRect(gx - rr, gy - rr, rr * 2, rr * 2);
    }
    return { lineY: T + I.line * ch, l: side(I.line, 1), r: side(I.line, 2), surf: lv > 0.01 ? Y : floorY, rim: T, x: x };
  }

  function drawJug(g, at) {   // 기울인 주전자와 흘러내리는 음료
    var im = art(state.jug || 'd-berry'), k = state.tilt;
    if (k <= 0 || !at || !ready(im)) return;
    var h = g.ch * 0.85, w = h * im.naturalWidth / im.naturalHeight, sx = at.x, sy = at.rim - g.ch * 0.14, sw = g.ch * 0.045;
    if (k >= 1 && state.pour) {
      ctx.fillStyle = rgba(ITEM[state.pour].c, 1); ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx - sw * 1.3, sy + sw * 0.6, sx - sw * 1.2, at.surf);
      ctx.lineTo(sx + sw * 0.4 + Math.sin(state.t * 20) * sw * 0.12, at.surf);
      ctx.quadraticCurveTo(sx + sw * 0.5, sy + sw * 2, sx + sw * 1.4, sy + sw * 0.6); ctx.closePath(); ctx.fill();
    }
    ctx.save(); ctx.globalAlpha = Math.min(1, k * 2); ctx.translate(sx, sy); ctx.rotate(-0.85 * k);
    ctx.drawImage(im, -SPOUT.x * w, -SPOUT.y * h, w, h); ctx.restore();
  }

  /* ---------- 그리기 ---------- */

  function draw() {
    var g = geom(), q = state.guest, m = state.made;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#f7ece2'; ctx.fillRect(0, 0, g.W, g.H);
    if (ready(g.bg)) ctx.drawImage(g.bg, g.bx, g.by, g.bw, g.bh);

    if (q) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, g.W, g.cy); ctx.clip();
      drawGuest(g, q);
      ctx.restore();
      if (q.made) drawDrink(ctx, q.made, q.x + g.gh * 0.17, g.cy + 6, g.gh * 0.27, null);
      if (!q.leaving && Math.abs(g.gx - q.x) < 24) drawOrder(g, q);
    }

    if (window.Dani) {
      var shake = Math.max(0, 1 - (state.t - state.shakeAt) / 0.7);
      Dani.draw(ctx, g.dx, g.dfoot, g.dh, { wear: 'chef', jump: Dani.hop(state.t - state.hopAt, g.dh * 0.1, 0.5), shake: shake });
    }
    if (done()) glow(g.ix, g.ibase - g.ch * 0.55, g.ch * 0.7);
    if (m.cup) { ctx.fillStyle = 'rgba(120, 84, 50, 0.16)'; ctx.beginPath(); ctx.ellipse(g.ix, g.ibase - 2, g.ch * 0.36, g.ch * 0.05, 0, 0, 7); ctx.fill(); }
    var at = drawDrink(ctx, m, g.ix, g.ibase, g.ch, state.t);
    if (at && state.group === 'drink' && m.level < 1) {   // 여기까지
      ctx.save(); ctx.strokeStyle = '#ff7f9c'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(at.l + 2, at.lineY); ctx.lineTo(at.r - 2, at.lineY); ctx.stroke(); ctx.restore();
    }
    drawJug(g, at);
    if (window.Dani && state.say) Dani.bubble(ctx, g.dx + g.dh * 0.1, g.dfoot - g.dh * 1.02, state.say, 1, state.t - state.sayAt, g.W);

    var coin = img('shop/coin100.webp');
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
  }

  // 주문 — 다 만든 모습 그대로 크게, 얼음은 몇 개인지 아래에 따로
  function drawOrder(g, q) {
    var b = g.bub, o = q.order, my = b.y + b.h * 0.5, ih = o.ice ? Math.min(b.h * 0.16, b.w * 0.24) : 0, im = art('ice');
    ctx.save();
    ctx.globalAlpha = Math.min(1, (state.t - q.enterAt) / 0.8);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = done() ? '#7cc49a' : '#e2d6c8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(b.x + 4, my - 12); ctx.lineTo(b.x - 16, my + 6); ctx.lineTo(b.x + 4, my + 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRect(b.x, b.y, b.w, b.h, 22); ctx.fill(); ctx.stroke();
    ctx.fillRect(b.x - 2, my - 9, 6, 22);
    var room = b.h - 22 - (ih ? ih + 6 : 0), H1 = heightOf(o), ch = Math.min(room / H1, b.w * 0.84), top = b.y + 11 + (room - ch * H1) / 2;
    drawDrink(ctx, o, b.x + b.w * (o.cup === 'c-mug' ? 0.44 : 0.5), top + ch * H1, ch, state.t);
    if (ready(im)) for (var i = 0; i < o.ice; i++) {
      ctx.globalAlpha = i < state.made.ice ? 0.35 : 1;   // 넣은 만큼 흐려짐
      ctx.drawImage(im, b.x + b.w / 2 + (i - o.ice / 2) * (ih + 6) + 3, b.y + b.h - ih - 9, ih, ih * im.naturalHeight / im.naturalWidth);
    }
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
    var onCup = Math.abs(x - g.ix) < g.ch * 0.5 && y > g.ibase - g.ch * 1.3;
    if (state.act === 'free') {
      if (onCup || Math.abs(x - g.dx) < g.dh * 0.3) bite();
      return;
    }
    var q = state.guest;
    if (!q || q.leaving) return;
    var onGuest = y < g.cy + 10 && x > g.gx - g.gh * 0.45;
    // 다 됐으면 손님·말풍선·컵 어디를 눌러도 건넴, 따르던 중이면 컵을 꾹 눌러도 따라짐, 아직이면 손님을 눌러 다시 듣기
    if (done()) { if (onGuest || onCup) serve(); }
    else if (onCup && state.group === 'drink' && state.made.level > 0) pourStart(ITEM[q.order.drink]);
    else if (onGuest) { state.touchAt = state.t; readOrder(); }
  });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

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

  function back() { window.location.href = Catalog.backHref('cafe.html'); }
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
  setGroup('cup');
  fit();
  document.getElementById('money').addEventListener('click', Purse.open);
  requestAnimationFrame(frame);
})();
