/* =========================================================================
 * 다니랜드 - 폭탄 던지기 (놀이, 2026-12-27 다은이 부탁)
 *
 * 화면을 당겼다 놓으면 다니가 폭탄을 던져 성을 무너뜨리고, 마녀·용·털북숭이·유령을 쫓아냅니다. 사용자와 정한 것:
 *   · 날아갈 길이 점선으로 보임 — 당기는 동안 끝까지 다 보여 줍니다(다섯 살이 겨냥할 수 있게).
 *   · 다은이가 감을 못 잡아서(2026-12-28) 당기기는 그대로 두고(사용자가 고름) 도움을 더함: 다니가 커다란 새총을 당김(뒤로 당기면 앞으로 나가는 까닭이
 *     보이게) · 짧게 당겨도 끝까지 당겨짐 · 어느 쪽으로 끌어도 성 쪽으로만 날아감 · 빗나갈 겨냥은 가까운 맞는 길로 끌어 줌(assist) ·
 *     바로 앞에 던진 길이 흐리게 남음 · 한참 안 던지면 손 그림이 다시 나옴. 점선은 떠다니는 대장이 그때 어디 있을지까지 셈하므로 보이는 대로 맞습니다.
 *   · 다니 포즈 여섯(bomb/dani-*.webp — ready·pull·full·go·hooray·oops, 칸 512)은 손에 든 폭탄 자리를 POSE 에 적어 둠(그림에서 잼).
 *   · 시간 제한 없음, 폭탄은 몇 개든 던질 수 있음(지는 일이 없음). 적게 쓰면 별이 많을 뿐 — 두 개까지 별 셋, 네 개까지 둘.
 *   · '성 말고 마녀나 몬스터도 공격하고 싶대'(다은이) — 단계마다 성과 대장(BOSS)이 번갈아 나옴. 대장은 세 번 맞으면 뱅글뱅글 돌며 달아남.
 *   · 다은이가 '아주 무서우면 좋겠다' 고 해서 처음의 귀여운 그림을 모두 무서운 그림으로 바꿈(같은 날) — 핏빛 달 아래 저주받은 성, 대장이
 *     나타날 때와 가끔 으르렁(roar) + 번개. 다만 피·상처·죽는 모습은 넣지 않습니다(놀라 소리치며 날아감까지).
 * 단계는 LEVELS 에 한 줄씩: rows 는 아래 줄부터, 글자 하나가 한 칸(U).
 *   W 나무 · S 돌 · I 얼음 · B 벽돌 · F 깃발 탑 · R 지붕 · m 졸개(호박·해골·고블린 — 코드에서는 jelly) · === 나무 판 · ### 돌 판(세 칸) · . 빈칸
 *
 * 블록은 라이브러리 없이 직접 굴립니다 — 네모끼리 부딪힘을 분리축으로 찾고(collide) 충격량을 되풀이해 푸는 방식(Box2D Lite 와 같은 얼개).
 * 첫 폭탄이 터지기 전에는 멈춰 둡니다(frozen) — 쌓아 둔 탑이 저절로 흔들리지 않게.
 * 길이 단위는 '칸 세계'(1 = 다니 키의 절반쯤), y 는 아래가 +, 땅이 0. 그림은 Codex(bomb/ — 배경 bg-wide·tall).
 * ========================================================================= */

(function () {
  var BEST_KEY = 'daniland.best.bomb.level';
  var NEXT_KEY = 'daniland.bombNext';     // 다음에 할 단계 (0 부터)
  var U = 0.7, G = 10, VMAX = 13.5, BLAST = 2.0, STEP = 1 / 120;

  var LEVELS = [
    { rows: ['W.W', '===', '.m.'] },
    { rows: ['W.W', '===', '.F.'], boss: ['witch'] },
    { rows: ['WmW', '===', 'ImI', '.R.'] },
    { rows: ['W....', 'W....', 'I....'], boss: ['furry'] },
    { rows: ['WmWWmW', '======', '.I..I.', '.F..F.'] },
    { rows: ['B....', 'B....', 'W....'], boss: ['dragon'] },
    { rows: ['SmS', '###', 'BmB', '===', 'ImI', '.F.'] },
    { rows: ['I.I', '===', 'mWm'], boss: ['ghost'] },
    { rows: ['SmSSmS', '######', 'ImIImI', '======', '.R..R.'] },
    { rows: ['WmW', '===', 'I.I', '==='], boss: ['witch', 'ghost'] },
    { rows: ['BmBBmB', '######', '.WmW..', '.===..', '..F...'] },
    { rows: ['S.S...', 'BmB...', '===...'], boss: ['dragon', 'witch'] }
  ];
  // h: 키 · y: 떠 있는 높이(가운데, 없으면 땅에 섬) · r: 맞는 크기
  var BOSS = {
    witch:  { h: 2.3, y: -4.3, r: 0.9 },
    ghost:  { h: 2.5, y: -4.0, r: 0.9 },
    furry:  { h: 2.9, r: 1.15 },
    dragon: { h: 2.9, r: 1.15 }
  };
  var KIND = {
    W: { im: 'wood', m: 1 }, S: { im: 'stone', m: 2.2 }, I: { im: 'ice', m: 0.8 }, B: { im: 'brick', m: 1.6 },
    F: { im: 'flag', m: 1.4 }, R: { im: 'roof', m: 0.8, w: 1.3, h: 0.95 }, '=': { im: 'plank', m: 1, w: 3 }, '#': { im: 'beam', m: 2.2, w: 3 }
  };

  // 다니 그림(512 칸, 발바닥 486) — f: 땅에 맞출 발의 x · hx, hy: 두 손 사이 폭탄 자리 · at: 발을 놓을 곳(다니 자리에서)
  var POSE = {
    ready:  { f: 178, hx: 380, hy: 214, at: -0.25 },
    pull:   { f: 178, hx: 268, hy: 220, at: -0.25 },
    full:   { f: 140, hx: 226, hy: 280, at: -0.3 },
    go:     { f: 291, at: 0.15 },
    hooray: { f: 230, at: 0 },
    oops:   { f: 215, at: 0 }
  }, PX = 204;                               // 그림 204px = 1칸 (키 2.25)

  var canvas = document.getElementById('canvas');
  var ctx = canvas.getContext('2d');
  function $(id) { return document.getElementById(id); }
  var el = { stage: $('stage'), bar: $('bar'), quest: $('questLabel'), backBtn: $('backBtn'), redo: $('redoBtn'),
    start: $('startOverlay'), startBtn: $('startBtn'), end: $('endOverlay'), endTitle: $('endTitle'), endStars: $('endStars'), againBtn: $('againBtn') };

  var IMG = {};
  function img(src) { if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; } return IMG[src]; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function art(n) { return img('bomb/' + n + '.webp'); }
  ['bomb', 'boom', 'smoke', 'star', 'jelly0', 'jelly1', 'jelly2', 'jelly0-o', 'jelly1-o', 'jelly2-o'].forEach(art);
  Object.keys(KIND).forEach(function (k) { art(KIND[k].im); });
  Object.keys(BOSS).forEach(function (k) { art(k); art(k + '-o'); });
  ['bg-wide', 'bg-tall', 'sling'].forEach(art);
  Object.keys(POSE).forEach(function (k) { art('dani-' + k); });
  img('art/play/hand.webp');

  function getNum(k) { try { var v = parseInt(localStorage.getItem(k), 10); return isFinite(v) ? v : 0; } catch (e) { return 0; } }
  function setNum(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { /* 무시 */ } }

  var state = {
    playing: false, level: 0, bodies: [], bosses: [], frozen: true, contacts: {},
    aim: null,          // { x0, y0, x, y } 누른 곳 → 지금 (화면 px)
    bomb: null, readyAt: 0, used: 0, thrown: false,
    fx: [], bits: [], pops: 0, clearAt: 0, stars: 0,
    t: 0, hopAt: -9, throwAt: -9, oopsAt: -9, idleAt: 0, trail: [], shakeAt: -9, say: '', sayAt: -9, W: 0, H: 0, dpr: 1
  };

  /* ---------- 단계 쌓기 ---------- */

  function body(x, y, w, h, m, extra) {
    var b = { x: x, y: y, a: 0, vx: 0, vy: 0, w: 0, hw: w / 2, hh: h / 2, im: 1 / m, ii: 12 / (m * (w * w + h * h)), r: Math.sqrt(w * w + h * h) / 2 };
    for (var k in extra) b[k] = extra[k];
    return b;
  }
  var GROUND = { x: 0, y: 5, a: 0, vx: 0, vy: 0, w: 0, hw: 200, hh: 5, im: 0, ii: 0, r: 1e9, ground: true };

  function build(n) {
    state.level = n;
    state.bodies = []; state.bosses = []; state.contacts = {}; state.frozen = true;
    state.bomb = null; state.aim = null; state.used = 0; state.fx = []; state.bits = []; state.clearAt = 0; state.pops = 0;
    state.trail = []; state.idleAt = state.t; state.hopAt = state.oopsAt = -9;
    var L = LEVELS[n], cols = 0, jelly = n;
    L.rows.forEach(function (r) { cols = Math.max(cols, r.length); });
    var left = castleX() - cols * U / 2;
    L.rows.forEach(function (r, j) {
      for (var i = 0; i < r.length; i++) {
        var c = r[i], base = -j * U;
        if (c === '.') continue;
        if (c === 'm') {
          state.bodies.push(body(left + (i + 0.5) * U, base - 0.31, 0.6, 0.62, 0.7, { jelly: jelly++ % 3 }));
          continue;
        }
        var k = KIND[c], w = (k.w || 1) * U, h = (k.h || 1) * U, span = c === '=' || c === '#' ? 3 : 1;
        state.bodies.push(body(left + (i + span / 2) * U, base - h / 2, w, h, k.m * (span === 3 ? 2 : 1), { kind: c }));
        i += span - 1;
      }
    });
    (L.boss || []).forEach(function (id, i) {
      var b = BOSS[id];
      state.bosses.push({ id: id, x0: castleX() + (b.y ? (i ? -1.9 : -0.1) : 0.7), y0: b.y ? b.y - (i ? 1.1 : 0) : -b.h / 2, x: 0, y: 0, hp: 3, hitAt: -9, roarAt: -9, seed: i * 2.1, out: 0 });
    });
    moveBosses(0);
    state.fadeAt = state.t; state.roarNext = state.t + (state.bosses.length ? 0.7 : 7);
    el.bar.style.width = (n / LEVELS.length * 100) + '%';
  }
  function left() {
    return state.bodies.filter(function (b) { return b.jelly !== undefined; }).length + state.bosses.filter(function (b) { return !b.out; }).length;
  }

  /* ---------- 네모 물리 ---------- */

  // 두 네모가 겹친 자리 — [{ x, y, nx, ny, sep }] (n 은 A → B)
  function collide(A, B) {
    var ca = Math.cos(A.a), sa = Math.sin(A.a), cb = Math.cos(B.a), sb = Math.sin(B.a);
    var dx = B.x - A.x, dy = B.y - A.y;
    var dax = ca * dx + sa * dy, day = -sa * dx + ca * dy, dbx = cb * dx + sb * dy, dby = -sb * dx + cb * dy;
    var c00 = Math.abs(ca * cb + sa * sb), c01 = Math.abs(-ca * sb + sa * cb), c10 = Math.abs(-sa * cb + ca * sb), c11 = Math.abs(sa * sb + ca * cb);
    var fax = Math.abs(dax) - A.hw - (c00 * B.hw + c01 * B.hh), fay = Math.abs(day) - A.hh - (c10 * B.hw + c11 * B.hh);
    if (fax > 0 || fay > 0) return [];
    var fbx = Math.abs(dbx) - B.hw - (c00 * A.hw + c10 * A.hh), fby = Math.abs(dby) - B.hh - (c01 * A.hw + c11 * A.hh);
    if (fbx > 0 || fby > 0) return [];
    var axis = 0, sep = fax, nx = dax > 0 ? ca : -ca, ny = dax > 0 ? sa : -sa;
    if (fay > 0.95 * sep + 0.01 * A.hh) { axis = 1; sep = fay; nx = day > 0 ? -sa : sa; ny = day > 0 ? ca : -ca; }
    if (fbx > 0.95 * sep + 0.01 * B.hw) { axis = 2; sep = fbx; nx = dbx > 0 ? cb : -cb; ny = dbx > 0 ? sb : -sb; }
    if (fby > 0.95 * sep + 0.01 * B.hh) { axis = 3; sep = fby; nx = dby > 0 ? -sb : sb; ny = dby > 0 ? cb : -cb; }
    var P = axis < 2 ? A : B, Q = axis < 2 ? B : A, s = axis < 2 ? 1 : -1;
    var fx = nx * s, fy = ny * s;                          // 기준 네모에서 바깥으로
    var cp = Math.cos(P.a), sp = Math.sin(P.a), sx, sy, half, front;
    if (axis % 2 === 0) { sx = -sp; sy = cp; half = P.hh; front = P.hw; } else { sx = cp; sy = sp; half = P.hw; front = P.hh; }
    front += P.x * fx + P.y * fy;
    // 상대 네모에서 마주 보는 변
    var cq = Math.cos(Q.a), sq = Math.sin(Q.a), lx = -(cq * fx + sq * fy), ly = -(-sq * fx + cq * fy), v;
    if (Math.abs(lx) > Math.abs(ly)) v = lx > 0 ? [[Q.hw, -Q.hh], [Q.hw, Q.hh]] : [[-Q.hw, Q.hh], [-Q.hw, -Q.hh]];
    else v = ly > 0 ? [[Q.hw, Q.hh], [-Q.hw, Q.hh]] : [[-Q.hw, -Q.hh], [Q.hw, -Q.hh]];
    v = v.map(function (p) { return [Q.x + cq * p[0] - sq * p[1], Q.y + sq * p[0] + cq * p[1]]; });
    var side = P.x * sx + P.y * sy;
    v = clip(v, -sx, -sy, -side + half); if (v.length < 2) return [];
    v = clip(v, sx, sy, side + half); if (v.length < 2) return [];
    var out = [];
    v.forEach(function (p) {
      var d = p[0] * fx + p[1] * fy - front;
      if (d <= 0) out.push({ x: p[0] - d * fx, y: p[1] - d * fy, nx: nx, ny: ny, sep: d });
    });
    return out;
  }
  function clip(v, nx, ny, o) {
    var d0 = nx * v[0][0] + ny * v[0][1] - o, d1 = nx * v[1][0] + ny * v[1][1] - o, out = [];
    if (d0 <= 0) out.push(v[0]);
    if (d1 <= 0) out.push(v[1]);
    if (d0 * d1 < 0) { var t = d0 / (d0 - d1); out.push([v[0][0] + t * (v[1][0] - v[0][0]), v[0][1] + t * (v[1][1] - v[0][1])]); }
    return out;
  }

  var MU = 0.55;
  function physics(dt) {
    var bs = state.bodies, all = bs.concat([GROUND]), old = state.contacts, now = {}, list = [], i, j;
    bs.forEach(function (b, k) { if (b.id === undefined) b.id = state.nextId = (state.nextId || 0) + 1; b.vy += G * dt; b.vx *= 0.999; b.w *= 0.996; });
    for (i = 0; i < bs.length; i++) for (j = i + 1; j < all.length; j++) {
      var A = bs[i], B = all[j], dx = B.x - A.x, dy = B.y - A.y, rr = A.r + B.r;
      if (!B.ground && dx * dx + dy * dy > rr * rr) continue;
      if (B.ground && A.y + A.r < 0) continue;
      var cs = collide(A, B);
      if (!cs.length) continue;
      var key = A.id + ':' + (B.id || 'g'), prev = old[key] || [];
      cs.forEach(function (c) {
        c.A = A; c.B = B; c.pn = 0; c.pt = 0;
        var hit = null;
        prev.forEach(function (p) { if (Math.abs(p.x - c.x) + Math.abs(p.y - c.y) < 0.09) hit = p; });
        if (hit) { c.pn = hit.pn; c.pt = hit.pt; }
        c.rax = c.x - A.x; c.ray = c.y - A.y; c.rbx = B.ground ? 0 : c.x - B.x; c.rby = B.ground ? 0 : c.y - B.y;
        var rna = c.rax * c.nx + c.ray * c.ny, rnb = c.rbx * c.nx + c.rby * c.ny, tx = -c.ny, ty = c.nx;
        c.mn = 1 / (A.im + B.im + A.ii * (c.rax * c.rax + c.ray * c.ray - rna * rna) + B.ii * (c.rbx * c.rbx + c.rby * c.rby - rnb * rnb));
        var rta = c.rax * tx + c.ray * ty, rtb = c.rbx * tx + c.rby * ty;
        c.mt = 1 / (A.im + B.im + A.ii * (c.rax * c.rax + c.ray * c.ray - rta * rta) + B.ii * (c.rbx * c.rbx + c.rby * c.rby - rtb * rtb));
        c.bias = -0.2 / dt * Math.min(0, c.sep + 0.01);
        // 세게 부딪힌 젤리는 터짐
        var vn = relN(c);
        if (vn < -2.4 && !hit) { if (A.jelly !== undefined) A.dead = true; if (B.jelly !== undefined) B.dead = true; }
        if (vn < -2.2 && !hit && state.t - (state.knockAt || 0) > 0.12) { state.knockAt = state.t; if (window.SFX) SFX.thud(); }
        push(c, c.nx * c.pn - c.ny * c.pt, c.ny * c.pn + c.nx * c.pt);
        list.push(c);
      });
      now[key] = cs;
    }
    for (var it = 0; it < 10; it++) list.forEach(function (c) {
      var p = c.mn * (-relN(c) + c.bias), p0 = c.pn;
      c.pn = Math.max(p0 + p, 0); p = c.pn - p0;
      push(c, c.nx * p, c.ny * p);
      var q = c.mt * -relT(c), q0 = c.pt, mx = MU * c.pn;
      c.pt = Math.max(-mx, Math.min(mx, q0 + q)); q = c.pt - q0;
      push(c, -c.ny * q, c.nx * q);
    });
    state.contacts = now;
    bs.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; });
  }
  function relN(c) { var r = rel(c); return r[0] * c.nx + r[1] * c.ny; }
  function relT(c) { var r = rel(c); return r[0] * -c.ny + r[1] * c.nx; }
  function rel(c) {
    var A = c.A, B = c.B;
    return [B.vx - B.w * c.rby - A.vx + A.w * c.ray, B.vy + B.w * c.rbx - A.vy - A.w * c.rax];
  }
  function push(c, px, py) {
    var A = c.A, B = c.B;
    A.vx -= px * A.im; A.vy -= py * A.im; A.w -= A.ii * (c.rax * py - c.ray * px);
    B.vx += px * B.im; B.vy += py * B.im; B.w += B.ii * (c.rbx * py - c.rby * px);
  }

  /* ---------- 던지기·터지기 ---------- */

  function hand() { return { x: view().dx + 0.8, y: -1.42 }; }   // 새총 갈래 사이 — 여기서 날아감
  function aimV() {
    var a = state.aim;
    if (!a) return null;
    if (a.key === a.x + ',' + a.y + ',' + state.t) return a.v;
    a.key = a.x + ',' + a.y + ',' + state.t;
    // 어느 쪽으로 끌어도 앞으로 · 위로
    var full = Math.min(state.W * 0.24, state.H * 0.3), dx = Math.abs(a.x0 - a.x), dy = Math.abs(a.y0 - a.y), len = Math.sqrt(dx * dx + dy * dy);
    if (len < 14) return (a.v = null);
    var k = Math.min(1, len / full);
    a.v = assist(Math.max(0.05, Math.min(1.25, Math.atan2(dy, dx))), 0.5 + 0.5 * k);
    a.v.k = k;
    return a.v;
  }
  // 날아가 보기 — 끝난 자리와 good(2 대장·졸개에 닿음 · 1 성에 닿음 · 0 빗나감)
  function fly(ang, p) {
    var h = hand(), x = h.x, y = h.y, vx = Math.cos(ang) * VMAX * p, vy = -Math.sin(ang) * VMAX * p, end = view().vw + 1, near = h.x + 1.2, good = 0;
    for (var i = 1; i < 400; i++) {
      vy += G * STEP; x += vx * STEP; y += vy * STEP;
      if (x > end) break;
      if (y > -0.22 || x > near && touches(x, y, 0.22, i * STEP)) {
        var T = i * STEP, ey = Math.min(y, -0.15);
        if (state.bodies.some(function (b) { return boxHit(b, x, y, 0.3); })) good = 1;
        if (state.bodies.some(function (b) { return b.jelly !== undefined && Math.abs(b.x - x) < 1.4 && (b.x - x) * (b.x - x) + (b.y - ey) * (b.y - ey) < 1.9; }) ||
          state.bosses.some(function (b) { if (b.out) return false; var q = bossAt(b, T), R = BOSS[b.id].r + 0.7; return (x - q.x) * (x - q.x) + (ey - q.y) * (ey - q.y) < R * R; })) good = 2;
        break;
      }
    }
    return { x: Math.cos(ang) * VMAX * p, y: -Math.sin(ang) * VMAX * p, good: good };
  }
  var NEAR = [];   // 가까운 것부터 — 아이는 늘 힘껏 당겨 성을 넘기므로 세기는 줄이는 쪽으로 더 넓게
  for (var ia = -4; ia <= 4; ia++) for (var ip = -9; ip <= 4; ip++) if (ia || ip) NEAR.push([ia * 0.07, ip * 0.045, ia * ia + ip * ip]);
  NEAR.sort(function (a, b) { return a[2] - b[2]; });
  function assist(ang, p) {
    var raw = fly(ang, p), i, f;
    if (raw.good) return raw;
    for (i = 0; i < NEAR.length; i++) {
      if (ang + NEAR[i][0] < 0.03 || ang + NEAR[i][0] > 1.3 || p + NEAR[i][1] > 1.05) continue;
      f = fly(ang + NEAR[i][0], p + NEAR[i][1]);
      if (f.good) return f;
    }
    return raw;
  }
  function boxHit(b, x, y, r) {   // 동그라미와 기울어진 네모
    var c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dy = y - b.y, lx = c * dx + s * dy, ly = -s * dx + c * dy;
    var qx = Math.max(0, Math.abs(lx) - b.hw), qy = Math.max(0, Math.abs(ly) - b.hh);
    return qx * qx + qy * qy < r * r;
  }
  function touches(x, y, r, ahead) {
    if (y > -r) return true;
    return state.bodies.some(function (b) { return boxHit(b, x, y, r); }) ||
      state.bosses.some(function (b) { if (b.out) return false; var R = BOSS[b.id].r + r * 0.6, q = ahead ? bossAt(b, ahead) : b; return (x - q.x) * (x - q.x) + (y - q.y) * (y - q.y) < R * R; });
  }
  function throwBomb() {
    var v = aimV(), h = hand();
    state.aim = null;
    if (!v || state.bomb || state.t < state.readyAt || state.clearAt) return;
    state.bomb = { x: h.x, y: h.y, vx: v.x, vy: v.y, a: 0 };
    state.used++; state.thrown = true; state.throwAt = state.t; state.trail = []; state.hopAt = state.oopsAt = -9;
    if (window.SFX) SFX.twang();
  }
  function explode(x, y) {
    state.bomb = null; state.frozen = false; state.readyAt = state.t + 0.45; state.shakeAt = state.t; state.idleAt = state.t;
    var any = false;
    state.fx.push({ x: x, y: y, t: state.t, boom: true });
    for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283; state.fx.push({ x: x + Math.cos(a) * 0.5, y: y + Math.sin(a) * 0.4, vx: Math.cos(a) * 0.9, vy: Math.sin(a) * 0.5 - 0.7, z: 0.35 + Math.random() * 0.4, t: state.t + 0.2 + Math.random() * 0.12 }); }
    if (window.SFX) { SFX.smash(3); SFX.rumble(); }
    state.bodies.forEach(function (b) {
      var dx = b.x - x, dy = b.y - y, d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      var near = boxHit(b, x, y, 0.95);
      if (d > BLAST && !near) return;
      any = true;
      if (b.jelly !== undefined && d < 1.5) { b.dead = true; return; }
      // 나무·얼음은 바로, 돌·벽돌은 두 번째에 부서짐 — 단단한 것 뒤에 숨은 젤리 때문에 막히지 않게
      if (near && b.kind) { b.hurt = (b.hurt || 0) + 1; if (b.kind === 'I' || b.kind === 'W' || b.kind === '=' || b.hurt > 1 || d < 0.85) { b.dead = true; return; } }
      var f = 8.5 * Math.max(0.25, 1 - d / BLAST) / Math.max(1, 1 / b.im * 0.6);
      b.vx += dx / d * f; b.vy += dy / d * f - f * 0.45; b.w += (Math.random() - 0.5) * f * 1.6;
    });
    state.bosses.forEach(function (b) {
      var R = BOSS[b.id].r + 0.85;
      if (b.out || (x - b.x) * (x - b.x) + (y - b.y) * (y - b.y) > R * R) return;
      any = true; b.hp--; b.hitAt = state.t;
      if (b.hp <= 0) { b.out = state.t; if (window.SFX) SFX.correct(); stars(b.x, b.y, 6); cheer(); }
    });
    if (any) cheer(); else state.oopsAt = state.t;
    sweep();
  }
  // 터진 것 치우기 — 블록은 조각으로, 젤리는 방울로
  function sweep() {
    state.bodies = state.bodies.filter(function (b) {
      if (Math.abs(b.x) > 40) return false;
      if (!b.dead) return true;
      var i;
      if (b.jelly !== undefined) {
        for (i = 0; i < 10; i++) state.bits.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 5 - 1, r: 0.07 + Math.random() * 0.08, c: ['#ff8a1f', '#e9e2d0', '#8ee01f'][b.jelly], t: state.t });
        state.pops++;
        stars(b.x, b.y, 2);
        if (window.SFX) SFX.pop();
        cheer();
      } else {
        var n = b.hw > 0.5 ? 7 : 4;
        for (i = 0; i < n; i++) state.bits.push({ x: b.x + (Math.random() - 0.5) * b.hw * 1.6, y: b.y, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 5, a: Math.random() * 6, w: (Math.random() - 0.5) * 14, im: KIND[b.kind].im, sx: Math.random(), sy: Math.random(), r: 0.13 + Math.random() * 0.08, t: state.t });
      }
      return false;
    });
  }
  function stars(x, y, n) { for (var i = 0; i < n; i++) state.bits.push({ x: x, y: y, vx: (Math.random() - 0.5) * 5, vy: -3 - Math.random() * 3, a: 0, w: (Math.random() - 0.5) * 8, star: true, r: 0.2, t: state.t }); }
  function cheer() { state.hopAt = state.t; }

  // 조금 뒤(ahead 초)에 있을 자리 — 맞아서 어질어질한 동안은 멈춰 있음
  function bossAt(b, ahead) {
    var p = (b.p || b.seed) + Math.max(0, ahead - Math.max(0, 1.2 - (state.t - b.hitAt)));
    if (BOSS[b.id].y) return { x: b.x0 + Math.sin(p * 0.5) * 0.7, y: b.y0 + Math.sin(p * 0.9) * 0.75 };   // 천천히 떠다님
    return { x: b.x0 + Math.sin(p * 0.6) * 0.4, y: b.y0 - Math.abs(Math.sin(p * 2.2)) * 0.12 };
  }
  function moveBosses(dt) {
    state.bosses.forEach(function (b) {
      if (b.out) { b.x += 5.5 * dt; b.y -= 5 * dt; b.spin = (b.spin || 0) + 13 * dt; return; }
      var dizzy = state.t - b.hitAt < 1.2;
      if (!dizzy) b.p = (b.p || b.seed) + dt;
      var q = bossAt(b, 0); b.x = q.x; b.y = q.y;
    });
  }

  /* ---------- 진행 ---------- */

  var acc = 0;
  function step(dt) {
    acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      if (!state.frozen) { physics(STEP); if (state.bodies.some(function (b) { return b.dead; })) sweep(); }
      var b = state.bomb;
      if (b) {
        b.vy += G * STEP; b.x += b.vx * STEP; b.y += b.vy * STEP; b.a += STEP * 6;
        if ((b.n = (b.n || 0) + 1) % 7 === 1) state.trail.push([b.x, b.y]);
        if (touches(b.x, b.y, 0.22)) explode(b.x, Math.min(b.y, -0.15));
        else if (b.x > 30 || b.x < -12) { state.bomb = null; state.readyAt = state.t; state.oopsAt = state.idleAt = state.t; }
      }
    }
    moveBosses(dt);
    // 으르렁 + 번개 — 6~10초에 한 번쯤 (번쩍임은 약하게 한 번만)
    if (!state.clearAt && state.t > state.roarNext) {
      state.roarNext = state.t + 6 + Math.random() * 4; state.flashAt = state.t;
      var who = state.bosses.filter(function (b) { return !b.out; });
      if (who.length) { who[Math.floor(Math.random() * who.length)].roarAt = state.t; state.shakeAt = state.t; if (window.SFX) SFX.roar(); }
      else if (window.SFX) SFX.rumble();
    }
    state.bits = state.bits.filter(function (p) {
      p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.w) p.a += p.w * dt;
      if (p.y > -0.05 && p.vy > 0) { p.y = -0.05; p.vy *= -0.35; p.vx *= 0.7; }
      return state.t - p.t < 1.6;
    });
    state.fx = state.fx.filter(function (f) { return state.t - f.t < (f.boom ? 0.45 : 1.1); });

    if (!state.clearAt && !left() && !state.bomb) {
      state.clearAt = state.t;
      state.stars = state.used <= (LEVELS[state.level].boss ? 4 : 2) ? 3 : state.used <= (LEVELS[state.level].boss ? 7 : 4) ? 2 : 1;
      cheer();
      var n = state.level + 1;
      if (n > getBest()) UI.saveBest(BEST_KEY, n, LEVELS.length);
      setNum(NEXT_KEY, n % LEVELS.length);
      el.bar.style.width = (n / LEVELS.length * 100) + '%';
      if (window.SFX) SFX.finish();
    }
    if (state.clearAt && state.t - state.clearAt > 3) {
      if (state.level + 1 < LEVELS.length) build(state.level + 1);
      else finish();
    }
  }
  function getBest() { var b = UI.readBest(BEST_KEY); return b && b.stars || 0; }
  function finish() {
    state.playing = false; state.clearAt = 0;
    el.endTitle.textContent = '참 잘했어요!';
    el.endStars.textContent = UI.starLine(3, 3);
    el.end.hidden = false;
  }

  /* ---------- 자리 ---------- */

  function fit() {
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0), wrap = document.querySelector('.wrap');
    var pad = wrap ? parseFloat(getComputedStyle(wrap).paddingBottom) || 0 : 0;
    var h = Math.round(Math.max(180, (document.documentElement.clientHeight || window.innerHeight) - top - pad - 4));
    el.stage.style.height = h + 'px';
    var w = el.stage.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1), was = state.W;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    var far = was ? castleX() : 0;
    state.W = w; state.H = h; state.dpr = dpr;
    // 화면을 돌리면 성 자리가 바뀌므로 그만큼 옮김
    if (was) { var mv = castleX() - far; state.bodies.forEach(function (b) { b.x += mv; }); state.bosses.forEach(function (b) { b.x0 += mv; }); state.contacts = {}; }
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  // 세로 화면은 폭 9.2, 가로 화면은 높이 7.4 가 들어오게. 넓으면 가운데로
  function view() {
    var W = state.W || 800, H = state.H || 600, s = Math.min(W / 9.2, H / 7.4), vw = W / s, off = Math.max(0, (vw - 12.4) / 2);
    return { s: s, vw: vw, dx: 1.15 + off, gy: H - Math.max(26, H * 0.06) };
  }
  function castleX() { var v = view(); return Math.min(v.vw - 2.45, v.dx + 7.9); }

  /* ---------- 그리기 ---------- */

  function draw() {
    var W = state.W, H = state.H, v = view(), s = v.s;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#10161f'; ctx.fillRect(0, 0, W, H);
    var sk = Math.max(0, 1 - (state.t - state.shakeAt) / 0.35) * 5;
    if (sk > 0 && state.shakeAt > 0) ctx.translate(Math.sin(state.t * 70) * sk, Math.cos(state.t * 60) * sk * 0.6);
    var bg = art(H > W * 1.05 ? 'bg-tall' : 'bg-wide');
    if (ready(bg)) { var k = Math.max(W / bg.naturalWidth, H / bg.naturalHeight) * 1.02; ctx.drawImage(bg, (W - bg.naturalWidth * k) / 2, H - bg.naturalHeight * k + 4, bg.naturalWidth * k, bg.naturalHeight * k); }
    var vg = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.45, W / 2, H * 0.55, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg; ctx.fillRect(-10, -10, W + 20, H + 20);
    function X(x) { return x * s; }
    function Y(y) { return v.gy + y * s; }
    // (x, y) 가운데, 폭 w — h 를 안 주면 그림 비율
    function pic(n, x, y, w, h, a, alpha) {
      var im = art(n);
      if (!ready(im)) return;
      if (!h) h = w * im.naturalHeight / im.naturalWidth;
      ctx.save(); if (alpha !== undefined) ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(X(x), Y(y)); if (a) ctx.rotate(a);
      ctx.drawImage(im, -w * s / 2, -h * s / 2, w * s, h * s); ctx.restore();
    }

    // 어두운 배경에 묻히지 않게 둘레에 빛 — 블록·졸개는 달빛, 대장은 붉은빛
    function glow(c, r) { ctx.shadowColor = c; ctx.shadowBlur = r * state.dpr; }
    state.bosses.forEach(function (b) { if (b.out ? state.t - b.out < 2 : !BOSS[b.id].y) drawBoss(b); });
    glow('rgba(170, 215, 235, 0.75)', 5);
    state.bodies.forEach(function (b) {
      if (b.jelly !== undefined) {
        var im = art('jelly' + b.jelly), jw = 0.74, jh = ready(im) ? jw * im.naturalHeight / im.naturalWidth : 0.6;
        var puff = state.frozen ? Math.sin(state.t * 3 + b.jelly) * 0.03 : 0;
        ctx.save(); ctx.translate(X(b.x), Y(b.y)); ctx.rotate(b.a);
        im = art('jelly' + b.jelly + (state.bomb || !state.frozen && Math.abs(b.vx) + Math.abs(b.vy) > 0.6 ? '-o' : ''));
        if (ready(im)) ctx.drawImage(im, -jw * (1 + puff) * s / 2, (b.hh - jh * (1 - puff)) * s, jw * (1 + puff) * s, jh * (1 - puff) * s);
        ctx.restore();
        return;
      }
      if (b.kind === 'F') {   // 깃발은 네모 위로 솟음
        var f = art('flag');
        ctx.save(); ctx.translate(X(b.x), Y(b.y)); ctx.rotate(b.a);
        if (ready(f)) { var fw = b.hw * 2, fh = fw * f.naturalHeight / f.naturalWidth; ctx.drawImage(f, -fw / 2 * s, (b.hh - fh) * s, fw * s, fh * s); }
        ctx.restore();
        return;
      }
      pic(KIND[b.kind].im, b.x, b.y, b.hw * 2, b.hh * 2, b.a);
    });
    glow('rgba(0,0,0,0)', 0);
    state.bosses.forEach(function (b) { if (!b.out && BOSS[b.id].y) drawBoss(b); });
    function drawBoss(b) {
      var d = BOSS[b.id], hurt = state.t - b.hitAt < 1.2 || b.out, im = art(b.id + (hurt ? '-o' : ''));
      if (!ready(im)) return;
      var w = d.h * im.naturalWidth / im.naturalHeight, wob = hurt && !b.out ? Math.sin(state.t * 22) * 0.12 : Math.sin(b.p * 1.4) * 0.04;
      glow('rgba(255, 96, 48, 0.8)', 12 + 5 * Math.sin(state.t * 3));
      pic(b.id + (hurt ? '-o' : ''), b.x, b.y, w * (b.out ? Math.max(0.3, 1 - (state.t - b.out) * 0.4) : 1 + 0.2 * Dani.hop(state.t - (b.roarAt || -9), 1, 0.9)), 0, b.out ? b.spin : wob);
      glow('rgba(0,0,0,0)', 0);
      if (!b.out) for (var i = 0; i < 3; i++) pic('bomb', b.x + (i - 1) * 0.42, b.y - d.h / 2 - 0.28, 0.36, 0, 0, i < b.hp ? 1 : 0.2);   // 남은 횟수
    }

    // 바로 앞에 던진 길 — 흐리게
    if (!state.bomb && !state.clearAt) state.trail.forEach(function (p) { ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), Math.max(2, 0.045 * s), 0, 7); ctx.fill(); });

    // 새총 · 다니 · 폭탄
    var h = hand(), av = aimV(), since = state.t - state.throwAt, load = !state.bomb && state.t >= state.readyAt && !state.clearAt;
    var hop = state.t - state.hopAt, pose = 'ready';
    if (state.bomb) pose = 'go';
    else if (av) pose = av.k < 0.5 ? 'pull' : 'full';
    else if (state.clearAt || hop < 0.95) pose = 'hooray';
    else if (state.t - state.oopsAt < 1.1) pose = 'oops';
    var ps = POSE[pose], di = art('dani-' + pose), fx = v.dx + ps.at, fy = 0, u = s / PX, sq = 1;
    if (av) fx += -0.32 * av.k + (av.k > 0.9 ? Math.sin(state.t * 45) * 0.012 : 0);          // 뒤로 끌려가고, 힘껏이면 부들부들
    else if (pose === 'ready' || pose === 'oops') sq = 1 + Math.sin(state.t * 2.6) * 0.012;   // 숨쉬기
    else if (pose === 'hooray') fy = -Math.abs(Math.sin(Math.min(state.clearAt ? 99 : 0.95, state.clearAt ? state.t - state.clearAt : hop) * 6.6)) * 0.42;
    else if (pose === 'go') { fx += 0.12 * Dani.hop(since, 1, 0.3); fy = -0.1 * Dani.hop(since, 1, 0.3); }
    var bx = h.x, by = h.y;
    if (av) { bx = fx + (ps.hx - ps.f) / PX; by = (ps.hy - 486) / PX; }
    var SH = 1.95, sg = art('sling'), sw = ready(sg) ? SH * sg.naturalWidth / sg.naturalHeight : 1, tipY = -SH + 0.24;
    pic('sling', h.x + 0.1, -SH / 2 + 0.06, sw, SH);
    // 놓은 뒤에는 두 끝 사이에 늘어져 출렁 — 앞쪽 줄까지 다니 뒤에 그려서 얼굴을 가리지 않게 (2026-12-29 사용자)
    var slack = !av && !load, wob = Math.exp(-since * 5) * Math.cos(since * 38) * 0.3;
    if (slack) { bx = h.x + 0.22 + wob; by = tipY + 0.3 - wob * 0.3; }
    function band(tx) {
      ctx.lineCap = 'round';
      [['#5a1420', 0.13], ['#e2455a', 0.08]].forEach(function (c) { ctx.strokeStyle = c[0]; ctx.lineWidth = c[1] * s; ctx.beginPath(); ctx.moveTo(X(tx), Y(tipY)); ctx.lineTo(X(bx - 0.12), Y(by)); ctx.stroke(); });
    }
    band(h.x + 0.1 + sw * 0.36);
    if (slack) band(h.x + 0.1 - sw * 0.36);
    if (ready(di)) {
      glow('rgba(170, 215, 235, 0.6)', 4);
      ctx.save(); ctx.translate(X(fx), Y(fy + 0.03)); ctx.scale(1, sq); ctx.drawImage(di, -ps.f * u, -486 * u, 512 * u, 512 * u); ctx.restore();
      glow('rgba(0,0,0,0)', 0);
    }
    if (load) pic('bomb', bx, by, 0.58, 0, av ? 0 : Math.sin(state.t * 4) * 0.08);
    if (!slack) band(h.x + 0.1 - sw * 0.36);
    // 날아갈 길
    if (av && !state.bomb) {
      var x = h.x, y = h.y, vx = av.x, vy = av.y, n = 0;
      for (var q = 0; q < 400; q++) {
        vy += G / 120; x += vx / 120; y += vy / 120;
        if (touches(x, y, 0.22, (q + 1) / 120) || x > v.vw + 1) break;
        if (q % 7 === 0) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(x), Y(y), Math.max(3, 0.075 * s - n * 0.02), 0, 7); ctx.fill(); ctx.stroke(); n++; }
      }
      pic('boom', x, Math.min(y, -0.1), av.good ? 1.05 + 0.12 * Math.sin(state.t * 9) : 0.6, 0, 0, av.good ? 0.85 : 0.45);
    }
    if (state.bomb) pic('bomb', state.bomb.x, state.bomb.y, 0.62, 0, state.bomb.a);

    state.bits.forEach(function (p) {
      var al = Math.min(1, (1.6 - (state.t - p.t)) * 2);
      if (p.star) return pic('star', p.x, p.y, p.r * 2, 0, p.a, al);
      if (p.c) { ctx.save(); ctx.globalAlpha = Math.max(0, al); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), p.r * s, 0, 7); ctx.fill(); ctx.restore(); return; }
      var im = art(p.im);
      if (!ready(im)) return;
      var cw = im.naturalWidth * 0.35, ch = Math.min(im.naturalHeight, cw), r = p.r * s;
      ctx.save(); ctx.globalAlpha = Math.max(0, al); ctx.translate(X(p.x), Y(p.y)); ctx.rotate(p.a);
      ctx.drawImage(im, p.sx * (im.naturalWidth - cw), p.sy * (im.naturalHeight - ch), cw, ch, -r, -r, r * 2, r * 2); ctx.restore();
    });
    state.fx.forEach(function (f) {
      var k = state.t - f.t;
      if (k < 0) return;
      if (f.boom) { var z = Math.min(1, k / 0.12); pic('boom', f.x, f.y, 0.8 + 2 * z, 0, k * 0.5, 1 - Math.max(0, k - 0.22) / 0.23); }
      else pic('smoke', f.x + f.vx * k, f.y + f.vy * k, f.z + k * 0.7, 0, 0, 0.75 * (1 - k / 1.1));
    });

    // 땅에 깔린 안개 · 번개 · 단계가 열릴 때 어둠에서 밝아짐
    var fog = art('smoke');
    if (ready(fog)) for (var fi = 0; fi < 5; fi++) {
      var fw2 = W * 0.6, fxp = ((fi * 0.27 + state.t * 0.012 * (fi % 2 ? 1 : -1)) % 1.4 + 1.4) % 1.4 - 0.35;
      ctx.save(); ctx.globalAlpha = 0.1; ctx.drawImage(fog, fxp * W, v.gy - s * 0.55, fw2, s * 1.3); ctx.restore();
    }
    var fl = state.t - (state.flashAt || -9);
    if (fl < 0.35) { ctx.fillStyle = 'rgba(205, 225, 255,' + (0.3 * (1 - fl / 0.35)).toFixed(3) + ')'; ctx.fillRect(-10, -10, W + 20, H + 20); }
    var dk = 1 - (state.t - (state.fadeAt || -9)) / 1;
    if (state.playing && dk > 0) { ctx.fillStyle = 'rgba(0,0,0,' + (0.9 * dk).toFixed(3) + ')'; ctx.fillRect(-10, -10, W + 20, H + 20); }

    // 다 물리침 — 별이 하나씩
    if (state.clearAt) for (var i = 0; i < 3; i++) {
      var kk = Math.max(0, Math.min(1, (state.t - state.clearAt - 0.4 - i * 0.3) / 0.25));
      if (kk <= 0) continue;
      var sz = Math.min(W * 0.2, H * 0.2) * (kk < 1 ? kk * 1.15 : 1), st = art('star');
      if (!ready(st)) continue;
      ctx.save(); ctx.globalAlpha = i < state.stars ? 1 : 0.28; ctx.drawImage(st, W / 2 + (i - 1) * Math.min(W * 0.22, H * 0.22) - sz / 2, H * 0.3 - sz / 2 - (i === 1 ? sz * 0.15 : 0), sz, sz); ctx.restore();
    }
    // 처음 · 한참 안 던질 때 — 손 그림이 당기는 법을 보여 줌
    if (state.playing && !state.aim && !state.bomb && !state.clearAt && (!state.thrown || state.t - state.idleAt > 7)) {
      var hp = img('art/play/hand.webp'), c = (state.t % 2.2) / 2.2, m = Math.min(1, c / 0.6), hs = Math.max(56, s * 0.95);
      if (ready(hp)) { ctx.save(); ctx.globalAlpha = c > 0.8 ? (1 - c) * 5 : 1; ctx.drawImage(hp, X(h.x) - hs * 0.35 - m * Math.min(X(h.x) * 0.75, W * 0.16), Y(h.y) + m * H * 0.08, hs, hs * hp.naturalHeight / hp.naturalWidth); ctx.restore(); }
    }
  }

  /* ---------- 누르기 ---------- */

  function at(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', function (e) {
    unlock();
    if (!state.playing || state.clearAt || state.bomb) return;
    var p = at(e);
    state.idleAt = state.t;
    state.aim = { x0: p.x, y0: p.y, x: p.x, y: p.y, id: e.pointerId };
    if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!state.aim || state.aim.id !== e.pointerId) return;
    var p = at(e); state.aim.x = p.x; state.aim.y = p.y;
  });
  canvas.addEventListener('pointerup', function (e) { if (state.aim && state.aim.id === e.pointerId) throwBomb(); });
  canvas.addEventListener('pointercancel', function () { state.aim = null; });

  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (window.TTS && TTS.unlock) TTS.unlock();
    if (window.SFX && SFX.unlock) SFX.unlock();
  }

  /* ---------- 단추 ---------- */

  function back() { window.location.href = Catalog.backHref('bomb.html'); }
  [el.backBtn, $('startHome'), $('endHome')].forEach(function (b) { if (b) b.addEventListener('click', back); });
  function begin(n) {
    unlock();
    el.start.hidden = true; el.end.hidden = true;
    fit(); build(n);
    state.playing = true;
  }
  el.startBtn.addEventListener('click', function () { begin(Math.min(LEVELS.length - 1, Math.max(0, getNum(NEXT_KEY)))); });
  el.againBtn.addEventListener('click', function () { begin(0); });
  el.redo.addEventListener('click', function () { unlock(); if (window.SFX) SFX.tap(); if (!state.clearAt) build(state.level); });
  window.addEventListener('pagehide', function () { if (window.TTS) TTS.cancel(); });

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; state.t += dt;
    if (state.playing) step(dt); else moveBosses(dt);
    draw();
  }

  fit();
  build(Math.min(LEVELS.length - 1, Math.max(0, getNum(NEXT_KEY))));
  requestAnimationFrame(frame);
})();
