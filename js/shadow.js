/* =========================================================================
 * 다니랜드 - 그림자와 빛 (shadow.html)
 *
 * 놀이 3가지 (시작 화면에서 고릅니다)
 *   size    : 그림자 크기 - 손전등을 끌어 옮기면 벽의 그림자가 커지고 작아지고 오르내립니다 (점수 없음)
 *   through : 빛이 통할까 - 다 통할까(투명)·조금(반투명)·안 통할까(불투명)를 맞혀 보고 불을 켭니다 (열 문제, ⭐)
 *   sun     : 해 그림자   - 서울의 진짜 해 높이·방위로 막대 그림자를 그립니다. 아침·한낮·저녁, 여름·겨울 (점수 없음)
 *
 * 그림자 크기는 **닮은 삼각형 그대로**입니다 — 벽의 그림자 = 물건 × (손전등~벽 거리 ÷ 손전등~물건 거리)(`mag()`).
 * 그림자 모양은 물건 그림(이모지)을 그대로 까맣게 칠한 것이라 토끼는 토끼 그림자가 됩니다(`silhouette()`).
 * 벽은 옆에서 비스듬히 본 모습(`wallXf`)이라 그림자도 같이 비스듬합니다.
 *
 * 해 그림자의 해 높이·방위는 낮과 밤·계절(earth.js)과 **같은 NOAA 근사식**입니다 — 서울 위경도, 우리나라 시각.
 * 그림자 길이 = 막대 ÷ tan(해 높이), 방향 = 해의 반대쪽. 숫자를 손으로 맞추지 마세요.
 * 땅은 남쪽을 보고 선 모습이라 왼쪽이 동쪽, 오른쪽이 서쪽, 화면 아래(우리 쪽)가 북쪽입니다.
 *
 * 기록 키는 daniland.best.shadow(카드의 ⭐)·daniland.best.shadow.through, 마지막 놀이는 daniland.shadowAct.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var ROUNDS = 10;
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '꼬마 과학자!'];

  var BEST_KEY = 'daniland.best.shadow';
  var ACT_KEY = 'daniland.shadowAct';

  var ACTS = [
    { id: 'size',    name: '그림자 크기', art: 'sci/shadow/flashlight.webp', desc: '손전등을 끌어 옮겨 봐요. 그림자가 어떻게 바뀔까요?' },
    { id: 'through', name: '빛이 통할까', art: 'art/shadow.webp', desc: '빛이 다 통할까, 조금 통할까, 안 통할까? 맞혀 보고 불을 켜요' },
    { id: 'sun',     name: '해 그림자',   art: 'art/study/sunny.webp', desc: '아침·한낮·저녁, 여름과 겨울에 막대 그림자는 어떻게 될까요?' }
  ];

  // 그림자 크기 놀이의 물건 — 그림자 모양이 알아보기 쉬운 것
  var SHAPES = [
    { e: '🐰', n: '토끼' },
    { e: '🦖', n: '공룡' },
    { e: '🧸', n: '곰 인형' },
    { e: '✋', n: '손' }
  ];

  /* 빛이 통할까 — kind: clear(투명)·half(반투명)·solid(불투명)
   * sheet 가 있으면 판으로 그립니다 (fill: 판 색, gloss: 유리처럼 반짝, crinkle: 구겨진 결) */
  var KINDS = {
    clear: { t: 0.88, say: '✨ 다 통해요', why: '투명해서 빛이 거의 다 지나가요. 그래서 그림자가 아주 흐려요.' },
    half:  { t: 0.45, say: '🌫️ 조금 통해요', why: '빛이 조금만 지나가요. 그래서 그림자가 흐릿해요. 이런 것을 반투명이라고 해요.' },
    solid: { t: 0, say: '⬛ 안 통해요', why: '빛이 하나도 못 지나가요. 그래서 진한 그림자가 생겨요.' }
  };

  var ITEMS = [
    { n: '유리판', kind: 'clear', sheet: { fill: 'rgba(200,235,250,0.25)', edge: 'rgba(120,170,200,0.9)', gloss: true } },
    { n: '투명한 책받침', kind: 'clear', sheet: { fill: 'rgba(220,240,255,0.22)', edge: 'rgba(140,170,200,0.9)', gloss: true } },
    { n: '투명 비닐 랩', kind: 'clear', sheet: { fill: 'rgba(235,245,255,0.2)', edge: 'rgba(170,190,210,0.8)', gloss: true, crinkle: true } },
    { n: '기름종이', kind: 'half', sheet: { fill: 'rgba(250,245,225,0.6)', edge: 'rgba(190,180,150,0.9)' } },
    { n: '창호지', kind: 'half', sheet: { fill: 'rgba(252,248,236,0.72)', edge: 'rgba(170,140,100,1)', frame: true } },
    { n: '흰 비닐봉지', kind: 'half', sheet: { fill: 'rgba(255,255,255,0.62)', edge: 'rgba(190,190,200,0.9)', crinkle: true } },
    { n: '화장지 한 장', kind: 'half', sheet: { fill: 'rgba(255,255,255,0.66)', edge: 'rgba(210,210,215,0.9)' } },
    { n: '알루미늄 포일', kind: 'solid', sheet: { fill: 'rgba(196,202,210,1)', edge: 'rgba(130,138,148,1)', gloss: true, crinkle: true } },
    { n: '두꺼운 종이 상자', kind: 'solid', sheet: { fill: 'rgba(205,160,105,1)', edge: 'rgba(150,110,65,1)' } },
    { e: '📕', n: '책', kind: 'solid' },
    { e: '🪵', n: '나무토막', kind: 'solid' },
    { e: '☕', n: '머그컵', kind: 'solid' },
    { e: '🍎', n: '사과', kind: 'solid' },
    { e: '🧸', n: '곰 인형', kind: 'solid' }
  ];

  var LAT = 37.5665, LON = 126.978;  // 서울
  var RAD = Math.PI / 180;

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

  /* ---------- 상태 ---------- */

  var state = {
    act: UI.loadValue(ACT_KEY) || 'size',
    playing: false,
    deck: [],
    round: 0,
    stars: 0,
    locked: false,
    guess: null,
    prompt: ''
  };

  if (!findAct(state.act)) state.act = 'size';

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  /* ---------- 캔버스 크기 ---------- */

  var W = 0, H = 0, S = 80, dpr = 1;
  var pageEl = document.querySelector('.sci-page');

  // 방(손전등·물건·벽) — 옆에서 본 모습
  var room = { floor: 0, xo: 0, yo: 0, ho: 0, xw0: 0, ww: 0, sk: 0, top: 0, real: 0, wb: 0, q: null, bg: null };

  /* ---------- 그림 (사용자가 그려 줌, sci/shadow/ — 2026-12-08 WebP) ----------
     어두운 방(room)의 흰 스크린 네 모서리(SCREEN — 그림 비율)에 그림자를 비추고, 손전등·받침대 그림, 해 그림자는 운동장(yard)의
     흙 타원(YARD_O) 위에. 그림을 바꾸면 비율을 다시 재세요. 그림을 못 받았으면 예전 캔버스 그림으로. */
  var IMG = {};
  function img(n) { if (!IMG[n]) { var im = new Image(); im.src = 'sci/shadow/' + n + '.webp'; IMG[n] = im; } return IMG[n]; }
  function ok(im) { return im && im.complete && im.naturalWidth; }
  ['room', 'yard', 'flashlight', 'stand'].forEach(function (n) { img(n).onload = function () { fit(); }; });
  var SCREEN = { tl: [0.643, 0.179], tr: [0.970, 0.112], br: [0.970, 0.630], bl: [0.643, 0.598] };
  var YARD_O = { cx: 0.5, cy: 0.615, rx: 0.47 };
  function coverRect(name, fu, tx) {
    var im = img(name), iw = im.naturalWidth || 1536, ih = im.naturalHeight || 1024, k = Math.max(W / iw, H / ih), w = iw * k, h = ih * k;
    return { x: Math.min(0, Math.max(W - w, W * tx - fu * w)), y: (H - h) * 0.5, w: w, h: h };
  }
  function wallPath() {
    var q = room.q;
    ctx.beginPath(); ctx.moveTo(q.tl.x, q.tl.y); ctx.lineTo(q.tr.x, q.tr.y); ctx.lineTo(q.br.x, q.br.y); ctx.lineTo(q.bl.x, q.bl.y); ctx.closePath();
  }
  var lamp = { x: 0, y: 0, on: true, glow: 1, fx: 0.32, fy: 0.5 };  // fx·fy: 화면 크기가 바뀌어도 같은 자리에 두려고 비율로 기억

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
    if (ok(img('room'))) {
      // 방 그림의 스크린에 맞춤 (세로 화면은 스크린이 보이게 오른쪽으로 당김)
      var rb;
      if (w < h) {   // 세로(폰): 덮으면 스크린이 화면 대부분을 차지해 손전등 자리가 없어서, 그림 왼쪽을 잘라 작게 두고 위·아래는 방 색으로 이음
        var rim = img('room'), rw = w / 0.72, rh = rw * rim.naturalHeight / rim.naturalWidth;
        rb = { x: w - 0.985 * rw, y: Math.max(0, (h - rh) * 0.45), w: rw, h: rh, pad: true };
      } else rb = coverRect('room', 0.62, 0.55);
      room.bg = rb;
      var P = function (uv) { return { x: rb.x + uv[0] * rb.w, y: rb.y + uv[1] * rb.h }; };
      room.q = { tl: P(SCREEN.tl), tr: P(SCREEN.tr), br: P(SCREEN.br), bl: P(SCREEN.bl) };
      room.xw0 = room.q.tl.x; room.ww = room.q.tr.x - room.q.tl.x;
      room.top = room.q.tl.y; room.sk = room.q.tl.y - room.q.tr.y; room.wb = room.q.bl.y;
      room.floor = Math.min(h - 6, rb.y + 0.88 * rb.h);
    } else {
      room.bg = null;
      room.floor = h * 0.9;
      room.ww = Math.max(72, w * 0.17);
      room.xw0 = w - room.ww - w * 0.03;
      room.sk = Math.min(h * 0.08, room.ww * 0.5);
      room.top = h * 0.04 + room.sk;
      room.wb = room.floor;
      room.q = { tl: { x: room.xw0, y: room.top }, tr: { x: room.xw0 + room.ww, y: room.top - room.sk },
                 br: { x: room.xw0 + room.ww, y: room.floor - room.sk }, bl: { x: room.xw0, y: room.floor } };
    }
    room.real = (room.wb - room.top) * 1.1;   // 벽의 진짜 가로 길이 (비스듬히 보여 ww 로 줄어듦)
    room.xo = Math.min(w * 0.52, room.xw0 - S * 1.6);
    room.yo = (room.top + room.wb) / 2;
    room.ho = Math.max(32, Math.min(S * 1.05, h * 0.24, (room.wb - room.top) * 0.32));
    placeLamp();
  }

  function lampMinX() { return Math.max(S * 0.5, W * 0.04); }
  function lampMaxX() { return room.xo - room.ho * 0.75; }
  function lampMinY() { return Math.max(S * 0.5, H * 0.14); }
  function lampMaxY() { return room.floor - S * 0.4; }

  function placeLamp() {
    lamp.x = lampMinX() + (lampMaxX() - lampMinX()) * lamp.fx;
    lamp.y = lampMinY() + (lampMaxY() - lampMinY()) * lamp.fy;
  }

  /* ---------- 벽 · 그림자 ---------- */

  function wallX() { return room.xw0 + room.ww / 2; }

  // 벽의 '진짜' 좌표(u: 벽을 따라 가로, v: 화면 높이)를 비스듬히 본 화면으로 — 왼쪽 끝은 높이 그대로, 오른쪽 끝은 sk 만큼 위
  function wallXf() {
    var f = room.ww / room.real;
    ctx.transform(f, -room.sk / room.real, 0, 1, wallX(), -room.sk / 2);
  }

  // 손전등에서 본 확대 비율 — 닮은 삼각형
  function mag() { return (wallX() - lamp.x) / (room.xo - lamp.x); }

  // 벽에 닿는 높이 (물건의 높이 y 를 지나는 빛)
  function wallY(y) { return lamp.y + (y - lamp.y) * mag(); }

  var silCache = {};

  // 이모지 그림을 한 가지 색으로 칠한 그림자 판
  function silhouette(e, px) {
    var key = e + '|' + px;
    if (silCache[key]) return silCache[key];
    var c = document.createElement('canvas');
    c.width = c.height = px;
    var g = c.getContext('2d');
    g.font = Math.round(px * 0.82) + 'px ' + EMOJI_FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(e, px / 2, px / 2 + px * 0.04);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#000';
    g.fillRect(0, 0, px, px);
    silCache[key] = c;
    return c;
  }

  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  function drawWall(lit) {
    if (room.bg) {   // 그림의 흰 스크린 — 불이 꺼지면 어둡게
      if (!lit) { ctx.fillStyle = 'rgba(30,28,40,0.45)'; wallPath(); ctx.fill(); }
      return;
    }
    var x0 = room.xw0, ww = room.ww, sk = room.sk;
    ctx.fillStyle = lit ? '#fffdf6' : '#d9d6cf';
    ctx.beginPath();
    ctx.moveTo(x0, room.top);
    ctx.lineTo(x0 + ww, room.top - sk);
    ctx.lineTo(x0 + ww, room.floor - sk);
    ctx.lineTo(x0, room.floor);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,110,95,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // 벽에 비친 빛 동그라미 — 손전등이 가까울수록 좁고 밝아요
  function drawSpot(alpha) {
    if (alpha <= 0) return;
    ctx.save();
    wallPath();
    ctx.clip();
    wallXf();
    var cy = wallY(room.yo);
    var r = (wallX() - lamp.x) * 0.55;
    var g = ctx.createRadialGradient(0, cy, r * 0.1, 0, cy, r);
    g.addColorStop(0, 'rgba(255,236,150,' + (0.85 * alpha).toFixed(2) + ')');
    g.addColorStop(1, 'rgba(255,236,150,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-r, cy - r, r * 2, r * 2);
    ctx.restore();
  }

  // 벽 위 그림자 — draw(그림자판 그리기)를 벽 좌표로 불러 줍니다. dark: 그림자 진하기
  function drawShadowOnWall(dark, drawFn) {
    if (dark <= 0.01) return;
    ctx.save();
    wallPath();
    ctx.clip();
    wallXf();
    ctx.globalAlpha = dark;
    drawFn(mag(), wallY(room.yo));
    ctx.restore();
  }

  // 빛 — 손전등에서 벽까지 넓어지는 부채꼴 (벽보다 먼저 그려야 벽 위 그림자를 덮지 않습니다)
  function drawCone(on) {
    if (on > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, wallX(), room.floor);
      ctx.clip();
      var top = wallY(room.yo - room.ho * 1.6), bot = wallY(room.yo + room.ho * 1.6);
      var g = ctx.createLinearGradient(lamp.x, 0, wallX(), 0);
      g.addColorStop(0, 'rgba(255,240,160,' + (0.55 * on).toFixed(2) + ')');
      g.addColorStop(1, 'rgba(255,240,160,' + (0.12 * on).toFixed(2) + ')');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(lamp.x, lamp.y);
      ctx.lineTo(wallX(), top - room.sk / 2);
      ctx.lineTo(wallX(), bot - room.sk / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawLamp(on) {
    var a = Math.atan2(room.yo - lamp.y, room.xo - lamp.x);
    ctx.save();
    ctx.translate(lamp.x, lamp.y);
    ctx.rotate(a);
    var fl = img('flashlight');
    if (ok(fl)) {   // 손전등 그림은 오른쪽을 비춤 — 렌즈 끝이 (0, 0)
      var FL = S * 1.15, FH = FL * fl.naturalHeight / fl.naturalWidth;
      ctx.drawImage(fl, -FL, -FH / 2, FL, FH);
      if (on > 0) { var lg = ctx.createRadialGradient(0, 0, 1, 0, 0, FH * 0.7); lg.addColorStop(0, 'rgba(255,250,200,' + (0.9 * on).toFixed(2) + ')'); lg.addColorStop(1, 'rgba(255,240,160,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, FH * 0.7, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      return;
    }
    var L = S * 0.9, R = S * 0.22;
    ctx.fillStyle = '#4b6fa8';
    ctx.fillRect(-L, -R * 0.7, L * 0.75, R * 1.4);
    ctx.fillStyle = '#5f86c4';
    ctx.beginPath();
    ctx.moveTo(-L * 0.28, -R * 0.75);
    ctx.lineTo(0, -R);
    ctx.lineTo(0, R);
    ctx.lineTo(-L * 0.28, R * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = on > 0 ? '#fff6b0' : '#cfd6df';
    ctx.fillRect(-2, -R, 4, R * 2);
    ctx.fillStyle = '#ffd34d';
    ctx.fillRect(-L * 0.6, -R * 0.7 - 4, L * 0.16, 4);
    ctx.restore();
  }

  function drawStand(topY) {
    var st = img('stand');
    if (ok(st)) { var sh = room.floor - topY + 4, sw = sh * st.naturalWidth / st.naturalHeight; ctx.drawImage(st, room.xo - sw / 2, topY - 4, sw, sh); return; }
    ctx.fillStyle = '#b48a5e';
    ctx.fillRect(room.xo - 4, topY, 8, room.floor - topY);
    ctx.fillRect(room.xo - S * 0.35, room.floor - 6, S * 0.7, 6);
  }

  function drawFloor(lit) {
    if (room.bg) return;
    ctx.fillStyle = lit ? '#e7d3b4' : '#b9ab95';
    ctx.fillRect(0, room.floor, W, H - room.floor);
  }

  function dragHint() {
    ctx.fillStyle = 'rgba(64,50,58,0.6)';
    ctx.font = 'bold ' + Math.round(Math.max(13, S * 0.2)) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('👆 끌어요', lamp.x - S * 0.3, lamp.y + S * 0.32);
  }

  /* ---------- 🔦 그림자 크기 ---------- */

  var size = { shape: 0, found: {} };

  function startSize() {
    size.found = {};
    lamp.fx = 0.4; lamp.fy = 0.5;
    placeLamp();
    lamp.on = true;
    buildSizeCtrl();
    el.bar.style.width = '0%';
    var s = '손전등을 끌어서 물건에 가까이, 멀리, 위로, 아래로 옮겨 봐요. 벽의 그림자를 잘 봐요.';
    setLabel('🔦 ' + s);
    state.prompt = s;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    hideSay();
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function buildSizeCtrl() {
    buildCtrl(SHAPES.map(function (sh, i) {
      return { text: sh.e + ' ' + sh.n, on: size.shape === i, fn: function () {
        size.shape = i;
        if (window.SFX) SFX.tap();
        buildSizeCtrl();
      } };
    }));
  }

  // 손전등을 옮길 때마다 — 새로 알아낸 것이 있으면 한 번씩 말해 줍니다
  function checkSize() {
    var m = mag();
    var t = null, key = null;
    if (m > 3.4 && !size.found.big) { key = 'big'; t = '손전등을 물건에 가까이 대니 그림자가 아주 커졌어요!'; }
    else if (m < 2 && !size.found.small) { key = 'small'; t = '손전등을 멀리 하니 그림자가 작아졌어요. 물건 크기와 비슷해져요.'; }
    else if (lamp.y < room.yo - room.ho * 0.9 && !size.found.up) { key = 'up'; t = '손전등을 위로 올리니 그림자는 아래로 내려갔어요. 빛이 가는 길의 반대쪽이에요.'; }
    else if (lamp.y > room.yo + room.ho * 0.9 && !size.found.down) { key = 'down'; t = '손전등을 아래로 내리니 그림자는 위로 올라갔어요.'; }
    if (!key) return;
    size.found[key] = true;
    var n = Object.keys(size.found).length;
    el.bar.style.width = Math.round(n / 4 * 100) + '%';
    if (n === 4) t += ' 그림자는 늘 빛의 반대쪽에 생기고, 빛이 가까울수록 커져요!';
    showSay(['🔍 크게', '🔍 작게', '⬇️ 아래로', '⬆️ 위로'][['big', 'small', 'up', 'down'].indexOf(key)]);
    if (n === 4) UI.confettiAt(el.stage);
    if (window.SFX) SFX.correct();
    setLabel(t);
    state.prompt = t;
    speak(t);
  }

  function drawSizeScene() {
    drawRoom(1, function (m, cy) {
      var sh = SHAPES[size.shape];
      var px = Math.round(room.ho * 1.25);
      var img = silhouette(sh.e, px);
      var s = px * m;
      ctx.drawImage(img, -s / 2, cy - s / 2, s, s);
    }, function () {
      var sh = SHAPES[size.shape];
      ctx.font = Math.round(room.ho * 1.25 * 0.82) + 'px ' + EMOJI_FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sh.e, room.xo, room.yo + room.ho * 0.05);
    });
    // 빛이 지나가는 두 줄 (물건 위끝·아래끝을 스쳐 벽까지)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, room.floor);
    ctx.clip();
    ctx.strokeStyle = 'rgba(230,170,40,0.55)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    [room.yo - room.ho / 2, room.yo + room.ho / 2].forEach(function (y) {
      ctx.beginPath();
      ctx.moveTo(lamp.x, lamp.y);
      ctx.lineTo(wallX(), wallY(y) - room.sk / 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();
    if (state.playing) dragHint();
  }

  // 방 한 장 — 바닥·벽·빛·그림자·물건 순서로 그립니다
  function drawRoom(lit, shadowFn, objectFn, dark) {
    var dim = 1 - lit;
    if (room.bg) {
      if (room.bg.pad) {   // 그림 위·아래 빈 곳 — 천장·바닥 색
        ctx.fillStyle = '#4a3d38'; ctx.fillRect(0, 0, W, room.bg.y + 2);
        ctx.fillStyle = '#5e3e2c'; ctx.fillRect(0, room.bg.y + room.bg.h - 2, W, H);
      }
      ctx.drawImage(img('room'), room.bg.x, room.bg.y, room.bg.w, room.bg.h);
      if (dim > 0.01) { ctx.fillStyle = 'rgba(20,18,30,' + (dim * 0.35).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
    } else {
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, mix('#f4f1ea', '#5d5a66', dim * 0.75));
      bg.addColorStop(1, mix('#ebe6dc', '#4d4a55', dim * 0.75));
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }
    drawFloor(lit > 0.5);
    drawCone(lit);
    drawWall(lit > 0.5);
    drawSpot(lit);
    drawShadowOnWall((dark == null ? 0.88 : dark) * lit, shadowFn);
    drawLamp(lit);
    drawStand(room.yo + room.ho * 0.5);
    objectFn();
  }

  function mix(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
    var g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
    var bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  /* ---------- 🤔 빛이 통할까 ---------- */

  var thr = { item: null, light: 0 };

  function startThrough() {
    var pick = function (k, n) { return UI.shuffle(ITEMS.filter(function (i) { return i.kind === k; })).slice(0, n); };
    var solids = UI.shuffle(ITEMS.filter(function (i) { return i.kind === 'solid'; }));
    // 판으로 된 불투명한 것(포일·상자)을 꼭 하나 — '얇은 판이면 다 통한다' 로 배우지 않게
    var sheetSolid = solids.filter(function (i) { return i.sheet; })[0];
    solids = [sheetSolid].concat(solids.filter(function (i) { return i !== sheetSolid; })).slice(0, 4);
    state.deck = UI.shuffle(pick('clear', 3).concat(pick('half', 3), solids));
    state.round = 0;
    state.stars = 0;
    lamp.fx = 0.45; lamp.fy = 0.5;
    placeLamp();
    nextThrough();
  }

  function nextThrough() {
    if (state.round >= state.deck.length) return finish();
    state.locked = false;
    thr.item = state.deck[state.round];
    thr.light = 0;
    hideSay();
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    buildCtrl(['clear', 'half', 'solid'].map(function (k) {
      return { text: KINDS[k].say, big: true, fn: function (b) { pickThrough(k, b); } };
    }));
    var ask = josa(thr.item.n, '은', '는') + ' 빛이 통할까요?';
    setLabel(ask + ' (' + (state.round + 1) + '/' + state.deck.length + ')');
    state.prompt = ask;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function pickThrough(k, btn) {
    if (state.locked) return;
    state.locked = true;
    state.guess = k;
    if (window.SFX) SFX.tap();
    if (window.TTS) TTS.cancel();
    btn.classList.add('picked');
    Array.prototype.forEach.call(el.ctrl.children, function (b) { b.disabled = (b !== btn); });
    thr.lightOn = true;
    setTimeout(throughResult, 1300);
  }

  function throughResult() {
    var o = thr.item;
    var right = (o.kind === state.guess);
    if (right) {
      state.stars += 1;
      if (window.SFX) SFX.correct();
      UI.confettiAt(el.stage);
    }
    updateScore();
    state.round += 1;
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    showSay((right ? '⭕ ' : '') + KINDS[o.kind].say);
    var text = (right ? '맞았어요! ' : '') + josa(o.n, '은', '는') + ' ' + KINDS[o.kind].why;
    setLabel(text);
    state.prompt = text;
    el.speakBtn.hidden = true;
    speak(text, function () {
      setTimeout(function () { thr.lightOn = false; nextThrough(); }, 900);
    });
  }

  // 판의 크기 (진짜 크기: 높이 = 물건 높이의 1.3배, 가로는 벽처럼 비스듬히 줄여 그림)
  function sheetH() { return room.ho * 1.35; }
  // 판의 가운데 높이 — 받침대 위에 서 있어서 물건보다 조금 위
  function sheetY() { return room.yo - (sheetH() - room.ho) / 2; }

  function drawSheet(o, x, y) {
    var h = sheetH(), real = h * 0.9;
    var f = room.ww / room.real;
    var w = real * f * 2.2, sk = real / room.real * room.sk * 2.2;
    var s = o.sheet;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2 + sk / 2);
    ctx.lineTo(w / 2, -h / 2 - sk / 2);
    ctx.lineTo(w / 2, h / 2 - sk / 2);
    ctx.lineTo(-w / 2, h / 2 + sk / 2);
    ctx.closePath();
    ctx.fillStyle = s.fill;
    ctx.fill();
    ctx.strokeStyle = s.edge;
    ctx.lineWidth = s.frame ? 5 : 2.5;
    ctx.stroke();
    if (s.frame) {
      // 창호지 — 나무 문살
      ctx.lineWidth = 2.5;
      for (var i = 1; i < 3; i++) {
        var yy = -h / 2 + h * i / 3;
        ctx.beginPath(); ctx.moveTo(-w / 2, yy + sk / 2); ctx.lineTo(w / 2, yy - sk / 2); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(0, h / 2); ctx.stroke();
    }
    if (s.gloss) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-w * 0.2, -h * 0.3); ctx.lineTo(w * 0.15, -h * 0.38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-w * 0.25, -h * 0.15); ctx.lineTo(w * 0.0, -h * 0.2); ctx.stroke();
    }
    if (s.crinkle) {
      ctx.strokeStyle = 'rgba(140,150,165,0.45)';
      ctx.lineWidth = 1.2;
      for (var k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.4, -h * 0.35 + k * h * 0.16);
        ctx.lineTo(-w * 0.05, -h * 0.28 + k * h * 0.17);
        ctx.lineTo(w * 0.35, -h * 0.38 + k * h * 0.15);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawThroughScene() {
    var o = thr.item;
    var lit = thr.light;
    var dark = o ? (1 - KINDS[o.kind].t) : 0.88;
    drawRoom(lit, function (m, cy) {
      if (!o) return;
      if (o.sheet) {
        var h = sheetH() * m, w = sheetH() * 0.9 * m;
        cy = wallY(sheetY());
        ctx.fillStyle = '#000';
        ctx.fillRect(-w / 2, cy - h / 2, w, h);
        if (o.kind === 'clear') {
          // 투명한 판도 가장자리는 빛을 조금 꺾어서 테두리가 보여요
          ctx.globalAlpha = 0.35;
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 6;
          ctx.strokeRect(-w / 2, cy - h / 2, w, h);
        }
      } else {
        var px = Math.round(room.ho * 1.25);
        var s = px * m;
        ctx.drawImage(silhouette(o.e, px), -s / 2, cy - s / 2, s, s);
      }
    }, function () {
      if (!o) return;
      if (o.sheet) drawSheet(o, room.xo, sheetY());
      else {
        ctx.font = Math.round(room.ho * 1.25 * 0.82) + 'px ' + EMOJI_FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(o.e, room.xo, room.yo + room.ho * 0.05);
      }
      if (!state.locked) {
        ctx.fillStyle = lit > 0.5 ? 'rgba(64,50,58,0.85)' : 'rgba(255,255,255,0.92)';
        ctx.font = 'bold ' + Math.round(Math.max(14, S * 0.22)) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(o.n, room.xo, room.floor + 6);
      }
    }, dark);
    if (lit < 0.5 && o) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold ' + Math.round(Math.max(13, S * 0.2)) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('불을 켜면…', lamp.x, lamp.y - S * 0.35);
    }
  }

  /* ---------- ☀️ 해 그림자 ---------- */

  var DAYS = [
    { id: 'today', name: '📅 오늘' },
    { id: 'summer', name: '🌻 여름 (6월 21일)', day: 172 },
    { id: 'winter', name: '⛄ 겨울 (12월 21일)', day: 355 }
  ];

  var sun = { day: 'today', t: 12.5, run: false, trail: [], found: {} };

  function dayOfYear() {
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / 86400000);
  }

  function dayNum() {
    for (var i = 0; i < DAYS.length; i++) if (DAYS[i].id === sun.day && DAYS[i].day) return DAYS[i].day;
    return dayOfYear();
  }

  // 그날 해의 적위(라디안)와 균시차(분) — earth.js 와 같은 식
  function solar(day) {
    var g = 2 * Math.PI / 365 * (day - 1);
    var eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) -
                        0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) -
              0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) -
              0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    return { dec: dec, eot: eot };
  }

  // 우리나라 시각 t(시간) → 해의 높이·방위 (도, 방위는 북 0 · 동 90 · 남 180)
  function sunAt(t) {
    var s = solar(dayNum());
    var solarMin = t * 60 + (LON - 135) * 4 + s.eot;
    var Hh = (solarMin - 720) / 4 * RAD;
    var p = LAT * RAD;
    var alt = Math.asin(Math.sin(p) * Math.sin(s.dec) + Math.cos(p) * Math.cos(s.dec) * Math.cos(Hh));
    var az = Math.atan2(-Math.cos(s.dec) * Math.sin(Hh),
                        Math.sin(s.dec) * Math.cos(p) - Math.cos(s.dec) * Math.cos(Hh) * Math.sin(p));
    az = az / RAD;
    if (az < 0) az += 360;
    return { alt: alt / RAD, az: az };
  }

  // 해가 가장 높은 시각 (서울은 낮 12시 반쯤)
  function noonT() {
    var s = solar(dayNum());
    return (720 - (LON - 135) * 4 - s.eot) / 60;
  }

  // 해 뜨는·지는 시각 (그림자를 그릴 수 있는 때 — 해 높이 0도 위)
  function riseSet() {
    var s = solar(dayNum()), p = LAT * RAD;
    var c = -Math.tan(p) * Math.tan(s.dec);
    var ha = Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
    var n = noonT();
    return { rise: n - ha / 15, set: n + ha / 15 };
  }

  var yard = { cx: 0, cy: 0, k: 0, R: 0, pole: 0 };

  function placeYard() {
    if (ok(img('yard'))) {   // 운동장 그림의 흙 타원에 맞춤
      var yb = coverRect('yard', 0.5, 0.5); yard.bg = yb;
      yard.cx = yb.x + YARD_O.cx * yb.w; yard.cy = yb.y + YARD_O.cy * yb.h;
      yard.R = Math.min(W * 0.46, YARD_O.rx * yb.w);
      yard.pole = Math.max(30, Math.min(H * 0.2, yard.R * 0.3));
      return;
    }
    yard.bg = null;
    yard.cx = W / 2;
    yard.cy = H * 0.66;
    yard.R = Math.min(W * 0.46, H * 0.62);
    yard.pole = Math.max(30, Math.min(H * 0.2, yard.R * 0.3));
  }

  // 땅 위 한 점 (동쪽 e, 북쪽 n — 막대 높이를 1 로 잰 길이) → 화면. 남쪽을 보고 서 있어서 동쪽이 왼쪽, 북쪽이 아래.
  function ground(e, n) {
    return { x: yard.cx - e * yard.pole, y: yard.cy + n * yard.pole * 0.42 };
  }

  function startSun() {
    sun.day = 'today';
    sun.t = Math.round(noonT() * 2) / 2;
    sun.run = false;
    sun.trail = [];
    sun.found = {};
    placeYard();
    buildSunCtrl();
    el.bar.style.width = '0%';
    var s = '마당에 막대를 세웠어요. 시각을 바꾸며 막대 그림자를 봐요. 그림자는 어느 쪽에 생길까요?';
    setLabel('☀️ ' + s);
    state.prompt = s;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    hideSay();
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function buildSunCtrl() {
    var n = noonT();
    var list = [
      { text: '▶ 하루 흘려 보기', go: true, fn: runDay },
      { text: '🌅 아침 9시', fn: function () { setTime(9, 'morning'); } },
      { text: '☀️ 한낮', fn: function () { setTime(n, 'noon'); } },
      { text: '🌇 오후 4시', fn: function () { setTime(16, 'evening'); } }
    ];
    DAYS.forEach(function (d) {
      list.push({ text: d.name, on: sun.day === d.id, fn: function () {
        sun.day = d.id;
        sun.trail = [];
        if (window.SFX) SFX.tap();
        buildSunCtrl();
        setTime(d.id === 'today' ? sun.t : noonT(), d.id === 'today' ? null : d.id);
      } });
    });
    buildCtrl(list);
  }

  function runDay() {
    var rs = riseSet();
    sun.t = rs.rise + 0.25;
    sun.trail = [];
    sun.run = true;
    if (window.SFX) SFX.tap();
    var t = '해가 뜨면 그림자가 서쪽으로 길게 생겨요. 해가 움직이면 그림자도 움직여요. 그림자 끝을 점으로 찍어 볼게요.';
    setLabel(t);
    state.prompt = t;
    speak(t);
  }

  function setTime(t, key) {
    sun.run = false;
    sun.t = t;
    if (window.SFX) SFX.tap();
    var p = sunAt(t);
    var len = p.alt > 0.5 ? 1 / Math.tan(p.alt * RAD) : 0;
    var times = '';
    var text;
    if (p.alt <= 0) text = '이때는 해가 안 떠 있어서 해 그림자가 없어요.';
    else if (key === 'morning') text = '아침에는 해가 동쪽 낮은 곳에 있어요. 그래서 그림자가 서쪽으로 길게 생겨요.';
    else if (key === 'noon') text = '한낮에는 해가 남쪽 높은 곳에 있어요. 그래서 그림자가 북쪽으로 가장 짧아요.';
    else if (key === 'evening') text = '오후에는 해가 서쪽으로 가요. 그래서 그림자는 동쪽으로 생기고 점점 길어져요.';
    else if (key === 'summer') text = '여름 한낮에는 해가 아주 높이 떠서 그림자가 아주 짧아요.';
    else if (key === 'winter') text = '겨울 한낮에는 해가 낮게 떠서 그림자가 길어요. 여름과 견줘 봐요!';
    else text = '';
    if (key) sun.found[key] = true;
    if (p.alt > 0) times = ' 막대 그림자가 막대의 ' + ratioText(len) + '예요.';
    el.bar.style.width = Math.round(Math.min(6, Object.keys(sun.found).length) / 6 * 100) + '%';
    if (text) {
      setLabel(text + times);
      state.prompt = text + times;
      speak(state.prompt);
    }
    showSay(clockText(t) + (p.alt > 0 ? ' · 해 높이 ' + Math.round(p.alt) + '도' : ' · 해가 졌어요'));
  }

  function ratioText(len) {
    if (len < 0.9) {
      var tenth = Math.max(1, Math.round(len * 10));
      return '10분의 ' + tenth + ' 쯤';
    }
    var r = Math.round(len * 2) / 2;
    if (Math.abs(r - 1) < 0.01) return '길이와 비슷한 길이';
    return (r % 1 ? (Math.floor(r) + '배 반') : (r + '배')) + '쯤 되는 길이';
  }

  function clockText(t) {
    t = ((t % 24) + 24) % 24;
    var h = Math.floor(t), m = Math.floor((t - h) * 60 + 0.5);
    if (m === 60) { h += 1; m = 0; }
    var ampm = (h < 12) ? '오전' : '오후';
    var hh = h % 12; if (hh === 0) hh = 12;
    return ampm + ' ' + hh + '시' + (m ? ' ' + m + '분' : '');
  }

  function stepSun(dt) {
    if (!sun.run) return;
    var rs = riseSet();
    var before = sun.t;
    sun.t += dt * 0.9;           // 진짜 1시간 = 1.1초쯤
    if (Math.floor(before) !== Math.floor(sun.t)) {
      var p = sunAt(Math.floor(sun.t));
      if (p.alt > 2) sun.trail.push(Math.floor(sun.t));
    }
    if (sun.t >= rs.set - 0.25) {
      sun.run = false;
      sun.found.day = true;
      el.bar.style.width = Math.round(Math.min(6, Object.keys(sun.found).length) / 6 * 100) + '%';
      var t = '그림자 끝을 이으니 줄이 생겼어요. 그림자는 서쪽에서 북쪽을 지나 동쪽으로, 해와 늘 반대쪽으로 움직여요. 옛날 사람들은 이걸로 해시계를 만들었어요.';
      setLabel(t);
      state.prompt = t;
      speak(t);
      if (window.SFX) SFX.correct();
    }
    showSay(clockText(sun.t));
  }

  function drawSunScene() {
    var p = sunAt(sun.t);
    var up = p.alt > 0;
    var day = Math.max(0, Math.min(1, p.alt / 12));
    // 하늘 — 해가 낮으면 노을빛, 지면 어두움
    var horizon = yard.cy - yard.R * 0.42 - S * 0.25;
    if (yard.bg) {   // 운동장 그림 — 해가 낮으면 저녁빛을 덮음
      ctx.drawImage(img('yard'), yard.bg.x, yard.bg.y, yard.bg.w, yard.bg.h);
      if (day < 1) { ctx.fillStyle = 'rgba(40,40,90,' + ((1 - day) * 0.5).toFixed(2) + ')'; ctx.fillRect(0, 0, W, H); }
      horizon = Math.min(horizon, yard.bg.y + 0.25 * yard.bg.h);
    } else {
      var g = ctx.createLinearGradient(0, 0, 0, yard.cy);
      g.addColorStop(0, mix('#2b3156', '#7cc0f2', day));
      g.addColorStop(1, mix('#8a6f8f', '#d9efff', day));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    // 해 — 하늘 둥근 지붕 위의 자리 (남쪽을 보고 섰으니 동쪽이 왼쪽)
    if (p.alt > -6) {
      var az = p.az * RAD, al = p.alt * RAD;
      var sx = yard.cx - Math.sin(az) * Math.cos(al) * W * 0.46;
      var sy = horizon - Math.sin(al) * (horizon - S * 0.45) + Math.cos(az) * Math.cos(al) * S * 0.3;
      var sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, S * 0.7);
      sg.addColorStop(0, 'rgba(255,240,170,1)');
      sg.addColorStop(0.35, 'rgba(255,215,90,0.9)');
      sg.addColorStop(1, 'rgba(255,215,90,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, S * 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(sx, sy, S * 0.24, 0, Math.PI * 2); ctx.fill();
    }
    // 땅 (그림이 없을 때만)
    if (!yard.bg) {
      ctx.fillStyle = mix('#53603f', '#a8d48a', Math.max(0.15, day));
      ctx.fillRect(0, horizon, W, H - horizon);
      ctx.fillStyle = mix('#6b6a4a', '#d8cfa0', Math.max(0.15, day));
      ctx.beginPath();
      ctx.ellipse(yard.cx, yard.cy, yard.R, yard.R * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // 동서남북
    ctx.font = 'bold ' + Math.round(Math.max(14, S * 0.24)) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(64,50,58,0.75)';
    var dirs = [['동', 1, 0], ['서', -1, 0], ['남', 0, -1], ['북', 0, 1]];
    dirs.forEach(function (d) {
      var q = { x: yard.cx - d[1] * yard.R * 0.88, y: yard.cy + d[2] * yard.R * 0.42 * 0.82 };
      ctx.fillText(d[0], q.x, q.y);
    });
    // 지나간 시각의 그림자 끝 — 해시계처럼 점으로
    sun.trail.forEach(function (h) {
      var q = sunAt(h);
      var L = 1 / Math.tan(q.alt * RAD);
      var a = q.az * RAD;
      var tip = ground(-Math.sin(a) * L, -Math.cos(a) * L);
      if (Math.abs(tip.x - yard.cx) > W) return;
      ctx.fillStyle = 'rgba(70,60,80,0.7)';
      ctx.beginPath(); ctx.arc(tip.x, tip.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(String(h), tip.x, tip.y - 10);
    });
    // 그림자
    if (up) {
      var L2 = 1 / Math.tan(Math.max(0.3, p.alt) * RAD);
      var a2 = p.az * RAD;
      var tip2 = ground(-Math.sin(a2) * L2, -Math.cos(a2) * L2);
      var base = ground(0, 0);
      var wdt = Math.max(5, yard.pole * 0.09);
      var ang = Math.atan2(tip2.y - base.y, tip2.x - base.x);
      var nx = -Math.sin(ang) * wdt / 2, ny = Math.cos(ang) * wdt / 2;
      ctx.fillStyle = 'rgba(40,35,50,' + (0.25 + 0.45 * day).toFixed(2) + ')';
      ctx.beginPath();
      ctx.moveTo(base.x + nx, base.y + ny);
      ctx.lineTo(tip2.x + nx * 0.6, tip2.y + ny * 0.6);
      ctx.lineTo(tip2.x - nx * 0.6, tip2.y - ny * 0.6);
      ctx.lineTo(base.x - nx, base.y - ny);
      ctx.closePath();
      ctx.fill();
    }
    // 막대 (깃발 달린)
    var bx = yard.cx, by = yard.cy;
    ctx.fillStyle = '#7a5532';
    ctx.fillRect(bx - Math.max(3, yard.pole * 0.045), by - yard.pole, Math.max(6, yard.pole * 0.09), yard.pole);
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.moveTo(bx + 2, by - yard.pole);
    ctx.lineTo(bx + yard.pole * 0.32, by - yard.pole * 0.9);
    ctx.lineTo(bx + 2, by - yard.pole * 0.8);
    ctx.closePath();
    ctx.fill();
    // 시각
    ctx.fillStyle = day > 0.4 ? 'rgba(40,40,60,0.8)' : 'rgba(255,255,255,0.9)';
    ctx.font = 'bold ' + Math.round(Math.max(14, S * 0.24)) + 'px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('🕐 ' + clockText(sun.t), 12, 12);
  }

  /* ---------- 손전등 끌기 · 시각 끌기 ---------- */

  function pointAt(e) {
    var r = el.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  var dragging = null, dragX0 = 0, dragT0 = 0;

  el.canvas.addEventListener('pointerdown', function (e) {
    if (!state.playing) return;
    var p = pointAt(e);
    if (state.act === 'size') {
      if (Math.hypot(p.x - lamp.x, p.y - lamp.y) < S * 1.1) {
        dragging = 'lamp';
        el.canvas.setPointerCapture(e.pointerId);
      }
    } else if (state.act === 'sun') {
      // 땅을 옆으로 끌면 시각이 바뀝니다
      dragging = 'time';
      dragX0 = p.x;
      dragT0 = sun.t;
      sun.run = false;
      el.canvas.setPointerCapture(e.pointerId);
    }
  });

  el.canvas.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var p = pointAt(e);
    if (dragging === 'lamp') {
      lamp.fx = Math.max(0, Math.min(1, (p.x - lampMinX()) / (lampMaxX() - lampMinX())));
      lamp.fy = Math.max(0, Math.min(1, (p.y - lampMinY()) / (lampMaxY() - lampMinY())));
      placeLamp();
      checkSize();
    } else {
      var rs = riseSet();
      // 해는 동쪽(왼쪽)에서 서쪽(오른쪽)으로 갑니다 — 오른쪽으로 끌면 시각이 늦어져요
      sun.t = Math.max(rs.rise - 0.6, Math.min(rs.set + 0.6, dragT0 + (p.x - dragX0) / W * 14));
      showSay(clockText(sun.t));
    }
  });

  function endDrag() { dragging = null; }
  el.canvas.addEventListener('pointerup', endDrag);
  el.canvas.addEventListener('pointercancel', endDrag);

  /* ---------- 그리기 · 흐름 ---------- */

  var last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (state.act === 'through') {
      var target = thr.lightOn ? 1 : 0;
      thr.light += (target - thr.light) * Math.min(1, dt * 6);
    }
    if (state.playing && state.act === 'sun') stepSun(dt);
    draw();
  }

  function draw() {
    if (!W) return;
    if (state.act === 'size') drawSizeScene();
    else if (state.act === 'through') drawThroughScene();
    else { placeYard(); drawSunScene(); }
  }

  function startGame() {
    state.playing = true;
    state.stars = 0;
    el.bar.style.width = '0%';
    el.speakBtn.hidden = true;
    hideSay();
    fit();
    updateScore();
    if (state.act === 'size') return startSize();
    if (state.act === 'through') return startThrough();
    startSun();
  }

  function finish() {
    state.playing = false;
    var total = state.deck.length;
    el.bar.style.width = '100%';
    UI.saveBest(BEST_KEY + '.' + state.act, state.stars, total);
    UI.saveBest(BEST_KEY, state.stars, total);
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
    if (state.act === 'through') el.score.textContent = '⭐ ' + state.stars;
    else el.score.textContent = state.act === 'sun' ? '☀️' : '🔦';
  }

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + ((a.id === state.act) ? ' on' : '');
      var best = (a.id === 'through') ? UI.readBest(BEST_KEY + '.through') : null;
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
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '그림자와 빛 놀이예요.'; } });
  });

  var back = Catalog.backHref('shadow.html');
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

  function josa(word, a, b) {
    var ch = word.charCodeAt(word.length - 1);
    if (ch < 0xAC00 || ch > 0xD7A3) return word + b;
    return word + (((ch - 0xAC00) % 28) ? a : b);
  }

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
  updateScore();
  setLabel('🔦 빛과 그림자');
  requestAnimationFrame(frame);
})();
