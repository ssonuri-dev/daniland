/* =========================================================================
 * 다니랜드 - 구름 점프 (2026-12-27 다은이네 부탁: 구름 타고 올라가는 점프 놀이)
 *
 * 다니가 구름을 밟을 때마다 저절로 통통 뛰고, 아이는 좌우로만 움직여 다음 구름을 밟습니다.
 * 단계 없이 끝없이 올라가고 기록은 높이(m)입니다. 떨어지면 하트가 하나 줄고 큰 구름이 받아 올려 줍니다.
 * 하트 세 개를 다 쓰면 끝. (저절로 뛰기 · 하트 셋 · 끝없이 높이 — 모두 사용자가 고름)
 *
 * 움직이기: 하늘에 손가락을 대면 그쪽으로, 아래 단추를 누르고 있어도 됩니다. 컴퓨터에서는 화살표 키.
 *
 * 좌표: 1 = 1m 이고 x 는 하늘 가운데가 0, y 는 위로 갈수록 큽니다. 화면 높이가 늘 VH m 라 어느 기기든 어려움이 같습니다.
 * 뛰는 높이는 JUMP²/(2·GRAV) ≈ 3.9m, 구름 사이는 가장 멀어도 2.7m · 옆으로 3.2m — 언제나 닿는 구름이 하나는 있습니다.
 * 높이·빠르기 숫자를 바꾸면 이 관계(뛰는 높이 > 구름 사이 + 1m)를 지키세요.
 *
 * 구름: 보통(plain0~2) · 움직이는(move) · 밟으면 사라졌다 돌아오는(fade) · 높이 튀는(spring) · 받아 주는(rescue)
 * 그 밖에: 별 ⭐ · 풍선(잠깐 매달려 날아감) · 먹구름(닿으면 하트 하나 — 길에서 떨어진 쪽에만 둠)
 * 풍경은 ZONES 의 높이마다 바뀝니다 — 그림 cloud/bg0~5.webp, 나머지 그림도 cloud/ (Codex).
 * ========================================================================= */

(function () {
  var LIVES = 3;
  var VH = 11.5;            // 화면 높이에 담기는 m
  var GRAV = 13.5, JUMP = 10.3, SPRING = 16.5, RESCUE = 13, MAX_FALL = 11;
  var SIDE = 7.5;           // 좌우 빠르기 (m/초)
  var TALL = 2.15;          // 다니 키 (m)
  var FLY_TIME = 3.2, FLY_SPEED = 5;
  var SAFE_TIME = 1.6;
  var BACK = 2.5;           // 사라진 구름이 돌아오는 시간(초) — 안 돌아오면 위로 갈 길이 끊겨 제자리에서만 뛰게 됩니다
  var ZONES = [0, 50, 110, 180, 260, 350];   // 풍경이 바뀌는 높이 (m)
  var BLEND = 8;            // 두 풍경이 섞이는 높이 (m)

  var RANK_SIZE = 5;
  var MEDALS = ['🥇', '🥈', '🥉', '4', '5'];
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!'];
  var BEST_KEY = 'daniland.best.cloud';      // 카드의 ⭐ — 제일 높이 간 m
  var RANK_KEY = 'daniland.rank.cloud';      // 순위표 [{ m, stars }, …]

  function $(id) { return document.getElementById(id); }
  var el = {
    field: $('field'), canvas: $('canvas'), bar: $('bar'), score: $('score'), chip: $('levelChip'), lives: $('lives'),
    banner: $('banner'), backBtn: $('backBtn'), leftBtn: $('leftBtn'), rightBtn: $('rightBtn'),
    startOverlay: $('startOverlay'), startBtn: $('startBtn'), startHome: $('startHome'), startRank: $('startRank'),
    endOverlay: $('endOverlay'), endTitle: $('endTitle'), endStars: $('endStars'), endText: $('endText'),
    endRank: $('endRank'), againBtn: $('againBtn'), endHome: $('endHome')
  };
  var ctx = el.canvas.getContext('2d');

  /* ---------- 그림 ---------- */

  var DANI = ['land', 'up', 'top', 'fall', 'left', 'right', 'whoa', 'hold'];
  var DANI_PX = 336;        // 서 있는 다니 키에 해당하는 그림 px (여덟 장 모두 같은 비율로 잘랐음) — 그림을 바꾸면 다시 재기
  var HAND = -0.237;        // 풍선 줄을 쥔 손의 가로 자리 (hold 그림 폭 배수, 가운데 0)
  var TOPS = { plain0: 0.26, plain1: 0.28, plain2: 0.26, move: 0.34, fade: 0.32, spring: 0.44, rescue: 0.24 };      // 구름마다 발이 닿는 윗면 높이 (그림 높이 배수, 없으면 0.22)
  var flag = new Image(); flag.src = 'art/game/flag.webp';
  var ARTS = {};
  function art(n) {
    if (!ARTS[n]) {
      var im = new Image();
      im.onload = function () { if (!state.running) draw(); };
      im.src = 'cloud/' + n + '.webp';
      ARTS[n] = im;
    }
    return ARTS[n];
  }
  function ready(im) { return !!(im && im.complete && im.naturalWidth); }

  var state = {
    running: false, W: 0, H: 0, u: 50, half: 4,     // half: 놀 수 있는 폭의 반 (m)
    x: 0, y: 0, vx: 0, vy: 0, cam: -1.6,
    top: 0, lives: LIVES, stars: 0, zone: 0,
    plats: [], items: [], puffs: [], pops: [],
    genY: 0, genX: 0, lastFade: false, lastBalloon: 0,
    fly: 0, squash: 0, rescue: null, safe: 0, shake: 0, clock: 0,
    targetX: null, hold: 0, best: 0, shownM: -1
  };
  var frame = null, lastT = 0, bannerTimer = null;

  DANI.concat(['plain0', 'plain1', 'plain2', 'move', 'fade', 'spring', 'rescue', 'storm', 'star', 'balloon', 'puff', 'bg0', 'bg1'])
    .forEach(function (n) { art(n); });

  newSky();
  showRank(el.startRank, loadRank(), -1);
  fit();

  el.startBtn.addEventListener('click', function () {
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    fit();
    startRun();
  });
  el.againBtn.addEventListener('click', function () { el.endOverlay.hidden = true; startRun(); });
  [el.backBtn, el.startHome, el.endHome].forEach(function (b) {
    b.addEventListener('click', function () { window.location.href = Catalog.backHref('cloud.html'); });
  });

  /* ---------- 한 판 ---------- */

  function newSky() {
    state.x = 0; state.y = 0; state.vx = 0; state.vy = 0; state.cam = -1.6;
    state.top = 0; state.zone = 0;
    state.plats = [{ kind: 'rescue', x: 0, y: 0, w: 4 }];
    state.items = []; state.puffs = []; state.pops = [];
    state.genY = 0; state.genX = 0; state.lastFade = false; state.lastBalloon = 0;
    state.fly = 0; state.squash = 0; state.rescue = null; state.safe = 0; state.shake = 0;
    state.targetX = null; state.hold = 0; state.shownM = -1;
    grow();
  }

  function startRun() {
    clearTimeout(bannerTimer);
    el.banner.hidden = true;
    state.lives = LIVES; state.stars = 0;
    var list = loadRank();
    state.best = list.length ? list[0].m : 0;
    fit();
    newSky();
    updateScore(); updateLives(); updateChip();
    state.vy = JUMP;
    state.running = true;
    lastT = 0;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clampX(x, w) { var m = Math.max(0, state.half - w / 2); return Math.max(-m, Math.min(m, x)); }

  // 화면 위로 구름을 이어 놓습니다 — 길이 되는 구름 하나씩(늘 닿는 자리) + 덤 구름 + 별·풍선·먹구름
  function grow() {
    while (state.genY < state.cam + VH + 4) {
      var h = state.genY, hard = Math.min(1, h / 260);
      var y = h + rnd(1.5, 1.95) + 0.72 * hard, w = 2.5 - 0.6 * hard + rnd(-0.15, 0.15);
      var fromX = state.genX, x = clampX(fromX + rnd(1, 3.2) * (Math.random() < 0.5 ? -1 : 1), w);
      if (Math.abs(x - fromX) < 0.8) x = clampX(fromX - (x - fromX || 1) / Math.abs(x - fromX || 1) * rnd(1.4, 2.8), w);   // 벽 쪽이면 반대로

      var kind = 'plain' + UI.randInt(0, 2), r = Math.random();
      if (y > 12 && r < 0.07) kind = 'spring';
      else if (y > 25 && r < 0.07 + 0.1 + 0.18 * hard) kind = 'move';
      else if (y > 45 && !state.lastFade && r > 0.88 - 0.16 * hard) kind = 'fade';
      state.lastFade = kind === 'fade';
      var p = { kind: kind, x: x, x0: x, y: y, w: w, ph: rnd(0, 6) };
      if (kind === 'move') { p.amp = rnd(0.8, 1.4); p.x0 = x = clampX(x, w + p.amp * 2); }
      state.plats.push(p);

      var other = clampX(x > 0 ? x - rnd(3, 4.6) : x + rnd(3, 4.6), w);
      var roomy = Math.min(Math.abs(other - x), Math.abs(other - fromX));
      if (y > 80 && roomy > 2.7 && Math.random() < 0.1 + 0.12 * hard) {
        state.items.push({ kind: 'storm', x: other, y: y + 0.5, ph: rnd(0, 6) });
      } else if (Math.abs(other - x) > 2.7 && Math.random() < (y < 60 ? 0.5 : 0.22)) {
        state.plats.push({ kind: 'plain' + UI.randInt(0, 2), x: other, x0: other, y: y + rnd(-0.3, 0.3), w: w * 0.92, ph: rnd(0, 6) });
      }

      if (y > 35 && y - state.lastBalloon > 45 && Math.random() < 0.18 && kind !== 'move') {
        state.items.push({ kind: 'balloon', x: x, y: y + 1.5, ph: rnd(0, 6) }); state.lastBalloon = y;
      } else if (y > 3 && Math.random() < 0.36) {
        state.items.push({ kind: 'star', x: (x + fromX) / 2, y: y + rnd(0.8, 1.5), ph: rnd(0, 6) });
      }
      state.genY = y; state.genX = x;
    }
  }

  function tick(t) {
    if (!state.running) return;
    frame = requestAnimationFrame(tick);
    var dt = lastT ? Math.min(0.04, (t - lastT) / 1000) : 0;
    lastT = t;
    update(dt);
    draw();
  }

  function update(dt) {
    var s = state, i, p, it;
    s.clock += dt;
    if (s.squash > 0) s.squash -= dt;
    if (s.safe > 0) s.safe -= dt;
    if (s.shake > 0) s.shake -= dt * 2.2;
    for (i = s.puffs.length - 1; i >= 0; i--) { s.puffs[i].t += dt; if (s.puffs[i].t > 0.5) s.puffs.splice(i, 1); }
    for (i = s.pops.length - 1; i >= 0; i--) { s.pops[i].t += dt; if (s.pops[i].t > 0.8) s.pops.splice(i, 1); }
    for (i = 0; i < s.plats.length; i++) {
      p = s.plats[i];
      if (p.kind === 'move') p.x = p.x0 + Math.sin(s.clock * 0.9 + p.ph) * p.amp;
      if (p.dip > 0) p.dip -= dt * 3;
      if (p.gone) { p.gone += dt; if (p.gone > BACK) { p.gone = 0; p.born = s.clock; } }
    }

    // 큰 구름이 다니를 태우고 올라오는 동안은 움직이지 않습니다
    if (s.rescue) {
      s.rescue.t += dt;
      var q = Math.min(1, s.rescue.t / 0.9); q = 1 - (1 - q) * (1 - q);
      s.rescue.p.y = s.cam - 2.2 + q * 3.8;
      s.y = s.rescue.p.y; s.x = s.rescue.p.x;
      if (s.rescue.t > 1.1) { s.rescue = null; s.safe = SAFE_TIME; bounce(RESCUE); }
      return;
    }

    // 좌우
    var want = 0;
    if (s.targetX !== null) want = Math.max(-1, Math.min(1, (s.targetX - s.x) / 0.7));
    else if (s.hold) want = s.hold;
    s.vx += (want * SIDE - s.vx) * Math.min(1, dt * 11);
    s.x += s.vx * dt;
    var edge = s.half - 0.45;
    if (Math.abs(s.x) > edge) { s.x = s.x > 0 ? edge : -edge; s.vx = 0; }

    // 위아래
    var before = s.y;
    if (s.fly > 0) {
      s.fly -= dt; s.vy = FLY_SPEED;
      if (s.fly <= 0) s.vy = 8;
    } else s.vy = Math.max(-MAX_FALL, s.vy - GRAV * dt);
    s.y += s.vy * dt;

    // 구름 밟기 — 내려올 때 발이 구름 윗면을 지나면. 가장자리는 후하게
    if (s.vy < 0 && s.fly <= 0) {
      var on = null;
      for (i = 0; i < s.plats.length; i++) {
        p = s.plats[i];
        if (p.gone || p.y > before + 0.02 || p.y < s.y || Math.abs(p.x - s.x) > p.w / 2 + 0.3) continue;
        if (!on || p.y > on.y) on = p;
      }
      if (on) {
        s.y = on.y; on.dip = 1;
        if (on.kind === 'fade') on.gone = 0.001;
        for (i = -1; i < 2; i++) s.puffs.push({ x: s.x + i * 0.45, y: on.y, d: i, t: 0 });
        bounce(on.kind === 'spring' ? SPRING : JUMP);
      }
    }

    // 별 · 풍선 · 먹구름
    for (i = s.items.length - 1; i >= 0; i--) {
      it = s.items[i];
      var dx = Math.abs(it.x - s.x), dy = Math.abs(it.y - (s.y + TALL * 0.5));
      if (it.kind === 'storm') {
        if (dx < 0.95 && dy < 1 && s.safe <= 0 && s.fly <= 0) {
          s.items.splice(i, 1);
          s.shake = 1; s.safe = SAFE_TIME;
          if (window.SFX) SFX.rumble();
          if (loseHeart()) return;
          s.vy = Math.max(s.vy, 6);
        }
      } else if (dx < 1 && dy < 1.25) {
        s.items.splice(i, 1);
        if (it.kind === 'star') {
          s.stars += 1; updateScore();
          s.pops.push({ x: it.x, y: it.y, t: 0 });
          if (window.SFX) SFX.ping();
        } else { s.fly = FLY_TIME; if (window.SFX) SFX.correct(); }
      }
    }

    // 눈높이는 올라가기만 합니다
    var c = s.y - VH * 0.42;
    if (c > s.cam) s.cam += (c - s.cam) * Math.min(1, dt * 7);
    grow();
    s.plats = s.plats.filter(function (o) { return o.y > s.cam - 3; });
    s.items = s.items.filter(function (o) { return o.y > s.cam - 3; });

    if (s.y > s.top) s.top = s.y;
    updateChip();
    var z = zoneOf(s.top);
    if (z > s.zone) {
      s.zone = z;
      showBanner(ZONES[z] + 'm!');
      if (window.SFX) SFX.finish();
      if (z + 1 < ZONES.length) art('bg' + (z + 1));
    }

    if (s.y < s.cam - 1.4) dropped();
  }

  function bounce(v) {
    state.vy = v; state.squash = 0.11;
    if (window.SFX) SFX.boing(v > JUMP);
  }

  // 떨어짐 — 하트 하나, 그리고 큰 구름이 아래에서 받아 올려 줍니다. 사라졌던 구름도 돌아옵니다
  function dropped() {
    if (window.SFX) SFX.wrong();
    if (loseHeart()) return;
    state.plats.forEach(function (p) { p.gone = 0; });
    var c = { kind: 'rescue', x: clampX(state.x, 3.6), y: state.cam - 2.2, w: 3.6 };
    state.plats.push(c);
    state.vx = 0; state.vy = 0; state.targetX = touching ? state.targetX : null;
    state.rescue = { p: c, t: 0 };
  }

  function loseHeart() {
    state.lives -= 1;
    updateLives();
    if (state.lives > 0) return false;
    gameOver();
    return true;
  }

  function gameOver() {
    state.running = false;
    cancelAnimationFrame(frame);
    clearTimeout(bannerTimer);
    el.banner.hidden = true;
    state.hold = 0; state.targetX = null;
    var m = Math.floor(state.top), rank = addRank({ m: m, stars: state.stars });
    if (rank.list[0].m > 0) UI.saveBest(BEST_KEY, rank.list[0].m, rank.list[0].m);
    showRank(el.startRank, rank.list, -1);
    showRank(el.endRank, rank.list, rank.index);
    el.endStars.textContent = m + 'm';
    el.endTitle.textContent = rank.index === 0 ? '새 최고 기록!'
      : (rank.index > 0 ? (rank.index + 1) + '등이에요!' : PRAISE[UI.randInt(0, PRAISE.length - 1)]);
    el.endText.textContent = m + 'm 까지 올라갔어요. 별 ' + state.stars + '개!';
    el.endOverlay.hidden = false;
  }

  /* ---------- 순위표 (장애물 피하기와 같은 규칙) ---------- */

  function loadRank() {
    try {
      var list = JSON.parse(UI.loadValue(RANK_KEY) || '[]');
      return Array.isArray(list) ? list.filter(function (r) { return r && typeof r.m === 'number'; }) : [];
    } catch (e) { return []; }
  }
  function addRank(entry) {
    var list = loadRank(), index = list.length;
    for (var i = 0; i < list.length; i++) if (entry.m > list[i].m) { index = i; break; }
    list.splice(index, 0, entry);
    list = list.slice(0, RANK_SIZE);
    UI.saveValue(RANK_KEY, JSON.stringify(list));
    return { list: list, index: index < RANK_SIZE ? index : -1 };
  }
  function showRank(box, list, mine) {
    box.innerHTML = '';
    box.hidden = !list.length;
    list.forEach(function (r, i) {
      var li = document.createElement('li');
      li.className = i === mine ? 'me' : '';
      li.innerHTML = '<span class="medal">' + MEDALS[i] + '</span><span class="m">' + r.m + 'm</span>' +
        '<span class="lv">' + (r.stars ? '⭐ ' + r.stars : '') + '</span>' + (i === mine ? '<span class="tag">이번 판</span>' : '');
      box.appendChild(li);
    });
  }

  /* ---------- 위 줄 ---------- */

  function updateScore() { el.score.textContent = '⭐ ' + state.stars; }
  function updateChip() {
    var m = Math.floor(state.top);
    if (m === state.shownM) return;
    state.shownM = m;
    el.chip.textContent = m + 'm';
    var z = zoneOf(m), a = ZONES[z], b = z + 1 < ZONES.length ? ZONES[z + 1] : a + 100;
    el.bar.style.width = (z + 1 < ZONES.length ? (m - a) / (b - a) * 100 : 100) + '%';   // 다음 풍경까지
  }
  function updateLives() {
    el.lives.innerHTML = '';
    for (var i = 0; i < LIVES; i++) {
      var h = document.createElement('span');
      h.innerHTML = '<img src="art/ui/heart.webp" alt="" style="width:30px;height:30px;vertical-align:middle">';
      if (i >= state.lives) h.className = 'gone';
      el.lives.appendChild(h);
    }
    el.lives.classList.remove('hit');
    void el.lives.offsetWidth;
    if (state.lives < LIVES) el.lives.classList.add('hit');
  }
  function showBanner(text) {
    clearTimeout(bannerTimer);
    el.banner.textContent = text;
    el.banner.hidden = false;
    bannerTimer = setTimeout(function () { el.banner.hidden = true; }, 1300);
  }

  /* ---------- 그리기 ---------- */

  function zoneOf(m) { var z = 0; for (var i = 0; i < ZONES.length; i++) if (m >= ZONES[i]) z = i; return z; }
  function sx(x) { return state.W / 2 + x * state.u; }
  function sy(y) { return state.H - (y - state.cam) * state.u; }

  // 풍경 한 장 — 화면보다 크게 깔고, 그 높이를 지나는 동안 아래에서 위로 천천히 흘러갑니다
  function drawBack(z, m, alpha) {
    var im = art('bg' + z);
    if (!ready(im)) return;
    var W = state.W, H = state.H, r = im.naturalHeight / im.naturalWidth;
    var bh = Math.max(H * 1.25, W * r), bw = bh / r;
    var a = ZONES[z], b = z + 1 < ZONES.length ? ZONES[z + 1] : a + 150;
    var f = Math.max(0, Math.min(1, (m - a + BLEND) / (b - a + BLEND)));
    if (z === 0) f = Math.max(0, Math.min(1, m / b));
    ctx.globalAlpha = alpha;
    ctx.drawImage(im, (W - bw) / 2, -(bh - H) * (1 - f), bw, bh);
    ctx.globalAlpha = 1;
  }

  function put(im, x, y, w, alpha) {   // 가운데가 (x, y) px, 폭 w px
    if (!ready(im)) return;
    var h = w * im.naturalHeight / im.naturalWidth;
    if (alpha !== undefined) ctx.globalAlpha = Math.max(0, alpha);
    ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
    ctx.globalAlpha = 1;
  }

  function drawPlat(p) {
    var im = art(p.kind), s0 = state;
    if (!ready(im)) return;
    var u = s0.u, a = p.gone ? 1 - p.gone / 0.35 : p.born ? Math.min(1, (s0.clock - p.born) / 0.3) : 1;
    if (a <= 0) return;
    var dip = p.dip > 0 ? Math.sin(p.dip * Math.PI) : 0, w = p.w * 1.14 * u * (1 + dip * 0.06);
    var h = p.w * 1.14 * u * im.naturalHeight / im.naturalWidth * (1 - dip * 0.12);
    ctx.globalAlpha = a;
    // 발이 구름에 살짝 묻히게 윗면(그림 높이의 22%)을 밟는 자리에 맞춥니다
    ctx.drawImage(im, sx(p.x) - w / 2, sy(p.y) - h * (TOPS[p.kind] || 0.22) + dip * u * 0.16, w, h);
    ctx.globalAlpha = 1;
  }

  function draw() {
    if (!state.W) return;
    var s = state, W = s.W, H = s.H, u = s.u, i, m = s.cam + 1.6;
    ctx.save();
    if (s.shake > 0) ctx.translate(Math.sin(s.shake * 60) * 6 * s.shake, 0);
    ctx.fillStyle = '#8fd0f5'; ctx.fillRect(-10, 0, W + 20, H);
    var z = zoneOf(m);
    drawBack(z, m, 1);
    if (z + 1 < ZONES.length && m > ZONES[z + 1] - BLEND) drawBack(z + 1, m, 1 - (ZONES[z + 1] - m) / BLEND);

    // 지난 최고 기록 자리 — 점선과 깃발
    if (s.best > 5) {
      var by = sy(s.best);
      if (by > -40 && by < H + 40) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 3; ctx.setLineDash([4, 12]); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(W, by); ctx.stroke(); ctx.setLineDash([]);
        put(flag, sx(-s.half) + u * 0.6, by - u * 0.5, u);
      }
    }

    for (i = 0; i < s.plats.length; i++) if (s.plats[i].kind !== 'rescue' || !s.rescue) drawPlat(s.plats[i]);
    for (i = 0; i < s.items.length; i++) {
      var it = s.items[i], bob = Math.sin(s.clock * 2.4 + it.ph) * 0.1;
      if (it.kind === 'star') {
        var g = ctx.createRadialGradient(sx(it.x), sy(it.y + bob), 1, sx(it.x), sy(it.y + bob), u * 0.75);
        g.addColorStop(0, 'rgba(255, 246, 170, 0.85)'); g.addColorStop(1, 'rgba(255, 246, 170, 0)');
        ctx.fillStyle = g; ctx.fillRect(sx(it.x) - u, sy(it.y + bob) - u, u * 2, u * 2);
        put(art('star'), sx(it.x), sy(it.y + bob), u * 0.85);
      } else if (it.kind === 'balloon') put(art('balloon'), sx(it.x), sy(it.y + bob), u * 1.25);
      else put(art('storm'), sx(it.x) + Math.sin(s.clock * 9 + it.ph) * 1.5, sy(it.y), u * 1.9);
    }

    for (i = 0; i < s.puffs.length; i++) {
      var f = s.puffs[i], q = f.t / 0.5;
      put(art('puff'), sx(f.x + f.d * q * 0.6), sy(f.y + q * 0.15), u * (0.4 + q * 0.35), 0.8 * (1 - q));
    }

    if (s.fly > 0 || s.vy > JUMP + 0.5) {   // 쌩 올라갈 때 바람 줄
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = Math.max(2, u * 0.05); ctx.lineCap = 'round';
      for (i = 0; i < 9; i++) {
        var lx = ((i * 0.137 + 0.06) % 1) * W, ly = ((i * 0.37 + s.clock * 1.6) % 1.2 - 0.1) * H;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + u * 1.1); ctx.stroke();
      }
    }

    drawDani();
    if (s.rescue) drawPlat(s.rescue.p);

    for (i = 0; i < s.pops.length; i++) put(art('star'), sx(s.pops[i].x), sy(s.pops[i].y + s.pops[i].t * 1.6), u * (0.85 + s.pops[i].t * 0.6), 1 - s.pops[i].t / 0.8);
    ctx.restore();
  }

  function drawDani() {
    var s = state, u = s.u, n;
    if (s.fly > 0) n = 'hold';
    else if (s.rescue || s.squash > 0 || !s.running) n = 'land';
    else if (s.vy > 2) n = s.vx < -3 ? 'left' : s.vx > 3 ? 'right' : 'up';
    else if (s.vy > -3) n = 'top';
    else if (s.vy < -9.5) n = 'whoa';
    else n = 'fall';
    var im = art(n);
    if (!ready(im)) return;
    var k = TALL * u / DANI_PX, w = im.naturalWidth * k, h = im.naturalHeight * k, x = sx(s.x), y = sy(s.y);
    ctx.save();
    if (s.safe > 0 && Math.floor(s.safe * 9) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.translate(x, y);
    if (n === 'hold') {
      var bw = u * 1.9, b = art('balloon');
      ctx.rotate(Math.sin(s.clock * 3) * 0.06);
      if (ready(b)) { var bh = bw * b.naturalHeight / b.naturalWidth; ctx.drawImage(b, HAND * w - bw / 2, -h - bh * 0.9, bw, bh); }
    } else ctx.rotate(Math.max(-0.14, Math.min(0.14, s.vx * 0.018)));
    ctx.drawImage(im, -w / 2, -h + u * 0.05, w, h);
    ctx.restore();
  }

  /* ---------- 화면에 맞추기 ---------- */

  function px(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function fit() {
    var top = el.field.getBoundingClientRect().top;
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var ctrl = document.querySelector('.dodge-controls'), cs = getComputedStyle(ctrl);
    var over = cs.position === 'absolute';      // 눕힌 폰 — 단추가 그림 위에 뜸 (css '눕힌 폰')
    var pad = px(getComputedStyle(document.querySelector('.wrap')).paddingBottom);
    var H = Math.max(over ? 180 : 300, Math.floor(screenH - top - (over ? 0 : ctrl.offsetHeight + px(cs.marginTop)) - pad - 6));
    el.field.style.height = H + 'px';
    var W = el.field.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
    state.W = W; state.H = H; state.u = H / VH;
    var half = Math.max(3, Math.min(4.6, W / state.u / 2)), old = state.half;
    state.half = half;
    if (half < old) state.plats.concat(state.items).forEach(function (p) {   // 좁아지면 벽 밖 구름을 안으로
      var w = (p.w || 1) + (p.amp || 0) * 2;
      p.x = clampX(p.x, w); if (p.x0 !== undefined) p.x0 = clampX(p.x0, w);
    });
    el.canvas.width = Math.round(W * dpr); el.canvas.height = Math.round(H * dpr);
    el.canvas.style.width = W + 'px'; el.canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  /* ---------- 손가락 · 단추 · 키보드 ---------- */

  var touching = false;
  function point(e) {
    var r = el.canvas.getBoundingClientRect();
    state.targetX = (e.clientX - r.left - state.W / 2) / state.u;
    e.preventDefault();
  }
  el.canvas.addEventListener('pointerdown', function (e) {
    touching = true;
    try { el.canvas.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    point(e);
  });
  el.canvas.addEventListener('pointermove', function (e) { if (touching) point(e); });
  function letGo() { touching = false; state.targetX = null; }
  el.canvas.addEventListener('pointerup', letGo);
  el.canvas.addEventListener('pointercancel', letGo);

  function bindHold(btn, dir) {
    btn.addEventListener('pointerdown', function (e) {
      state.hold = dir; btn.classList.add('down');
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      e.preventDefault();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) {
      btn.addEventListener(n, function () { if (state.hold === dir) state.hold = 0; btn.classList.remove('down'); });
    });
  }
  bindHold(el.leftBtn, -1);
  bindHold(el.rightBtn, 1);

  var keys = { ArrowLeft: -1, ArrowRight: 1, a: -1, d: 1 };
  document.addEventListener('keydown', function (e) { if (keys[e.key]) { state.hold = keys[e.key]; e.preventDefault(); } });
  document.addEventListener('keyup', function (e) { if (keys[e.key] && state.hold === keys[e.key]) state.hold = 0; });
})();
