/* =========================================================================
 * 다니랜드 - 다니의 케이크 가게 (놀이, 2026-12-29 사용자: 카페·아이스크림 가게와 결이 다르게)
 *
 * 주문대로 맞추는 놀이가 아니라 **정답 없이 마음껏 꾸며 생일잔치를 여는** 놀이입니다 — 점수·틀림·시간 제한을 넣지 마세요.
 *   · 생일 케이크 — 초대장(누구 생일 · 좋아하는 것 귀띔, 안 따라도 됨) → 빙글빙글 젓기 → 오븐 → 꾸미기 → 잔치(초 끄기 → 손님을 눌러 한 조각씩 나눠 주기 → 다 같이 냠냠) → 선물 돈
 *   · 마음대로 꾸미기 — 꾸미기만. '다 됐어요!' 를 누르면 앨범에 들어감
 *   · 케이크 앨범 — 만든 케이크를 그림이 아니라 데이터로 담아 다시 그림(KEEP 개까지)
 * 마을(village.js)에 이웃이 다섯이 되면 건물이 생기고 놀이 목록에도 보입니다(data.js 의 town: 'cake').
 * 마을 밭에서 거둔 것(daniland.pantry { 작물: 개수 })은 '올리기' 에 개수와 함께 나오고, 놓으면 하나씩 줄어듭니다.
 *
 * 케이크 c = { n: 층 수, col: [층마다 색 번호], dots: [[x, y, 색]…] 짠 크림, items: [[이름, x, y]…] 올린 것 }
 *   STAND: 받침 그림에서 케이크 바닥(y 0)이 오는 높이 비율 · UNDER: 케이크 바닥 아래로 받침이 내려오는 길이
 *   좌표는 맨 아래층 폭이 1000 인 자리 — 가운데가 x 0, 맨 아래층 그림의 바닥이 y 0, 위가 음수.
 * 그림은 Codex(cake/). 흰 층·흰 크림을 색마다 곱하기로 물들여 씀(tint). TIER·BOWL·OVEN·COUNTER_V 는 그림에서 잰 비율이라 그림을 바꾸면 다시 재세요.
 * ========================================================================= */

(function () {
  var ALBUM_KEY = 'daniland.cakes', GIFT_KEY = 'daniland.cakegift', PANTRY_KEY = 'daniland.pantry';
  var GIFT = 500, GIFT_MAX = 3, STAND = 0.44, UNDER = 380, KEEP = 12, DOT_MAX = 420, ITEM_MAX = 70, DOT = 92, DOT_GAP = 54;
  var COUNTER_V = { k: { wide: 0.55, tall: 0.448 }, p: { wide: 0.602, tall: 0.552 } };
  var TIER = { top: 0.29, ry: 0.27 };                       // 층 그림: 위 타원 가운데 높이 · 그 세로 반지름 (그림 높이 비율)
  var TIER_W = [1000, 730, 480], TIER_UP = [1, 1.12, 1.3];  // 층마다 폭 · 세로로 조금 늘이기
  var BOWL = { y: 0.182, rx: 0.472, ry: 0.158 };               // 그릇 속 타원
  var OVEN = [0.14, 0.42, 0.86, 0.79];                         // 오븐 창 [왼쪽, 위, 오른쪽, 아래]

  var COLORS = [
    { name: '하양', c: '#ffffff' }, { name: '분홍', c: '#ffbccb' }, { name: '초코', c: '#a8714e' },
    { name: '하늘', c: '#b4defb' }, { name: '민트', c: '#b9ebc9' }, { name: '노랑', c: '#ffe894' }
  ];
  // w: 폭 · farm: 밭에서 거둔 것(개수만큼) · foot: 누른 곳에 바닥이 옴
  var ITEMS = {
    berry:   { name: '딸기',      src: 'cake/berry.webp', w: 125 },
    cherry:  { name: '체리',      src: 'cafe/t-cherry.webp', w: 105 },
    blue:    { name: '블루베리',  src: 'cake/blue.webp', w: 135 },
    slice:   { name: '오렌지',    src: 'cafe/t-slice.webp', w: 165 },
    choco:   { name: '초콜릿',    src: 'cake/choco.webp', w: 125 },
    macaron: { name: '마카롱',    src: 'cake/macaron.webp', w: 150 },
    flower:  { name: '꽃',        src: 'cake/flower.webp', w: 145 },
    star:    { name: '별 사탕',   src: 'cake/star.webp', w: 120 },
    heart:   { name: '하트',      src: 'cake/heart.webp', w: 120 },
    candle:  { name: '초',        src: 'cake/candle.webp', w: 44, foot: true },
    'f-berry':   { name: '딸기',   src: 'village/berry.webp', w: 170, farm: 'berry' },
    'f-carrot':  { name: '당근',   src: 'village/carrot.webp', w: 130, farm: 'carrot' },
    'f-corn':    { name: '옥수수', src: 'village/corn.webp', w: 150, farm: 'corn' },
    'f-pumpkin': { name: '호박',   src: 'village/pumpkin.webp', w: 180, farm: 'pumpkin' }
  };
  var TOPS = ['berry', 'cherry', 'blue', 'slice', 'choco', 'macaron', 'flower', 'star', 'heart'];
  var FARM = ['f-berry', 'f-carrot', 'f-corn', 'f-pumpkin'];

  // 생일인 이웃 — like: 좋아하는 것(귀띔). 그림은 잔치 옷을 입은 cake/p-<id>-1(손뼉 치며 노래)·2(두 팔 들고 환호) — 마을 그림을 그대로 쓰면
  // 잔치 느낌이 안 남(2026-12-30 사용자). 칸 440×512, 허리에서 잘려 바닥에 붙어 있음. k: 어른·다니 그림이 아이들보다 작게 그려져 맞춤
  var PEOPLE = [
    { id: 'grandma', name: '할머니', k: 1.2, like: 'berry' }, { id: 'grandpa', name: '할아버지', k: 1.2, like: 'choco' }, { id: 'mom', name: '엄마', k: 1.24, like: 'flower' },
    { id: 'boy', name: '친구', k: 1, like: 'star' }, { id: 'girl', name: '친구', k: 1, like: 'macaron' }, { id: 'cap', name: '친구', k: 1, like: 'blue' }, { id: 'band', name: '친구', k: 1, like: 'heart' }
  ], DANI = { id: 'dani', k: 1.16 };
  // 식탁 위 [그림, 가로 자리(가운데에서, 화면 폭 비율), 바닥 높이(식탁 비율), 폭(사람 칸 폭 비율)] — 뒤엣것부터
  var TABLE = {
    wide: [['x-box2', -0.41, 0.36, 0.3], ['x-candy', 0.27, 0.3, 0.42], ['x-box1', 0.41, 0.46, 0.56], ['x-juice', -0.27, 0.42, 0.26], ['x-cookie', -0.33, 0.8, 0.62], ['x-bear', 0.31, 0.86, 0.5], ['x-box3', 0.44, 0.9, 0.36], ['x-juice', -0.45, 0.94, 0.28]],
    tall: [['x-box2', -0.41, 0.33, 0.3], ['x-box1', 0.39, 0.32, 0.36], ['x-cookie', -0.34, 0.97, 0.44], ['x-bear', 0.37, 0.97, 0.4]]
  };
  // 생일 축하 노래 [음, 박]
  var SONG = [[392, 0.75], [392, 0.25], [440, 1], [392, 1], [523, 1], [494, 2], [392, 0.75], [392, 0.25], [440, 1], [392, 1], [587, 1], [523, 2],
    [392, 0.75], [392, 0.25], [784, 1], [659, 1], [523, 1], [494, 1], [440, 2], [698, 0.75], [698, 0.25], [659, 1], [523, 1], [587, 1], [523, 2]];

  function $(id) { return document.getElementById(id); }
  var canvas = $('canvas'), ctx = canvas.getContext('2d');
  var el = { stage: $('stage'), tools: $('tools'), tabs: $('tabs'), quest: $('questLabel'), start: $('startOverlay'), end: $('endOverlay'), panel: $('panel'), panelIn: $('panelIn') };

  var IMG = {};
  function img(src) { if (!IMG[src]) { var im = new Image(); im.onload = function () { state.ver++; }; im.src = src; IMG[src] = im; } return IMG[src]; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function art(n) { return img('cake/' + n + '.webp'); }

  function blank() { return { n: 1, col: [0, 0, 0], dots: [], items: [] }; }
  var state = {
    act: 'party', phase: 'off',      // off · mix · bake · deco · party
    who: null, cake: blank(), group: 'tier', color: 1, cream: 0, item: 'berry', past: [], ver: 0,
    mix: 0, whisk: null, spin: 0, bakeAt: 0,
    grab: null, stroke: null,
    lit: [], litAt: 0, outAt: 0, note: 0, noteAt: 0, cutAt: 0, cut: 0, giveAt: 0, fed: [],
    fx: [], say: null, hopAt: -9, t: 0, W: 0, H: 0, dpr: 1
  };
  ['bg-wide', 'bg-tall', 'party-wide', 'party-tall', 'tier', 'stand', 'dollop', 'bowl', 'whisk', 'oven', 'flame', 'x-balloon', 'x-box1', 'x-box2', 'x-box3', 'x-juice', 'x-cookie', 'x-candy', 'x-bear', 'slice', 'inside'].forEach(art);
  Object.keys(ITEMS).forEach(function (k) { if (!ITEMS[k].farm) img(ITEMS[k].src); });
  PEOPLE.concat(DANI).forEach(function (p) { [1, 2, 3, 4].forEach(function (n) { art('p-' + p.id + '-' + n); }); });
  if (window.Dani) Dani.preload('dani', 'chef');

  /* ---------- 저장 ---------- */

  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function album() { var a = read(ALBUM_KEY, []); return Array.isArray(a) ? a.filter(function (o) { return o && o.c && o.c.n && o.c.dots && o.c.items; }) : []; }
  function keep() {
    var d = new Date(), a = album();
    a.unshift({ d: (d.getMonth() + 1) + '/' + d.getDate(), who: state.act === 'party' ? state.who.name : '', c: state.cake });
    a = a.slice(0, KEEP);
    while (a.length && !write(ALBUM_KEY, a)) a.pop();   // 자리가 모자라면 오래된 것부터 뺌
  }
  function gift() {   // 하루 세 번까지
    var n = new Date(), day = n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate(), v = read(GIFT_KEY, {});
    if (v.day !== day) v = { day: day, n: 0 };
    if (v.n >= GIFT_MAX) return 0;
    v.n++;
    if (!write(GIFT_KEY, v)) return 0;
    Purse.add(GIFT); Purse.dayDone();
    return GIFT;
  }
  function pantry(k, d) { var v = read(PANTRY_KEY, {}), n = Math.max(0, Math.floor(v[k] || 0)); if (d) { v[k] = Math.max(0, n + d); write(PANTRY_KEY, v); } return n; }

  /* ---------- 케이크 그리기 ---------- */

  var tinted = {};
  function tint(n, i) {   // 흰 그림을 색으로 물들인 것
    var im = art(n), k = n + i, c, x;
    if (!ready(im)) return null;
    if (i === 0) return im;
    if (tinted[k]) return tinted[k];
    c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; x = c.getContext('2d');
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = COLORS[i].c; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    return (tinted[k] = c);
  }
  function tier(i) {   // i 번째 층의 자리 { w, h, top(그림 위), mid(위 타원 가운데), ry, foot(바닥 타원 가운데) }
    var im = art('tier'), r = ready(im) ? im.naturalHeight / im.naturalWidth : 0.5, w = TIER_W[i], h = w * r * TIER_UP[i], ry = TIER.ry * h;
    var foot = i ? tier(i - 1).mid : -ry;
    return { w: w, h: h, ry: ry, foot: foot, top: foot + ry - h, mid: foot + ry - h + TIER.top * h };
  }
  function topOf(c) { return tier(c.n - 1).top; }
  function tierAt(c, x, y) {   // 누른 곳의 층 번호 (-1 이면 케이크 밖)
    for (var i = c.n - 1; i >= 0; i--) {
      var b = tier(i), k = x / (b.w / 2);
      if (Math.abs(k) >= 1) continue;
      var e = b.ry * Math.sqrt(1 - k * k);
      if (y > b.mid - e - 14 && y < b.foot + e) return i;
    }
    return -1;
  }
  // x0, y0: 케이크 바닥 가운데의 화면 자리 · s: 배율
  function drawCake(c, m, x0, y0, s) {
    var i, b, im;
    c.save(); c.translate(x0, y0); c.scale(s, s); c.imageSmoothingQuality = 'high';
    im = art('stand');
    if (ready(im)) { var sw = 1220, sh = sw * im.naturalHeight / im.naturalWidth; c.drawImage(im, -sw / 2, -sh * STAND, sw, sh); }
    for (i = 0; i < m.n; i++) { b = tier(i); im = tint('tier', m.col[i] || 0); if (im) c.drawImage(im, -b.w / 2, b.top, b.w, b.h); }
    m.dots.forEach(function (d) { im = tint('dollop', d[2]); if (im) { var h = DOT * im.height / im.width; c.drawImage(im, d[0] - DOT / 2, d[1] - h / 2, DOT, h); } });
    m.items.forEach(function (o) {
      var K = ITEMS[o[0]]; if (!K) return;
      im = img(K.src); if (!ready(im)) return;
      var h = K.w * im.naturalHeight / im.naturalWidth;
      c.drawImage(im, o[1] - K.w / 2, K.foot ? o[2] - h : o[2] - h / 2, K.w, h);
    });
    c.restore();
  }
  // 꾸미는 케이크는 바뀔 때만 다시 그려 둠
  var buf = document.createElement('canvas'), bufKey = '';
  var BX = 640, BUP = 1500, BDOWN = UNDER;
  function cakeImage(s) {
    var k = state.ver + '|' + s.toFixed(4) + '|' + state.dpr + '|' + state.cut.toFixed(2), z = s * state.dpr;
    if (k !== bufKey) {
      bufKey = k;
      buf.width = Math.ceil(BX * 2 * z); buf.height = Math.ceil((BUP + BDOWN) * z);
      if (state.cut > 0.02) putCut(buf.getContext('2d'), state.cake, BX * z, BUP * z, z, CUT0, CUT0 + CUT_ALL * state.cut / Math.max(state.fed.length, guests(geom()).length));
      else drawCake(buf.getContext('2d'), state.cake, BX * z, BUP * z, z);
    }
    return buf;
  }
  /* 잘라 낸 케이크 — 앞쪽 오른편(CUT0 도)부터 시계 방향으로 한 조각씩 빠지고, 자른 자리에 속(빵·크림·딸기, cake/inside)이 보임.
     각도는 위에서 본 것: 0 오른쪽 · 90 앞 · 180 왼쪽. 뒤쪽 절반은 끝까지 남음 */
  var CUT0 = 14, CUT_ALL = 152;
  function putCut(c, m, x0, y0, s, a1, a2) {
    function gone(x, y) {
      var i = Math.max(0, tierAt(m, x, y)), b = tier(i), k = Math.max(-1, Math.min(1, x / (b.w / 2))), v = (y - b.mid) / b.ry;
      var a = (v < Math.sqrt(1 - k * k) ? Math.atan2(v, k) : Math.acos(k)) * 180 / Math.PI;
      return a > a1 - 5 && a < a2 + 5;
    }
    drawCake(c, { n: m.n, col: m.col, dots: m.dots.filter(function (d) { return !gone(d[0], d[1]); }), items: m.items.filter(function (o) { return !gone(o[1], o[2]); }) }, x0, y0, s);
    var im = art('inside'), i, r1 = a1 * Math.PI / 180, r2 = a2 * Math.PI / 180;
    if (!ready(im)) return;
    c.save(); c.translate(x0, y0); c.scale(s, s);
    for (i = 0; i < m.n; i++) {
      var b = tier(i), R = b.w / 2 * 0.985, h = b.foot - b.mid;
      c.save(); c.beginPath(); c.moveTo(0, b.mid); c.lineTo(R * Math.cos(r1), b.mid + b.ry * Math.sin(r1)); c.ellipse(0, b.foot, R, b.ry, 0, r1, r2); c.lineTo(R * Math.cos(r2), b.mid + b.ry * Math.sin(r2)); c.closePath(); c.clip();
      if (!i) { c.fillStyle = '#fbf3e6'; c.fillRect(-R, b.mid, R * 2, h + b.ry * 2); }
      [[r1, Math.cos(r1) > 0], [r2, Math.cos(r2) < 0]].forEach(function (f, n) {
        if (!f[1]) return;
        var px = R * Math.cos(f[0]), py = b.ry * Math.sin(f[0]), iw = im.naturalWidth, ih = im.naturalHeight;
        c.save(); c.transform(px / iw, py / iw, 0, h / ih, 0, b.mid); c.drawImage(im, 0, 0);
        c.fillStyle = n ? 'rgba(150, 90, 40, 0.13)' : 'rgba(150, 90, 40, 0.05)'; c.fillRect(0, 0, iw, ih); c.restore();
        c.strokeStyle = COLORS[m.col[i] || 0].c; c.lineWidth = 34; c.lineJoin = 'round';   // 겉에 바른 크림
        c.beginPath(); c.moveTo(0, b.mid); c.lineTo(px, b.mid + py); c.lineTo(px, b.foot + py); c.stroke();
      });
      c.restore();
    }
    c.restore();
  }
  function putCake(g) { var b = cakeImage(g.s); ctx.drawImage(b, g.x - BX * g.s, g.y - BUP * g.s, BX * 2 * g.s, (BUP + BDOWN) * g.s); }

  /* ---------- 단계 ---------- */

  function quest(t) { if (el.quest.textContent !== t) el.quest.textContent = t; }
  function begin(act) {
    unlock();
    el.start.hidden = true; el.end.hidden = true; el.panel.hidden = true;
    state.act = act; state.cake = blank(); state.past = []; state.ver++;
    state.fx = []; state.say = null; state.mix = 0; state.whisk = null; state.bakeAt = 0; state.lit = []; state.outAt = 0; state.cutAt = 0; state.cut = 0; state.fed = []; state.grab = null; state.stroke = null;
    if (act === 'free') return deco();
    var who = PEOPLE[Math.floor(Math.random() * PEOPLE.length)];
    if (who === state.who) who = PEOPLE[(PEOPLE.indexOf(who) + 1) % PEOPLE.length];
    state.who = who;
    phase('mix'); invite();
  }
  function phase(p) {
    state.phase = p;
    if (p !== 'deco') { el.tabs.hidden = true; el.tabs.innerHTML = ''; el.tools.innerHTML = ''; el.tools.hidden = true; }
    quest({ mix: '빙글빙글 저어요', bake: '오븐에 넣어요', deco: '마음껏 꾸며요', party: '초를 톡톡 꺼요' }[p] || '');
    fit();
  }
  function hasFinal(w) { var c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 > 0; }
  function invite() {
    var p = state.who, like = ITEMS[p.like].name;
    var a = p.name + ' 생일이에요!', b = p.name + (hasFinal(p.name) ? '은 ' : '는 ') + like + (hasFinal(like) ? '을' : '를') + ' 좋아해요.';
    el.panelIn.innerHTML = '<div class="ck-card"><span class="ck-who"><img src="cake/p-' + p.id + '-2.webp" style="--k:' + p.k + '" alt=""></span><img class="ck-gift" src="cake/gift.webp" alt=""></div><h3>' + a + '</h3><p><img src="' + ITEMS[p.like].src + '" alt="">' + b + '</p><button class="vil-go" id="inviteGo">시작</button>';
    $('inviteGo').addEventListener('click', closePanel);
    el.panel.hidden = false;
    voice(a + ' ' + b);
  }
  function closePanel() { el.panel.hidden = true; if (window.SFX) SFX.tap(); }

  function deco() {
    el.tabs.hidden = false; el.tools.hidden = false;
    phase('deco');
    setGroup('tier'); fit();
    voice('마음껏 꾸며요');
  }

  /* ---------- 꾸미기 단추 ---------- */

  function tool(src, name, on, fn, badge) {
    var b = document.createElement('button');
    b.className = 'ic-tool ck-tool' + (on ? ' on' : '');
    b.innerHTML = (src.charAt(0) === '#' ? '<i style="background:' + src + '"></i>' : '<img src="' + src + '" alt="" draggable="false">') + '<span>' + name + '</span>' + (badge ? '<em>' + badge + '</em>' : '');
    b.addEventListener('click', function () { unlock(); if (window.SFX) SFX.tap(); fn(); });
    el.tools.appendChild(b);
  }
  function setGroup(g) {
    var keepScroll = g === state.group ? el.tools.scrollLeft : 0;
    state.group = g;
    el.tools.innerHTML = '';
    if (g === 'tier') {
      [1, 2, 3].forEach(function (n) { tool('cake/tier.webp', n + '층', state.cake.n === n, function () { setTiers(n); }); });
      COLORS.forEach(function (c, i) { tool(c.c, c.name, state.color === i, function () { mark(); state.color = i; state.cake.col = [i, i, i]; state.ver++; setGroup('tier'); }); });
    } else if (g === 'cream') COLORS.forEach(function (c, i) { tool(c.c, c.name, state.cream === i, function () { state.cream = i; setGroup('cream'); }); });
    else {
      if (g === 'candle') state.item = 'candle'; else if (state.item === 'candle') state.item = 'berry';
      FARM.forEach(function (k) { var n = pantry(ITEMS[k].farm); if (g === 'top' && n) tool(ITEMS[k].src, ITEMS[k].name, state.item === k, function () { state.item = k; setGroup('top'); }, n); else if (state.item === k) state.item = 'berry'; });
      (g === 'candle' ? ['candle'] : TOPS).forEach(function (k) { tool(ITEMS[k].src, ITEMS[k].name, state.item === k, function () { state.item = k; setGroup(g); }); });
    }
    el.tools.scrollLeft = keepScroll;
    el.tabs.innerHTML = '';
    [['tier', 'cake/tier.webp', '케이크'], ['cream', 'cake/dollop.webp', '크림'], ['top', 'cake/berry.webp', '올리기'], ['candle', 'cake/candle.webp', '초']].forEach(function (a) { tab(a[1], a[2], g === a[0], function () { setGroup(a[0]); }); });
    tab('art/play/undo.webp', '되돌리기', false, undo, 'gap');
    var b = document.createElement('button');
    b.className = 'ck-done'; b.textContent = '다 됐어요!';
    b.addEventListener('click', finish);
    el.tabs.appendChild(b);
  }
  function tab(src, name, on, fn, cls) {
    var b = document.createElement('button');
    b.className = (on ? 'on ' : '') + (cls || ''); b.setAttribute('aria-label', name);
    b.innerHTML = '<img src="' + src + '" alt="" draggable="false">';
    b.addEventListener('click', function () { unlock(); if (window.SFX) SFX.tap(); fn(); });
    el.tabs.appendChild(b);
  }
  function mark() { state.past.push(JSON.stringify(state.cake)); if (state.past.length > 40) state.past.shift(); }
  function count(c, k) { return c.items.filter(function (o) { return o[0] === k; }).length; }
  function settle(was, now) { FARM.forEach(function (k) { var d = count(was, k) - count(now, k); if (d) pantry(ITEMS[k].farm, d); }); }   // 밭에서 온 것은 없어진 만큼 돌려줌
  function undo() {
    if (!state.past.length) return;
    var was = state.cake; state.cake = JSON.parse(state.past.pop()); settle(was, state.cake); state.ver++;
    setGroup(state.group);
  }
  function setTiers(n) {
    if (n === state.cake.n) return;
    mark();
    var c = state.cake, was = { items: c.items };
    c.n = n;
    c.dots = c.dots.filter(function (d) { return tierAt(c, d[0], d[1]) >= 0; });
    c.items = c.items.filter(function (o) { return tierAt(c, o[1], o[2]) >= 0; });
    settle(was, c);
    state.ver++; state.hopAt = state.t; if (window.SFX) SFX.pop();
    setGroup('tier');
  }

  /* ---------- 잔치 ---------- */

  function finish() {
    if (state.phase !== 'deco') return;
    unlock();
    var c = state.cake;
    if (state.act === 'free') { keep(); if (window.SFX) SFX.finish(); state.phase = 'off'; el.start.hidden = false; return openAlbum(); }
    if (!count(c, 'candle')) { var b = tier(c.n - 1); [-0.24, 0, 0.24].forEach(function (d) { c.items.push(['candle', Math.round(d * b.w), Math.round(b.mid)]); }); }
    state.ver++;
    keep();
    state.lit = []; c.items.forEach(function (o, i) { if (o[0] === 'candle') state.lit.push(i); });
    state.litAt = state.t; state.note = 0; state.noteAt = state.t + 0.8; state.outAt = 0; state.cutAt = 0; state.cut = 0; state.fed = [];
    phase('party');
    var like = state.who.like, liked = c.items.some(function (o) { return o[0] === like || o[0] === 'f-' + like; });
    if (liked) setTimeout(function () { if (state.phase === 'party') state.say = { text: '우와, ' + ITEMS[like].name + '!', at: state.t, who: true }; }, 700);
  }
  function flameAt(i, g) { var o = state.cake.items[i], im = img(ITEMS.candle.src), h = ready(im) ? 44 * im.naturalHeight / im.naturalWidth : 180; return { x: g.x + o[1] * g.s, y: g.y + (o[2] - h) * g.s }; }
  function blow(x, y) {
    var g = geom(), best = -1, bd = 1e9;
    state.lit.forEach(function (i, n) { var f = flameAt(i, g), d = Math.abs(f.x - x) + Math.abs(f.y - y); if (d < bd) { bd = d; best = n; } });
    if (best < 0) return;
    var f = flameAt(state.lit[best], g);
    state.lit.splice(best, 1);
    for (var k = 0; k < 4; k++) state.fx.push({ smoke: true, x: f.x, y: f.y, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 30, r: 5 + Math.random() * 6, t: state.t, life: 1.2 });
    if (window.SFX) SFX.puff();
    if (state.lit.length) return;
    state.outAt = state.t; state.hopAt = state.t;
    quest('생일 축하해요!');
    if (window.SFX) SFX.finish();
    voice('생일 축하해요!');
    party(60);
  }
  function party(n) {
    var c = ['#ff8fab', '#ffd35c', '#7cc9f5', '#8fdcae', '#ff9f5c'];
    for (var i = 0; i < n; i++) state.fx.push({ paper: c[i % 5], x: Math.random() * state.W, y: -20 - Math.random() * state.H * 0.5, vx: (Math.random() - 0.5) * 40, vy: 90 + Math.random() * 90, r: 5 + Math.random() * 5, t: state.t, life: 5, a: Math.random() * 6 });
  }
  function endParty() {
    state.phase = 'off';
    var got = gift();
    $('endGift').hidden = !got;
    $('endGift').querySelector('span').textContent = '선물 ' + Purse.won(GIFT);
    paint($('endCake'), state.cake, 300, 230);
    el.end.hidden = false;
    if (got && window.SFX) setTimeout(SFX.ping, 500);
  }

  /* ---------- 앨범 ---------- */

  // 케이크 하나를 w×h 칸에 꼭 맞게
  function paint(cv, c, w, h) {
    var z = Math.min(2, window.devicePixelRatio || 1), up = -topOf(c) + 230, s = Math.min(w / 1240, h / (up + UNDER + 10));
    cv.width = w * z; cv.height = h * z; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    drawCake(cv.getContext('2d'), c, w / 2 * z, (h - UNDER * s) * z, s * z);
  }
  function openAlbum() {
    var a = album();
    el.panelIn.innerHTML = '<h3 class="ck-title">케이크 앨범</h3><div class="ck-album" id="albumBox"></div>';
    a.forEach(function (o) {
      var b = document.createElement('button'), cv = document.createElement('canvas'), s = document.createElement('small');
      s.textContent = o.d + (o.who ? ' ' + o.who : '');
      b.appendChild(cv); b.appendChild(s); $('albumBox').appendChild(b);
      paint(cv, o.c, 128, 116);
      b.addEventListener('click', function () { if (window.SFX) SFX.bubble(); showCake(o); });
    });
    if (!a.length) $('albumBox').innerHTML = '<img src="art/play/cake.webp" alt="">';
    panelBack = null; el.panel.hidden = false;
  }
  var panelBack = null;
  function showCake(o) {
    el.panelIn.innerHTML = '<h3 class="ck-title">' + o.d + '</h3><canvas id="bigCake"></canvas>';
    paint($('bigCake'), o.c, Math.min(400, el.panelIn.clientWidth), Math.min(380, window.innerHeight - 150));
    panelBack = openAlbum;
  }

  /* ---------- 진행 ---------- */

  function step(dt) {
    state.fx = state.fx.filter(function (f) { f.x += f.vx * dt; f.y += f.vy * dt; return state.t - f.t < f.life; });
    if (state.phase === 'bake' && state.bakeAt && state.t - state.bakeAt > 5.2) { state.bakeAt = 0; if (window.SFX) SFX.finish(); state.hopAt = state.t; deco(); }
    if (state.phase !== 'party') return;
    if (state.lit.length && state.t >= state.noteAt) {   // 초가 켜져 있는 동안 생일 노래
      var n = SONG[state.note % SONG.length];
      if (window.SFX) SFX.note(n[0], n[1] * 0.5);
      state.fx.push({ note: true, x: state.W * (0.08 + Math.random() * 0.84), y: state.H * (0.3 + Math.random() * 0.2), vx: 10, vy: -34, r: 15 + Math.random() * 8, t: state.t, life: 2 });
      state.noteAt = state.t + n[1] * 0.5 + (state.note % SONG.length === SONG.length - 1 ? 1.5 : 0); state.note++;
    }
    if (state.outAt) {
      var left = hungry(geom()), last = state.fed[state.fed.length - 1];
      if (!state.cutAt && state.t - state.outAt > 2.6) { state.cutAt = state.giveAt = state.t; quest('케이크를 나눠 줘요'); }
      state.cut += (state.fed.length - state.cut) * Math.min(1, dt * 9);
      if (state.fed.length - state.cut < 0.01) state.cut = state.fed.length;
      state.fed.forEach(function (f) {   // 받아 든 순간부터 먹기 시작
        if (f.got || state.t - f.t < FLY) return;
        f.got = true; if (window.SFX) SFX.pop();
        state.say = { text: '냠냠!', at: state.t, id: f.id };
        if (f === state.fed[0]) voice('냠냠!');
      });
      if (state.cutAt && left.length && state.t - state.giveAt > 6) give(left[0].p.id);   // 가만히 있으면 하나씩 저절로
      if (state.cutAt && !left.length && last) { quest('냠냠!'); if (state.t - last.t > 6.5) endParty(); }
    }
  }

  function hungry(g) { return guests(g).filter(function (a) { return !fedAt(a.p.id); }); }
  function fedAt(id) { for (var i = 0; i < state.fed.length; i++) if (state.fed[i].id === id) return state.fed[i]; return null; }
  function give(id) { state.fed.push({ id: id, t: state.t }); state.giveAt = state.t; if (window.SFX) SFX.squish(); }

  /* ---------- 자리 ---------- */

  function fit() {
    var side = !!(window.matchMedia && matchMedia('(orientation: landscape) and (max-height: 500px)').matches);   // 눕힌 폰 — 세로가 더 나아서 일부러 돌리지는 않음(landscape.js 안 씀)
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0), screenH = document.documentElement.clientHeight || window.innerHeight;
    var under = side ? 0 : (el.tools.hidden ? 0 : el.tools.offsetHeight + 8) + (el.tabs.hidden ? 0 : el.tabs.offsetHeight + 8);
    var wrap = document.querySelector('.wrap'), pad = wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0;
    var h = Math.round(Math.max(side ? 180 : 250, screenH - top - under - pad - 4));
    el.stage.style.height = h + 'px';
    var w = el.stage.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    state.W = w; state.H = h; state.dpr = dpr;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  // cy: 판 뒤 끝 · x, y, s: 케이크 바닥 가운데와 배율
  function geom() {
    var W = state.W, H = state.H, tall = H > W * 1.05, p = state.phase === 'party', bg = art((p ? 'party' : 'bg') + (tall ? '-tall' : '-wide'));
    var iw = tall ? 1024 : 1536, ih = tall ? 1536 : 1024, cv = COUNTER_V[p ? 'p' : 'k'][tall ? 'tall' : 'wide'];
    var s = Math.max(W / iw, H / ih), bw = iw * s, bh = ih * s, want = p ? (tall ? 0.56 : 0.6) : tall ? 0.46 : 0.5;
    var by = Math.max(H - bh, Math.min(0, H * want - cv * bh));
    var g = { W: W, H: H, tall: tall, bg: bg, bx: (W - bw) / 2, by: by, bw: bw, bh: bh, cy: by + cv * bh };
    var room = -tier(state.cake.n - 1).top + (p ? 260 : 330);
    g.x = tall || p ? W * 0.5 : W * 0.55;
    g.s = Math.min(W * (p ? (tall ? 0.76 : 0.36) : tall ? 0.84 : 0.5) / 1240, H * (p ? 0.8 : 0.95) / (room + UNDER));
    if (p && state.cutAt) { var z = Math.min(1, (state.t - state.cutAt) / 0.7); g.s *= 1 - 0.34 * z * z * (3 - 2 * z); }   // 나눠 먹을 때는 조금 작아져 손님 접시가 보임
    g.y = H * 0.98 - UNDER * g.s;
    return g;
  }

  /* ---------- 그리기 ---------- */

  // 잔치 손님 — 칸 폭 w, 식탁 뒤 끝 y 에 허리가 닿음. 노래하는 동안엔 좌우로 흔들흔들, 초가 꺼지면 두 팔 들고 폴짝,
  // 케이크를 받으면 앙(3) → 볼이 빵빵하게 오물오물(4)을 되풀이
  var FLY = 0.7;
  function guests(g) {   // 뒤에 그릴 사람부터 { p, x, y, w }
    var W = g.W, tall = g.tall, cw = Math.min(W * (tall ? 0.46 : 0.235), g.cy * 0.62), who = state.who, o = PEOPLE.filter(function (p) { return p !== who; });
    var row = tall ? [[o[0], -0.4], [o[3], 0.4], [who, -0.17], [DANI, 0.19]] : [[o[0], -0.29], [o[1], 0.29], [o[2], -0.43], [o[3], 0.43], [who, -0.125], [DANI, 0.125]];
    // o 는 늘 어른이 앞이라 어른과 친구가 섞임
    row = row.map(function (a, i) { return { p: a[0], x: W / 2 + a[1] * W, y: g.cy, w: cw * (a[0] === who ? 1.08 : i < row.length - 2 ? 0.92 : 1), i: i }; });
    if (tall) row.unshift({ p: o[4], x: W / 2, y: g.cy - cw * 0.42, w: cw * 0.8, i: 3 });   // 가운데 뒤
    row.cw = cw;
    return row;
  }
  function person(a) {
    var p = a.p, i = a.i, fed = fedAt(p.id), k = fed ? state.t - fed.t - FLY : -1, chew = k >= 0 && (k % 2.1) > 0.75;
    var n = k >= 0 ? (chew ? 4 : 3) : !state.outAt || (state.cutAt && !fed) ? 1 : 2, im = art('p-' + p.id + '-' + n), w = a.w * p.k, h;
    if (!ready(im)) im = art('p-' + p.id + '-1');
    if (!ready(im)) return;
    h = w * im.naturalHeight / im.naturalWidth;
    ctx.save(); ctx.translate(a.x, a.y + h * (n > 2 ? 0.005 : 0.07) - (n === 2 ? hopOf(i) * h * 0.065 : 0));
    if (n === 1) { ctx.rotate(Math.sin(state.t * 3.1 + (i % 2) * 0.5) * 0.035); ctx.scale(1, 1 + 0.012 * Math.sin(state.t * 6.2 + i)); }
    else if (n === 3) { ctx.rotate(0.03 * Math.min(1, (k % 2.1) / 0.3)); }   // 포크 쪽으로 앙
    else if (n === 4) { var q = Math.sin((k % 2.1) * 15); ctx.scale(1 + 0.012 * q, 1 - 0.014 * q); }   // 오물오물
    ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
  }
  function hopOf(i) { return state.outAt ? Math.abs(Math.sin((state.t - state.outAt) * 6 + i)) : 0; }

  function draw() {
    var g = geom(), W = g.W, H = g.H;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0); ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fdf1df'; ctx.fillRect(0, 0, W, H);
    if (ready(g.bg)) ctx.drawImage(g.bg, g.bx, g.by, g.bw, g.bh);
    if (state.phase === 'party') drawParty(g);
    else {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, g.cy); ctx.clip();   // 다니는 판 뒤에서 들여다봄
      var dh = Math.min(g.cy * 1.5, W * (g.tall ? 0.62 : 0.34));
      Dani.draw(ctx, state.phase === 'deco' && g.tall ? W * 0.17 : g.tall ? W * 0.5 : W * 0.17, g.cy + dh * 0.42, dh, { wear: 'chef', jump: Dani.hop(state.t - state.hopAt, dh * 0.08, 0.5) });
      ctx.restore();
      if (state.phase === 'mix') drawMix(g);
      else if (state.phase === 'bake') drawBake(g);
      else if (state.phase === 'deco') putCake(g);
    }
    state.fx.forEach(function (f) {
      var k = (state.t - f.t) / f.life;
      if (f.note) { ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 2); ctx.fillStyle = '#ffe08a'; ctx.font = Math.round(f.r * 2) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('\u266A', f.x + Math.sin(k * 8) * 6, f.y); ctx.restore(); return; }
      ctx.save(); ctx.globalAlpha = f.paper ? Math.min(1, (1 - k) * 4) : 0.6 * (1 - k);
      if (f.paper) { ctx.translate(f.x, f.y); ctx.rotate(f.a + state.t * 3); ctx.scale(1, Math.cos(state.t * 6 + f.a)); ctx.fillStyle = f.paper; ctx.fillRect(-f.r, -f.r * 0.6, f.r * 2, f.r * 1.2); }
      else { ctx.fillStyle = f.c || '#ffffff'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 + k), 0, 7); ctx.fill(); }
      ctx.restore();
    });
  }

  function bowlBox(g) { var im = art('bowl'), w = Math.min(g.W * 0.72, g.H * 0.62), h = ready(im) ? w * im.naturalHeight / im.naturalWidth : w * 0.6; return { x: g.W * 0.5, y: g.H * 0.95 - h, w: w, h: h, cy: g.H * 0.95 - h + BOWL.y * h, rx: BOWL.rx * w, ry: BOWL.ry * h }; }
  function drawMix(g) {
    var b = bowlBox(g), im = art('bowl'), wk = art('whisk'), i;
    if (!ready(im)) return;
    ctx.drawImage(im, b.x - b.w / 2, b.y, b.w, b.h);
    ctx.save(); ctx.beginPath(); ctx.ellipse(b.x, b.cy, b.rx, b.ry, 0, 0, 7); ctx.clip();
    ctx.fillStyle = '#f8dfa0'; ctx.beginPath(); ctx.ellipse(b.x, b.cy + b.ry * 0.14, b.rx * 0.95, b.ry * 0.9, 0, 0, 7); ctx.fill();   // 반죽
    ctx.lineWidth = b.w * 0.022; ctx.lineCap = 'round';   // 반죽 결 — 저은 만큼 돌아감
    for (i = 0; i < 4; i++) { var z = 0.22 + i * 0.2; ctx.strokeStyle = i % 2 ? 'rgba(255, 250, 226, 0.95)' : 'rgba(222, 168, 88, 0.7)'; ctx.beginPath(); ctx.ellipse(b.x, b.cy + b.ry * 0.14, b.rx * z, b.ry * z, 0, state.spin + i * 1.3, state.spin + i * 1.3 + 3.6); ctx.stroke(); }
    ctx.restore();
    var a = state.whisk || { x: b.x + Math.cos(state.t * 2) * b.rx * 0.45, y: b.cy + Math.sin(state.t * 2) * b.ry * 0.45 };   // 안 젓는 동안 스스로 돌며 보여 줌
    if (ready(wk)) {
      var wh = b.w * 0.72, ww = wh * wk.naturalWidth / wk.naturalHeight;
      ctx.save(); ctx.translate(a.x, a.y + b.ry * 0.35); ctx.rotate((a.x - b.x) / b.w * 0.5 + 0.12); ctx.drawImage(wk, -ww / 2, -wh, ww, wh); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.moveTo(b.x - b.w, b.cy); ctx.lineTo(b.x - b.rx, b.cy); ctx.ellipse(b.x, b.cy, b.rx, b.ry, 0, Math.PI, 0, true); ctx.lineTo(b.x + b.w, b.cy); ctx.lineTo(b.x + b.w, b.y + b.h + 2); ctx.lineTo(b.x - b.w, b.y + b.h + 2); ctx.closePath(); ctx.clip();   // 그릇 앞쪽을 다시
      ctx.drawImage(im, b.x - b.w / 2, b.y, b.w, b.h); ctx.restore();
    }
    var r = Math.min(26, b.w * 0.055);   // 다 저은 만큼 별이 켜짐
    for (i = 0; i < 5; i++) star(b.x + (i - 2) * r * 2.5, g.H * 0.95 - b.h * 0.3, r, state.mix * 5 >= i + 1);
  }
  function star(x, y, r, on) { var im = img('art/study/star.webp'); if (ready(im)) { ctx.save(); ctx.globalAlpha = on ? 1 : 0.28; ctx.drawImage(im, x - r, y - r, r * 2, r * 2); ctx.restore(); } }

  function ovenBox(g) { var im = art('oven'), r = ready(im) ? im.naturalHeight / im.naturalWidth : 1, h = Math.min(g.H * 0.74, g.W * 0.86 * r), w = h / r; return { x: g.W * (g.tall ? 0.5 : 0.56) - w / 2, y: g.H * 0.97 - h, w: w, h: h }; }
  function drawBake(g) {
    var b = ovenBox(g), im = art('oven'), k = state.bakeAt ? Math.min(1, (state.t - state.bakeAt) / 0.7) : 0, up = state.bakeAt ? Math.max(0, Math.min(1, (state.t - state.bakeAt - 0.9) / 3.6)) : 0;
    if (!ready(im)) return;
    var shake = up > 0 && up < 1 ? Math.sin(state.t * 26) * 0.8 : 0;
    ctx.drawImage(im, b.x + shake, b.y, b.w, b.h);
    var wx = b.x + OVEN[0] * b.w, wy = b.y + OVEN[1] * b.h, ww = (OVEN[2] - OVEN[0]) * b.w, wh = (OVEN[3] - OVEN[1]) * b.h;
    var t = art('tier'), cw = ww * 0.72, ch = ready(t) ? cw * t.naturalHeight / t.naturalWidth : 0, e = k * k * (3 - 2 * k);
    var x = wx + ww / 2, y1 = wy + wh * 0.93, y0 = g.H * 0.985, y = y0 + (y1 - y0) * e;
    ctx.save();
    if (k >= 1) {
      ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
      var gl = ctx.createRadialGradient(x, wy + wh, 5, x, wy + wh, ww * 0.7); gl.addColorStop(0, 'rgba(255, 236, 150,' + (0.5 + 0.2 * Math.sin(state.t * 5)).toFixed(2) + ')'); gl.addColorStop(1, 'rgba(255, 200, 90, 0)');
      ctx.fillStyle = gl; ctx.fillRect(wx, wy, ww, wh);
    }
    var cake = sponge(), sy = 0.42 + 0.58 * up * (1 + 0.04 * Math.sin(state.t * 6));
    if (cake) ctx.drawImage(cake, x - cw / 2, y - ch * sy, cw, ch * sy);
    ctx.restore();
    if (!state.bakeAt) hand(x, y0 - ch * 0.2, x, y1);
  }
  function sponge() { var t = art('tier'); if (!ready(t)) return null; if (!tinted.sponge) { var c = document.createElement('canvas'), q = c.getContext('2d'); c.width = t.naturalWidth; c.height = t.naturalHeight; q.drawImage(t, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#f2c27a'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(t, 0, 0); tinted.sponge = c; } return tinted.sponge; }
  function hand(x0, y0, x1, y1) {
    var im = img('art/play/hand.webp'), c = (state.t % 2) / 2, m = Math.min(1, c / 0.6), s = Math.min(90, state.W * 0.18);
    if (ready(im)) { ctx.save(); ctx.globalAlpha = c > 0.8 ? (1 - c) * 5 : 1; ctx.drawImage(im, x0 + (x1 - x0) * m - s * 0.35, y0 + (y1 - y0) * m, s, s * im.naturalHeight / im.naturalWidth); ctx.restore(); }
  }

  function drawParty(g) {
    var W = g.W, tall = g.tall, row = guests(g), cw = row.cw, at = W / 2, th = g.H - g.cy;
    // 풍선 다발은 양옆 뒤에서 살랑살랑
    var ba = art('x-balloon');
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, g.cy); ctx.clip();
    if (ready(ba)) [-1, 1].forEach(function (d) {
      var bw = cw * 0.72, bh = bw * ba.naturalHeight / ba.naturalWidth;
      ctx.save(); ctx.translate(at + d * W * (tall ? 0.33 : 0.215), g.cy - cw * 0.55); ctx.rotate(Math.sin(state.t * 1.3 + d) * 0.06); ctx.drawImage(ba, -bw / 2, -bh, bw, bh); ctx.restore();
    });
    row.forEach(person);
    ctx.restore();
    TABLE[tall ? 'tall' : 'wide'].forEach(function (a) {
      var im = art(a[0]), w = cw * a[3], h, x = at + a[1] * W, y = g.cy + a[2] * th;
      if (!ready(im)) return;
      h = w * im.naturalHeight / im.naturalWidth;
      ctx.fillStyle = 'rgba(120, 90, 60, 0.14)'; ctx.beginPath(); ctx.ellipse(x, y - h * 0.02, w * 0.5, w * 0.09, 0, 0, 7); ctx.fill();
      ctx.drawImage(im, x - w / 2, y - h, w, h);
    });

    putCake(g);
    var sl = art('slice');
    state.fed.forEach(function (f) {   // 잘린 조각이 접시로 날아감
      var k = (state.t - f.t) / FLY, to = row.filter(function (a) { return a.p.id === f.id; })[0];
      if (k >= 1 || !to || !ready(sl)) return;
      var e = k * k * (3 - 2 * k), x = g.x + 260 * g.s, y = g.y - 160 * g.s, tx = to.x - to.w * 0.16, ty = to.y - to.w * 0.2, w = to.w * (0.5 - 0.18 * e);
      ctx.save(); ctx.translate(x + (tx - x) * e, y + (ty - y) * e - Math.sin(k * 3.14) * to.w * 0.7); ctx.rotate(Math.sin(k * 6.28) * 0.12); ctx.drawImage(sl, -w / 2, -w * 0.45, w, w * sl.naturalHeight / sl.naturalWidth); ctx.restore();
    });
    var next = state.cutAt && row.filter(function (a) { return !fedAt(a.p.id); }).pop();
    if (next && state.t - state.giveAt > 1.6) hand(next.x, next.y - next.w * 0.35, next.x, next.y - next.w * 0.3);

    if (state.lit.length) {   // 불을 끄고 촛불만
      var k = Math.min(1, (state.t - state.litAt) / 0.8);
      ctx.fillStyle = 'rgba(38, 26, 18,' + (0.4 * k).toFixed(2) + ')'; ctx.fillRect(0, 0, W, g.H);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      state.lit.forEach(function (i) {
        var f = flameAt(i, g), R = 300 * g.s * (1 + 0.06 * Math.sin(state.t * 9 + i)), q = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, R), a = Math.min(0.5, 1.2 / state.lit.length + 0.12);
        q.addColorStop(0, 'rgba(255, 196, 96,' + (a * k).toFixed(2) + ')'); q.addColorStop(1, 'rgba(255, 170, 70, 0)'); ctx.fillStyle = q; ctx.fillRect(f.x - R, f.y - R, R * 2, R * 2);
      });
      ctx.restore();
      var fl = art('flame');
      if (ready(fl)) state.lit.forEach(function (i) {
        var f = flameAt(i, g), fw = Math.max(13, 62 * g.s), fh = fw * fl.naturalHeight / fl.naturalWidth * (1 + 0.08 * Math.sin(state.t * 13 + i * 2));
        ctx.save(); ctx.translate(f.x, f.y + fh * 0.12); ctx.rotate(Math.sin(state.t * 7 + i) * 0.08); ctx.drawImage(fl, -fw / 2, -fh, fw, fh); ctx.restore();
      });
    }
    if (state.say) {
      var by = state.say.id || (state.say.who ? state.who.id : 'dani'), sp = row.filter(function (a) { return a.p.id === by; })[0];
      if (sp) Dani.bubble(ctx, sp.x, sp.y - cw * 1.12, state.say.text, 1, state.t - state.say.at, W);
    }
  }

  /* ---------- 누르기 ---------- */

  function at(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function toCake(p) { var g = geom(); return { x: Math.round((p.x - g.x) / g.s), y: Math.round((p.y - g.y) / g.s) }; }
  function squeeze(q) {   // 앞 자리에서 여기까지 크림을 이어 짬
    var c = state.cake, s = state.stroke, d = s.last ? Math.sqrt((q.x - s.last.x) * (q.x - s.last.x) + (q.y - s.last.y) * (q.y - s.last.y)) : DOT_GAP;
    var n = Math.min(30, Math.floor(d / DOT_GAP)), from = s.last || q;
    for (var i = 1; i <= n; i++) {
      var x = Math.round(from.x + (q.x - from.x) * i / n), y = Math.round(from.y + (q.y - from.y) * i / n);
      s.last = { x: x, y: y };
      if (c.dots.length >= DOT_MAX || tierAt(c, x, y) < 0) continue;
      if (!s.any) { s.any = true; mark(); }
      c.dots.push([x, y, state.cream]); state.ver++;
      if (window.SFX && state.t - (s.at || -1) > 0.09) { s.at = state.t; SFX.squish(); }
    }
  }
  canvas.addEventListener('pointerdown', function (e) {
    unlock();
    var p = at(e), g = geom(), c = state.cake;
    if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    if (state.phase === 'mix') { state.whisk = inBowl(p, g); state.press = p; return; }
    if (state.phase === 'bake') { if (!state.bakeAt) { state.bakeAt = state.t; if (window.SFX) SFX.thud(); } return; }
    if (state.phase === 'party') {
      if (state.lit.length && state.t - state.litAt > 0.6) blow(p.x, p.y);
      else if (state.cutAt && state.t - state.giveAt > 0.3) {   // 누른 곳에서 가장 가까운, 아직 못 받은 손님
        var near = hungry(g).sort(function (a, b) { return Math.abs(a.x - p.x) - Math.abs(b.x - p.x); })[0];
        if (near) give(near.p.id);
      }
      return;
    }
    if (state.phase !== 'deco') return;
    var q = toCake(p), i;
    if (state.group === 'cream') { state.stroke = { last: null }; return squeeze(q); }
    if (state.group === 'tier') {   // 층을 누르면 그 층만 고른 색으로
      i = tierAt(c, q.x, q.y);
      if (i >= 0 && c.col[i] !== state.color) { mark(); c.col[i] = state.color; state.ver++; if (window.SFX) SFX.pop(); }
      return;
    }
    var hit = -1, reach = Math.max(60, 26 / g.s);   // 올린 것을 누르면 집어서 옮김 (케이크 밖에 놓으면 뺌)
    for (i = c.items.length - 1; i >= 0 && hit < 0; i--) { var o = c.items[i], K = ITEMS[o[0]]; if (Math.abs(o[1] - q.x) < reach && Math.abs((K.foot ? o[2] - 90 : o[2]) - q.y) < (K.foot ? 110 : reach)) hit = i; }
    if (hit >= 0) { mark(); c.items.push(c.items.splice(hit, 1)[0]); state.grab = c.items[c.items.length - 1]; state.grabOff = { x: state.grab[1] - q.x, y: state.grab[2] - q.y }; return; }
    var N = ITEMS[state.item];
    if (tierAt(c, q.x, q.y) < 0 || c.items.length >= ITEM_MAX || N.farm && !pantry(N.farm)) return;
    mark();
    if (N.farm) pantry(N.farm, -1);
    c.items.push([state.item, q.x, q.y]); state.ver++;
    state.grab = c.items[c.items.length - 1]; state.grabOff = { x: 0, y: 0 };
    if (window.SFX) SFX.pop();
    if (N.farm) setGroup('top');
  });
  function inBowl(p, g) {
    var b = bowlBox(g), dx = (p.x - b.x) / (b.rx * 0.72), dy = (p.y - b.cy) / (b.ry * 0.6), d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1) { dx /= d; dy /= d; }
    return { x: b.x + dx * b.rx * 0.72, y: b.cy + dy * b.ry * 0.6 };
  }
  canvas.addEventListener('pointermove', function (e) {
    var p = at(e), g;
    if (state.phase === 'mix' && state.press) {
      g = geom();
      var d = Math.sqrt((p.x - state.press.x) * (p.x - state.press.x) + (p.y - state.press.y) * (p.y - state.press.y)), b = bowlBox(g);
      if (d < 6) return;
      state.press = p; state.whisk = inBowl(p, g);
      state.spin += d / b.rx * 0.9;
      var was = Math.floor(state.mix * 5);
      state.mix += d / (b.rx * 16);
      if (Math.floor(state.mix * 5) > was && window.SFX) SFX.ping(); else if (window.SFX && state.t - (state.stirAt || -1) > 0.25) { state.stirAt = state.t; SFX.squish(); }
      if (state.mix >= 1) { state.press = null; state.hopAt = state.t; if (window.SFX) SFX.correct(); phase('bake'); voice('오븐에 넣어요'); }
      return;
    }
    if (state.phase !== 'deco') return;
    if (state.stroke) squeeze(toCake(p));
    else if (state.grab) { var q = toCake(p); state.grab[1] = q.x + state.grabOff.x; state.grab[2] = q.y + state.grabOff.y; state.ver++; }
  });
  function release() {
    state.press = null; state.stroke = null;
    var o = state.grab, c = state.cake;
    state.grab = null;
    if (o && state.phase === 'deco' && tierAt(c, o[1], o[2]) < 0) {
      c.items.splice(c.items.indexOf(o), 1); state.ver++;
      if (ITEMS[o[0]].farm) { pantry(ITEMS[o[0]].farm, 1); setGroup('top'); }
      if (window.SFX) SFX.tap();
    }
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function voice(text) { if (window.TTS && TTS.supported) TTS.speak(text, 'ko-KR', { wait: false }); }
  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (window.TTS && TTS.unlock) TTS.unlock();
    if (window.SFX && SFX.unlock) SFX.unlock();
  }

  /* ---------- 단추 ---------- */

  function back() { window.location.href = Catalog.backHref('cake.html'); }
  [$('backBtn'), $('startHome'), $('endHome')].forEach(function (b) { if (b) b.addEventListener('click', back); });
  $('partyBtn').addEventListener('click', function () { begin('party'); });
  $('freeBtn').addEventListener('click', function () { begin('free'); });
  $('againBtn').addEventListener('click', function () { begin('party'); });
  $('albumBtn').addEventListener('click', function () { unlock(); openAlbum(); });
  $('endAlbum').addEventListener('click', openAlbum);
  $('panelClose').addEventListener('click', function () { if (panelBack) { var f = panelBack; panelBack = null; f(); } else closePanel(); });
  window.addEventListener('pagehide', function () { if (window.TTS) TTS.cancel(); });

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; state.t += dt;
    step(dt); draw();
  }
  el.tools.hidden = true;
  fit();
  requestAnimationFrame(frame);
})();
