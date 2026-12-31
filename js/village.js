/* =========================================================================
 * 다니랜드 - 다니 마을 (놀이, 2026-12-28 다은이 부탁: 높은 아파트와 집을 짓고 마을 만들기)
 *
 * 가게(붕어빵 · 아이스크림)에서 번 돈으로 마을을 짓습니다. 돈은 지갑 하나(js/purse.js)에 모이고 은행에 맡길 수도 있습니다. 사용자와 정한 것:
 *   · 짓는 것도 놀이 — 집은 뚝딱뚝딱, 아파트는 '한 층 더' 를 누르면 반듯하게 위로 쑥 올라감(15층까지). 처음엔 크레인으로 내려놓게 했는데 다은이가 '일자로 올라갔으면' 해서 바꿈(2026-12-28) — 되살리지 마세요.
 *   · 오른쪽 끝 울타리의 팻말을 누르면 땅을 삼(LAND_COST, 세 번까지, 되팔 수 없음 — 2026-12-29 사용자).
 *   · 밭(field)에 씨앗을 심고 물을 주면, 공부나 가게를 한 판 하고 올 때마다 자람(Purse.plays). 다 거두면 500원에 팖. 네 곳까지.
 *     거둔 것은 바로 팔거나(500원) 채소 가게(market.html)로 보내 하나씩 100원에 팖. 가게는 밭이 하나라도 있으면 생김.
 *   · 이웃이 셋이 되면 카페(cafe.html), 다섯이면 케이크 가게(cake.html)가 생김(OPENS) — 놀이 목록의 카드도 그때부터 보임(data.js 의 town, catalog.js).
 *   · 유치원(school)을 지으면 들어갈 수 있음(kinder.html — 2026-12-31 다은이). 가게와 달리 돈벌이가 아니고, 옮기거나 치울 수 있음.
 *   · 집과 층마다 이웃이 이사 옴(가게 손님들). 누르면 인사. 옮기기는 공짜, 치우면 낸 돈의 80%만 돌려줌(BACK — 사용자: 약간은 손해가 있어야 함).
 *   · 처음 온 날 선물 10,000원. 공부 다섯 번(2,500원)과 가게 하루(1,500원쯤)면 집 한 채(4,000원) — '조금 어려워야' (사용자) 하지만 더 올리지는 마세요.
 *   · 은행 = 통장. 처음 가면 통장을 받고(Purse.newBook), 넣고 꺼낸 것과 이자가 한 줄씩 적힘. 마을 왼쪽 위 통장으로도 열림(#goalBtn).
 *     이자는 가게를 하루 열 때마다 이자(Purse.dayDone). 지갑을 누르면 지폐·동전이 그림으로 보임.
 *
 * 마을 땅은 배경 그림(village/bg*.webp, 한 장 1536×1024)을 옆으로 이은 좌표입니다(처음 땅은 두 장). 줄 넷(ROWS — 발이 닿는 y, 그림에서 잰 값)과 가로 32칸(COL).
 *   맨 뒷줄은 아파트만 — 높이 올려도 다른 집을 가리지 않게. 하늘이 모자라면 그림 맨 위 하늘색에서 이어지는 색을 위로 칠합니다.
 * 저장: daniland.village { items: [{ k 종류, r 줄, c 칸, f: 아파트 층 [[무늬], …], paid 낸 돈 }], gift, night }
 * 그림은 Codex(village/). *-lit.webp 는 유리창만 노랗게 뽑은 것(밤).
 * ========================================================================= */

(function () {
  var KEY = 'daniland.village', BEST_KEY = 'daniland.best.village', GIFT = 10000;
  var BW = 1536, WH = 1024, COL = 96, LAND_COST = [5000, 8000, 12000], PEEK = 210, land = 0, WW, COLS;
  // 땅은 배경 두 장 폭에서 시작해(2026-12-29 사용자: 마을이 너무 작음) 돈으로 한 장씩 세 번 넓힘(setLand). 홀수째 장은 뒤집어 이어서 이음새가 안 보임.
  // 새 땅은 계절과 땅 색·길까지 다른 곳(벚꽃 냇가·단풍 산·바닷가 — 2026-12-30 사용자: 넓힌 땅이 단조로움). 다섯 장은 한 줄로 이어진 긴 풍경을 자른 것이라 그대로 나란히 놓음(이음매를 비치게 겹치지 말 것 — 나무가 반쯤 투명하게 잘려 어색했음. 한 장을 바꾸면 양옆과 이어지는 곳도 같이 다시 그리기). PEEK: 다음 땅이 울타리 너머로 보이는 폭
  var LANDS = ['bg', 'bg-home2', 'bg-spring', 'bg-autumn', 'bg-beach'];
  var OPENS = [['market', 'field', '채소 가게가 생겼어요!'], ['cafe', 3, '카페가 생겼어요!'], ['cake', 5, '케이크 가게가 생겼어요!']];   // [건물, 이웃 수(또는 있어야 하는 것), 생길 때 하는 말] — data.js 의 town 과 이어짐
  var ROWS = [534, 692, 844, 1006], PATHS = [566, 724, 876];   // 줄마다 발 닿는 곳 · 사이 길
  var FLOOR_COST = 1000, FLOOR_MAX = 15, BACK = 0.8, RISE = 0.6;

  // w: 칸 수 · px: 그림 폭 · home: 이사 오는 집 · go: 가게 (치울 수 없음)
  var KIND = {
    house:    { name: '집',         w: 2, px: 168, cost: 4000, home: true },
    mushroom: { name: '버섯 집',    w: 2, px: 160, cost: 5000, home: true },
    big:      { name: '이층집',     w: 2, px: 168, cost: 6000, home: true },
    apt:      { name: '아파트',     w: 2, px: 158, cost: 3000, home: true },
    castle:   { name: '성',         w: 3, px: 272, cost: 30000, home: true },
    school:   { name: '유치원',     w: 3, px: 236, cost: 10000, go: 'kinder.html?from=village' },
    play:     { name: '놀이터',     w: 3, px: 236, cost: 5000 },
    carousel: { name: '회전목마',   w: 2, px: 172, cost: 12000 },
    fountain: { name: '분수',       w: 2, px: 150, cost: 4000 },
    field:    { name: '밭',         w: 2, px: 186, cost: 2000 },
    pond:     { name: '연못',       w: 2, px: 172, cost: 3000 },
    tree:     { name: '나무',       w: 1, px: 92,  cost: 300 },
    cherry:   { name: '벚나무',     w: 1, px: 98,  cost: 500 },
    fir:      { name: '전나무',     w: 1, px: 84,  cost: 300 },
    flower:   { name: '꽃밭',       w: 1, px: 84,  cost: 200 },
    bench:    { name: '벤치',       w: 1, px: 82,  cost: 300 },
    lamp:     { name: '가로등',     w: 1, px: 34,  cost: 400 },
    mailbox:  { name: '우체통',     w: 1, px: 42,  cost: 300 },
    snowman:  { name: '눈사람',     w: 1, px: 72,  cost: 500 },
    bank:     { name: '은행',       w: 2, px: 176, fixed: true },
    bungeo:   { name: '붕어빵 가게', w: 2, px: 164, fixed: true, go: 'bungeo.html' },
    ice:      { name: '아이스크림 가게', w: 2, px: 164, fixed: true, go: 'icecream.html' },
    cafe:     { name: '카페',       w: 2, px: 160, fixed: true, go: 'cafe.html' },
    cake:     { name: '케이크 가게', w: 2, px: 158, fixed: true, go: 'cake.html' },
    market:   { name: '채소 가게',   w: 2, px: 164, fixed: true, go: 'market.html' }
  };
  function setLand(n) { land = n; WW = BW * (2 + n); COLS = WW / COL; }
  function landCost() { return LAND_COST[Math.min(land, LAND_COST.length - 1)]; }
  function moreLand() { return land < LAND_COST.length; }
  var SHOP = ['apt', 'house', 'field', 'mushroom', 'big', 'castle', 'tree', 'flower', 'cherry', 'fir', 'bench', 'lamp', 'mailbox', 'snowman', 'play', 'fountain', 'pond', 'carousel', 'school'];
  // 밭 — 씨앗 여섯 개를 톡톡, 물을 꾹, 공부나 가게를 한 판 하고 올 때마다 한 단계(새싹 → 잎과 꽃 → 열매), 톡톡 거둬 팖. 시계로 재지 않고 시들지도 않음(2026-12-29 사용자와 합의).
  // 밭 수(FIELD_MAX)를 늘리면 밭으로 버는 돈이 공부보다 많아지니 조심
  var CROPS = { berry: '딸기', carrot: '당근', corn: '옥수수', pumpkin: '호박' }, SEED = 100, SELL = 500, HOLES = 6, FIELD_MAX = 4;
  var SIGN = [0.77, 0.58];   // 팻말 그림에서 글자 두 줄의 높이 (발끝에서, 그림 높이 비율)
  var LIT = ['house', 'mushroom', 'big', 'castle', 'school', 'bank', 'bungeo', 'ice', 'cafe', 'cake', 'market', 'lamp', 'apt0', 'apt1', 'apt2', 'apt3'];
  // 이웃 — village/w-<이름>-1·2 는 걷는 두 걸음, 3 은 멈춰 선 모습(모두 오른쪽을 봄, 칸 520×512 에 머리 가운데·발끝을 맞춤).
  // 앞을 보고 선 그림이 미끄러지던 것을 바꿈(2026-12-30 사용자). h: 키 비율
  var PEOPLE = [['boy', 0.86], ['girl', 0.86], ['grandpa', 1.08], ['band', 0.86], ['mom', 1.12], ['cap', 0.86], ['grandma', 1.02], ['staff', 1.1]].map(function (a) {
    return { src: [1, 2, 3].map(function (n) { return 'village/w-' + a[0] + '-' + n + '.webp'; }), h: a[1] };
  });
  var HELLO = ['안녕!', '반가워!', '우리 마을 좋아!', '집이 예뻐요!', '또 만나!', '산책 중이에요!'];
  var PLANT = { berry: 54, carrot: 44, corn: 46, pumpkin: 60 };   // 밭에 선 작물의 폭
  var SKY = '#3dbdfd';   // 배경 그림 맨 윗줄 색
  var MAN = 112, won = Purse.won;

  function $(id) { return document.getElementById(id); }
  var canvas = $('canvas'), ctx = canvas.getContext('2d');
  var el = { stage: $('stage'), bar: $('vilBar'), quest: $('questLabel'), wallet: $('wallet'), money: $('moneyNum'), night: $('nightBtn'), goal: $('goalBtn'), back: $('backBtn'),
    panel: $('panel'), panelIn: $('panelIn'), start: $('startOverlay'), startBtn: $('startBtn') };

  var IMG = {};
  function img(src) { if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; } return IMG[src]; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function art(n) { return img('village/' + n + '.webp'); }
  LANDS.concat(['fence', 'land', 'apt0', 'apt1', 'apt2', 'apt3', 'roof', 'hammer'],Object.keys(KIND).filter(function (k) { return k !== 'apt'; })).forEach(art);
  LIT.forEach(function (n) { art(n + '-lit'); });
  ['sprout', 'can', 'seed', 'basket'].forEach(art);
  Object.keys(CROPS).forEach(function (k) { art(k + '1'); art(k + '2'); art(k); });
  PEOPLE.forEach(function (p) { p.src.forEach(img); });
  ['stand', 'walk1', 'walk2', 'wave', 'jump'].forEach(function (n) { img('journey/dani-' + n + '.webp'); });
  function ratio(n) { var im = art(n); return ready(im) ? im.naturalHeight / im.naturalWidth : 1; }

  /* ---------- 저장 ---------- */

  var town = load();
  function load() {
    var d = { items: [], gift: false, night: false, land: 0 }, v = null;
    try { v = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* 무시 */ }
    if (v && v.land > 0) d.land = Math.min(LAND_COST.length, Math.floor(v.land));
    setLand(d.land);
    if (v && Array.isArray(v.items)) {
      d.gift = !!v.gift; d.night = !!v.night;
      d.items = v.items.filter(function (o) { return o && KIND[o.k] && ROWS[o.r] && o.c >= 0 && o.c + KIND[o.k].w <= COLS; });
      d.items.forEach(function (o) { Object.keys(o).forEach(function (k) { if (/^\w+At$/.test(k)) delete o[k]; }); });
    }
    [['bank', 1, 6], ['bungeo', 2, 4], ['ice', 2, 10]].forEach(function (s) {   // 처음부터 있는 것
      if (!d.items.some(function (o) { return o.k === s[0]; })) d.items.push({ k: s[0], r: s[1], c: s[2], paid: 0 });
    });
    return d;
  }
  // ...At 은 움직임을 시작한 시각(다시 열면 0 부터라 저장하면 안 됨)
  function save() { try { localStorage.setItem(KEY, JSON.stringify(town, function (k, v) { return /^\w+At$/.test(k) ? undefined : v; })); } catch (e) { /* 무시 */ } }
  function homes() { return town.items.reduce(function (n, o) { return n + (o.k === 'apt' ? 1 + o.f.length : KIND[o.k].home ? 1 : 0); }, 0); }

  var state = {
    playing: false, mode: 'idle',      // idle · place(놓을 곳 고르기) · build(뚝딱) · pick(지은 것 고름)
    kind: null, item: null, spots: [], hits: 0, hitAt: -9, rise: null,   // rise: { o, t } 올라가는 층
    people: [], coins: [], fx: [], bub: null,
    dani: { x: 700, y: PATHS[0], tx: 700, ty: PATHS[0], left: false, hopAt: -9 },
    cam: { x: WW / 2, y: WH / 2, tx: null, ty: null }, t: 0, W: 0, H: 0, dpr: 1, night: town.night ? 1 : 0
  };

  /* ---------- 자리 ---------- */

  function cx(o) { return (o.c + KIND[o.k].w / 2) * COL; }
  function free(kind, r, c, skip) {
    var w = KIND[kind].w;
    if (c + w > COLS || (r === 0) !== (kind === 'apt')) return false;
    return !town.items.some(function (o) { return o !== skip && o.r === r && c < o.c + KIND[o.k].w && o.c < c + w; });
  }
  function findSpots(kind, skip) {
    var out = [];
    ROWS.forEach(function (_, r) { for (var c = 0; c < COLS;) { if (free(kind, r, c, skip)) { out.push({ r: r, c: c }); c += KIND[kind].w; } else c++; } });
    return out;
  }
  function aptH(o) {   // 아파트 전체 높이 (지붕까지)
    var w = KIND.apt.px, h = w * ratio('apt0');
    o.f.forEach(function (f) { h += w * ratio('apt' + f[0]); });
    return h;
  }
  function heightOf(o) { return o.k === 'apt' ? aptH(o) + KIND.apt.px * ratio('roof') : KIND[o.k].px * ratio(o.k); }

  /* ---------- 화면(카메라) ---------- */

  function scale() { return Math.max(state.H / WH, state.W / WW, 0.5); }
  function skyTop() { var top = 0; town.items.forEach(function (o) { if (o.k === 'apt') top = Math.min(top, ROWS[0] - heightOf(o) - 190); }); return Math.max(-900, top); }
  function clampCam() {
    var s = scale(), hw = state.W / s / 2, hh = state.H / s / 2, c = state.cam;
    c.x = Math.max(hw, Math.min(WW + (moreLand() ? PEEK : 0) - hw, c.x)); c.y = Math.max(Math.min(WH - hh, skyTop() + hh), Math.min(WH - hh, c.y));
  }
  function look(x, y) { state.cam.tx = x; state.cam.ty = y; }
  function toWorld(px, py) { var s = scale(); return { x: state.cam.x + (px - state.W / 2) / s, y: state.cam.y + (py - state.H / 2) / s }; }

  function fit() {
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0), screenH = document.documentElement.clientHeight || window.innerHeight;
    var pad = parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingBottom) || 0;
    var h = Math.round(Math.max(150, screenH - top - el.bar.offsetHeight - 8 - pad - 4)), w, dpr = Math.min(2, window.devicePixelRatio || 1);
    el.stage.style.height = h + 'px'; w = el.stage.clientWidth;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    state.W = w; state.H = h; state.dpr = dpr;
    clampCam();
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  /* ---------- 아래 줄 (지을 것 · 고른 것) ---------- */

  function quest(t) { el.quest.textContent = t; }
  function card(src, name, sub, fn, cls) {
    var b = document.createElement('button');
    b.className = 'vil-card ' + (cls || '');
    b.innerHTML = '<img src="' + src + '" alt="" draggable="false"><span>' + name + '</span>' + (sub ? '<small>' + sub + '</small>' : '');
    b.addEventListener('click', function () { unlock(); if (window.SFX) SFX.tap(); fn(b); });
    el.bar.appendChild(b);
    return b;
  }
  var ICON = { apt: 'village/apt-icon.webp' };
  function pic(k) { return ICON[k] || 'village/' + k + '.webp'; }

  var shopScroll = 0;
  function idle(q) {
    state.mode = 'idle'; state.item = null; state.kind = null; state.spots = [];
    el.bar.innerHTML = ''; el.bar.className = 'vil-bar';
    var money = Purse.get();
    SHOP.forEach(function (k) { if (k === 'field' && town.items.filter(function (o) { return o.k === k; }).length >= FIELD_MAX) return; card(pic(k), KIND[k].name, won(KIND[k].cost), function () { want(k); }, money < KIND[k].cost ? 'poor' : ''); });
    el.bar.scrollLeft = shopScroll;
    quest(q || '무엇을 지을까요?');
    showMoney();
  }
  function poor(cost) {
    if (window.SFX) SFX.creak();
    talk('돈이 모자라요!');
    if (cost && Purse.get() + Purse.bank() >= cost) {   // 은행에 맡긴 돈까지 하면 됨
      var k = town.items.filter(function (o) { return o.k === 'bank'; })[0];
      quest('은행에서 꺼낼 수 있어요'); k.glowAt = state.t;
      return look(cx(k), ROWS[k.r] - 60);
    }
    quest('가게에서 돈을 벌어요');
    var b = town.items.filter(function (o) { return KIND[o.k].go; });
    b.forEach(function (o) { o.glowAt = state.t; });
    if (b.length) look(cx(b[0]) + 200, ROWS[b[0].r] - 60);
  }
  function want(k) {
    shopScroll = el.bar.scrollLeft;
    if (Purse.get() < KIND[k].cost) return poor(KIND[k].cost);
    startPlace(k, null);
  }
  function startPlace(k, item) {
    state.mode = 'place'; state.kind = k; state.item = item; state.spots = findSpots(k, item);
    el.bar.innerHTML = ''; el.bar.className = 'vil-bar few';
    if (!state.spots.length) { idle('자리가 없어요'); return; }
    card(pic(k), KIND[k].name, '', function () {}, 'on');
    card('art/ui/btn-back.webp', '그만두기', '', function () { idle(); });
    quest('어디에 놓을까요?');
    var c = state.cam, near = state.spots.slice().sort(function (a, b) { return Math.abs((a.c + 1) * COL - c.x) - Math.abs((b.c + 1) * COL - c.x); })[0];
    look((near.c + KIND[k].w / 2) * COL, k === 'apt' ? ROWS[0] - 40 : ROWS[near.r] - 60);
  }

  function pick(o) {
    var K = KIND[o.k];
    if (o.k === 'field') return farm(o);
    state.mode = 'pick'; state.item = o; state.spots = [];
    el.bar.innerHTML = ''; el.bar.className = 'vil-bar few';
    state.dani.tx = Math.max(60, Math.min(WW - 60, cx(o) - K.px * 0.6)); state.dani.ty = PATHS[Math.min(2, o.r)];
    if (K.go) card(pic(o.k), '들어가기', '', function () { save(); window.location.href = K.go; }, 'on');
    if (o.k === 'bank') card('village/piggy.webp', '들어가기', '', openBank, 'on');
    if (o.k === 'apt' && o.f.length + 1 < FLOOR_MAX) card(pic('apt'), '한 층 더', won(FLOOR_COST), function () { addFloor(o); }, 'on' + (Purse.get() < FLOOR_COST ? ' poor' : ''));
    card('village/move.webp', '옮기기', '', function () { startPlace(o.k, o); });
    if (!K.fixed) card('village/box.webp', '치우기', '+' + won(refund(o)), function () { remove(o); });
    card('art/ui/btn-back.webp', '그만두기', '', function () { idle(); });
    quest(K.name + (o.k === 'apt' ? ' ' + (o.f.length + 1) + '층' : ''));
    look(cx(o), o.k === 'apt' ? ROWS[0] - heightOf(o) + state.H / scale() * 0.4 : ROWS[o.r] - 60);
  }
  function refund(o) { return Math.round(o.paid * BACK / 100) * 100; }
  function remove(o) {
    var back = refund(o);
    town.items.splice(town.items.indexOf(o), 1);
    Purse.add(back); save(); syncPeople();
    puff(cx(o), ROWS[o.r] - 30, 5); fly(cx(o), ROWS[o.r] - 60, back);
    idle();
  }

  /* ---------- 밭 ---------- */

  // 'empty' 빈 밭 · 'seed' 심는 중 · 'dry' 물 줄 차례 · 0 새싹 · 1 잎과 꽃 · 2 다 자람 · 'full' 다 거둠
  function stage(o) {
    if (!CROPS[o.crop]) return 'empty';
    if (!(o.n >= HOLES)) return 'seed';
    if (o.at === undefined) return 'dry';
    return o.h >= HOLES ? 'full' : Math.max(0, Math.min(2, Purse.plays() - o.at));
  }
  function farm(o) {
    var s = stage(o), b;
    state.mode = 'pick'; state.item = o; state.spots = []; state.water = false;
    el.bar.innerHTML = ''; el.bar.className = 'vil-bar few';
    state.dani.tx = Math.max(60, Math.min(WW - 60, cx(o) + KIND.field.px * 0.72)); state.dani.ty = PATHS[Math.min(2, o.r)];
    look(cx(o), ROWS[o.r] - 60);
    if (s === 'empty') {
      quest('무엇을 심을까요?');
      el.bar.className = 'vil-bar';
      Object.keys(CROPS).forEach(function (k) {
        card('village/' + k + '.webp', CROPS[k], won(SEED), function () {
          if (!Purse.spend(SEED)) return poor(SEED);
          o.crop = k; o.n = 0; o.h = 0; delete o.at; o.wet = 0; save(); showMoney(); voice(CROPS[k]); farm(o);
        }, Purse.get() < SEED ? 'poor' : '');
      });
    } else if (s === 'seed') { quest('톡톡 심어요'); card('village/seed.webp', '심기', '', function () { farmTap(o); }, 'on big'); }
    else if (s === 'dry') {
      quest('꾹 눌러 물을 줘요');
      b = card('village/can.webp', '물 주기', '', function () {}, 'on big');
      b.style.touchAction = 'none';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); unlock(); state.water = true; });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') state.water = true; });
    } else if (s === 2) { quest('톡톡 거둬요'); card('village/' + o.crop + '.webp', '거두기', '', function () { farmTap(o); }, 'on big'); if (!o.h) talk('다 자랐어요!'); }
    else if (s === 'full') {
      var shop = has('market');
      quest(CROPS[o.crop]);
      if (shop) card(pic('market'), '가게에서 팔기', '', function () { toMarket(o); }, 'on big');
      card('village/basket.webp', shop ? '바로 팔기' : '팔기', '+' + won(SELL), function () { sell(o); }, shop ? '' : 'on big');
      if (has('cake')) card('cake/bowl.webp', '케이크에 쓰기', '', function () { stock(o); });
    }
    else { quest('놀고 오면 더 자라요!'); talk('놀고 오면 더 자라요!'); }
    if (s === 'empty' || s === 0 || s === 1) {
      card('village/move.webp', '옮기기', '', function () { startPlace(o.k, o); });
      card('village/box.webp', '치우기', '+' + won(refund(o)), function () { remove(o); });
    }
    card('art/ui/btn-back.webp', '그만두기', '', function () { idle(); });
  }
  // 구멍 여섯 — 뒤 셋, 앞 셋 (밭 그림 폭·높이 비율)
  function hole(o, i) { var w = KIND.field.px, h = w * ratio('field'); return { x: cx(o) + (i % 3 - 1) * w * 0.29, y: ROWS[o.r] - h * (i < 3 ? 0.62 : 0.26) }; }
  function farmTap(o) {
    var s = stage(o), p;
    if (s === 'seed') {
      p = hole(o, o.n); o.n++; puff(p.x, p.y, 1); if (window.SFX) SFX.pop();
    } else if (s === 2) {
      p = hole(o, o.h); o.h++; o.pickAt = state.t; puff(p.x, p.y, 1); state.dani.hopAt = state.t; if (window.SFX) SFX.pop();
    } else return false;
    save();
    if (stage(o) !== s) { if (window.SFX) SFX.correct(); farm(o); }
    return true;
  }
  function sell(o) { Purse.add(SELL); fly(cx(o), ROWS[o.r] - 60, SELL * 5); clear(o); }
  function has(k) { return town.items.some(function (q) { return q.k === k; }); }
  function toMarket(o) {   // 채소 가게(js/market.js)에 내놓을 것으로
    var v = null, m = town.items.filter(function (q) { return q.k === 'market'; })[0];
    try { v = JSON.parse(localStorage.getItem('daniland.market')); } catch (e) { /* 무시 */ }
    v = v || {}; v.stock = v.stock || {};
    v.stock[o.crop] = (Number(v.stock[o.crop]) || 0) + HOLES;
    try { localStorage.setItem('daniland.market', JSON.stringify(v)); } catch (e) { return; }
    clear(o);
    m.glowAt = state.t;
    talk('채소 가게에 보냈어요!');
  }
  function stock(o) {   // 팔지 않고 케이크 가게에서 올릴 것으로 (js/cake.js)
    var v = {};
    try { v = JSON.parse(localStorage.getItem('daniland.pantry')) || {}; } catch (e) { /* 무시 */ }
    v[o.crop] = (Number(v[o.crop]) || 0) + HOLES;
    try { localStorage.setItem('daniland.pantry', JSON.stringify(v)); } catch (e) { return; }
    clear(o);
  }
  function clear(o) {
    burst(cx(o), ROWS[o.r] - 60);
    ['crop', 'n', 'h', 'at', 'wet', 'pickAt'].forEach(function (k) { delete o[k]; });
    save(); state.dani.hopAt = state.t; if (window.SFX) SFX.correct();
    farm(o);
  }
  function watering(dt) {
    var o = state.item;
    if (!state.water || state.mode !== 'pick' || !o || o.k !== 'field' || stage(o) !== 'dry') { state.water = false; return; }
    o.wet = (o.wet || 0) + dt / 1.8;
    if (!(state.t < state.glugAt) && window.SFX) { state.glugAt = state.t + 0.2; SFX.glug(o.wet); }
    if (o.wet < 1) return;
    o.wet = 1; o.at = Purse.plays(); state.water = false; save();
    burst(cx(o), ROWS[o.r] - 50); if (window.SFX) SFX.correct();
    state.dani.hopAt = state.t; o.upAt = state.t;
    farm(o);
  }
  ['pointerup', 'pointercancel', 'keyup'].forEach(function (n) { document.addEventListener(n, function () { state.water = false; }); });
  window.addEventListener('blur', function () { state.water = false; });
  function drawField(o, x, y) {
    var w = KIND.field.px, h = w * ratio('field'), s = stage(o), i, p, pw, im, n, up;
    sprite('field', x - w / 2, y - h, w, h);
    if (o.wet && s !== 'empty') { ctx.fillStyle = 'rgba(52, 28, 12,' + (0.3 * Math.min(1, o.wet)).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(x, y - h * 0.52, w * 0.44, h * 0.36, 0, 0, 7); ctx.fill(); }
    if (s === 'empty') return;
    if (s === 'full' || s === 2 && o.h) basket(o, x - w * 0.42, y + 12);
    if (s === 'full') return;
    n = s === 0 ? 'sprout' : s === 1 ? o.crop + '1' : s === 2 ? o.crop + '2' : '';
    up = o.upAt === undefined ? 1 : Math.max(0, Math.min(1, (state.t - o.upAt) / 0.5));
    for (i = 0; i < HOLES; i++) {
      p = hole(o, i);
      if (!n) {
        if (i < o.n) { ctx.fillStyle = '#5b3417'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 12, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f3dfae'; ctx.beginPath(); ctx.ellipse(p.x - 3, p.y - 2, 4, 3, 0.5, 0, 7); ctx.ellipse(p.x + 4, p.y, 4, 3, -0.4, 0, 7); ctx.fill(); }
        continue;
      }
      if (s === 2 && i < o.h) continue;
      im = art(n); pw = (s === 0 ? 27 : PLANT[o.crop]) * (0.3 + 0.7 * up);
      ctx.save(); ctx.translate(p.x, p.y + 4); ctx.transform(1, 0, Math.sin(state.t * 1.3 + i + o.c) * 0.04, 1, 0, 0);
      if (ready(im)) sprite(n, -pw / 2, -pw * im.naturalHeight / im.naturalWidth, pw, pw * im.naturalHeight / im.naturalWidth);
      ctx.restore();
    }
    if (state.item === o && state.water) {   // 물뿌리개는 밭 오른쪽 위에서 왼쪽으로 기울임
      var c = art('can'), cw = 84, ch = cw * ratio('can'), bx = x + 34 + Math.sin(state.t * 3) * 26, by = y - h - 62;
      for (i = 0; i < 12; i++) { var k = (state.t * 2.2 + i / 12) % 1; ctx.fillStyle = 'rgba(96, 180, 240, 0.85)'; ctx.beginPath(); ctx.ellipse(bx - 34 - (i % 4) * 9 - k * 14, by + 28 + k * 78, 2.6, 5, 0.15, 0, 7); ctx.fill(); }
      if (ready(c)) { ctx.save(); ctx.translate(bx + 8, by + 10); ctx.rotate(-0.42); ctx.drawImage(c, -cw / 2, -ch / 2, cw, ch); ctx.restore(); }
    }
  }
  function basket(o, x, y) {
    var w = 84, h = w * ratio('basket'), f = art(o.crop), b = art('basket'), i, e = Math.max(0, 1 - (state.t - (o.pickAt === undefined ? -9 : o.pickAt)) / 0.25);
    shade(x, y, w * 0.45);
    sprite('basket', x - w / 2, y - h, w, h);
    if (!ready(f) || !ready(b)) return;
    for (i = 0; i < Math.min(HOLES, o.h); i++) {   // 뒤 셋, 앞 셋
      var fh = 36, fw = fh * f.naturalWidth / f.naturalHeight;
      ctx.drawImage(f, x + (i % 3 - 1) * 20 - fw / 2, y - h * (i < 3 ? 1.12 : 0.98) - (i === o.h - 1 ? e * 50 : 0), fw, fh);
    }
    ctx.save(); ctx.beginPath(); ctx.rect(x - w, y - h * 0.56, w * 2, h); ctx.clip(); sprite('basket', x - w / 2, y - h, w, h); ctx.restore();   // 바구니 앞쪽을 다시
  }

  /* ---------- 땅 늘리기 ---------- */

  function askLand() {
    openPanel('<img class="vil-big" src="village/land.webp" alt=""><h3>땅을 넓힐까요?</h3><p>새 땅 ' + won(landCost()) + '</p><div class="vil-row" id="goRow"></div>');
    btn('goRow', '넓히기', buyLand);
    btn('goRow', '그만두기', closePanel, 'soft');
    voice('땅을 넓힐까요?');
  }
  function buyLand() {
    var cost = landCost(), x = WW;
    el.panel.hidden = true;
    if (!Purse.spend(cost)) { idle(); return poor(cost); }
    setLand(land + 1); town.land = land;
    save(); idle();
    look(x + 420, WH / 2);
    state.dani.tx = x + 260; state.dani.ty = PATHS[1]; state.dani.x = Math.max(state.dani.x, x - 260); state.dani.hopAt = state.t;
    ROWS.forEach(function (y) { puff(x + 100, y, 4); }); burst(x + 200, ROWS[1]);
    if (window.SFX) SFX.finish();
    setTimeout(function () { talk('땅이 넓어졌어요!'); state.dani.hopAt = state.t; }, 500);
  }

  /* ---------- 짓기 ---------- */

  function placeAt(p) {
    var k = state.kind, o = state.item;
    if (o) {   // 옮기기
      o.r = p.r; o.c = p.c; save();
      puff(cx(o), ROWS[o.r], 4); if (window.SFX) SFX.thud();
      return idle();
    }
    if (!Purse.spend(KIND[k].cost)) return poor();
    o = { k: k, r: p.r, c: p.c, paid: KIND[k].cost };
    if (k === 'apt') o.f = [];
    town.items.push(o); save(); showMoney();
    state.dani.tx = Math.max(60, cx(o) - KIND[k].px * 0.62); state.dani.ty = PATHS[Math.min(2, o.r)];
    look(cx(o), ROWS[o.r] - 80);
    if (KIND[k].w === 1) { o.popAt = state.t; if (window.SFX) SFX.pop(); puff(cx(o), ROWS[o.r], 3); return idle(); }
    state.mode = 'build'; state.item = o; state.hits = 0; state.hitAt = -9; state.spots = [];
    el.bar.innerHTML = ''; el.bar.className = 'vil-bar few';
    card('village/hammer.webp', '뚝딱!', '', hammer, 'on big');
    quest('뚝딱! 눌러서 지어요');
  }
  function hammer() {
    if (state.mode !== 'build' || state.t - state.hitAt < 0.22) return;
    var o = state.item;
    state.hits++; state.hitAt = state.t; state.dani.hopAt = state.t;
    if (window.SFX) SFX.thud();
    puff(cx(o) + (Math.random() - 0.5) * 80, ROWS[o.r] - 10, 3);
    if (state.hits < 4) return;
    state.mode = 'wait';
    setTimeout(function () { finished(o); }, 450);
  }
  function finished(o) {
    if (window.SFX) SFX.correct();
    burst(cx(o), ROWS[o.r] - heightOf(o) * 0.6);
    state.dani.hopAt = state.t;
    save();
    if (KIND[o.k].home) moveIn(); else { talk('다 지었다!'); openShop(2500); }
    if (o.k === 'apt') pick(o); else idle();
  }

  function addFloor(o) {
    if (state.rise) return;
    if (!Purse.spend(FLOOR_COST)) return poor(FLOOR_COST);
    o.paid += FLOOR_COST;
    o.f.push([1 + (o.f.length % 3)]); save();
    state.rise = { o: o, t: state.t };
    state.dani.hopAt = state.t;
    puff(cx(o), ROWS[0], 5);
    if (window.SFX) SFX.boing(true);
    pick(o); showMoney();
  }
  function risen() {
    var o = state.rise.o;
    state.rise = null;
    burst(cx(o), ROWS[0] - aptH(o));
    if (window.SFX) SFX.correct();
    moveIn();
  }

  /* ---------- 이웃 ---------- */

  function syncPeople() {
    var n = Math.min(PEOPLE.length, homes());
    while (state.people.length > n) state.people.pop();
    while (state.people.length < n) state.people.push(person(state.people.length));
    UI.saveBest(BEST_KEY, homes(), homes());
  }
  function person(i) { var k = i % PATHS.length; return { p: PEOPLE[i], x: 120 + Math.random() * (BW - 240), k: k, y: PATHS[k], dir: i % 2 ? 1 : -1, v: 26 + Math.random() * 16, restAt: Math.random() * 6, hopAt: -9 }; }
  // 이웃이 늘면 가게가 생김(OPENS) — 짓거나 놓을 곳을 고르는 중이면 끝날 때까지 기다림
  function nextShop() { return OPENS.filter(function (a) { return (a[1] === 'field' ? has('field') : homes() >= a[1]) && !has(a[0]); })[0]; }
  function openShop(wait) {
    if (!nextShop()) return;
    setTimeout(function () {
      if (!el.panel.hidden || state.rise || (state.mode !== 'idle' && state.mode !== 'pick') || state.item && state.item.k === 'field') return openShop(900);
      var a = nextShop(); if (!a) return;
      var far = function (p) { return Math.abs(p.c - 13) + Math.abs(p.r - 2) * 6; };
      var p = findSpots(a[0]).sort(function (m, n) { return far(m) - far(n); })[0], o;
      if (!p) return;
      o = { k: a[0], r: p.r, c: p.c, paid: 0 };
      town.items.push(o); save();
      idle();
      o.popAt = state.t; o.glowAt = state.t;
      look(cx(o), ROWS[o.r] - 80); burst(cx(o), ROWS[o.r] - 130); puff(cx(o), ROWS[o.r], 5);
      state.dani.tx = Math.max(60, cx(o) - 110); state.dani.ty = PATHS[Math.min(2, o.r)]; state.dani.hopAt = state.t;
      if (window.SFX) SFX.finish();
      talk(a[2]);
      openShop(4000);
    }, wait);
  }
  function moveIn(first) {
    var had = state.people.length, q;
    syncPeople();
    if (state.people.length > had) { q = state.people[state.people.length - 1]; q.k = Math.min(2, state.item ? state.item.r : 0); q.y = PATHS[q.k]; q.x = Math.max(40, state.cam.x - state.W / scale() / 2 - 30); q.dir = 1; q.v = 60; }
    else q = state.people[Math.floor(Math.random() * state.people.length)];
    if (first) talk(first);
    setTimeout(function () { if (q) { q.hopAt = state.t; say(q, '이사 왔어요!'); } }, first ? 1500 : 900);
    openShop(3000);
  }
  function say(who, text) { state.bub = { who: who, text: text, at: state.t }; voice(text); }
  function talk(text) { say(state.dani, text); }
  function voice(text) { if (window.TTS && TTS.supported) TTS.speak(text, 'ko-KR', { wait: false }); }

  /* ---------- 반짝이 · 먼지 · 동전 ---------- */

  function puff(x, y, n) { for (var i = 0; i < n; i++) state.fx.push({ x: x + (Math.random() - 0.5) * 110, y: y - Math.random() * 16, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 30, r: 14 + Math.random() * 14, t: state.t, c: 'rgba(238, 228, 208,' }); }
  function burst(x, y) { for (var i = 0; i < 14; i++) { var a = i / 14 * 6.283; state.fx.push({ x: x, y: y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 130 - 40, star: true, r: 13, t: state.t }); } }
  function fly(x, y, n) { for (var i = 0; i < Math.min(8, Math.max(1, Math.round(n / 1000))); i++) state.coins.push({ x: x, y: y, t: state.t + i * 0.09 }); }

  /* ---------- 지갑 · 은행 ---------- */

  function showMoney() { el.money.textContent = won(Purse.get()); }
  function openPanel(html) { el.panelIn.innerHTML = html; el.panel.hidden = false; if (window.SFX) SFX.bubble(); }
  function closePanel() { el.panel.hidden = true; refresh(); }
  // 돈이 바뀌었을 수 있을 때 — 지을 것 카드의 흐림(poor)까지 다시
  function refresh() { if (state.mode === 'idle') shopScroll = el.bar.scrollLeft; if (state.mode === 'idle' || state.mode === 'pick') idle(); else showMoney(); }
  // 은행 = 통장 — 언제든 넣고 꺼내는 진짜 은행처럼 (2026-12-29 사용자: 지을 것을 정해 놓고 모으는 '목표 저금통' 대신 — 되살리지 마세요).
  // 저금이 '없어지는 것' 이 아니라 은행으로 옮겨 간 것임이 보이게, 동전이 날아가고 통장에 한 줄씩 적히며 도장이 쾅
  var BOOK = '<span class="vil-book"><img src="village/book.webp" alt=""><img class="face" src="art/dani.webp" alt=""></span>';
  var LOG = { 'in': ['저금', 'piggy', '+'], out: ['꺼냄', 'wallet', '-'], 'int': ['이자', 'coins', '+'] };
  var bankAct = '';
  function logRow(r) {
    var L = LOG[r[1]] || LOG.out;
    return '<div class="vil-line ' + r[1] + '"><small>' + r[0] + '</small><img src="village/' + L[1] + '.webp" alt=""><span>' + L[0] + '</span><b>' + L[2] + won(r[2]) + '</b></div>';
  }
  function openBank() {
    bankAct = '';
    if (Purse.newBook()) {
      openPanel('<div class="vil-newbook">' + BOOK.replace('</span>', '<b>다니 통장</b></span>') + '</div><h3>통장이 생겼어요!</h3><p>은행이 돈을 지켜 줘요.</p><div class="vil-row" id="goRow"></div>');
      btn('goRow', '통장 보기', function () { drawBank(''); }, 'go');
      if (window.SFX) SFX.finish();
      return voice('통장이 생겼어요! 은행이 돈을 지켜 줘요.');
    }
    var i = Purse.interest();
    if (i && window.SFX) SFX.finish();
    drawBank(i ? '이자 ' + won(i) + '이 붙었어요!' : '');
    if (i) voice('이자가 붙었어요!');
  }
  function btn(box, html, fn, cls, off) {
    var b = document.createElement('button');
    b.innerHTML = html; b.className = cls || ''; b.disabled = !!off;
    b.addEventListener('click', fn);
    $(box).appendChild(b);
  }
  function drawBank(msg, act, was) {   // act: 방금 한 것(put·take) · was: 그 전의 [지갑, 은행]
    var have = Purse.get(), kept = Purse.bank(), rows = Purse.log().map(logRow).join('');
    for (var i = Purse.log().length; i < 3; i++) rows += '<div class="vil-line"></div>';
    openPanel('<div class="vil-bank"><div><h3>다니 통장</h3>' +
      '<div class="vil-two"><div id="haveBox"><img src="village/wallet.webp" alt=""><small>지갑</small><b>' + won(have) + '</b></div><div id="keptBox">' + BOOK + '<small>은행</small><b>' + won(kept) + '</b></div></div>' +
      (msg ? '<p>' + msg + '</p>' : '') + '</div><div>' +
      '<div class="vil-log' + (act ? ' fresh' : '') + '" id="lineBox">' + rows + (act ? '<img class="seal" src="village/seal.webp" alt="">' : '') + '</div>' +
      '<div class="vil-row" id="actRow"></div><div class="vil-row" id="sumRow"></div></div></div>');
    [['put', '저금하기'], ['take', '꺼내기']].forEach(function (a) {
      btn('actRow', a[1], function () { bankAct = a[0]; if (window.SFX) SFX.tap(); drawBank(''); }, bankAct === a[0] ? '' : 'soft');
    });
    if (bankAct) [1000, 5000, 0].forEach(function (n) {
      var max = bankAct === 'put' ? have : kept;
      btn('sumRow', n ? won(n) : '모두', function () {
        var saved = bankAct === 'put' ? '은행에 잘 넣었어요. 언제든 꺼낼 수 있어요.' : '';
        Purse[bankAct](n || max); showMoney();
        drawBank(saved, bankAct, [have, kept]);
        if (saved) voice(saved);
      }, '', max < (n || 1));
    });
    if (act) moveCoins(was, act);
  }
  // 돈이 지갑과 은행 사이를 날아간 뒤, 통장 맨 윗줄에 도장이 쾅
  function moveCoins(was, act) {
    var h = $('haveBox'), k = $('keptBox'), a = act === 'put' ? h : k, b = act === 'put' ? k : h, line = $('lineBox'), n;
    var now = [Purse.get(), Purse.bank()], num = [h.querySelector('b'), k.querySelector('b')];
    num[0].textContent = won(was[0]); num[1].textContent = won(was[1]);
    var p = a.querySelector('img').getBoundingClientRect(), q = b.querySelector('img').getBoundingClientRect();
    for (n = 0; n < 5; n++) (function (i) {
      var c = document.createElement('img');
      c.src = 'shop/coin500.webp'; c.alt = ''; c.className = 'vil-flycoin';
      c.style.left = p.left + p.width / 2 - 16 + 'px'; c.style.top = p.top + p.height / 2 - 16 + 'px';
      el.panel.appendChild(c);
      setTimeout(function () { c.style.transform = 'translate(' + (q.left + q.width / 2 - p.left - p.width / 2) + 'px,' + (q.top + q.height / 2 - p.top - p.height / 2) + 'px)'; }, 40 + i * 110);
      setTimeout(function () { c.remove(); if (b.isConnected && window.SFX) SFX.ping(); }, 640 + i * 110);
    })(n);
    setTimeout(function () {
      if (!line.isConnected) return;
      num[0].textContent = won(now[0]); num[1].textContent = won(now[1]);
      b.classList.add('got'); line.classList.add('stamped');
      setTimeout(function () { if (line.isConnected && window.SFX) SFX.thud(); }, 260);
    }, 1080);
  }

  /* ---------- 진행 ---------- */

  function step(dt) {
    watering(dt);
    var c = state.cam, d = state.dani, dx, dy, len, sp;
    if (c.tx !== null) {
      var k = Math.min(1, dt * 4.5);
      c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k;
      var ox = c.x, oy = c.y; clampCam();
      if (Math.abs(c.tx - ox) + Math.abs(c.ty - oy) < 1.5) c.tx = c.ty = null;
    }
    dx = d.tx - d.x; dy = d.ty - d.y; len = Math.sqrt(dx * dx + dy * dy); sp = 230 * dt;
    d.walk = len > 3;
    if (d.walk) { if (Math.abs(dx) > 4) d.left = dx < 0; d.x += dx / len * Math.min(sp, len); d.y += dy / len * Math.min(sp, len); }
    state.people.forEach(function (p) {
      p.restAt -= dt;
      if (p.restAt < 0) { if (p.rest) { p.rest = false; p.restAt = 5 + Math.random() * 8; if (Math.random() < 0.4) p.dir *= -1; } else { p.rest = true; p.restAt = 1.5 + Math.random() * 2.5; p.v = 26 + Math.random() * 16; } }
      if (!p.rest) p.x += p.dir * p.v * dt;
      if (p.x < 30) p.dir = 1; if (p.x > WW - 30) p.dir = -1;
    });
    state.fx = state.fx.filter(function (f) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.star) f.vy += 220 * dt; return state.t - f.t < (f.star ? 1.1 : 0.7); });
    state.coins = state.coins.filter(function (f) { if (state.t - f.t > 0.8) { if (window.SFX) SFX.ping(); showMoney(); return false; } return true; });
    var hide = !state.playing || (state.mode !== 'idle' && state.mode !== 'pick');
    if (el.goal.hidden !== hide) el.goal.hidden = hide;
    if (state.rise && state.t - state.rise.t > RISE) risen();
    state.night += ((town.night ? 1 : 0) - state.night) * Math.min(1, dt * 3);
  }

  /* ---------- 그리기 ---------- */

  function draw() {
    var s = scale(), c = state.cam, ox = state.W / 2 - c.x * s, oy = state.H / 2 - c.y * s, bg = art('bg');
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0); ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#9fdcfb'; ctx.fillRect(0, 0, state.W, state.H);
    ctx.setTransform(state.dpr * s, 0, 0, state.dpr * s, ox * state.dpr, oy * state.dpr);
    if (ready(bg)) {
      for (var i = 0; i < LANDS.length && i * BW < WW + PEEK; i++) {
        if ((i + 1) * BW < c.x - state.W / s / 2 || i * BW > c.x + state.W / s / 2) continue;
        var pl = ready(art(LANDS[i])) ? art(LANDS[i]) : bg;
        ctx.drawImage(pl, i * BW, 0, BW + 1, WH);
      }
      if (oy > 0) {   // 그림 위로 이어지는 하늘
        var sk = ctx.createLinearGradient(0, 0, 0, -900);
        sk.addColorStop(0, SKY); sk.addColorStop(1, '#2f8fe6'); ctx.fillStyle = sk; ctx.fillRect(0, -1000, WW + PEEK, 1001);
      }
    }
    var N = state.night, list = [];
    if (N > 0.02) nightSky(N);

    town.items.forEach(function (o) { list.push({ y: ROWS[o.r], f: function () { drawItem(o); } }); });
    state.people.forEach(function (p) { list.push({ y: p.y, f: function () { drawPerson(p); } }); });
    list.push({ y: state.dani.y + 0.5, f: drawDani });
    if (moreLand()) ROWS.forEach(function (y, r) { list.push({ y: y - 1, f: function () { drawFence(y, r); } }); });
    list.sort(function (a, b) { return a.y - b.y; });

    if (state.mode === 'place') state.spots.forEach(function (p) {
      var x = (p.c + KIND[state.kind].w / 2) * COL, y = ROWS[p.r], w = KIND[state.kind].w * COL * 0.42, a = 0.55 + 0.25 * Math.sin(state.t * 5);
      ctx.fillStyle = 'rgba(255, 240, 150,' + a.toFixed(2) + ')'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x, y - 14, w, 24, 0, 0, 7); ctx.fill(); ctx.stroke();
    });
    list.forEach(function (o) { o.f(); });
    if (state.mode === 'place') state.spots.forEach(function (p) {   // 놓일 모습을 비치게
      var im = img(pic(state.kind)), w = KIND[state.kind].px * 0.62, x = (p.c + KIND[state.kind].w / 2) * COL;
      if (ready(im)) { ctx.save(); ctx.globalAlpha = 0.5; var h = Math.min(w * im.naturalHeight / im.naturalWidth, 105); w = h * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, x - w / 2, ROWS[p.r] - 12 - h, w, h); ctx.restore(); }
    });
    drawFx();
    drawBubble();

    // 동전은 지갑으로
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    var coin = img('shop/coin500.webp');
    state.coins.forEach(function (f) {
      var k = (state.t - f.t) / 0.8, x, y;
      if (k < 0 || !ready(coin)) return;
      x = f.x * s + ox; y = f.y * s + oy;
      ctx.drawImage(coin, x + (state.W - 60 - x) * k * k - 15, y - 50 * Math.sin(k * 3.14) + (-20 - y) * k * k - 15, 30, 30);
    });
  }
  function nightSky(N) {
    ctx.fillStyle = 'rgba(14, 26, 74,' + (0.62 * N).toFixed(3) + ')'; ctx.fillRect(-10, -900, WW + PEEK + 20, WH + 920);
    for (var i = 0; i < WW / 33; i++) {
      var x = (i * 397) % WW, y = 340 - (i * 211) % 1200, a = N * (0.5 + 0.4 * Math.sin(state.t * 2 + i));
      ctx.fillStyle = 'rgba(255, 250, 220,' + Math.max(0, a).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(x, y, i % 5 ? 2 : 3.4, 0, 7); ctx.fill();
    }
    var m = art('moon');
    if (ready(m)) { ctx.save(); ctx.globalAlpha = N; ctx.drawImage(m, 1180, 40, 110, 110 * m.naturalHeight / m.naturalWidth); ctx.restore(); }
  }

  // 그림 하나 — 밤에는 어둡게 한 뒤 창을 켬
  function sprite(n, x, y, w, h) {
    var im = art(n), N = state.night, lit = art(n + '-lit');
    if (!ready(im)) return;
    if (N > 0.02) ctx.filter = 'brightness(' + (1 - 0.42 * N).toFixed(2) + ')';
    ctx.drawImage(im, x, y, w, h);
    ctx.filter = 'none';
    if (N > 0.02 && LIT.indexOf(n) >= 0 && ready(lit)) { ctx.save(); ctx.globalAlpha = N * (ctx.globalAlpha || 1); ctx.drawImage(lit, x, y, w, h); ctx.restore(); }
  }
  function drawItem(o) {
    var K = KIND[o.k], x = cx(o), y = ROWS[o.r], w = K.px, h, z = 1, gl = state.t - (o.glowAt === undefined ? -9 : o.glowAt);
    shade(x, y, K.px * 0.52);
    if (state.item === o && state.mode === 'pick' || gl < 4) glow(x, y - 60, K.px * 0.8);
    if (state.item === o && state.mode === 'place') ctx.globalAlpha = 0.4;
    if (o.popAt !== undefined) { var k = (state.t - o.popAt) / 0.35; if (k < 1) z = Math.max(0.05, k * (2 - k) * (1 + 0.25 * Math.sin(k * 3.14))); else delete o.popAt; }
    if (o.k === 'apt') drawApt(o, x, y);
    else if (o.k === 'field') building(o, function () { drawField(o, x, y); }, x, y, w, w * ratio('field'));
    else {
      h = w * ratio(o.k);
      if (o.k === 'tree' || o.k === 'cherry' || o.k === 'fir') { ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, Math.sin(state.t * 1.1 + o.c) * 0.018, 1, 0, 0); sprite(o.k, -w * z / 2, -h * z, w * z, h * z); ctx.restore(); }
      else building(o, function () { sprite(o.k, x - w * z / 2, y - h * z, w * z, h * z); }, x, y, w, h);
      if (o.k === 'lamp' && state.night > 0.1) glow(x, y - h * 0.86, 90 * state.night);
      if (o.k === 'bank' && Purse.bank() && Math.sin(state.t * 0.9) > 0.96) glow(x, y - h, 60);
    }
    ctx.globalAlpha = 1;
  }
  // 다음 땅 앞의 울타리와 팻말
  function drawFence(y, r) {
    var w = 190, h = w * ratio('fence'), x = WW + 12;
    sprite('fence', x, y - h, w, h);
    if (r !== 2) return;
    var sw = 170, sh = sw * ratio('land'), sx = WW + 112;
    sprite('land', sx - sw / 2, y - sh + 6, sw, sh);
    ctx.fillStyle = '#6b4526'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '27px Jua, sans-serif'; ctx.fillText('새 땅', sx, y + 6 - sh * SIGN[0]);
    ctx.font = '24px Jua, sans-serif'; ctx.fillText(won(landCost()), sx, y + 6 - sh * SIGN[1]);
  }
  // 짓는 동안 — 아래부터 올라오고 비계(줄무늬)가 보임
  function building(o, f, x, y, w, h) {
    if (!(state.item === o && (state.mode === 'build' || state.mode === 'wait'))) return f();
    var e = Math.min(1, (state.t - state.hitAt) / 0.3), k = Math.max(0, state.hits - 1 + e) / 4;
    ctx.save(); ctx.globalAlpha = 0.25; f(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x - w, y - h * k, w * 2, h * k + 4); ctx.clip(); f(); ctx.restore();
    if (k < 1) { ctx.fillStyle = '#e9b766'; ctx.fillRect(x - w * 0.56, y - h * k - 5, w * 1.12, 8); ctx.fillRect(x - w * 0.54, y - h * k - 5, 7, h * k + 5); ctx.fillRect(x + w * 0.54 - 7, y - h * k - 5, 7, h * k + 5); }
    var hm = art('hammer'), a = Math.max(0, 1 - (state.t - state.hitAt) / 0.22);
    if (ready(hm)) { ctx.save(); ctx.translate(x + w * 0.42, y - h * k - 10); ctx.rotate(0.35 - a * 1.1); ctx.drawImage(hm, -10, -70, 70 * hm.naturalWidth / hm.naturalHeight, 70); ctx.restore(); }
  }
  // 새 층은 맨 아래(1층 위)에서 밀고 올라와 위층과 지붕이 통째로 쑥 올라감 — 늘 일자
  function drawApt(o, x, y) {
    var w = KIND.apt.px, n = o.f.length, k = 1;
    if (state.rise && state.rise.o === o) { k = Math.min(1, (state.t - state.rise.t) / RISE); k = 1 - Math.pow(1 - k, 3); }
    building(o, function () {
      var g = w * ratio('apt0'), top = y - g, i, h;
      h = n ? w * ratio('apt' + o.f[n - 1][0]) : 0;
      ctx.save(); ctx.beginPath(); ctx.rect(x - w, y - g - 4000, w * 2, 4000); ctx.clip();   // 1층 지붕선 아래로는 안 보이게
      top += h * (1 - k);
      for (i = n - 1; i >= 0; i--) { h = w * ratio('apt' + o.f[i][0]); top -= h; sprite('apt' + o.f[i][0], x - w / 2, top, w, h + 1); }
      h = w * ratio('roof'); sprite('roof', x - w / 2, top - h + 2, w, h);
      ctx.restore();
      sprite('apt0', x - w / 2, y - g, w, g + 1);
    }, x, y, w, w * (ratio('apt0') + ratio('roof')));
  }
  function drawPerson(p) {
    var hop = Math.max(0, Dani.hop(state.t - p.hopAt, 26, 0.5)), still = p.rest || hop > 0, beat = p.x / 24;   // 걸음은 간 거리에 맞춤 — 발이 미끄러져 보이지 않게
    var im = img(p.p.src[still ? 2 : Math.abs(Math.floor(beat)) % 2]), h = MAN * p.p.h, full = h / 0.915, w = full * 520 / 512;
    p.top = p.y - h;
    if (!ready(im)) return;
    shade(p.x, p.y, 24);
    ctx.save(); ctx.translate(p.x, p.y - hop - (still ? 0 : Math.abs(Math.sin(beat * 3.1416)) * 2)); if (p.dir < 0) ctx.scale(-1, 1);
    if (state.night > 0.02) ctx.filter = 'brightness(' + (1 - 0.35 * state.night).toFixed(2) + ')';
    ctx.drawImage(im, -w / 2, -full, w, full); ctx.filter = 'none'; ctx.restore();
  }
  function drawDani() {
    var d = state.dani, hop = Dani.hop(state.t - d.hopAt, 30, 0.5), n = hop > 2 ? 'jump' : d.walk ? (Math.floor(state.t * 7) % 2 ? 'walk1' : 'walk2') : 'stand', im = img('journey/dani-' + n + '.webp'), u = MAN * 0.95 / 462;
    if (!ready(im)) return;
    shade(d.x, d.y, 26);
    ctx.save(); ctx.translate(d.x, d.y - (hop > 0 ? hop : 0)); if (d.left) ctx.scale(-1, 1);
    if (state.night > 0.02) ctx.filter = 'brightness(' + (1 - 0.25 * state.night).toFixed(2) + ')';
    ctx.drawImage(im, -250 * u, -488 * u, 512 * u, 512 * u); ctx.filter = 'none'; ctx.restore();
    d.top = d.y - MAN * 0.95;
  }
  function shade(x, y, w) { ctx.fillStyle = 'rgba(40, 70, 40, 0.18)'; ctx.beginPath(); ctx.ellipse(x, y, w, Math.max(5, w * 0.1), 0, 0, 7); ctx.fill(); }
  function glow(x, y, r) {
    var g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r * 1.2), a = 0.55 + 0.15 * Math.sin(state.t * 4);
    g.addColorStop(0, 'rgba(255, 232, 130,' + a.toFixed(2) + ')'); g.addColorStop(1, 'rgba(255, 232, 130, 0)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
  }
  function drawFx() {
    var st = img('art/study/star.webp');
    state.fx.forEach(function (f) {
      var k = (state.t - f.t) / (f.star ? 1.1 : 0.7);
      if (f.star) { if (ready(st)) { ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.translate(f.x, f.y); ctx.rotate(k * 3); ctx.drawImage(st, -f.r, -f.r, f.r * 2, f.r * 2); ctx.restore(); } return; }
      ctx.fillStyle = f.c + (0.8 * (1 - k)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + k * 0.8), 0, 7); ctx.fill();
    });
  }
  function drawBubble() {
    var b = state.bub;
    if (!b || state.t - b.at > 2.8) { state.bub = null; return; }
    var half = state.W / scale() / 2, size = Math.max(22, 19 / scale()), w, x, y;
    ctx.font = size + 'px Jua, sans-serif'; w = ctx.measureText(b.text).width + size * 1.3;
    x = Math.max(state.cam.x - half + w / 2 + 8, Math.min(state.cam.x + half - w / 2 - 8, b.who.x)); y = (b.who.top || b.who.y - MAN) - size * 1.5;
    y = Math.max(state.cam.y - state.H / scale() / 2 + size * 1.2, y);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    var l = x - w / 2, r = x + w / 2, t = y - size * 0.9, bt = y + size * 0.8, q = size * 0.7, tip = Math.max(l + q + 10, Math.min(r - q - 10, b.who.x));
    ctx.beginPath(); ctx.moveTo(l + q, t); ctx.arcTo(r, t, r, bt, q); ctx.arcTo(r, bt, l, bt, q); ctx.lineTo(tip + 9, bt); ctx.lineTo(tip, bt + 13); ctx.lineTo(tip - 9, bt);
    ctx.arcTo(l, bt, l, t, q); ctx.arcTo(l, t, r, t, q); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a4636'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.text, x, y);
  }

  /* ---------- 누르기 · 끌기 ---------- */

  var press = null;
  function at(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', function (e) {
    unlock();
    if (!state.playing) return;
    var p = at(e);
    press = { id: e.pointerId, x: p.x, y: p.y, cx: state.cam.x, cy: state.cam.y, drag: false };
    var f = state.item, w = toWorld(p.x, p.y);
    if (state.mode === 'pick' && f && f.k === 'field' && stage(f) === 'dry' && onField(f, w)) { press = null; state.water = true; return; }
    if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!press || press.id !== e.pointerId) return;
    var p = at(e), dx = p.x - press.x, dy = p.y - press.y;
    if (!press.drag && dx * dx + dy * dy < 196) return;
    press.drag = true;
    if (state.mode === 'build') return;
    state.cam.tx = state.cam.ty = null; state.cam.x = press.cx - dx / scale(); state.cam.y = press.cy - dy / scale(); clampCam();
  });
  canvas.addEventListener('pointerup', function (e) {
    if (!press || press.id !== e.pointerId) return;
    var p = at(e), drag = press.drag;
    press = null;
    if (state.mode === 'build') return hammer();
    if (!drag && state.mode !== 'wait') tap(toWorld(p.x, p.y));
  });
  canvas.addEventListener('pointercancel', function () { press = null; });
  // 손가락을 떼면 창이 열리는데, 뒤따라오는 click 이 그 창의 바깥(또는 '넓히기')을 눌러 버림 — click 이 안 생기게 막음
  canvas.addEventListener('touchend', function (e) { if (e.cancelable) e.preventDefault(); });

  function onField(o, w) { return Math.abs(w.x - cx(o)) < KIND.field.px * 0.6 && w.y < ROWS[o.r] + 20 && w.y > ROWS[o.r] - 150; }
  function tap(w) {
    var best = null, hit = null;
    if (state.mode === 'place') {
      state.spots.forEach(function (p) {
        var x = (p.c + KIND[state.kind].w / 2) * COL, d = Math.abs(w.x - x) / (KIND[state.kind].w * COL * 0.5) + Math.abs(w.y - (ROWS[p.r] - 50)) / 85;
        if (d < 1.9 && (!best || d < best.d)) best = { d: d, p: p };
      });
      if (best) placeAt(best.p);
      return;
    }
    if (state.mode === 'pick' && state.item && state.item.k === 'field' && onField(state.item, w) && farmTap(state.item)) return;
    if (moreLand() && w.x > WW + 6) { if (window.SFX) SFX.tap(); return askLand(); }
    state.people.forEach(function (p) { if (Math.abs(w.x - p.x) < 38 && w.y > p.y - MAN - 10 && w.y < p.y + 14) hit = p; });
    if (hit) { hit.hopAt = state.t; hit.rest = true; hit.restAt = 2.5; if (window.SFX) SFX.boing(); return say(hit, HELLO[Math.floor(Math.random() * HELLO.length)]); }
    var d = state.dani;
    if (Math.abs(w.x - d.x) < 38 && w.y > d.y - MAN && w.y < d.y + 10) { d.hopAt = state.t; if (window.SFX) SFX.boing(); return; }
    town.items.forEach(function (o) {   // 앞줄(아래)이 이김
      var K = KIND[o.k], hw = Math.max(40, K.px * 0.5), y = ROWS[o.r];
      if (Math.abs(w.x - cx(o)) < hw && w.y < y + 14 && w.y > y - Math.max(70, heightOf(o)) && (!best || o.r >= best.r)) best = o;
    });
    if (best) { if (window.SFX) SFX.tap(); return pick(best); }
    if (state.mode === 'pick') idle();
    d.tx = Math.max(40, Math.min(WW - 40, w.x));
    d.ty = PATHS.reduce(function (a, b) { return Math.abs(b - w.y) < Math.abs(a - w.y) ? b : a; });
  }

  /* ---------- 단추 ---------- */

  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (window.TTS && TTS.unlock) TTS.unlock();
    if (window.SFX && SFX.unlock) SFX.unlock();
  }
  function back() { window.location.href = Catalog.backHref('village.html'); }
  [el.back, $('startHome')].forEach(function (b) { if (b) b.addEventListener('click', back); });
  el.wallet.addEventListener('click', function () { unlock(); Purse.open(); });
  el.goal.addEventListener('click', function () { unlock(); openBank(); });
  $('panelClose').addEventListener('click', function () { if (window.SFX) SFX.tap(); closePanel(); });
  el.panel.addEventListener('click', function (e) { if (e.target === el.panel) closePanel(); });
  function nightIcon() { el.night.innerHTML = '<img src="village/' + (town.night ? 'sun' : 'moon') + '.webp" alt="">'; el.night.setAttribute('aria-label', town.night ? '낮' : '밤'); }
  el.night.addEventListener('click', function () { unlock(); town.night = !town.night; save(); nightIcon(); if (window.SFX) SFX.tap(); });
  el.startBtn.addEventListener('click', function () {
    unlock();
    el.start.hidden = true;
    state.playing = true;
    fit(); idle();
    look(cx(town.items.filter(function (o) { return o.k === 'bank'; })[0]), WH / 2);
    if (!town.gift) {
      town.gift = true; Purse.add(GIFT); save();
      state.dani.hopAt = state.t; fly(state.dani.x, state.dani.y - 80, GIFT);
      talk('선물 받았다! 집을 짓자!');
      idle();
    } else {
      talk('우리 마을이다!');
      var ripe = town.items.filter(function (o) { return o.k === 'field' && stage(o) === 2; })[0];
      if (ripe) setTimeout(function () { if (state.mode === 'idle') pick(ripe); }, 1500);   // 다 자란 밭으로 데려감
    }
    openShop(1800);
  });
  window.addEventListener('pagehide', function () { save(); if (window.TTS) TTS.cancel(); });
  window.addEventListener('pageshow', refresh);

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; state.t += dt;
    step(dt); draw();
  }
  nightIcon();
  idle();
  fit();
  syncPeople();
  requestAnimationFrame(frame);
})();
