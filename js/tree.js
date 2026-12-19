/* =========================================================================
 * 다니랜드 - 트리 꾸미기 (놀이, 2026-12-16 사용자)
 *
 * 거실 배경 위의 빈 전나무에 장식을 끌어다 다는 자유 놀이입니다 — 코디 놀이처럼 점수·시작 화면이 없습니다.
 *   · 아래 장식 칸에서 끌어다 트리에 놓거나, 눌러서 고른 뒤 트리를 눌러 답니다.
 *   · 단 장식을 끌어 트리 밖으로 빼면 떼어집니다. 선물 상자는 트리가 아니라 바닥에 놓습니다.
 *   · 다니가 트리 옆에 서서 하나 달 때마다 폴짝 — '불 켜기' 를 누르면 방이 어두워지고 전구·별·꼬마 전구 줄이 반짝입니다.
 *   · 단 장식은 기기에 남습니다(daniland.tree) — 다음에 열어도 그대로.
 *
 * 그림은 Codex(2026-12-16): 거실 tree/bg-wide·tall.webp, 빈 전나무 tree/tree.webp, 장식 tree/<id>.webp.
 * 장식 자리는 트리 그림 칸에 대한 비율(u, v)로 저장해서 화면 크기가 바뀌어도 트리 위 같은 자리에 있습니다.
 * 트리 모양(OUTLINE — 높이 v 마다 잎의 왼쪽·오른쪽 끝 u)과 바닥 줄(BG_FLOOR)은 그림에서 잰 비율이라
 * 그림을 바꾸면 다시 재세요. 불빛·반짝임은 코드가 그 위에 그립니다.
 * ========================================================================= */

(function () {
  var ORN = [
    { id: 'red',    name: '빨간 방울',   size: 0.13 },
    { id: 'gold',   name: '금 방울',     size: 0.13 },
    { id: 'blue',   name: '파란 방울',   size: 0.13 },
    { id: 'silver', name: '은 방울',     size: 0.13 },
    { id: 'green',  name: '초록 방울',   size: 0.13 },
    { id: 'heart',  name: '하트',        size: 0.13 },
    { id: 'star',   name: '별',          size: 0.22, top: true },
    { id: 'bow',    name: '리본',        size: 0.14 },
    { id: 'cane',   name: '지팡이 사탕', size: 0.14 },
    { id: 'cookie', name: '쿠키',        size: 0.14 },
    { id: 'snow',   name: '눈송이',      size: 0.13 },
    { id: 'bell',   name: '종',          size: 0.13 },
    { id: 'bulb',   name: '전구',        size: 0.09, light: true },
    { id: 'pine',   name: '솔방울',      size: 0.13 },
    { id: 'snowman', name: '눈사람',     size: 0.14 },
    { id: 'deer',   name: '루돌프',      size: 0.14 },
    { id: 'mitten', name: '벙어리장갑',  size: 0.13 },
    { id: 'sock',   name: '양말',        size: 0.15 },
    { id: 'bear',   name: '곰 인형',     size: 0.14 },
    { id: 'house',  name: '과자 집',     size: 0.15 },
    { id: 'dani',   name: '다니',        size: 0.15 },
    { id: 'giftR',  name: '빨간 선물',   size: 0.24, gift: true },
    { id: 'giftG',  name: '초록 선물',   size: 0.24, gift: true },
    { id: 'giftB',  name: '파란 선물',   size: 0.24, gift: true }
  ];
  var BY_ID = {};
  ORN.forEach(function (o) { BY_ID[o.id] = o; });

  // 트리 그림(tree/tree.webp) 안에서 잰 것 — 그림 칸에 대한 비율
  var TREE = {
    tip: { u: 0.5, v: 0.02 },        // 꼭대기 (별을 끼울 자리)
    leafBot: 0.76,                   // 잎이 끝나는 높이 (그 아래는 화분)
    // 높이 v 에서 잎의 왼쪽·오른쪽 끝 — 장식을 놓을 수 있는 곳
    OUTLINE: [[0.02, 0.46, 0.54], [0.10, 0.39, 0.61], [0.20, 0.30, 0.70], [0.30, 0.21, 0.79], [0.40, 0.16, 0.84], [0.50, 0.13, 0.87], [0.60, 0.08, 0.92], [0.70, 0.04, 0.96], [0.75, 0.14, 0.86]]
  };
  var BG_FLOOR = { wide: 0.735, tall: 0.715 };   // 배경 그림에서 벽과 바닥이 만나는 높이
  var SAVE_KEY = 'daniland.tree';
  var LIGHT_COLORS = ['#ffd84d', '#ff6b5b', '#6fdc8c', '#6cc4ff', '#ffa94d'];

  var canvas = document.getElementById('canvas');
  var ctx = canvas.getContext('2d');
  var el = {
    stage: document.getElementById('stage'),
    tray: document.getElementById('tray'),
    lightBtn: document.getElementById('lightBtn'),
    saveBtn: document.getElementById('saveBtn'),
    resetBtn: document.getElementById('resetBtn'),
    backBtn: document.getElementById('backBtn')
  };

  var IMG = {};
  function img(src) {
    if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; }
    return IMG[src];
  }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  ['tree/bg-wide.webp', 'tree/bg-tall.webp', 'tree/tree.webp'].forEach(img);
  ORN.forEach(function (o) { img(src(o.id)); });
  if (window.Dani) Dani.preload();
  function src(id) { return 'tree/' + id + '.webp'; }

  var state = {
    items: load(),        // [{ k: id, u, v }] — 그린 차례 = 위에 얹힌 차례
    pick: null,           // 장식 칸에서 고른 것 (눌러서 고른 뒤 트리를 누를 때)
    drag: null,           // { k, x, y, from: index | -1, moved }
    lit: false,
    t: 0,
    hopAt: -9,
    say: '', sayAt: -9,
    W: 0, H: 0, dpr: 1
  };

  function load() {
    try {
      var a = JSON.parse(localStorage.getItem(SAVE_KEY) || '[]');
      return a.filter(function (it) { return it && BY_ID[it.k] && isFinite(it.u) && isFinite(it.v); });
    } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state.items.map(function (it) { return { k: it.k, u: +it.u.toFixed(4), v: +it.v.toFixed(4) }; }))); } catch (e) { /* 무시 */ }
  }

  /* ---------- 장식 칸 ---------- */

  ORN.forEach(function (o) {
    var b = document.createElement('button');
    b.className = 'tree-orn';
    b.dataset.k = o.id;
    b.setAttribute('aria-label', o.name);
    b.title = o.name;
    b.innerHTML = '<img src="' + src(o.id) + '" alt="" draggable="false">';
    b.addEventListener('pointerdown', function (e) {
      unlock();
      e.preventDefault();
      state.drag = { k: o.id, x: e.clientX, y: e.clientY, from: -1, moved: false, sx: e.clientX, sy: e.clientY, btn: b };
      try { b.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
    });
    b.addEventListener('pointermove', moveDrag);
    b.addEventListener('pointerup', endDrag);
    b.addEventListener('pointercancel', function () { state.drag = null; });
    el.tray.appendChild(b);
  });
  function syncTray() {
    Array.prototype.forEach.call(el.tray.children, function (b) { b.classList.toggle('on', b.dataset.k === state.pick); });
  }

  /* ---------- 끌기 ---------- */

  canvas.addEventListener('pointerdown', function (e) {
    unlock();
    var p = toCanvas(e.clientX, e.clientY);
    var hit = hitItem(p.x, p.y);
    if (hit >= 0) {
      e.preventDefault();
      state.drag = { k: state.items[hit].k, x: e.clientX, y: e.clientY, from: hit, moved: false, sx: e.clientX, sy: e.clientY };
      try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
      return;
    }
    // 장식 칸에서 고른 것이 있으면 누른 곳에 답니다
    if (state.pick) place(state.pick, p.x, p.y);
  });
  canvas.addEventListener('pointermove', moveDrag);
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', function () { state.drag = null; });

  function moveDrag(e) {
    var d = state.drag;
    if (!d) return;
    d.x = e.clientX; d.y = e.clientY;
    if (Math.abs(d.x - d.sx) + Math.abs(d.y - d.sy) > 8) d.moved = true;
  }
  function endDrag(e) {
    var d = state.drag;
    if (!d) return;
    state.drag = null;
    d.x = e.clientX; d.y = e.clientY;
    var p = toCanvas(d.x, d.y);
    var onStage = p.x >= 0 && p.y >= 0 && p.x <= state.W && p.y <= state.H;
    if (d.from < 0) {
      // 장식 칸에서 — 끌지 않고 떼면 '고르기', 끌어서 무대에 놓으면 달기
      if (!d.moved) { state.pick = state.pick === d.k ? null : d.k; syncTray(); if (window.SFX) SFX.tap(); return; }
      if (onStage) place(d.k, p.x, p.y);
      return;
    }
    // 단 장식을 옮기기 — 놓을 수 없는 곳이면 떼어 냅니다
    var it = state.items[d.from];
    if (!d.moved) return;
    state.items.splice(d.from, 1);
    if (onStage && canPlace(it.k, p.x, p.y)) {
      var g = geom(), uv = toUV(g, it.k, p.x, p.y);
      state.items.push({ k: it.k, u: uv.u, v: uv.v });
      if (window.SFX) SFX.tap();
    } else if (window.SFX) SFX.pop();
    save();
  }

  function place(k, x, y) {
    if (!canPlace(k, x, y)) { if (window.SFX) SFX.wrong(); return; }
    var g = geom(), uv = toUV(g, k, x, y);
    state.items.push({ k: k, u: uv.u, v: uv.v });
    save();
    state.hopAt = state.t;
    if (window.SFX) SFX.tap();
  }

  // 선물은 무대 어디에 놓아도 바닥으로 내려 놓고(toUV), 나머지는 트리 잎 위에만
  // (2026-12-16 사용자: 선물을 트리 위에 놓으면 안 놓여서 '상자가 안 나온다' — 바닥 띠가 좁은 폰에서 특히)
  function canPlace(k, x, y) {
    var g = geom(), o = BY_ID[k];
    if (o.gift) return x >= 0 && x <= state.W && y >= 0 && y <= state.H;
    var u = (x - g.tx) / g.tw, v = (y - g.ty) / g.th;
    if (o.top && v < 0.2 && Math.abs(u - TREE.tip.u) < 0.2) return true;   // 꼭대기 근처면 별을 끼움
    var span = spanAt(v);
    return !!span && u >= span[0] && u <= span[1];
  }
  function spanAt(v) {
    var L = TREE.OUTLINE;
    if (v < L[0][0] || v > L[L.length - 1][0]) return null;
    for (var i = 1; i < L.length; i++) {
      if (v <= L[i][0]) {
        var k = (v - L[i - 1][0]) / (L[i][0] - L[i - 1][0]);
        return [L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k, L[i - 1][2] + (L[i][2] - L[i - 1][2]) * k];
      }
    }
    return null;
  }
  function toUV(g, k, x, y) {
    var o = BY_ID[k];
    if (o.gift) {   // 바닥 띠 안으로 — 상자가 화면 밖으로 잘리지 않게
      var s = o.size * g.tw;
      x = Math.max(s * 0.5, Math.min(g.W - s * 0.5, x));
      y = Math.max(g.floor + s * 0.35, Math.min(g.H - s * 0.45, y));
    }
    var u = (x - g.tx) / g.tw, v = (y - g.ty) / g.th;
    if (o.top && v < 0.2 && Math.abs(u - TREE.tip.u) < 0.2) { u = TREE.tip.u; v = TREE.tip.v; }   // 꼭대기에 딱
    return { u: u, v: v };
  }
  function itemRect(g, it) {
    var o = BY_ID[it.k], s = o.size * g.tw;
    var x = g.tx + it.u * g.tw, y = g.ty + it.v * g.th;
    if (o.top && it.u === TREE.tip.u && it.v === TREE.tip.v) y += s * 0.25;   // 꼭대기 별은 끝에 꽂히게 조금 내림
    return { x: x, y: y, s: s };
  }
  function hitItem(x, y) {
    var g = geom();
    for (var i = state.items.length - 1; i >= 0; i--) {
      var r = itemRect(g, state.items[i]);
      if (Math.abs(x - r.x) < r.s * 0.55 && Math.abs(y - r.y) < r.s * 0.55) return i;
    }
    return -1;
  }
  function toCanvas(cx, cy) {
    var b = canvas.getBoundingClientRect();
    return { x: cx - b.left, y: cy - b.top };
  }

  /* ---------- 위 줄 단추 ---------- */

  el.backBtn.addEventListener('click', function () { window.location.href = Catalog.backHref('tree.html'); });
  el.lightBtn.addEventListener('click', function () {
    unlock();
    state.lit = !state.lit;
    el.lightBtn.classList.toggle('on', state.lit);
    el.lightBtn.setAttribute('aria-pressed', state.lit ? 'true' : 'false');
    var label = state.lit ? '불 끄기' : '불 켜기';
    el.lightBtn.title = label; el.lightBtn.setAttribute('aria-label', label);
    if (state.lit) {
      if (window.SFX) SFX.correct();
      say('와, 반짝반짝!');
      state.hopAt = state.t;
    } else if (window.SFX) SFX.tap();
  });
  el.resetBtn.addEventListener('click', function () {
    unlock();
    if (window.SFX) SFX.tap();
    state.items = []; state.pick = null; state.lit = false;
    el.lightBtn.classList.remove('on'); el.lightBtn.setAttribute('aria-pressed', 'false');
    el.lightBtn.title = '불 켜기'; el.lightBtn.setAttribute('aria-label', '불 켜기');
    syncTray(); save();
  });
  el.saveBtn.addEventListener('click', function () {
    unlock();
    var url = null;
    try { url = canvas.toDataURL('image/png'); } catch (e) { url = null; }   // file:// 에서는 그림이 '다른 곳' 으로 쳐져 막힘 — 배포 주소에서는 됨
    if (!url) return;
    var a = document.createElement('a');
    a.download = 'daniland-tree-' + timeStamp() + '.png';
    a.href = url;
    document.body.appendChild(a); a.click(); a.remove();
    if (window.SFX) SFX.correct();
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

  /* ---------- 자리 ---------- */

  // 무대 칸을 위 줄·장식 칸을 뺀 화면에 꽉 채웁니다 (스크롤이 생기면 안 됨)
  function fit() {
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0);
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var trayH = el.tray.offsetHeight + 10;
    var wrap = document.querySelector('.wrap');
    var pad = wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0;
    var h = Math.max(240, screenH - top - trayH - pad - 4);
    var w = el.stage.clientWidth;
    el.stage.style.height = Math.round(h) + 'px';
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = Math.round(h) + 'px';
    state.W = w; state.H = Math.round(h); state.dpr = dpr;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  // 배경을 꽉 채우되 그림의 바닥 줄이 무대 높이의 floorAt 쯤에 오게 — 트리·다니가 그 바닥에 섬
  function geom() {
    var W = state.W, H = state.H, tall = H > W * 1.05;
    var bg = img(tall ? 'tree/bg-tall.webp' : 'tree/bg-wide.webp');
    var iw = ready(bg) ? bg.naturalWidth : (tall ? 1024 : 1536), ih = ready(bg) ? bg.naturalHeight : (tall ? 1536 : 1024);
    var fv = tall ? BG_FLOOR.tall : BG_FLOOR.wide;
    var s = Math.max(W / iw, H / ih), bw = iw * s, bh = ih * s;
    var want = H * (tall ? 0.7 : 0.66);
    var by = Math.max(H - bh, Math.min(0, want - fv * bh)), bx = (W - bw) / 2;
    var floor = by + fv * bh;
    var tr = img('tree/tree.webp'), ratio = ready(tr) ? tr.naturalWidth / tr.naturalHeight : 2 / 3;
    // 트리 — 화분 밑이 바닥 줄보다 조금 앞(아래)에, 꼭대기는 무대 위쪽 끝에서 조금 띄움
    var base = Math.min(H - 6, floor + (H - floor) * 0.55);
    // 폰(세로)은 트리를 조금 좁게 오른쪽으로 — 다니가 트리 왼쪽 잎을 가렸음
    var th = Math.min(base - H * 0.04, (tall ? W * 0.66 : W * 0.55) / ratio), tw = th * ratio;
    var tcx = tall ? W * 0.64 : W * 0.56;
    tcx = Math.min(tcx, W - tw / 2 - 4);
    var dh = Math.min(th * 0.56, H * (tall ? 0.4 : 0.5));
    var dx = Math.max(dh * 0.22 + 6, Math.min(tcx - tw * 0.5 - dh * 0.12, W * 0.2));
    return { W: W, H: H, tall: tall, bg: bg, bx: bx, by: by, bw: bw, bh: bh, floor: floor,
      tx: tcx - tw / 2, ty: base - th, tw: tw, th: th, base: base,
      dx: dx, dfoot: Math.min(H - 6, base + (H - base) * 0.4), dh: dh };
  }

  /* ---------- 그리기 ---------- */

  function draw() {
    var g = geom();
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.clearRect(0, 0, g.W, g.H);
    ctx.fillStyle = '#f6e7d6'; ctx.fillRect(0, 0, g.W, g.H);
    if (ready(g.bg)) ctx.drawImage(g.bg, g.bx, g.by, g.bw, g.bh);

    var tr = img('tree/tree.webp');
    if (ready(tr)) ctx.drawImage(tr, g.tx, g.ty, g.tw, g.th);

    // 트리 위 장식 → 바닥 선물(앞쪽일수록 나중에)
    var dragging = state.drag && state.drag.from >= 0 && state.drag.moved ? state.drag.from : -1;
    var onTree = [], gifts = [];
    state.items.forEach(function (it, i) { if (i !== dragging) (BY_ID[it.k].gift ? gifts : onTree).push(it); });
    onTree.forEach(function (it) { drawItem(g, it); });
    gifts.sort(function (a, b) { return a.v - b.v; }).forEach(function (it) { drawItem(g, it); });

    // 다니 — 트리 왼쪽에 서서 달 때마다 폴짝
    if (window.Dani) Dani.draw(ctx, g.dx, g.dfoot, g.dh, { jump: Dani.hop(state.t - state.hopAt, g.dh * 0.12, 0.5) });

    if (state.lit) drawLights(g, onTree);

    if (window.Dani && state.say) drawSay(g);

    // 끌고 있는 장식은 손가락 아래에
    var d = state.drag;
    if (d && d.moved) {
      var p = toCanvas(d.x, d.y), o = BY_ID[d.k], im = img(src(d.k));
      var s = o.size * g.tw * 1.1;
      var ok = canPlace(d.k, p.x, p.y);
      ctx.save();
      ctx.globalAlpha = ok ? 1 : 0.6;
      if (ready(im)) ctx.drawImage(im, p.x - s / 2, p.y - s / 2, s, s * im.naturalHeight / im.naturalWidth);
      ctx.restore();
    }
  }

  // 다니 말풍선 — 트리를 가리지 않게 트리 왼쪽 빈 곳에만 (2026-12-16 사용자: 안내 말이 트리 윗부분을 가림).
  // 머리 위에서 시작해 자리가 모자라면 트리가 좁은 위쪽으로 올리고, 그래도 모자라면 그 폭 안에서 줄을 바꿉니다.
  function drawSay(g) {
    var x = g.dx + g.dh * 0.12, head = g.dfoot - g.dh * 1.02;
    ctx.save();
    ctx.font = (g.W < 500 ? 16 : 18) + 'px "Jua", "Nanum Gothic", sans-serif';
    var need = ctx.measureText(state.say).width + 28 + 12;
    ctx.restore();
    function room(y) {   // 말풍선 높이(두 줄이면 y-44 ~ y+16)에서 트리 잎이 시작하는 가장 왼쪽 x
      var r = g.W;
      for (var dy = -44; dy <= 16; dy += 6) {
        var span = spanAt((y + dy - g.ty) / g.th);
        if (span) r = Math.min(r, g.tx + span[0] * g.tw);
      }
      return r - 6;
    }
    var y = head, best = head, bestRoom = room(head);
    for (; y > 54 && bestRoom < need; y -= 8) { var r = room(y); if (r > bestRoom) { bestRoom = r; best = y; } }
    var lim = Math.max(140, Math.min(g.W, bestRoom));
    Dani.bubble(ctx, Math.min(x, lim - 30), best, state.say, 1, state.t - state.sayAt, lim);
  }

  function drawItem(g, it) {
    var im = img(src(it.k));
    if (!ready(im)) return;
    var r = itemRect(g, it), h = r.s * im.naturalHeight / im.naturalWidth;
    ctx.drawImage(im, r.x - r.s / 2, r.y - h / 2, r.s, h);
  }

  // 불 켜기 — 방을 어둡게 덮고, 그 위에 빛만 '더하기' 로 얹습니다
  function drawLights(g, onTree) {
    var t = state.t;
    ctx.save();
    ctx.fillStyle = 'rgba(16, 22, 48, 0.6)';
    ctx.fillRect(0, 0, g.W, g.H);
    ctx.globalCompositeOperation = 'lighter';
    // 꼬마 전구 줄 — 트리를 비스듬히 감아 내려가는 자리(장식이 하나도 없어도 반짝이게)
    var n = 0;
    for (var row = 0; row < 5; row++) {
      var v0 = 0.16 + row * 0.13, v1 = v0 + 0.1;
      for (var k = 0; k <= 6; k++) {
        var f = k / 6, v = v0 + (v1 - v0) * f, span = spanAt(v);
        if (!span) continue;
        var u = row % 2 ? span[1] - (span[1] - span[0]) * (0.1 + 0.8 * f) : span[0] + (span[1] - span[0]) * (0.1 + 0.8 * f);
        var tw = 0.55 + 0.45 * Math.sin(t * 3 + n * 1.7);
        glow(g.tx + u * g.tw, g.ty + v * g.th, g.tw * 0.045, LIGHT_COLORS[n % LIGHT_COLORS.length], tw);
        n++;
      }
    }
    // 단 장식 — 전구는 크게, 별은 금빛, 나머지는 살짝 반짝
    onTree.forEach(function (it, i) {
      var o = BY_ID[it.k], r = itemRect(g, it);
      if (o.light) glow(r.x, r.y, r.s * 1.3, LIGHT_COLORS[i % LIGHT_COLORS.length], 0.7 + 0.3 * Math.sin(t * 4 + i));
      else if (o.top) glow(r.x, r.y, r.s * 1.1, '#ffd84d', 0.8 + 0.2 * Math.sin(t * 2));
      else glow(r.x - r.s * 0.18, r.y - r.s * 0.18, r.s * 0.3, '#ffffff', Math.max(0, Math.sin(t * 2.2 + i * 2.1)) * 0.8);
    });
    ctx.restore();
    // 어두워진 위에 장식을 다시 또렷하게(빛나는 것은 제 색이 보이게)
    onTree.forEach(function (it) { if (BY_ID[it.k].light || BY_ID[it.k].top) drawItem(g, it); });
  }
  function glow(x, y, r, color, a) {
    if (a <= 0.02) return;
    var gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(color, a));
    gr.addColorStop(0.35, rgba(color, a * 0.55));
    gr.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  function timeStamp() {
    var d = new Date();
    function two(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + '-' + two(d.getHours()) + two(d.getMinutes());
  }

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; state.t += dt;
    draw();
  }

  fit();
  syncTray();
  // 처음 안내 — 다니가 말하고 읽어 줍니다 (이미 단 것이 있으면 생략)
  if (!state.items.length) setTimeout(function () { say('장식을 끌어서 트리에 달아요', true); }, 600);
  requestAnimationFrame(frame);
})();
