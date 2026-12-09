/* =========================================================================
 * 다니랜드 - 로켓 만들기 (rocket.html)
 *
 * 다은이가 '로켓은 어떻게 만들어?' 를 궁금해해서 만든 화면입니다 (2026-12-06). 사용자가 세 가지를 다 넣자고 했고
 * 우주 과목의 '로켓 쏘기' 바로 앞에 놓았습니다 (만들고 → 쏘기). 뼈대는 로켓 쏘기와 같습니다(.earth-page · 캔버스 한 장).
 * 글은 이름표·한두 문장 — '설명보다 그림' 원칙을 지키세요.
 *
 * 놀이 3가지
 *   build  : 만들어 쏘기 — 단(1~3)·연료통 크기·엔진 수·짐(위성/우주인)을 골라 쏘아 올립니다. 목표 다섯
 *            (떠오르기 → 우주까지 → 위성을 궤도에 → 우주인을 궤도에 → 위성을 달 쪽으로). 한 판 목표 수가 ⭐
 *   why    : 어떻게 날까 — 풍선을 직접 불어 놓아 보고, 다섯 장면(풍선·스케이트보드·선풍기 배·위를 보는 풍선·로켓)에서
 *            '어느 쪽으로 갈까' 를 맞힙니다. 뒤로 뿜으면 앞으로 간다(작용·반작용). 맞힌 수가 ⭐
 *   inside : 로켓 속 — 세 단 로켓의 속을 잘라 보여 주고 누르면 이름과 하는 일. 🔥 불 켜기 · ✂️ 단 나누기 · 🇰🇷 누리호
 *
 * 만들어 쏘기에서 진짜인 것 (손으로 결과를 정하지 않습니다 — 아래 숫자를 고치세요)
 *   - 빠르기는 로켓 방정식(치올콥스키) 그대로: 단마다 ve × ln(처음 무게 ÷ 연료를 다 쓴 무게)를 더합니다(`analyze()`).
 *     엔진 하나 = 미는 힘 1000kN(102톤) · 무게 1.5톤 · 내뿜는 빠르기 ve 3.4km/s, 연료통 빈 무게 = 연료의 8%.
 *   - 뜨는지: 맨 아래 단의 미는 힘 > 로켓 전체 무게. 지구 둘레를 돌려면 9.4km/s(도는 빠르기 7.8 + 중력·공기로 잃는 몫),
 *     달 쪽으로 가려면 거기에 3.2 를 더한 12.6km/s 가 있어야 합니다 (진짜 로켓이 쓰는 어림값).
 *   - 돌지 못하는 로켓은 곧게 위로 올라간 셈으로, 중력(높이에 따라 약해짐)만 넣고 하나하나 날려 가장 높은 곳을 잽니다(`flySim()`).
 *   - 이 값들로 조합을 다 돌려 보면: 단 하나로는 절대 못 돌고(위성 최대 7.9), 단 둘이면 위성은 돌지만 달은 못 가고(11.9),
 *     우주인 캡슐(6톤)은 단 둘을 잘 짜야 겨우 돌고(9.9), 달은 위성으로 단 셋을 잘 짜야만 갑니다(13.3). 이 짜임이 놀이의 뼈대라
 *     숫자를 바꾸면 이 넷이 그대로인지 다시 확인하세요.
 * 진짜가 아닌 것
 *   - 공기 저항은 셈하지 않습니다. 날아가는 그림의 시간은 빠르게 줄였고, 돌 때 휘어 가는 길(높이 200km, 기울기)은 그림으로만 그립니다.
 *   - 날아갈 때 보여 주는 빠르기는 쌓인 빠르기를 도는 빠르기 7.8(달은 10.9)에 맞춰 줄인 것입니다 (잃는 몫을 고르게 나눈 셈).
 *
 * 기록 키: daniland.best.rocket(카드의 ⭐) · .build · .why, 로켓 속에서 눌러 본 곳은 daniland.rocket.seen,
 * 마지막에 고른 놀이는 daniland.rocketAct.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var BEST_KEY = 'daniland.best.rocket';
  var ACT_KEY = 'daniland.rocketAct';
  var SEEN_KEY = 'daniland.rocket.seen';
  var TWO_PI = Math.PI * 2;

  /* ---------- 로켓 물리 ---------- */

  var VE = 3.4;             // 내뿜는 빠르기 (km/s)
  var ENG_F = 1000;         // 엔진 하나의 미는 힘 (kN)
  var ENG_M = 1.5;          // 엔진 하나의 무게 (톤)
  var DRY = 0.08;           // 빈 연료통 무게 = 연료의 몇 몫
  var G0 = 0.00981;         // km/s²
  var RE = 6371;            // 지구 반지름 (km)
  var V_ORBIT = 9.4, V_MOON = 12.6;
  var TF = ENG_F / 9.81;    // 엔진 하나가 미는 힘을 '톤' 으로 (102톤)

  var TANKS = [
    { p: 10,  name: '작은' },
    { p: 30,  name: '중간' },
    { p: 80,  name: '큰' },
    { p: 200, name: '아주 큰' }
  ];
  var MAX_STAGES = 3, MAX_ENG = 5;

  var PAYLOADS = {
    sat:  { m: 1, icon: '🛰️', name: '위성', who: '위성이' },
    crew: { m: 6, icon: '🧑‍🚀', name: '우주인', who: '우주인이' }
  };

  var GOALS = [
    { id: 'lift',  icon: '🚀', text: '땅에서 떠오르게 해 봐요' },
    { id: 'space', icon: '🌌', text: '우주(100km)까지 올라가 봐요' },
    { id: 'sat',   icon: '🛰️', text: '위성을 지구 둘레에 올려 봐요' },
    { id: 'crew',  icon: '🧑‍🚀', text: '우주인을 지구 둘레에 올려 봐요' },
    { id: 'moon',  icon: '🌙', text: '위성을 달 쪽으로 보내 봐요' }
  ];

  var STAGE_COLORS = ['#ff6b6b', '#ffd166', '#5ec8ff'];

  var ACTS = [
    { id: 'build',  name: '만들어 쏘기', icon: '🔧', art: 'art/space/card-rocket-build.webp', desc: '단·연료통·엔진을 골라 로켓을 만들고 쏘아요 — 목표 다섯' },
    { id: 'why',    name: '어떻게 날까', icon: '🎈', art: 'art/space/m-balloon.webp', desc: '풍선을 불어 놓아 보고, 어느 쪽으로 갈지 맞혀요' },
    { id: 'inside', name: '로켓 속',     icon: '🔍', art: 'art/space/m-rocket-inside.webp', desc: '로켓 속을 잘라 봐요 — 누르면 이름과 하는 일' }
  ];

  var el = {
    page: document.querySelector('.earth-page'),
    sky: document.getElementById('sky'),
    canvas: document.getElementById('canvas'),
    hint: document.getElementById('skyHint'),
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

  var state = {
    act: UI.loadValue(ACT_KEY) || 'build',
    playing: false,
    prompt: ''
  };
  if (!findAct(state.act)) state.act = 'build';

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }

  /* ---------- 캔버스 ---------- */

  var W = 0, H = 0, dpr = 1;

  function fit() {
    if (el.page) el.page.style.height = (document.documentElement.clientHeight || window.innerHeight) + 'px';
    var w = el.sky.clientWidth, h = el.sky.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w; H = h;
    el.canvas.width = Math.round(w * dpr);
    el.canvas.height = Math.round(h * dpr);
    el.canvas.style.width = w + 'px';
    el.canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var bgStars = (function () {
    var out = [];
    for (var i = 0; i < 140; i++) out.push({ x: Math.random(), y: Math.random(), a: 0.2 + Math.random() * 0.6, s: Math.random() < 0.1 ? 2 : 1, tw: Math.random() * 6 });
    return out;
  })();

  function drawStars(alpha) {
    if (alpha <= 0.01) return;
    bgStars.forEach(function (st) {
      ctx.globalAlpha = alpha * st.a * (0.75 + 0.25 * Math.sin(clock * 1.3 + st.tw));
      ctx.fillStyle = '#fff';
      ctx.fillRect(st.x * W, st.y * H, st.s, st.s);
    });
    ctx.globalAlpha = 1;
  }

  function roundRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function tag(text, x, y, opt) {
    opt = opt || {};
    ctx.font = (opt.bold ? '700 ' : '') + (opt.size || 13) + 'px "Nanum Gothic", sans-serif';
    var w = ctx.measureText(text).width + 16, h = (opt.size || 13) + 12;
    var bx = opt.align === 'right' ? x - w : (opt.align === 'center' ? x - w / 2 : x);
    ctx.fillStyle = opt.bg || 'rgba(10,14,32,0.78)';
    roundRect(bx, y - h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = opt.color || '#fff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 8, y + 1);
    return { x: bx, y: y - h / 2, w: w, h: h };
  }

  function emoji(ch, x, y, size) {
    ctx.font = size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, x, y);
  }

  /* =====================================================================
   * 만들어 쏘기
   * ===================================================================== */

  var build = {
    pay: 'sat',
    stages: [{ t: 3, n: 1 }],   // 아래(1단)부터. 처음엔 아주 큰 연료통에 엔진 하나 — 무거워서 안 뜹니다
    sel: 0,
    goals: {},
    flight: null,
    rects: [],
    lastHint: ''
  };

  function stageMass(s) { var p = TANKS[s.t].p; return { p: p, dry: p * DRY + s.n * ENG_M }; }

  function analyze(cfg) {
    var above = PAYLOADS[cfg.pay].m, dv = 0, parts = [];
    for (var i = cfg.stages.length - 1; i >= 0; i--) {
      var m = stageMass(cfg.stages[i]);
      var m0 = above + m.dry + m.p, mf = above + m.dry;
      var d = VE * Math.log(m0 / mf);
      parts.unshift({ m0: m0, mf: mf, dv: d, p: m.p, n: cfg.stages[i].n });
      dv += d;
      above = m0;
    }
    var thrust = cfg.stages[0].n * TF;
    return { mass: above, thrust: thrust, twr: thrust / above, dv: dv, parts: parts };
  }

  // 곧게 위로 — 중력만. 단마다 연료가 줄어 가벼워지는 것을 그대로 셈합니다.
  function flySim(a) {
    var h = 0, v = 0, t = 0, samples = [{ t: 0, h: 0, v: 0, st: 0 }], seps = [], apex = 0, apexT = 0;
    for (var i = 0; i < a.parts.length; i++) {
      var pt = a.parts[i], F = pt.n * ENG_F, mdot = F / VE / 1000, m = pt.m0, burn = pt.p / mdot, tb = 0;
      while (tb < burn) {
        var dt = Math.min(0.25, burn - tb);
        var g = G0 * Math.pow(RE / (RE + h), 2);
        var acc = F / m / 1000 - g;
        if (h <= 0 && acc < 0) acc = 0;
        v += acc * dt; h += v * dt; if (h < 0) { h = 0; v = Math.max(v, 0); }
        m -= mdot * dt; tb += dt; t += dt;
        if (h > apex) { apex = h; apexT = t; }
        if (samples[samples.length - 1].t + 1 <= t) samples.push({ t: t, h: h, v: v, st: i });
      }
      samples.push({ t: t, h: h, v: v, st: i });
      seps.push(t);
    }
    var burnEnd = t;
    var guard = 0;
    while (h > 0 && guard++ < 200000) {
      var dt2 = 0.5 + Math.min(10, h / 200);
      var g2 = G0 * Math.pow(RE / (RE + h), 2);
      v -= g2 * dt2; h += v * dt2; t += dt2;
      if (h > apex) { apex = h; apexT = t; }
      samples.push({ t: t, h: Math.max(0, h), v: v, st: a.parts.length - 1 });
    }
    return { samples: samples, seps: seps, burnEnd: burnEnd, end: t, apex: apex, apexT: apexT };
  }

  function outcomeOf(a) {
    if (a.twr <= 1) return 'stay';
    if (a.twr >= 1.15 && a.dv >= V_MOON) return 'moon';
    if (a.twr >= 1.15 && a.dv >= V_ORBIT) return 'orbit';
    return 'sub';
  }

  function fmtT(x) { return x >= 100 ? String(Math.round(x)) : String(Math.round(x * 10) / 10); }
  function fmtKm(h) {
    if (h >= 10000) return Math.round(h / 1000) * 1000 + 'km';
    if (h >= 1000) return Math.round(h / 100) * 100 + 'km';
    if (h >= 10) return Math.round(h) + 'km';
    return (Math.round(h * 10) / 10) + 'km';
  }

  function startBuild() {
    build.goals = {};
    build.flight = null;
    build.sel = 0;
    el.score.textContent = '⭐ 0';
    el.bar.style.width = '0%';
    buildCtrlBuild();
    el.hint.textContent = '👆 단을 눌러 고르고, 아래 단추로 바꿔요';
    el.hint.hidden = false;
    askGoal(true);
  }

  function nextGoal() {
    for (var i = 0; i < GOALS.length; i++) if (!build.goals[GOALS[i].id]) return GOALS[i];
    return null;
  }

  function askGoal(first) {
    var g = nextGoal();
    if (!g) { setLabel('🏆 목표를 다 이뤘어요! 마음대로 만들어 봐요'); state.prompt = '목표를 다 이뤘어요! 마음대로 만들어 쏘아 봐요.'; return; }
    setLabel('🎯 ' + g.icon + ' ' + g.text);
    state.prompt = g.text;
    if (first) setTimeout(function () { speak(state.prompt); }, 300);
  }

  function goalCount() { var n = 0; for (var k in build.goals) if (build.goals[k]) n++; return n; }

  function buildCtrlBuild() {
    el.ctrl.innerHTML = '';
    var flying = build.flight && !build.flight.over;
    if (build.flight) {
      if (!flying) {
        addChip('🔧 다시 만들기', 'rocket-go', function () {
          build.flight = null;
          if (window.SFX) SFX.tap();
          buildCtrlBuild();
          askGoal(false);
        });
      }
      el.ctrl.hidden = false;
      return;
    }
    var p = PAYLOADS[build.pay];
    addChip('짐: ' + p.icon + ' ' + p.name, '', function () {
      build.pay = build.pay === 'sat' ? 'crew' : 'sat';
      if (window.SFX) SFX.tap();
      buildCtrlBuild();
      sayShort(PAYLOADS[build.pay].name + '을 실어요. ' + (build.pay === 'crew' ? '우주인 캡슐은 6톤, 위성보다 여섯 배 무거워요.' : '위성은 1톤이에요.'));
    });
    addChip('➕ 단', '', function () {
      if (build.stages.length >= MAX_STAGES) { sayShort('단은 셋까지 쌓을 수 있어요.'); return; }
      var top = build.stages[build.stages.length - 1];
      build.stages.push({ t: Math.max(0, top.t - 1), n: 1 });
      build.sel = build.stages.length - 1;
      if (window.SFX) SFX.pop();
      buildCtrlBuild();
    }, build.stages.length >= MAX_STAGES);
    addChip('➖ 단', '', function () {
      if (build.stages.length <= 1) return;
      build.stages.pop();
      build.sel = Math.min(build.sel, build.stages.length - 1);
      if (window.SFX) SFX.tap();
      buildCtrlBuild();
    }, build.stages.length <= 1);
    var s = build.stages[build.sel];
    addChip('⛽ 작게', '', function () { changeSel('t', -1); }, s.t <= 0);
    addChip('⛽ 크게', '', function () { changeSel('t', 1); }, s.t >= TANKS.length - 1);
    addChip('🔥 빼기', '', function () { changeSel('n', -1); }, s.n <= 1);
    addChip('🔥 더하기', '', function () { changeSel('n', 1); }, s.n >= MAX_ENG);
    addChip('🚀 쏘기', 'rocket-go', launchBuild);
    el.ctrl.hidden = false;
  }

  function changeSel(key, d) {
    var s = build.stages[build.sel];
    if (key === 't') s.t = clamp(s.t + d, 0, TANKS.length - 1);
    else s.n = clamp(s.n + d, 1, MAX_ENG);
    if (window.SFX) SFX.tap();
    buildCtrlBuild();
  }

  function addChip(text, cls, fn, disabled) {
    var b = document.createElement('button');
    b.className = 'chip' + (cls ? ' ' + cls : '');
    b.textContent = text;
    if (disabled) b.disabled = true;
    b.addEventListener('click', function () { if (!b.disabled) fn(b); });
    el.ctrl.appendChild(b);
    return b;
  }

  function launchBuild() {
    if (!state.playing || build.flight) return;
    el.hint.hidden = true;
    if (window.TTS) TTS.cancel();
    var cfg = { pay: build.pay, stages: build.stages.map(function (s) { return { t: s.t, n: s.n }; }) };
    var a = analyze(cfg), kind = outcomeOf(a);
    var f = {
      cfg: cfg, a: a, kind: kind, t: 0, over: false, said: false,
      h: 0, v: 0, pitch: 0, stage: 0, flame: true, debris: [], fx: [],
      shake: 0
    };
    if (kind === 'sub') f.sim = flySim(a);
    if (kind === 'orbit' || kind === 'moon') {
      // 단마다 타는 시간 — 그림에서는 다 합쳐 7초로 줄입니다
      var times = a.parts.map(function (pt) { return pt.p / (pt.n * ENG_F / VE / 1000); });
      var sum = times.reduce(function (x, y) { return x + y; }, 0);
      f.burnAnim = times.map(function (x) { return 7 * x / sum; });
    }
    build.flight = f;
    buildCtrlBuild();
    if (window.SFX) SFX.thud();
    setLabel(kind === 'stay' ? '🔥 불을 켰어요…' : '🚀 3, 2, 1, 발사!');
  }

  // 같은 로켓 설명을 듣고 '무엇을 고치면 되나' 를 하나만 골라 줍니다
  function hintFor(f) {
    var st = f.cfg.stages, a = f.a;
    if (f.kind === 'sub' && a.twr < 1.3) return '🔥 엔진을 더 달면 더 힘차게 올라가요.';
    if (st.length === 1) return '➕ 단을 위에 하나 더 쌓아 봐요. 다 쓴 아래 단을 버리면 로켓이 가벼워져요.';
    for (var i = 1; i < st.length; i++) {
      if (st[i].t > st[i - 1].t) return '⛽ 위 단의 연료통이 아래 단보다 커요. 위로 갈수록 작게 해 봐요.';
    }
    for (var j = 1; j < st.length; j++) {
      if (st[j].n > 1) return '🔥 위 단은 엔진 하나면 돼요. 엔진도 무거워요.';
    }
    if (st[0].t < TANKS.length - 1) return '⛽ 맨 아래 연료통을 더 크게 해 봐요 (🔥 엔진도 같이).';
    if (f.cfg.pay === 'crew' && f.kind !== 'sub') return '우주인 캡슐은 무거워서 달까지 가려면 아주아주 큰 로켓이 필요해요. 진짜 달 로켓은 높이가 110미터였어요.';
    if (st.length < MAX_STAGES) return '➕ 단을 하나 더 쌓아 봐요.';
    return '⛽ 위 단을 조금씩 바꿔 봐요. 조금만 더!';
  }

  function finishFlight(f) {
    if (f.over) return;
    f.over = true;
    var a = f.a, newly = [];
    function hit(id) { if (!build.goals[id]) { build.goals[id] = true; newly.push(id); } }
    if (f.kind !== 'stay') hit('lift');
    var space = f.kind === 'orbit' || f.kind === 'moon' || (f.sim && f.sim.apex >= 100);
    if (space) hit('space');
    if ((f.kind === 'orbit' || f.kind === 'moon') && f.cfg.pay === 'sat') hit('sat');
    if ((f.kind === 'orbit' || f.kind === 'moon') && f.cfg.pay === 'crew') hit('crew');
    if (f.kind === 'moon' && f.cfg.pay === 'sat') hit('moon');

    var who = PAYLOADS[f.cfg.pay].who, text;
    if (f.kind === 'stay') {
      text = '꿈쩍도 안 해요! 로켓 무게는 ' + Math.round(a.mass) + '톤인데 엔진이 미는 힘은 ' + Math.round(a.thrust) + '톤뿐이에요. 미는 힘이 무게보다 커야 떠요. 🔥 엔진을 더 달거나 ⛽ 연료통을 줄여 봐요.';
    } else if (f.kind === 'sub') {
      var ap = f.sim.apex;
      text = (ap >= 100 ? '우주까지 갔어요! ' : '') + fmtKm(ap) + '까지 갔다가 떨어졌어요. ' +
             (ap >= 100 ? '돌려면 더 빨라야 해요. ' : '우주는 100km부터예요. ') + hintFor(f);
    } else if (f.kind === 'orbit') {
      text = '빙글빙글! ' + who + ' 지구 둘레를 돌아요. 1초에 7.8km — 떨어지는 동안 땅이 둥글게 비켜 가요.';
      if (f.cfg.pay === 'sat' && !build.goals.moon) text += ' 달까지 가려면 더 빨라야 해요. ' + hintFor(f);
    } else {
      text = '달로 출발! 위성이 지구를 떠나 달까지 날아가요. 사흘쯤 걸려요.';
    }
    f.text = text;
    if (newly.length) {
      if (window.SFX) SFX.correct();
      var n = goalCount();
      el.score.textContent = '⭐ ' + n;
      el.bar.style.width = Math.round(n / GOALS.length * 100) + '%';
      UI.saveBest(BEST_KEY + '.build', n, GOALS.length);
      UI.saveBest(BEST_KEY, n, GOALS.length);
      text = '🎯 목표 성공! ' + text;
    } else if (f.kind === 'stay' || (f.kind === 'sub' && f.sim.apex < 100)) {
      if (window.SFX) SFX.wrong();
    } else if (window.SFX) SFX.correct();
    setLabel(text);
    state.prompt = text;
    speak(text, function () {
      if (goalCount() === GOALS.length && newly.length) setTimeout(showBuildEnd, 600);
    });
    buildCtrlBuild();
  }

  function showBuildEnd() {
    if (!state.playing || state.act !== 'build') return;
    el.endStars.textContent = UI.starLine(GOALS.length, GOALS.length);
    el.endTitle.textContent = '로켓 박사!';
    el.endText.textContent = '목표 다섯 개를 다 이뤘어요. 위성을 달 쪽으로 보냈어요!';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  /* ---------- 날아가는 모습 ---------- */

  function stepFlight(f, dt) {
    if (f.over && f.kind !== 'orbit' && f.kind !== 'moon') { f.t += dt; return; }
    f.t += dt;
    f.debris.forEach(function (d) { if (d.x === null) return; d.y += d.vy * dt; d.vy += 120 * dt; d.rot += d.vr * dt; d.x += d.vx * dt; d.life -= dt; });
    f.debris = f.debris.filter(function (d) { return d.life > 0; });

    if (f.kind === 'stay') {
      f.shake = 3;
      if (f.t > 2.6) { f.flame = false; f.shake = 0; finishFlight(f); }
      return;
    }
    if (f.kind === 'sub') return stepSub(f);
    return stepOrbit(f, dt);
  }

  // 곧게 올라가는 것 — 타는 동안은 4초, 그 뒤(올라갔다 떨어지는 것)는 8초에 맞춰 보여 줍니다
  function stepSub(f) {
    var sim = f.sim, simT;
    var tBurnAnim = 4, tCoastAnim = 8;
    if (f.t < 0.6) simT = 0;
    else if (f.t < 0.6 + tBurnAnim) simT = (f.t - 0.6) / tBurnAnim * sim.burnEnd;
    else simT = sim.burnEnd + (f.t - 0.6 - tBurnAnim) / tCoastAnim * (sim.end - sim.burnEnd);
    var s = sampleAt(sim.samples, simT);
    f.h = s.h; f.v = s.v;
    // 단 나누기
    while (f.stage < sim.seps.length - 1 && simT >= sim.seps[f.stage]) dropStage(f);
    f.flame = simT > 0 && simT < sim.burnEnd;
    if (simT < 0.01) f.flame = true;
    f.pitch = 0;
    if (simT >= sim.end - 1e-6 && !f.over) {
      f.h = 0;
      f.landed = true;
      if (window.SFX) SFX.splash();
      finishFlight(f);
    }
  }

  function sampleAt(arr, t) {
    if (t <= 0) return arr[0];
    var lo = 0, hi = arr.length - 1;
    if (t >= arr[hi].t) return arr[hi];
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (arr[mid].t <= t) lo = mid; else hi = mid; }
    var a = arr[lo], b = arr[hi], k = (t - a.t) / Math.max(1e-6, b.t - a.t);
    return { h: lerp(a.h, b.h, k), v: lerp(a.v, b.v, k) };
  }

  // 도는 것 — 단마다 탄 시간(줄인 것)대로 불을 뿜으며 200km 로 오르면서 옆으로 눕습니다
  function stepOrbit(f, dt) {
    var a = f.a, bt = f.burnAnim, start = 0.6, total = bt.reduce(function (x, y) { return x + y; }, 0);
    var tt = f.t - start;
    var p = clamp(tt / total, 0, 1);
    f.h = 200 * ease(Math.pow(p, 0.8));
    f.pitch = (Math.PI / 2) * Math.pow(p, 1.1);
    // 지금 몇째 단을 태우나 + 쌓인 빠르기
    var acc = 0, cum = 0;
    for (var i = 0; i < bt.length; i++) {
      if (tt < acc + bt[i]) { cum += a.parts[i].dv * clamp((tt - acc) / bt[i], 0, 1); break; }
      acc += bt[i]; cum += a.parts[i].dv;
    }
    var vFinal = f.kind === 'moon' ? 10.9 : 7.8;
    f.v = Math.max(0, cum / a.dv * vFinal);
    var idx = 0, acc2 = 0;
    for (var j = 0; j < bt.length; j++) { acc2 += bt[j]; if (tt >= acc2) idx = j + 1; }
    while (f.stage < Math.min(idx, a.parts.length - 1)) dropStage(f);
    f.flame = tt >= 0 && tt < total;
    if (tt < 0) f.flame = true;
    if (tt >= total) {
      f.orbitT = (f.orbitT || 0) + dt;
      if (!f.over && tt >= total + 0.4) finishFlight(f);
      if (f.kind === 'moon') f.moonK = clamp((tt - total - 1.5) / 4, 0, 1);
    }
  }

  function dropStage(f) {
    var s = f.cfg.stages[f.stage];
    // 자리(x, y)는 처음 그릴 때 정합니다 — 남은 로켓의 바로 아래 (drawFlight)
    f.debris.push({ st: s, idx: f.stage, x: null, y: 0, vx: -10 - Math.random() * 10, vy: 30, rot: 0, vr: (Math.random() < 0.5 ? -1 : 1) * 0.7, life: 3 });
    f.stage += 1;
    if (window.SFX) SFX.pop();
  }

  /* ---------- 로켓 그림 (만들기·날기 같이 씀) ---------- */

  var TANK_H = [0.7, 1.1, 1.7, 2.6], TANK_W = [0.5, 0.62, 0.78, 0.95];
  var ENG_H = 0.38;

  function payloadH(pay) { return pay === 'crew' ? 1.15 : 1.0; }

  function stackHeight(cfg, from) {
    var h = payloadH(cfg.pay);
    for (var i = from || 0; i < cfg.stages.length; i++) h += TANK_H[cfg.stages[i].t] + ENG_H;
    return h;
  }

  function stackWidth(cfg, from) {
    var w = 0.5;
    for (var i = from || 0; i < cfg.stages.length; i++) w = Math.max(w, TANK_W[cfg.stages[i].t], nozzleRowW(cfg.stages[i]));
    return w;
  }

  function nozzleRowW(s) { return Math.min(1.3, s.n * 0.24); }

  // 바닥 가운데(cx, by)에서 위로 그립니다. 돌려 둔 좌표에서 부르면 됩니다. rects 는 단마다 {x,y,w,h} (단위: 그 좌표)
  function drawStack(cfg, from, cx, by, s, opt) {
    opt = opt || {};
    var rects = [], y = by;
    for (var i = from; i < cfg.stages.length; i++) {
      var st = cfg.stages[i], tw = TANK_W[st.t] * s, th = TANK_H[st.t] * s, eh = ENG_H * s;
      // 엔진 노즐
      var rowW = nozzleRowW(st) * s, nw = rowW / st.n;
      for (var k = 0; k < st.n; k++) {
        var nx = cx - rowW / 2 + nw * (k + 0.5);
        if (opt.flame && i === from) drawFlame(nx, y, nw * 0.9, eh * (2.2 + Math.random() * 0.8));
        ctx.fillStyle = '#4b5068';
        ctx.beginPath();
        ctx.moveTo(nx - nw * 0.42, y);
        ctx.lineTo(nx + nw * 0.42, y);
        ctx.lineTo(nx + nw * 0.2, y - eh * 0.7);
        ctx.lineTo(nx - nw * 0.2, y - eh * 0.7);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#7a8099';
      ctx.fillRect(cx - Math.min(tw, rowW) * 0.45, y - eh, Math.min(tw, rowW) * 0.9, eh * 0.32);
      y -= eh;
      // 연료통
      var x0 = cx - tw / 2, y0 = y - th;
      var body = ctx.createLinearGradient(x0, 0, x0 + tw, 0);
      body.addColorStop(0, '#c9cfdc');
      body.addColorStop(0.35, '#ffffff');
      body.addColorStop(1, '#a9b0c2');
      ctx.fillStyle = body;
      roundRect(x0, y0, tw, th, Math.min(6, tw * 0.1));
      ctx.fill();
      ctx.fillStyle = STAGE_COLORS[i % STAGE_COLORS.length];
      ctx.fillRect(x0, y0 + th * 0.12, tw, Math.max(3, th * 0.08));
      ctx.fillRect(x0, y0 + th * 0.8, tw, Math.max(3, th * 0.06));
      if (opt.labels) {
        ctx.fillStyle = '#2a2f45';
        ctx.font = '700 ' + Math.max(11, Math.min(16, tw * 0.3)) + 'px "Nanum Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText((i + 1) + '단', cx, y0 + th * 0.48);
      }
      if (opt.sel === i) {
        ctx.save();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        roundRect(x0 - 5, y0 - 4, tw + 10, th + eh + 8, 8);
        ctx.stroke();
        ctx.restore();
      }
      rects[i] = { x: Math.min(x0, cx - rowW / 2) - 6, y: y0 - 4, w: Math.max(tw, rowW) + 12, h: th + eh + 8 };
      y = y0;
    }
    // 짐
    var topW = from < cfg.stages.length ? TANK_W[cfg.stages[cfg.stages.length - 1].t] * s : 0.5 * s;
    if (cfg.pay !== 'none') drawPayload(cfg.pay, cx, y, topW, s);
    return rects;
  }

  function drawPayload(pay, cx, y, w, s) {
    if (pay === 'crew') {
      var ch = 0.6 * s, cw = Math.max(w, 0.5 * s);
      ctx.fillStyle = '#e8ecf5';
      ctx.beginPath();
      ctx.moveTo(cx - cw / 2, y);
      ctx.lineTo(cx + cw / 2, y);
      ctx.lineTo(cx + cw * 0.22, y - ch);
      ctx.lineTo(cx - cw * 0.22, y - ch);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5ec8ff';
      ctx.beginPath(); ctx.arc(cx, y - ch * 0.45, Math.max(2, cw * 0.1), 0, TWO_PI); ctx.fill();
      // 비상 탈출 탑
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = Math.max(1.5, s * 0.05);
      ctx.beginPath(); ctx.moveTo(cx, y - ch); ctx.lineTo(cx, y - ch - 0.45 * s); ctx.stroke();
      ctx.fillStyle = '#ff6b6b';
      ctx.beginPath(); ctx.moveTo(cx - s * 0.06, y - ch - 0.38 * s); ctx.lineTo(cx, y - ch - 0.55 * s); ctx.lineTo(cx + s * 0.06, y - ch - 0.38 * s); ctx.fill();
      return;
    }
    var fh = 1.0 * s;
    ctx.fillStyle = '#f4f6fb';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y);
    ctx.lineTo(cx - w / 2, y - fh * 0.35);
    ctx.quadraticCurveTo(cx - w / 2, y - fh * 0.9, cx, y - fh);
    ctx.quadraticCurveTo(cx + w / 2, y - fh * 0.9, cx + w / 2, y - fh * 0.35);
    ctx.lineTo(cx + w / 2, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y - fh * 0.95); ctx.stroke();
  }

  function drawFlame(x, y, w, len) {
    var g = ctx.createLinearGradient(x, y, x, y + len);
    g.addColorStop(0, 'rgba(255,255,220,0.95)');
    g.addColorStop(0.3, 'rgba(255,190,70,0.9)');
    g.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x - w * 0.6, y + len * 0.5, x, y + len);
    ctx.quadraticCurveTo(x + w * 0.6, y + len * 0.5, x + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }

  /* ---------- 만들기 화면 그리기 ---------- */

  function drawBuild() {
    var f = build.flight;
    if (f) return drawFlight(f);
    // 발사대 화면 — 밤하늘 아래 땅
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b1030');
    sky.addColorStop(1, '#27406e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    drawStars(0.6);
    var groundY = H - Math.max(26, H * 0.07);
    ctx.fillStyle = '#3a4a3a';
    ctx.fillRect(0, groundY, W, H - groundY);

    var cfg = build;
    var a = analyze(cfg);
    var side = Math.min(240, W * 0.42);
    var rocketX = W - side > 260 ? (W - side) / 2 : W * 0.32;
    var availH = groundY - 44, availW = Math.min(W - side - 20, 260);
    var s = Math.min(availH / (stackHeight(cfg, 0) + 0.2), availW / stackWidth(cfg, 0), 120);
    // 발사대 탑
    var topY = groundY - stackHeight(cfg, 0) * s;
    ctx.fillStyle = 'rgba(160,170,190,0.5)';
    var towerX = rocketX - stackWidth(cfg, 0) * s / 2 - 16;
    ctx.fillRect(towerX, topY + s * 0.4, 6, groundY - topY - s * 0.4);
    for (var yy = groundY - 14; yy > topY + s * 0.5; yy -= 16) ctx.fillRect(towerX - 4, yy, 14, 2);
    build.rects = drawStack(cfg, 0, rocketX, groundY, s, { labels: true, sel: build.sel });
    // 고른 단 이름표
    var r = build.rects[build.sel], st = build.stages[build.sel];
    if (r) {
      tag((build.sel + 1) + '단 · ⛽ ' + TANKS[st.t].p + '톤 · 🔥 ' + st.n,
          Math.max(8, rocketX - 70), Math.max(14, topY - 18), { size: 12, color: '#ffd166' });
    }
    drawMeters(a, W - side + 6, 12, side - 18);
    drawGoalIcons(W - side + 6, 12 + 98 + 72, side - 18);
  }

  // 오른쪽 계기 — ⚖️ 무게와 🔥 미는 힘 막대, ⚡ 빠르기 막대 (🛰️ 돌기 · 🌙 달)
  function drawMeters(a, x, y, w) {
    var big = Math.max(a.mass, a.thrust);
    ctx.font = '700 13px "Nanum Gothic", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#fff';
    var bw = w - 4, top = y + 22;
    ctx.fillText('⚖️ 무게 ' + Math.round(a.mass) + '톤', x, y);
    bar(x, y + 18, bw * a.mass / big, '#c3cdf0');
    ctx.fillStyle = '#fff';
    ctx.fillText('🔥 미는 힘 ' + Math.round(a.thrust) + '톤', x, y + 36);
    bar(x, y + 54, bw * a.thrust / big, a.twr > 1 ? '#9be15d' : '#ff6b6b');
    ctx.font = '12px "Nanum Gothic", sans-serif';
    ctx.fillStyle = a.twr > 1 ? '#9be15d' : '#ff8fab';
    ctx.fillText(a.twr > 1 ? '힘이 더 세요 → 떠요' : '무게가 더 커요 → 안 떠요', x, y + 70);

    var gy = y + 98;
    ctx.font = '700 13px "Nanum Gothic", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('⚡ 낼 수 있는 빠르기', x, gy);
    ctx.font = '12px "Nanum Gothic", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('1초에 ' + fmtT(a.dv) + 'km', x, gy + 17);
    var vmax = 14, by = gy + 36;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    roundRect(x, by, bw, 12, 6); ctx.fill();
    ctx.fillStyle = a.dv >= V_MOON ? '#ffd166' : (a.dv >= V_ORBIT ? '#9be15d' : '#7fd8ff');
    roundRect(x, by, Math.max(6, bw * clamp(a.dv / vmax, 0, 1)), 12, 6); ctx.fill();
    [[V_ORBIT, '🛰️'], [V_MOON, '🌙']].forEach(function (m) {
      var mx = x + bw * m[0] / vmax;
      ctx.fillStyle = '#fff';
      ctx.fillRect(mx - 1, by - 3, 2, 18);
      emoji(m[1], mx, by + 28, 16);
    });
  }

  function bar(x, y, w, color) {
    ctx.fillStyle = color;
    roundRect(x, y, Math.max(6, w), 10, 5);
    ctx.fill();
  }

  function drawGoalIcons(x, y, w) {
    var size = 22, step = Math.min(size + 8, w / GOALS.length);
    ctx.font = '700 13px "Nanum Gothic", sans-serif';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('🎯 목표', x, y);
    y += 20;
    GOALS.forEach(function (g, i) {
      var gx = x + i * step + size / 2, gy = y + size / 2;
      ctx.globalAlpha = build.goals[g.id] ? 1 : 0.35;
      emoji(g.icon, gx, gy, size * 0.8);
      ctx.globalAlpha = 1;
      if (build.goals[g.id]) {
        ctx.fillStyle = '#9be15d';
        ctx.font = '800 13px "Nanum Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✓', gx + 9, gy + 11);
      }
    });
  }

  // 높이 → 화면 위치 (로그 눈금: 땅 가까이도, 우주도 한눈에)
  function Yk(h) { return H * 0.26 * Math.log(1 + Math.max(0, h) / 1.5); }

  function drawFlight(f) {
    var h = f.h, k = clamp(h / 100, 0, 1);
    // 하늘색 → 까만 우주
    var top = mix('#5aaef0', '#05060f', Math.min(1, k * 1.4)), bot = mix('#a8dcff', '#0b1030', k);
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, top);
    sky.addColorStop(1, bot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    drawStars(clamp((h - 30) / 70, 0, 1));

    var cy = H * 0.56, cx = W / 2;
    var shake = f.shake ? (Math.random() - 0.5) * f.shake : 0;
    function yOf(alt) { return cy - (Yk(alt) - Yk(h)); }

    // 지구 가장자리 (높이 올라가면)
    var limb = clamp((h - 40) / 120, 0, 1);
    if (limb > 0) {
      var R = W * 1.8, ey = H + R - H * 0.16 * limb;
      ctx.globalAlpha = limb;
      var gl = ctx.createRadialGradient(cx, ey, R * 0.98, cx, ey, R * 1.03);
      gl.addColorStop(0, 'rgba(120,190,255,0.7)');
      gl.addColorStop(1, 'rgba(120,190,255,0)');
      ctx.fillStyle = gl;
      ctx.beginPath(); ctx.arc(cx, ey, R * 1.03, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = '#2a6cc4';
      ctx.beginPath(); ctx.arc(cx, ey, R, 0, TWO_PI); ctx.fill();
      // 땅 무늬가 흐릅니다 — 돌고 있다는 것
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, ey, R, 0, TWO_PI); ctx.clip();
      var shift = ((f.orbitT || 0) * 140 + f.t * 20) % 400;
      ctx.fillStyle = '#4fb36a';
      for (var i = -2; i < W / 200 + 2; i++) {
        ctx.beginPath(); ctx.ellipse(i * 400 - shift + 120, ey - R + 22, 90, 14, 0, 0, TWO_PI); ctx.fill();
        ctx.beginPath(); ctx.ellipse(i * 400 - shift + 300, ey - R + 34, 60, 10, 0, 0, TWO_PI); ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // 높이마다 있는 것
    drawAltThings(f, yOf, k);

    // 땅·발사대
    var gy = yOf(0);
    if (gy < H + 40) {
      ctx.fillStyle = '#3a4a3a';
      ctx.fillRect(0, gy, W, H - gy + 50);
      ctx.fillStyle = '#2a6cc4';
      ctx.fillRect(W * 0.72, gy, W * 0.28, H - gy + 50);
      ctx.fillStyle = 'rgba(160,170,190,0.7)';
      ctx.fillRect(cx - 60, gy - 80, 6, 80);
    }

    // 떨어져 나간 단 — 처음엔 남은 로켓 바로 아래(기울어진 그대로)에서 떨어지기 시작합니다
    var s0 = flightScale(f);
    f.debris.forEach(function (d) {
      var hs = (TANK_H[d.st.t] + ENG_H) * s0;
      if (d.x === null) {
        var below = stackHeight(f.cfg, d.idx + 1) * s0 / 2 + hs / 2;
        d.x = -Math.sin(f.pitch) * below;
        d.y = Math.cos(f.pitch) * below;
        d.rot = f.pitch;
      }
      ctx.save();
      ctx.globalAlpha = clamp(d.life / 1.5, 0, 1);
      ctx.translate(cx + d.x, cy + d.y);
      ctx.rotate(d.rot);
      drawStack({ pay: 'none', stages: [d.st] }, 0, 0, hs / 2, s0, {});
      ctx.restore();
    });

    // 로켓
    var s = flightScale(f);
    var ry = cy, rx = cx + shake;
    if (f.landed) ry = gy - 4;
    var sh = stackHeight(f.cfg, f.stage) * s;
    var moonK = f.moonK || 0;
    if (!(f.landed)) {
      ctx.save();
      var mx = rx + moonK * W * 0.3, my = ry - moonK * H * 0.35;
      ctx.translate(mx, my);
      ctx.rotate(f.pitch - moonK * 0.6);
      var sc = 1 - moonK * 0.6;
      ctx.scale(sc, sc);
      drawStack(f.cfg, f.stage, 0, sh / 2, s, { flame: f.flame });
      ctx.restore();
    } else {
      ctx.globalAlpha = clamp(1 - (f.t - (f.landT || f.t)) / 1, 0, 1);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(rx, gy, 18, 0, TWO_PI); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (f.kind === 'moon' && moonK > 0) {
      var mr = 14 + moonK * 40;
      ctx.fillStyle = '#d9d6cc';
      ctx.beginPath(); ctx.arc(W - mr - 20, mr + 46, mr, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath(); ctx.arc(W - mr - 20 - mr * 0.3, mr + 46 - mr * 0.2, mr * 0.25, 0, TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.arc(W - mr - 20 + mr * 0.35, mr + 46 + mr * 0.3, mr * 0.18, 0, TWO_PI); ctx.fill();
    }

    drawRuler(f, yOf);
    // 왼쪽 위 — 높이와 빠르기
    tag('높이 ' + fmtKm(f.h), 10, 22, { bold: true, size: 15, color: '#ffd166' });
    tag('1초에 ' + fmtT(f.landed ? 0 : Math.abs(f.v)) + 'km', 10, 54, { size: 13 });
    if (f.kind === 'sub' && f.over && f.sim) tag('가장 높이 ' + fmtKm(f.sim.apex), 10, 84, { size: 13, color: '#9be15d' });
  }

  function flightScale(f) {
    var hFull = stackHeight(f.cfg, 0);
    return Math.min(H * 0.34 / hFull, W * 0.3 / stackWidth(f.cfg, 0), 70);
  }

  var CLOUDS = [[0.15, 2], [0.7, 3.2], [0.4, 5], [0.85, 1.5], [0.25, 7]];

  function drawAltThings(f, yOf, k) {
    ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * (1 - k)) + ')';
    CLOUDS.forEach(function (c) {
      var y = yOf(c[1]);
      if (y < -40 || y > H + 40) return;
      var x = c[0] * W;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, TWO_PI); ctx.arc(x + 20, y - 8, 22, 0, TWO_PI); ctx.arc(x + 44, y, 16, 0, TWO_PI);
      ctx.fill();
    });
    var py = yOf(10);
    if (py > -30 && py < H + 30) emoji('✈️', W * 0.78, py, 24);
    var sy = yOf(100);
    if (sy > -10 && sy < H + 10) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();
      ctx.restore();
      ctx.font = '12px "Nanum Gothic", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText('여기부터 우주 (100km)', W - 10, sy - 4);
    }
    var iy = yOf(400);
    if (iy > -20 && iy < H + 20) emoji('🛰️', W * 0.82, iy, 22);
  }

  // 왼쪽 눈금 — 높이 자리
  function drawRuler(f, yOf) {
    var marks = [[1, '1km'], [10, '10km'], [400, '400km'], [2000, '2000km'], [10000, '1만km']];
    ctx.font = '11px "Nanum Gothic", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    marks.forEach(function (m) {
      var y = yOf(m[0]);
      if (y < 100 || y > H - 8) return;
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(0, y, 8, 1.5);
      ctx.fillText(m[1], 11, y - 7);
    });
  }

  function mix(c1, c2, k) {
    var a = hex(c1), b = hex(c2);
    return 'rgb(' + Math.round(lerp(a[0], b[0], k)) + ',' + Math.round(lerp(a[1], b[1], k)) + ',' + Math.round(lerp(a[2], b[2], k)) + ')';
  }
  function hex(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

  /* =====================================================================
   * 어떻게 날까 — 뒤로 뿜으면 앞으로
   * ===================================================================== */

  var why = {
    phase: 'blow',      // blow(직접 불기) → guess(맞히기) → show(보여 주기)
    breaths: 0,
    blowAnim: null,     // { t, dist }
    rounds: [],
    ri: 0,
    stars: 0,
    pick: null,
    anim: 0
  };

  var DIR_WORD = { left: '왼쪽', right: '오른쪽', up: '위', down: '아래', stay: '가만히' };
  var DIR_ARROW = { left: '⬅️', right: '➡️', up: '⬆️', down: '⬇️', stay: '🤚' };
  function opposite(d) { return { left: 'right', right: 'left', up: 'down', down: 'up' }[d]; }

  var SCENES = {
    balloon: { q: '풍선 주둥이를 놓으면, 풍선은 어느 쪽으로 갈까?', axis: 'x',
      why: function (d) { return '바람이 ' + DIR_WORD[d] + '으로 슝 빠져나가니까, 풍선은 ' + DIR_WORD[opposite(d)] + '으로 밀려 가요!'; } },
    skate:   { q: '다니가 스케이트보드 위에서 공을 힘껏 던지면, 다니는 어느 쪽으로 갈까?', axis: 'x',
      why: function (d) { return '공을 ' + DIR_WORD[d] + '으로 밀었더니, 공도 다니를 ' + DIR_WORD[opposite(d)] + '으로 밀었어요!'; } },
    boat:    { q: '배에 단 선풍기가 바람을 불면, 배는 어느 쪽으로 갈까?', axis: 'x',
      why: function (d) { return '선풍기가 바람을 ' + DIR_WORD[d] + '으로 밀어내니까, 배는 ' + DIR_WORD[opposite(d)] + '으로 가요!'; } },
    vballoon: { q: '주둥이가 위를 보는 풍선을 놓으면, 풍선은 어느 쪽으로 갈까?', axis: 'y',
      why: function () { return '바람이 위로 빠져나가니까 풍선은 아래로 가요! 주둥이와 반대쪽이에요.'; } },
    rocket:  { q: '로켓이 불꽃을 아래로 힘껏 뿜으면, 로켓은 어느 쪽으로 갈까?', axis: 'y',
      why: function () { return '뜨거운 가스를 아래로 힘껏 밀어내니까 로켓은 위로 올라가요. 풍선이랑 똑같아요!'; } }
  };

  function startWhy() {
    why.phase = 'blow';
    why.breaths = 0;
    why.blowAnim = null;
    why.stars = 0;
    why.ri = 0;
    var lr = function () { return Math.random() < 0.5 ? 'left' : 'right'; };
    why.rounds = [
      { kind: 'balloon', d: lr() },
      { kind: 'skate', d: lr() },
      { kind: 'boat', d: lr() },
      { kind: 'vballoon', d: 'up' },
      { kind: 'rocket', d: 'down' }
    ];
    el.score.textContent = '🎈';
    el.bar.style.width = '0%';
    el.hint.hidden = true;
    setLabel('🎈 풍선을 불어서 놓아 봐요');
    state.prompt = '풍선을 후 불어서 놓아 봐요. 여러 번 불면 어떻게 될까?';
    setTimeout(function () { speak(state.prompt); }, 300);
    buildCtrlWhy();
  }

  function buildCtrlWhy() {
    el.ctrl.innerHTML = '';
    if (why.phase === 'blow') {
      var flying = why.blowAnim && why.blowAnim.t < why.blowAnim.dur;
      if (!why.blowAnim) {
        addChip('😮‍💨 후~ 불기', 'big-chip', function () {
          if (why.breaths >= 5) { sayShort('더 불면 터져요! 이제 놓아 봐요.'); return; }
          why.breaths += 1;
          if (window.SFX) SFX.pop();
          buildCtrlWhy();
        }, why.breaths >= 5);
        addChip('👐 놓기', 'rocket-go big-chip', function () {
          if (why.breaths === 0) { sayShort('먼저 후~ 불어요.'); return; }
          why.blowAnim = { t: 0, dur: 1.2 + why.breaths * 0.35, dist: why.breaths / 5 };
          if (window.SFX) SFX.twang();
          buildCtrlWhy();
        });
      } else if (!flying) {
        addChip('🔁 다시 불기', '', function () { why.breaths = 0; why.blowAnim = null; buildCtrlWhy(); setLabel('🎈 풍선을 불어서 놓아 봐요'); });
        addChip('맞혀 보기 ▶', 'rocket-go big-chip', function () { why.phase = 'guess'; askWhy(); });
      }
    } else if (why.phase === 'guess') {
      var sc = SCENES[why.rounds[why.ri].kind];
      var opts = sc.axis === 'x' ? ['left', 'right', 'stay'] : ['up', 'down', 'stay'];
      opts.forEach(function (o) {
        addChip(DIR_ARROW[o] + ' ' + DIR_WORD[o], 'big-chip', function () { answerWhy(o); });
      });
    } else if (why.phase === 'show' && why.anim >= 2.4) {
      addChip(why.ri + 1 >= why.rounds.length ? '끝 ▶' : '다음 ▶', 'rocket-go big-chip', function () {
        why.ri += 1;
        if (why.ri >= why.rounds.length) return finishWhy();
        why.phase = 'guess';
        askWhy();
      });
    }
    el.ctrl.hidden = false;
  }

  function askWhy() {
    var r = why.rounds[why.ri], sc = SCENES[r.kind];
    why.pick = null;
    why.anim = 0;
    setLabel('(' + (why.ri + 1) + '/' + why.rounds.length + ') ' + sc.q);
    state.prompt = sc.q;
    speak(sc.q);
    buildCtrlWhy();
  }

  function answerWhy(o) {
    var r = why.rounds[why.ri], ans = opposite(r.d), ok = o === ans;
    why.pick = o;
    why.phase = 'show';
    why.anim = 0;
    if (ok) { why.stars += 1; el.score.textContent = '⭐ ' + why.stars; if (window.SFX) SFX.correct(); }
    else if (window.SFX) SFX.wrong();
    el.bar.style.width = Math.round((why.ri + 1) / why.rounds.length * 100) + '%';
    var text = (ok ? '맞았어요! ' : '자, 봐요! ') + SCENES[r.kind].why(r.d);
    setLabel(text);
    state.prompt = text;
    speak(text);
    buildCtrlWhy();
  }

  function finishWhy() {
    if (!state.playing || state.act !== 'why') return;
    var total = why.rounds.length;
    UI.saveBest(BEST_KEY + '.why', why.stars, total);
    UI.saveBest(BEST_KEY, why.stars, total);
    el.endStars.textContent = UI.starLine(why.stars, total);
    el.endTitle.textContent = why.stars === total ? '로켓 박사!' : '잘했어요!';
    el.endText.textContent = '뒤로 힘껏 뿜으면 앞으로 가요. 로켓도 풍선이랑 똑같아요!';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  function stepWhy(dt) {
    if (why.phase === 'blow' && why.blowAnim) {
      var was = why.blowAnim.t < why.blowAnim.dur;
      why.blowAnim.t += dt;
      if (was && why.blowAnim.t >= why.blowAnim.dur) {
        var n = why.breaths;
        var text = n + '번 불었더니 여기까지 갔어요! ' + (n >= 4 ? '바람을 많이 넣을수록 멀리 가요.' : '더 많이 불면 더 멀리 갈까요?');
        setLabel(text);
        state.prompt = text;
        speak(text);
        buildCtrlWhy();
      }
    }
    if (why.phase === 'show') {
      var before = why.anim;
      why.anim += dt;
      if (before < 2.4 && why.anim >= 2.4) buildCtrlWhy();
    }
  }

  // 그림 — 방 안 (짙은 남색)
  function drawWhy() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1a2350');
    g.addColorStop(1, '#2c3a72');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (why.phase === 'blow') return drawBlow();
    var r = why.rounds[Math.min(why.ri, why.rounds.length - 1)];
    if (!r) return;
    var k = why.phase === 'show' ? ease(clamp(why.anim / 2.2, 0, 1)) : 0;
    var moving = why.phase === 'show' && why.anim < 2.2;
    var dir = opposite(r.d);
    var sgn = (dir === 'right' || dir === 'down') ? 1 : -1;
    var unit = r.kind === 'vballoon' || r.kind === 'rocket' ? H : W;
    var off = sgn * k * unit * 0.3;
    var drawer = { balloon: drawSceneBalloon, skate: drawSceneSkate, boat: drawSceneBoat, vballoon: drawSceneVBalloon, rocket: drawSceneRocket }[r.kind];
    drawer(r, off, moving, k);
    if (why.phase === 'show' && why.anim > 0.3) {
      emoji(DIR_ARROW[dir], W / 2, 26, 26);
    }
  }

  function puffs(x, y, dir, n, spread, color) {
    var dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
    ctx.fillStyle = color || 'rgba(220,240,255,0.7)';
    for (var i = 0; i < n; i++) {
      var p = ((clock * 2.2 + i / n) % 1);
      var px = x + dx * p * spread + (dy ? Math.sin(i * 7.3) * 10 * p : 0);
      var py = y + dy * p * spread + (dx ? Math.sin(i * 5.1) * 10 * p : 0);
      ctx.globalAlpha = 1 - p;
      ctx.beginPath(); ctx.arc(px, py, 4 + p * 8, 0, TWO_PI); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawString(y) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(W - 10, y); ctx.stroke();
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(4, y - 30, 8, 60); ctx.fillRect(W - 12, y - 30, 8, 60);
  }

  // 풍선 — 주둥이가 nozzle 쪽. size 는 반지름
  function balloonAt(x, y, size, nozzle) {
    var ang = { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[nozzle];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = '#ff5d73';
    ctx.beginPath(); ctx.ellipse(0, 0, size * 1.2, size, 0, 0, TWO_PI); ctx.fill();
    ctx.beginPath(); ctx.moveTo(size * 1.15, 0); ctx.lineTo(size * 1.4, -size * 0.18); ctx.lineTo(size * 1.4, size * 0.18); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(-size * 0.4, -size * 0.45, size * 0.3, size * 0.15, -0.4, 0, TWO_PI); ctx.fill();
    ctx.restore();
  }

  function drawBlow() {
    var y = H * 0.5;
    drawString(y);
    var startX = W * 0.18, size = 10 + why.breaths * 7;
    var a = why.blowAnim, x = startX;
    if (a) {
      var k = clamp(a.t / a.dur, 0, 1), e = 1 - Math.pow(1 - k, 2);
      x = startX + e * a.dist * (W * 0.72);
      size = Math.max(8, size * (1 - k * 0.75));
      if (k < 1) puffs(x - size * 1.4, y, 'left', 10, 80);
      // 지난 기록 자리
      ctx.fillStyle = '#ffd166';
      ctx.font = '700 13px "Nanum Gothic", sans-serif';
      ctx.textAlign = 'center';
      if (k >= 1) ctx.fillText(why.breaths + '번 🎈', x, y + 40);
    }
    // 빨대
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - size * 0.6, y - 4, size * 1.2, 5);
    balloonAt(x, y + size + 2, size, 'left');
    emoji('🧒', W * 0.08 + 6, H * 0.78, 40);
  }

  function drawSceneBalloon(r, off, moving) {
    var y = H * 0.45;
    drawString(y);
    var x = W / 2 + off, size = 34 * (moving || why.phase !== 'show' ? 1 : 0.7);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - size * 0.6, y - 4, size * 1.2, 5);
    if (moving) puffs(x + (r.d === 'left' ? -1 : 1) * size * 1.5, y + size + 2, r.d, 12, 90);
    balloonAt(x, y + size + 2, size, r.d);
  }

  function drawSceneSkate(r, off, moving, k) {
    var gy = H * 0.72, x = W / 2 + off;
    ctx.fillStyle = '#556';
    ctx.fillRect(0, gy + 18, W, 4);
    // 보드
    ctx.fillStyle = '#ffb347';
    roundRect(x - 40, gy, 80, 9, 4); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(x - 26, gy + 13, 6, 0, TWO_PI); ctx.arc(x + 26, gy + 13, 6, 0, TWO_PI); ctx.fill();
    emoji('🧒', x, gy - 32, 56);
    // 공
    var dsg = r.d === 'left' ? -1 : 1;
    var bx = x + dsg * 40, by = gy - 40;
    if (why.phase === 'show') { bx = W / 2 + dsg * (40 + k * W * 0.4); by = gy - 40 - Math.sin(k * Math.PI) * 30; }
    emoji('⚽', bx, by, 30);
    if (why.phase !== 'show') {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '700 14px "Nanum Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(r.d === 'left' ? '⬅️ 이쪽으로 던져요' : '이쪽으로 던져요 ➡️', x + dsg * 70, gy - 90);
    }
  }

  function drawSceneBoat(r, off, moving) {
    var wy = H * 0.6, x = W / 2 + off;
    ctx.fillStyle = '#2a6cc4';
    ctx.fillRect(0, wy, W, H - wy);
    // 배
    ctx.fillStyle = '#f2f4f8';
    ctx.beginPath();
    ctx.moveTo(x - 70, wy - 20); ctx.lineTo(x + 70, wy - 20); ctx.lineTo(x + 50, wy + 10); ctx.lineTo(x - 50, wy + 10);
    ctx.closePath(); ctx.fill();
    // 선풍기 — 바람이 나가는 쪽을 봅니다
    var dsg = r.d === 'left' ? -1 : 1;
    var fx = x - dsg * 10, fy = wy - 56;
    ctx.fillStyle = '#556';
    ctx.fillRect(fx - 3, fy, 6, 36);
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(0.35, 1);
    ctx.strokeStyle = '#ccd';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, TWO_PI); ctx.stroke();
    ctx.fillStyle = '#7fd8ff';
    var spin = why.phase === 'show' && moving ? clock * 20 : 0;
    for (var i = 0; i < 3; i++) {
      var aa = spin + i * TWO_PI / 3;
      ctx.beginPath(); ctx.ellipse(Math.cos(aa) * 12, Math.sin(aa) * 12, 12, 6, aa, 0, TWO_PI); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.moveTo(fx + dsg * 4, fy - 4); ctx.lineTo(fx + dsg * 16, fy); ctx.lineTo(fx + dsg * 4, fy + 4); ctx.fill();
    if (moving || why.phase !== 'show') puffs(fx + dsg * 20, fy, r.d, 10, moving ? 110 : 40, 'rgba(200,235,255,0.6)');
  }

  function drawSceneVBalloon(r, off, moving) {
    var x = W / 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x, H - 8); ctx.stroke();
    var y = H * 0.38 + off, size = 34;
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x + size + 4, y - size * 0.6, 5, size * 1.2);
    if (moving) puffs(x, y - size * 1.5, 'up', 12, 80);
    balloonAt(x, y, size, 'up');
  }

  function drawSceneRocket(r, off, moving) {
    var gy = H * 0.85;
    ctx.fillStyle = '#3a4a3a';
    ctx.fillRect(0, gy, W, H - gy);
    var s = Math.min(H * 0.4 / 3.2, 40);
    var cfg = { pay: 'sat', stages: [{ t: 1, n: 2 }] };
    var by = gy + off;
    drawStack(cfg, 0, W / 2, by, s, { flame: moving || why.phase !== 'show' && Math.sin(clock * 8) > 0 });
    if (moving) puffs(W / 2, Math.min(gy, by + 50), 'down', 14, 60, 'rgba(230,230,230,0.6)');
  }

  /* =====================================================================
   * 로켓 속 — 세 단 로켓을 잘라 본 그림
   * ===================================================================== */

  var PARTS = {
    fairing: { name: '덮개', say: '꼭대기 덮개예요. 공기를 뚫고 올라가는 동안 위성을 지켜 주고, 우주에 가면 둘로 쪼개져 떨어져요.' },
    sat:     { name: '위성', say: '로켓이 우주까지 데려다줄 짐이에요. 로켓은 위성을 나르는 트럭이에요.' },
    ox:      { name: '산소 통', say: '불이 타려면 산소가 꼭 있어야 해요. 우주에는 공기가 없어서, 아주아주 차갑게 해서 물처럼 된 산소를 싣고 가요.' },
    fuel:    { name: '연료 통', say: '불에 타는 기름(등유)이 들어 있어요. 산소와 만나야 탈 수 있어요.' },
    engine:  { name: '엔진', say: '연료와 산소를 힘차게 빨아들여 섞고 태워요. 아주 뜨거운 가스가 생겨요.' },
    nozzle:  { name: '노즐', say: '나팔처럼 생긴 입구예요. 뜨거운 가스를 아래로 아주 빠르게 뿜어내요. 그래서 로켓이 위로 올라가요.' },
    s1:      { name: '1단', say: '가장 크고 힘센 단이에요. 땅에서 로켓을 들어 올려요. 연료를 다 쓰면 떨어져 나가요.' },
    s2:      { name: '2단', say: '1단이 떨어지면 불을 켜요. 가벼워진 로켓을 더 높이, 더 빠르게 밀어요.' },
    s3:      { name: '3단', say: '마지막 단이에요. 위성을 딱 알맞은 빠르기까지 밀어 주고 놓아 줘요.' }
  };
  var PART_ORDER = ['fairing', 'sat', 'ox', 'fuel', 'engine', 'nozzle', 's1', 's2', 's3'];

  // 위에서부터 — 길이 단위. ox·fuel 은 통 높이
  var CUT = [
    { id: 's3', w: 1.0, ox: 0.6, fuel: 0.5, n: 1 },
    { id: 's2', w: 1.1, ox: 0.9, fuel: 0.75, n: 1 },
    { id: 's1', w: 1.3, ox: 1.6, fuel: 1.3, n: 4 }
  ];
  var FAIRING_L = 1.7;
  var STAGE_GAP = 0.1, TANK_GAP = 0.1, ENG_L = 0.25, NOZ_L = 0.42;

  var inside = {
    sel: null,
    fire: false,
    split: false,
    sep: 0,           // 0 붙어 있음 → 1 다 나뉨
    seen: loadSeen(),
    hits: []          // { id, x, y, w, h } 로켓 좌표
  };

  function loadSeen() {
    try { var v = JSON.parse(UI.loadValue(SEEN_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }

  function startInside() {
    inside.sel = null;
    inside.fire = false;
    inside.split = false;
    inside.sep = 0;
    el.bar.style.width = Math.round(inside.seen.length / PART_ORDER.length * 100) + '%';
    el.score.textContent = '👀 ' + inside.seen.length + '/' + PART_ORDER.length;
    el.hint.textContent = '👆 로켓을 눌러 봐요';
    el.hint.hidden = false;
    setLabel('🔍 로켓 속을 잘라 봤어요 — 눌러 봐요');
    state.prompt = '로켓 속을 잘라 봤어요. 궁금한 곳을 눌러 봐요.';
    setTimeout(function () { speak(state.prompt); }, 300);
    buildCtrlInside();
  }

  function buildCtrlInside() {
    el.ctrl.innerHTML = '';
    addChip(inside.fire ? '🔥 불 끄기' : '🔥 불 켜기', inside.fire ? 'on' : '', function () {
      inside.fire = !inside.fire;
      if (inside.fire) {
        if (window.SFX) SFX.thud();
        sayShort('연료와 산소가 관을 따라 엔진으로 들어가요. 섞여서 타면 뜨거운 가스가 노즐로 슝!');
      }
      buildCtrlInside();
    });
    addChip(inside.split ? '🔗 다시 붙이기' : '✂️ 단 나누기', inside.split ? 'on' : '', function () {
      inside.split = !inside.split;
      if (inside.split) {
        if (window.SFX) SFX.pop();
        sayShort('로켓은 여러 단을 쌓아 만들어요. 다 쓴 단은 버려서 가벼워져요. 덮개도 우주에서 쪼개져요.');
      }
      buildCtrlInside();
    });
    addChip('🇰🇷 누리호', '', function () {
      if (window.SFX) SFX.tap();
      sayShort('우리나라 로켓 누리호는 단이 셋이에요. 높이는 47미터, 아파트 열여섯 층쯤이고 무게는 200톤이에요. 그 무게의 거의 다가 연료와 산소예요. 2022년에 처음으로 위성을 지구 둘레에 올려놓았어요.');
    });
    el.ctrl.hidden = false;
  }

  // 로켓 좌표(가로 x: 가운데 0, 세로 y: 코끝 0 → 아래) 를 화면으로. 가로 화면이면 눕혀서(코끝이 오른쪽) 그립니다
  function cutFrame() {
    var total = cutLength() + 0.7;   // 0.7 — 노즐 뒤 불꽃 자리
    var maxW = 1.3 + 0.9;   // 덮개가 벌어지는 몫
    var horiz = W > H * 1.15;
    var pad = 24, labelRoom = horiz ? 70 : 0;
    var s;
    if (horiz) s = Math.min((W - pad * 2) / (total + inside.sep * 0.9), (H - pad * 2 - labelRoom) / maxW);
    else s = Math.min((H - pad * 2) / (total + inside.sep * 0.9), (W - pad * 2) / (maxW + 1.4));
    var len = (total + inside.sep * 0.9) * s;
    if (horiz) return { horiz: true, s: s, ox: W / 2 + len / 2, oy: H / 2 - labelRoom / 2 + 6 };
    return { horiz: false, s: s, ox: W / 2, oy: H / 2 - len / 2 };
  }

  function cutLength() {
    var L = FAIRING_L;
    CUT.forEach(function (c) { L += STAGE_GAP + c.ox + TANK_GAP + c.fuel + ENG_L + NOZ_L; });
    return L;
  }

  function toLocal(px, py, fr) {
    if (fr.horiz) return { x: (py - fr.oy) / fr.s, y: (fr.ox - px) / fr.s };
    return { x: (px - fr.ox) / fr.s, y: (py - fr.oy) / fr.s };
  }
  function toScreen(x, y, fr) {
    if (fr.horiz) return { x: fr.ox - y * fr.s, y: fr.oy + x * fr.s };
    return { x: fr.ox + x * fr.s, y: fr.oy + y * fr.s };
  }

  function drawInside() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b1030');
    g.addColorStop(1, '#1b2850');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    drawStars(0.5);

    var fr = cutFrame();
    ctx.save();
    if (fr.horiz) { ctx.translate(fr.ox, fr.oy); ctx.rotate(Math.PI / 2); }
    else ctx.translate(fr.ox, fr.oy);
    ctx.scale(fr.s, fr.s);
    var lw = 1 / fr.s;
    inside.hits = [];
    var sep = inside.sep;

    // 덮개 + 위성
    var fw = CUT[0].w, y = 0;
    var open = sep;
    [-1, 1].forEach(function (side) {
      ctx.save();
      ctx.translate(side * open * 0.45, -open * 0.1);
      ctx.rotate(side * open * 0.25);
      ctx.fillStyle = 'rgba(244,246,251,0.92)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * fw * 0.5, FAIRING_L * 0.12, side * fw / 2, FAIRING_L * 0.55);
      ctx.lineTo(side * fw / 2, FAIRING_L);
      ctx.lineTo(side * fw * 0.42, FAIRING_L);
      ctx.lineTo(side * fw * 0.42, FAIRING_L * 0.58);
      ctx.quadraticCurveTo(side * fw * 0.4, FAIRING_L * 0.2, 0, FAIRING_L * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    inside.hits.push({ id: 'fairing', x: -fw / 2, y: 0, w: fw, h: FAIRING_L * 0.45 });
    // 위성
    var sy = FAIRING_L * 0.45;
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-0.18, sy + 0.2, 0.36, 0.55);
    ctx.fillStyle = '#5ec8ff';
    ctx.fillRect(-0.4, sy + 0.32, 0.2, 0.32);
    ctx.fillRect(0.2, sy + 0.32, 0.2, 0.32);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(0, sy + 0.2); ctx.lineTo(0, sy + 0.05); ctx.stroke();
    inside.hits.push({ id: 'sat', x: -0.42, y: sy, w: 0.84, h: 0.85 });
    y = FAIRING_L + sep * 0.3;

    CUT.forEach(function (c, ci) {
      var top = y + STAGE_GAP, w = c.w, half = w / 2;
      var stageLen = c.ox + TANK_GAP + c.fuel + ENG_L + NOZ_L;
      // 겉껍데기 (잘라 본 모습 — 테두리만 진하게)
      ctx.fillStyle = 'rgba(200,207,220,0.18)';
      ctx.fillRect(-half, top, w, c.ox + TANK_GAP + c.fuel + ENG_L);
      ctx.strokeStyle = '#e6eaf3';
      ctx.lineWidth = 3 * lw;
      ctx.strokeRect(-half, top, w, c.ox + TANK_GAP + c.fuel + ENG_L);
      ctx.fillStyle = STAGE_COLORS[(2 - ci) % 3];
      ctx.fillRect(-half - 0.06, top, 0.06, c.ox + TANK_GAP + c.fuel + ENG_L);
      // 단 사이 통 — 위 단의 노즐을 감싸는 껍데기. 붙어 있을 때만 보이고 나누면 사라집니다
      var ia = clamp(1 - sep * 2.5, 0, 1);
      if (ia > 0) {
        var ext = (ci === 0 ? 0 : NOZ_L) + STAGE_GAP;
        ctx.globalAlpha = ia;
        ctx.fillStyle = 'rgba(200,207,220,0.12)';
        ctx.fillRect(-half, top - ext, w, ext);
        ctx.strokeStyle = '#e6eaf3';
        ctx.lineWidth = 3 * lw;
        ctx.beginPath();
        ctx.moveTo(-half, top - ext); ctx.lineTo(-half, top);
        ctx.moveTo(half, top - ext); ctx.lineTo(half, top);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      // 산소 통
      var oy = top + 0.04;
      tankShape(-half + 0.08, oy, w - 0.16, c.ox - 0.04, '#9fd6ff', '#5ea9e6');
      inside.hits.push({ id: 'ox', x: -half, y: oy, w: w, h: c.ox });
      // 연료 통
      var fy = top + c.ox + TANK_GAP;
      tankShape(-half + 0.08, fy, w - 0.16, c.fuel - 0.04, '#ffcf7a', '#e09a3a');
      inside.hits.push({ id: 'fuel', x: -half, y: fy, w: w, h: c.fuel });
      // 관 — 산소 통에서 연료 통 옆을 지나 엔진으로, 연료 통에서 엔진으로
      var ey = fy + c.fuel;
      ctx.lineWidth = 0.05;
      ctx.strokeStyle = '#5ea9e6';
      ctx.beginPath(); ctx.moveTo(-half + 0.14, oy + c.ox - 0.04); ctx.lineTo(-half + 0.14, ey + 0.12); ctx.lineTo(-0.08, ey + 0.12); ctx.stroke();
      ctx.strokeStyle = '#e09a3a';
      ctx.beginPath(); ctx.moveTo(0.1, fy + c.fuel - 0.04); ctx.lineTo(0.1, ey + 0.12); ctx.stroke();
      if (inside.fire && (c.id === 's1' || sep > 0.5)) {
        flowDots([[-half + 0.14, oy + c.ox - 0.04], [-half + 0.14, ey + 0.12], [-0.08, ey + 0.12]], '#dff2ff');
        flowDots([[0.1, fy + c.fuel - 0.04], [0.1, ey + 0.12]], '#fff1c9');
      }
      // 엔진 몸통
      ctx.fillStyle = '#7a8099';
      var ew = Math.min(w * 0.8, 0.28 * c.n + 0.1);
      ctx.fillRect(-ew / 2, ey + 0.05, ew, ENG_L - 0.05);
      inside.hits.push({ id: 'engine', x: -ew / 2, y: ey, w: ew, h: ENG_L });
      // 노즐
      var ny = ey + ENG_L, nw = Math.min(0.36, (w - 0.05) / c.n);
      for (var k = 0; k < c.n; k++) {
        var nx = -nw * c.n / 2 + nw * (k + 0.5);
        if (inside.fire && (c.id === 's1' || sep > 0.5)) {
          drawFlame(nx, ny + NOZ_L, nw * 0.85, NOZ_L * (2 + Math.random() * 0.8));
        }
        ctx.fillStyle = '#4b5068';
        ctx.beginPath();
        ctx.moveTo(nx - nw * 0.18, ny);
        ctx.lineTo(nx + nw * 0.18, ny);
        ctx.quadraticCurveTo(nx + nw * 0.25, ny + NOZ_L * 0.6, nx + nw * 0.46, ny + NOZ_L);
        ctx.lineTo(nx - nw * 0.46, ny + NOZ_L);
        ctx.quadraticCurveTo(nx - nw * 0.25, ny + NOZ_L * 0.6, nx - nw * 0.18, ny);
        ctx.closePath();
        ctx.fill();
      }
      inside.hits.push({ id: 'nozzle', x: -nw * c.n / 2, y: ny, w: nw * c.n, h: NOZ_L });
      inside.hits.push({ id: c.id, x: -half - 0.5, y: top, w: 0.5, h: stageLen, band: true });
      c._top = top; c._len = stageLen;
      y = top + stageLen + sep * 0.3;
    });

    // 고른 곳 반짝
    if (inside.sel) {
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3 * lw;
      ctx.setLineDash([6 * lw, 4 * lw]);
      inside.hits.forEach(function (hh) {
        if (hh.id !== inside.sel) return;
        if (hh.band) { var cc = cutOf(hh.id); ctx.strokeRect(-cc.w / 2 - 0.08, cc._top - 0.04, cc.w + 0.16, cc._len + 0.08); }
        else ctx.strokeRect(hh.x - 0.03, hh.y - 0.03, hh.w + 0.06, hh.h + 0.06);
      });
      ctx.setLineDash([]);
    }
    ctx.restore();

    // 단 이름표 (글자는 늘 바로 서게 — 돌린 좌표 밖에서)
    CUT.forEach(function (c) {
      var p;
      if (fr.horiz) { p = toScreen(c.w / 2, c._top + c._len / 2, fr); p.y += 22; }
      else { p = toScreen(-c.w / 2, c._top + c._len / 2, fr); p.x -= 38; }
      var seen = inside.seen.indexOf(c.id) >= 0;
      var r = tag(PARTS[c.id].name, p.x, p.y, { align: 'center', size: 13, bold: true, color: inside.sel === c.id ? '#10131f' : '#fff', bg: inside.sel === c.id ? '#ffd166' : (seen ? 'rgba(80,110,60,0.85)' : 'rgba(10,14,32,0.8)') });
      c._tag = r;
    });
    // 고른 곳 이름
    if (inside.sel && !/^s\d$/.test(inside.sel)) {
      tag('👆 ' + PARTS[inside.sel].name, W / 2, 20, { align: 'center', bold: true, size: 15, color: '#ffd166' });
    }
  }

  function cutOf(id) { for (var i = 0; i < CUT.length; i++) if (CUT[i].id === id) return CUT[i]; return null; }

  function tankShape(x, y, w, h, c1, c2) {
    var g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, c2); g.addColorStop(0.4, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g;
    var r = Math.min(w * 0.3, h * 0.3);
    roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function flowDots(pts, color) {
    var segs = [], total = 0;
    for (var i = 1; i < pts.length; i++) {
      var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], d = Math.sqrt(dx * dx + dy * dy);
      segs.push({ a: pts[i - 1], dx: dx, dy: dy, d: d }); total += d;
    }
    ctx.fillStyle = color;
    var n = Math.max(3, Math.round(total * 8));
    for (var j = 0; j < n; j++) {
      var u = ((j / n + clock * 0.6) % 1) * total, sg = 0;
      while (sg < segs.length - 1 && u > segs[sg].d) { u -= segs[sg].d; sg++; }
      var S = segs[sg], k = S.d ? u / S.d : 0;
      ctx.beginPath(); ctx.arc(S.a[0] + S.dx * k, S.a[1] + S.dy * k, 0.03, 0, TWO_PI); ctx.fill();
    }
  }

  function tapInside(px, py) {
    // 단 이름표가 먼저
    for (var c = 0; c < CUT.length; c++) {
      var t = CUT[c]._tag;
      if (t && px >= t.x - 6 && px <= t.x + t.w + 6 && py >= t.y - 8 && py <= t.y + t.h + 8) return pickPart(CUT[c].id);
    }
    var fr = cutFrame(), p = toLocal(px, py, fr), best = null, bestD = 0.25;
    for (var i = inside.hits.length - 1; i >= 0; i--) {
      var hh = inside.hits[i];
      if (hh.band) continue;
      var dx = Math.max(hh.x - p.x, 0, p.x - (hh.x + hh.w)), dy = Math.max(hh.y - p.y, 0, p.y - (hh.y + hh.h));
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d === 0) { best = hh; break; }
      if (d < bestD) { bestD = d; best = hh; }
    }
    if (best) pickPart(best.id);
  }

  function pickPart(id) {
    inside.sel = id;
    if (window.SFX) SFX.tap();
    if (inside.seen.indexOf(id) < 0) {
      inside.seen.push(id);
      UI.saveValue(SEEN_KEY, JSON.stringify(inside.seen));
    }
    el.hint.hidden = true;
    el.score.textContent = '👀 ' + inside.seen.length + '/' + PART_ORDER.length;
    el.bar.style.width = Math.round(inside.seen.length / PART_ORDER.length * 100) + '%';
    var p = PARTS[id];
    setLabel(p.name + ' — ' + p.say);
    state.prompt = p.name + '. ' + p.say;
    speak(state.prompt);
  }

  /* ---------- 누르기 ---------- */

  el.sky.addEventListener('pointerdown', function (e) {
    if (!state.playing) return;
    var r = el.sky.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (state.act === 'inside') return tapInside(x, y);
    if (state.act === 'build' && !build.flight) {
      for (var i = 0; i < build.rects.length; i++) {
        var q = build.rects[i];
        if (q && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) {
          build.sel = i;
          el.hint.hidden = true;
          if (window.SFX) SFX.tap();
          buildCtrlBuild();
          return;
        }
      }
    }
  });

  /* ---------- 움직임·그리기 ---------- */

  var last = 0, clock = 0;

  function frame(t) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
    last = t;
    clock += dt;
    if (state.playing) {
      if (state.act === 'build' && build.flight) {
        var f = build.flight;
        stepFlight(f, dt);
        if (f.landed && !f.landT) f.landT = f.t;
      }
      if (state.act === 'why') stepWhy(dt);
      if (state.act === 'inside') inside.sep += ((inside.split ? 1 : 0) - inside.sep) * Math.min(1, dt * 4);
    }
    if (!W) return;
    if (state.act === 'why' && state.playing) drawWhy();
    else if (state.act === 'inside' && state.playing) drawInside();
    else drawBuild();
  }

  /* ---------- 말 ---------- */

  function sayShort(text) {
    state.prompt = text;
    setLabel(text);
    speak(text);
  }

  function setLabel(text) { el.label.textContent = text; }

  /* ---------- 놀이 진행 ---------- */

  function startGame() {
    state.playing = true;
    el.endOverlay.hidden = true;
    fit();
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    if (state.act === 'why') return startWhy();
    if (state.act === 'inside') return startInside();
    startBuild();
  }

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + (a.id === state.act ? ' on' : '');
      var best = a.id === 'inside' ? null : UI.readBest(BEST_KEY + '.' + a.id);
      var mark = best ? '⭐ ' + best.stars + '/' + best.total : '';
      if (a.id === 'inside' && inside.seen.length) mark = '👀 ' + inside.seen.length + '/' + PART_ORDER.length;
      b.innerHTML = '<span class="mi">' + (a.art ? '<img class="mode-art" src="' + a.art + '" alt="">' : a.icon) + '</span><span class="mn">' + a.name + '</span>' +
                    '<span class="mb">' + mark + '</span>';
      b.addEventListener('click', function () {
        state.act = a.id;
        UI.saveValue(ACT_KEY, a.id);
        Array.prototype.forEach.call(el.modeRow.children, function (x) { x.classList.toggle('on', x === b); });
        el.modeDesc.textContent = a.desc;
      });
      el.modeRow.appendChild(b);
    });
    el.modeDesc.textContent = findAct(state.act).desc;
  }

  el.startBtn.addEventListener('click', function () {
    if (window.TTS) TTS.unlock();
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    startGame();
  });
  el.againBtn.addEventListener('click', function () { startGame(); });
  el.endModes.addEventListener('click', function () {
    if (window.TTS) TTS.cancel();
    el.endOverlay.hidden = true;
    state.playing = false;
    build.flight = null;
    el.ctrl.hidden = true;
    el.hint.hidden = true;
    buildModeRow();
    el.startOverlay.hidden = false;
  });
  el.speakBtn.addEventListener('click', function () { speak(state.prompt); });
  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '로켓을 만들어 쏘아 봐요.'; } });
  });

  var back = Catalog.backHref('rocket.html');
  bindGo(el.backBtn, back);
  bindGo(el.startHome, back);
  bindGo(el.endHome, 'index.html');

  function bindGo(btn, href) {
    btn.addEventListener('click', function () {
      if (window.TTS) TTS.cancel();
      window.location.href = href;
    });
  }

  /* ---------- 소리 ---------- */

  var speakSeq = 0;
  function speak(text, then) {
    var seq = ++speakSeq, called = false;
    function once() {
      if (called) return;
      called = true;
      if (seq !== speakSeq) return;
      el.speakBtn.classList.remove('speaking');
      if (then) then();
    }
    if (!text || !window.TTS || !TTS.supported) { setTimeout(once, 900 + (text || '').length * 110); return; }
    el.speakBtn.classList.add('speaking');
    TTS.speak(text, LANG, { onend: once, wait: !!then });
    setTimeout(once, TTS.holdMs ? TTS.holdMs(text, 1000 + text.length * 200) : 1000 + text.length * 200);
  }

  /* ---------- 시작 ---------- */

  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(el.sky);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  buildModeRow();
  fit();
  setLabel('🔧 로켓 만들기');
  requestAnimationFrame(frame);
})();
