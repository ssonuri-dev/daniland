/* =========================================================================
 * 다니랜드 - 여행 장면 틀 (window.Journey) — 할머니 섬 여행(trip.js) · 탈것 타기(ride.js) 가 같이 씀 (2026-12-28)
 *
 * 사용자가 '허접하다' 고 해서 이모지·떠다니는 얼굴 대신 캔버스 한 장에 새로 그렸습니다.
 * 장소 넷(home 집 앞 찻길 · station 기차역 · pier 부두 · island 할머니 섬)에 온몸 다니가 서 있고, 탈것이 왼쪽에서 들어와 서면
 * 폴짝 타서 오른쪽으로 떠나고(leave), 달리는 풍경(travel — road·rail·sea·sky)이 옆으로 흘러갑니다.
 *
 *   var J = Journey.create(칸 요소);  J.resize(높이);
 *   J.place(이름, { x: 다니 자리, veh, aboard }, done)  화면이 하얗게 넘어가며 장소가 바뀜
 *   J.walk(x, done) · J.pose(이름) · J.shake() · J.jump()
 *   J.arrive(탈것, done) → J.board('in'|'on', done) → J.leave(done) / J.travel(땅, 초, done) → J.alight(done)
 *
 * 타는 모습이 둘입니다: 'in' 은 창 안(그림의 투명한 구멍 뒤에 bust), 'on' 은 지붕 위(ROOF)나 걸터앉기('-on' 그림). 탈것 타기에서
 * on / in 의 뜻이 이 차이로 보이니 같게 만들지 마세요. 할머니 섬 여행은 모두 'in'(자전거만 걸터앉기).
 * 그림은 Codex(journey/). 발·바퀴 자리(GROUND)·창 자리(hole)·지붕(ROOF)은 그림에서 잰 비율이라 그림을 바꾸면 다시 재세요.
 * 달리는 풍경은 그림을 번갈아 뒤집어 이어 붙입니다(양 끝 높이가 같아 이음매가 안 보임).
 * ========================================================================= */

(function () {
  // h: 다니 키에 대한 높이 · r: 가로÷세로 · hole: 창 [x, y, 폭, 높이] · on: 걸터앉은 그림의 높이
  var VEH = {
    bus:        { kind: 'road', h: 1.35, r: 1.459, hole: [0.295, 0.142, 0.363, 0.416] },
    car:        { kind: 'road', h: 1.05, r: 1.479, hole: [0.179, 0.154, 0.386, 0.336] },
    taxi:       { kind: 'road', h: 1.15, r: 1.405, hole: [0.174, 0.238, 0.432, 0.302] },
    truck:      { kind: 'road', h: 1.35, r: 1.458, hole: [0.667, 0.214, 0.223, 0.298] },
    bike:       { kind: 'road', h: 0.8, r: 1.386, on: 1.28, onR: 0.929 },
    motorcycle: { kind: 'road', h: 0.8, r: 1.509, on: 1.26, onR: 0.975 },
    scooter:    { kind: 'road', h: 0.84, r: 1.068, on: 1.16, onR: 0.815 },
    train:      { kind: 'rail', h: 1.38, r: 1.589, hole: [0.077, 0.377, 0.232, 0.354] },
    subway:     { kind: 'rail', h: 1.35, r: 1.519 },
    boat:       { kind: 'sea', h: 1.75, r: 0.995 },
    ship:       { kind: 'sea', h: 1.95, r: 1.475, hole: [0.304, 0.29, 0.26, 0.386] },
    plane:      { kind: 'sky', h: 1.5, r: 1.558, hole: [0.609, 0.251, 0.237, 0.372] },
    helicopter: { kind: 'sky', h: 1.55, r: 1.501, hole: [0.599, 0.303, 0.281, 0.43] }
  };
  // 지붕 위에 설 자리 [x, y] (탈것 그림 비율)
  var ROOF = { bus: [0.46, 0.03], train: [0.17, 0.17], subway: [0.45, 0.03], ship: [0.72, 0.21], plane: [0.44, 0.27] };
  // 장소마다 [다니 발, 탈것 바닥] — 배경 그림 높이 비율. 바다는 탈것 바닥이 물에 잠김
  var GROUND = { home: [0.81, 0.95], station: [0.805, 0.955], pier: [0.765, 0.965], island: [0.85, 0.965] };
  var GO = { road: 0.93, rail: 0.955, sea: 0.86, sky: 0.68 };
  var AT = { road: 'home', rail: 'station', sea: 'pier', sky: 'island' };   // 그 탈것을 타는 곳
  var STAND = 0.21;
  // 512 칸 안에서 몸의 가운데 x (발바닥은 모두 488, 선 키 462)
  var CX = { stand: 252, walk1: 250, walk2: 250, wave: 262, jump: 240, thirsty: 232, sleepy: 226, hungry: 206, drink: 262, sleep: 226, eat: 200 };

  var IMG = {};
  function img(n) { var s = n.indexOf('/') < 0 ? 'journey/' + n + '.webp' : n; if (!IMG[s]) { var i = new Image(); i.src = s; IMG[s] = i; } return IMG[s]; }
  function ok(i) { return i && i.complete && i.naturalWidth; }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2; }

  function create(stage) {
    var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    stage.appendChild(canvas);
    var W = 0, H = 0, dpr = 1, t = 0, last = 0, tweens = [];
    var s = { place: 'home', go: null, x: STAND, pose: 'stand', aboard: null, veh: null, vx: 0.64, vy: 0, hop: 0, tilt: 0,
      jumpAt: -9, shakeAt: -9, honkAt: -9, white: 0, gm: false, face: 1, scroll: 0 };

    ['bg-home', 'bg-station', 'bg-pier', 'bg-island', 'go-road', 'go-rail', 'go-sea', 'go-sky', 'dani-bust', 'people/grandma-wave.webp'].forEach(img);
    Object.keys(CX).forEach(function (k) { img('dani-' + k); });

    function tween(d, f, done) { tweens.push({ t: 0, d: d, f: f, done: done }); }
    function resize(h) {
      stage.style.height = h + 'px';
      W = stage.clientWidth; H = h; dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }

    // 장소 그림 크기 — 넓이를 덮되, 아주 납작한 칸(눕힌 폰)에서는 다니 머리가 들어오게 줄이고 옆은 뒤집어 이음
    function bgK() { return Math.min(Math.max(W / 1536, H / 1024 * 1.3), H / 1024 / 0.52); }
    function size() { return 0.27 * 1024 * bgK(); }
    function gy(f) { return H - (1 - f) * 1024 * bgK(); }

    /* ---------- 그리기 ---------- */

    function tiled(im, k, x0, y0) {   // x0 부터 양쪽으로 번갈아 뒤집어 깔기
      var w = im.naturalWidth * k, h = im.naturalHeight * k, i = Math.floor(-x0 / w);
      for (var x = x0 + i * w; x < W; x += w, i++) {
        ctx.save();
        if (Math.abs(i % 2) === 1) { ctx.translate(x + w, y0); ctx.scale(-1, 1); } else ctx.translate(x, y0);
        ctx.drawImage(im, 0, 0, w + 1, h); ctx.restore();
      }
    }
    function dani(pose, x, y, D, o) {
      var im = img('dani-' + pose), u = D / 462;
      if (!ok(im)) return;
      ctx.save(); ctx.translate(x, y); if (o && o.rot) ctx.rotate(o.rot); ctx.scale((o && o.flip ? -1 : 1), o && o.sq || 1);
      ctx.drawImage(im, -CX[pose] * u, -488 * u, 512 * u, 512 * u); ctx.restore();
    }
    function shadow(x, y, w) { ctx.fillStyle = 'rgba(40, 50, 60, 0.2)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.13, 0, 0, 7); ctx.fill(); }

    // 탈것 — (x, y) 는 바닥 가운데
    function vehicle(id, x, y, D, bg) {
      var v = VEH[id], astride = s.aboard === 'on' && v.on || s.aboard && v.on, im = img('v-' + id + (astride ? '-on' : ''));
      if (!ok(im)) return;
      var h = (astride ? v.on : v.h) * D, w = h * (astride ? v.onR : v.r), moving = s.go || s.rolling;
      var bob = v.kind === 'sea' ? Math.sin(t * 2) * D * 0.03 : v.kind === 'sky' && (moving || s.vy < -2) ? Math.sin(t * 2.6) * D * 0.04 : moving ? Math.abs(Math.sin(t * 13)) * D * 0.018 : 0;
      var hk = t - s.honkAt; if (hk < 0.4) bob += Math.sin(hk / 0.4 * Math.PI) * D * 0.14;
      if (v.kind === 'road' || v.kind === 'rail') shadow(x, y - 2, w * 0.45);
      ctx.save(); ctx.translate(x, y - bob); ctx.rotate(s.tilt + (v.kind === 'sea' ? Math.sin(t * 1.5) * 0.025 : 0));
      if (v.hole) {
        var hx = -w / 2 + v.hole[0] * w, hy = -h + v.hole[1] * h, hw = v.hole[2] * w, hh = v.hole[3] * h, b = img('dani-bust');
        ctx.fillStyle = '#cfeaf7'; ctx.fillRect(hx - 2, hy - 2, hw + 4, hh + 4);
        if (s.aboard === 'in' && ok(b)) {
          var bh = Math.max(hh * 1.02, hw * 0.8), bw = bh * b.naturalWidth / b.naturalHeight;
          ctx.save(); ctx.beginPath(); ctx.rect(hx - 2, hy - 2, hw + 4, hh + 4); ctx.clip();
          ctx.drawImage(b, hx + hw / 2 - bw * 0.52, hy + hh - bh * 0.97 + Math.sin(t * 5) * bh * 0.015, bw, bh); ctx.restore();
        }
      }
      ctx.drawImage(im, -w / 2, -h, w, h);
      if (id === 'boat' && s.aboard) {   // 돛단배 — 뱃전 뒤에 서 있음
        dani(s.go || s.rolling ? 'wave' : 'stand', w * 0.24, -h * 0.13, D * 0.86);
        ctx.drawImage(im, 0, im.naturalHeight * 0.69, im.naturalWidth, im.naturalHeight * 0.31, -w / 2, -h * 0.31, w, h * 0.31);
      } else if (s.aboard === 'on' && ROOF[id]) {
        dani(s.go || s.rolling ? 'wave' : 'stand', -w / 2 + ROOF[id][0] * w, -h + ROOF[id][1] * h, D * 0.8, { rot: s.go || s.rolling ? Math.sin(t * 6) * 0.05 : 0 });
      }
      ctx.restore();
      if (v.kind === 'sea' && bg) {   // 물에 잠긴 만큼 물빛을 덮음
        ctx.save(); ctx.globalAlpha = 0.72; ctx.beginPath();
        var top = y - h * 0.085; ctx.moveTo(x - w * 0.62, H); ctx.lineTo(x - w * 0.62, top);
        for (var i = 0; i <= 20; i++) ctx.lineTo(x - w * 0.62 + w * 1.24 * i / 20, top + Math.sin(i * 1.3 + t * 3) * D * 0.018);
        ctx.lineTo(x + w * 0.62, H); ctx.closePath(); ctx.clip(); bg(); ctx.restore();
      }
    }

    function draw() {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#7fd0f7'; ctx.fillRect(0, 0, W, H);
      var D = size(), im, k, paint;
      if (s.go) {
        im = img('go-' + s.go);
        k = H / 765 * (s.go === 'sky' ? 1.02 : 1.2);
        paint = function () { if (ok(im)) tiled(im, k, -s.scroll * D, H - 765 * k); };
        paint();
        if (s.veh) vehicle(s.veh, W * s.vx, s.go === 'sky' ? H * GO.sky : H - (1 - GO[s.go]) * 765 * k, D, s.go === 'sea' ? paint : null);
      } else {
        im = img('bg-' + s.place); k = bgK();
        paint = function () { if (ok(im)) tiled(im, k, (W - 1536 * k) / 2, H - 1024 * k); };
        paint();
        var g = GROUND[s.place], foot = gy(g[0]);
        if (s.gm) {
          var gi = img('people/grandma-wave.webp'), gh = D * 1.3 * 1024 / 926;
          if (ok(gi)) { shadow(W * 0.8, foot, D * 0.24); ctx.save(); ctx.translate(W * 0.8, foot); ctx.rotate(Math.sin(t * 3) * 0.025); ctx.drawImage(gi, -gh / 3, -gh * 983 / 1024, gh * 682 / 1024, gh); ctx.restore(); }
        }
        if (!s.aboard && s.x > -0.3) {
          var j = t - s.jumpAt, up = j < 0.9 ? Math.abs(Math.sin(j * 7)) * D * 0.2 : 0, sh = t - s.shakeAt, dx = sh < 0.5 ? Math.sin(sh * 38) * D * 0.03 : 0;
          var p = j < 0.9 ? 'jump' : s.pose, walking = p === 'walk';
          if (walking) { p = Math.floor(t * 6) % 2 ? 'walk1' : 'walk2'; up = Math.abs(Math.sin(t * 6 * Math.PI)) * D * 0.03; }
          if (p === 'jump' && s.hop) up = 0;
          shadow(W * s.x, foot, D * 0.2);
          dani(s.hop ? 'jump' : p, W * s.x + dx, foot - up - s.hop * D, D, { sq: walking || up ? 1 : 1 + Math.sin(t * 2.4) * 0.008, rot: p === 'sleepy' ? Math.sin(t * 1.6) * 0.04 : 0 });
        }
        if (s.veh) vehicle(s.veh, W * s.vx, gy(g[1]) + s.vy, D, VEH[s.veh].kind === 'sea' ? paint : null);
      }
      if (s.white > 0) { ctx.fillStyle = 'rgba(255, 254, 250,' + Math.min(1, s.white).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    }

    function frame(now) {
      requestAnimationFrame(frame);
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
      if (s.go) s.scroll += dt * (s.go === 'sea' ? 1.3 : s.go === 'sky' ? 1.6 : 2.6);
      var list = tweens; tweens = [];
      list.forEach(function (w) {
        w.t += dt; var k = Math.min(1, w.t / w.d); if (w.f) w.f(k);
        if (k < 1) tweens.push(w); else if (w.done) w.done();
      });
      draw();
    }
    requestAnimationFrame(frame);

    // 달리는 중에 누르면 덜컹 — 심심하지 않게
    canvas.addEventListener('pointerdown', function () { if (s.veh && (s.aboard || s.go) && t - s.honkAt > 0.4) { s.honkAt = t; if (window.SFX) SFX.boing(); } });

    /* ---------- 움직이기 ---------- */

    // 탈것이 서는 자리 — 다니를 가리지 않을 만큼 오른쪽에
    function stopAt(id) { return Math.max(0.56, Math.min(0.76, STAND + 0.09 + 0.5 * size() * VEH[id].h * VEH[id].r / W)); }

    function through(change, done) {   // 하얗게 넘어가기
      tween(0.25, function (k) { s.white = k; }, function () { change(); tween(0.3, function (k) { s.white = 1 - k; }); if (done) done(); });
    }
    function place(name, o, done) {
      o = o || {};
      through(function () {
        s.go = null; s.rolling = false; s.place = name; s.gm = name === 'island' && !!o.gm; s.x = o.x === undefined ? STAND : o.x; s.pose = 'stand';
        s.veh = o.veh || null; s.aboard = o.aboard || null; s.vx = s.veh ? stopAt(s.veh) : 0.64; s.vy = 0; s.tilt = 0;
      }, done && function () { tween(0.3, null, done); });
    }
    function walk(x, done) {
      var from = s.x; s.pose = 'walk';
      tween(Math.max(0.3, Math.abs(x - from) * 2.6 * Math.max(0.6, Math.min(1.3, W / (size() * 3.2)))), function (k) { s.x = from + (x - from) * k; }, function () { s.pose = 'stand'; if (done) done(); });
    }
    function arrive(id, done) {
      var STOP = stopAt(id);
      var sky = VEH[id].kind === 'sky', heli = id === 'helicopter', off = -0.5 * size() * VEH[id].h * VEH[id].r / W - 0.05;
      img('v-' + id); if (VEH[id].on) img('v-' + id + '-on');
      s.veh = id; s.rolling = true; s.vx = heli ? STOP : off; s.vy = sky ? -H * 0.75 : 0;
      tween(sky ? 1.6 : 1.3, function (k) {
        var e = 1 - Math.pow(1 - k, 2);
        if (!heli) s.vx = off + (STOP - off) * e;
        s.vy = sky ? -H * 0.75 * (1 - ease(k)) : 0; s.tilt = id === 'plane' ? 0.12 * (1 - k) : 0;
      }, function () { s.rolling = false; s.vy = 0; if (done) done(); });
    }
    function board(how, done) {
      var from = s.x, STOP = s.vx;
      if (window.SFX) SFX.boing(true);
      tween(0.5, function (k) { s.x = from + (STOP - from) * k; s.hop = Math.sin(k * Math.PI) * 0.75 + k * (how === 'on' && ROOF[s.veh] ? 0.9 : 0.1); }, function () {
        s.hop = 0; s.aboard = how; s.honkAt = t; if (done) tween(0.45, null, done);
      });
    }
    function leave(done) {
      var STOP = s.vx;
      var sky = VEH[s.veh].kind === 'sky', id = s.veh, end = 1.05 + 0.5 * size() * VEH[id].h * VEH[id].r / W;
      s.rolling = true;
      tween(sky ? 1.6 : 1.2, function (k) {
        var e = k * k;
        s.vx = STOP + (end - STOP) * e; s.vy = sky ? -H * 0.7 * e : 0; s.tilt = id === 'plane' ? -0.22 * Math.min(1, k * 2) : id === 'helicopter' ? 0.08 * k : 0;
      }, function () { s.rolling = false; if (done) done(); });
    }
    function travel(kind, secs, done) {
      through(function () { s.go = kind; s.scroll = 0; s.vy = 0; s.tilt = kind === 'sky' && s.veh === 'plane' ? -0.05 : 0; s.vx = 0.3; tween(secs, function (k) { s.vx = 0.3 + 0.38 * ease(k); }, done); });
    }
    function alight(done) {
      var STOP = s.vx;
      s.aboard = null; s.x = STOP;
      if (window.SFX) SFX.boing();
      tween(0.5, function (k) { s.x = STOP + (STAND - STOP) * k; s.hop = Math.sin(k * Math.PI) * 0.7 + (1 - k) * 0.3; }, function () { s.hop = 0; if (done) done(); });
    }

    return {
      s: s, resize: resize, place: place, walk: walk, arrive: arrive, board: board, leave: leave, travel: travel, alight: alight,
      pose: function (p) { s.pose = p; }, jump: function () { s.jumpAt = t; }, shake: function () { s.shakeAt = t; },
      clearVeh: function () { s.veh = null; s.aboard = null; }, wait: function (sec, done) { tween(sec, null, done); }
    };
  }

  window.Journey = { create: create, VEH: VEH, AT: AT, STAND: STAND };
})();
