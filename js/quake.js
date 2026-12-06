/* =========================================================================
 * 다니랜드 - 지진과 화산 (quake.html) — 과학 › 🌋 지구
 *
 * 다은이가 '왜 지진이 나? 화산은 왜 터져? 쓰나미는?' 을 물어서 만든 화면입니다 (2026-12-06).
 * 사용자가 과학에 새 묶음 '🌋 지구' 를 만들고 카드 한 장에 놀이를 여럿 넣기로 정했습니다.
 * 세 가지가 모두 '땅 껍질 조각(판)이 아주 천천히 움직여서' 라는 한 이야기라 한 장에 묶었습니다.
 * 뼈대는 다른 과학 화면과 같습니다(.sci-page · 캔버스 한 장 · .sci-ctrl). 글은 짧게, 그림 위주.
 *
 * 놀이 5가지
 *   inside  : 땅속 구경 — 지구를 반으로 자른 그림(껍질·맨틀·바깥 핵·안쪽 핵, 반지름 비율 진짜). 누르면 이름·하는 일.
 *             🔍 껍질 가까이 — 판이 맨틀 위에서 벌어지고 부딪히는 그림
 *   quake   : 지진 만들기 — 👉 꾹 눌러 판을 밀면 힘이 모여 땅이 휘다가, 견디는 힘을 넘으면 한꺼번에 미끄러져 흔들립니다.
 *             🪨 꽉 붙은 땅(오래 모았다가 크게) / 🧈 미끄러운 땅(자주 작게). 미끄러진 만큼 땅에 턱이 쌓입니다
 *   volcano : 화산 — 🔥 꾹 눌러 마그마를 채우면 가스 힘이 모입니다. 🍯 끈적한 마그마는 가스가 못 빠져 쾅 터지고(화산재·돌),
 *             💧 묽은 마그마는 가스가 잘 빠져 용암이 흘러내립니다. 터질 때마다 산이 자랍니다 (끈적 → 뾰족, 묽음 → 넓고 완만)
 *   tsunami : 쓰나미 — 바다 밑 땅이 불쑥 솟아 물이 들어 올려지고, 물결이 바닷가로 갑니다.
 *   quiz    : 퀴즈 열 문제 — 카드의 ⭐ 는 이것만 (다른 놀이는 점수 없음)
 *
 * 진짜인 것
 *   - 땅속 층의 반지름 비율(6371 · 3480 · 1220km). 껍질은 진짜로는 1픽셀도 안 돼서 굵게 그리고 그렇게 말합니다.
 *   - 쓰나미 빠르기 = √(중력 × 바다 깊이) — 깊은 바다 4000m 에서 1시간에 700km(비행기), 얕아지면 느려집니다.
 *     높이는 그린의 법칙(깊이의 -¼ 제곱)으로 커지고, 물결 폭은 빠르기에 비례해 좁아집니다(`stepWave`). 높이는 화면에서 부풀렸습니다.
 *   - 끈적한/묽은 마그마의 터지는 모습과 산 모양(성층 화산 / 방패 화산)의 짝.
 * 진짜가 아닌 것
 *   - 시간은 크게 줄였습니다 (판은 1년에 손톱만큼, 쓰나미는 바다를 건너는 데 몇 시간).
 *   - 지진의 '모인 힘' 과 화산의 '가스 힘' 막대는 숫자가 아니라 그림입니다. 바다 깊이 그림도 눌러 담았습니다.
 *
 * 기록 키: daniland.best.quake.quiz · daniland.best.quake(카드의 ⭐), 마지막 놀이는 daniland.quakeAct.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var BEST_KEY = 'daniland.best.quake';
  var ACT_KEY = 'daniland.quakeAct';
  var TWO_PI = Math.PI * 2;
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var PRAISE = ['지구 박사!', '최고예요!', '척척박사!'];

  var ACTS = [
    { id: 'inside',  name: '땅속 구경',   icon: '🌍', desc: '지구를 반으로 잘라 봐요 — 누르면 이름과 하는 일' },
    { id: 'quake',   name: '지진 만들기', icon: '🫨', desc: '땅 조각을 꾹 밀어 봐요 — 언제 미끄러질까?' },
    { id: 'volcano', name: '화산',       icon: '🌋', desc: '마그마를 채워 화산을 터뜨려 봐요 — 끈적한 것과 묽은 것' },
    { id: 'tsunami', name: '쓰나미',     icon: '🌊', desc: '바다 밑에서 지진이 나면 바닷물은 어떻게 될까?' },
    { id: 'quiz',    name: '퀴즈',       icon: '❓', desc: '열 문제 — 맞히면 ⭐' }
  ];

  // 퀴즈 — 첫 보기가 정답 (보일 때는 섞습니다)
  var QUIZ = [
    { e: '🧩', q: '땅 껍질은 커다란 조각 여러 개로 나뉘어 있어요. 이 조각을 뭐라고 할까요?', a: ['🧩 판', '🥚 알', '🍕 피자'],
      why: '땅 껍질 조각을 판이라고 해요. 판은 맨틀 위에 얹혀 아주 천천히 움직여요.' },
    { e: '💅', q: '판은 1년에 얼마나 움직일까요?', a: ['💅 손톱이 자라는 만큼', '🚗 자동차만큼 빨리', '🛑 전혀 안 움직여요'],
      why: '판은 1년에 손톱이 자라는 만큼, 몇 센티미터씩 아주 천천히 움직여요.' },
    { e: '🫨', q: '지진은 왜 날까요?', a: ['🧩 밀리던 판이 갑자기 미끄러져서', '🐋 고래가 땅을 쳐서', '⛈️ 천둥이 쳐서'],
      why: '판끼리 꽉 붙어 밀리다가, 견디지 못하고 한꺼번에 미끄러지면 땅이 흔들려요.' },
    { e: '🗾', q: '우리나라보다 일본에 지진이 훨씬 많은 까닭은?', a: ['🧩 판과 판이 만나는 곳에 있어서', '🌧️ 비가 많이 와서', '🍣 바다가 짜서'],
      why: '일본은 판 여러 개가 만나 부딪히는 곳 위에 있어요. 우리나라는 판의 가운데 쪽이라 큰 지진이 드물어요.' },
    { e: '🪑', q: '집 안에서 땅이 흔들리면 먼저 어떻게 할까요?', a: ['🪑 튼튼한 탁자 밑에 들어가 머리를 지켜요', '🛗 엘리베이터를 타요', '🪟 창문 옆에 서요'],
      why: '흔들릴 때는 탁자 밑에서 머리를 지켜요. 흔들림이 멈추면 계단으로 넓은 곳에 나가요.' },
    { e: '🌋', q: '땅속의 녹은 돌이 땅 위로 흘러나오면 뭐라고 부를까요?', a: ['🔥 용암', '🧊 빙하', '🌊 파도'],
      why: '땅속에 있을 때는 마그마, 땅 위로 나오면 용암이라고 불러요.' },
    { e: '🌡️', q: '용암은 얼마나 뜨거울까요?', a: ['🔥 1000도쯤', '♨️ 100도쯤 (끓는 물)', '☀️ 40도쯤 (더운 여름)'],
      why: '용암은 1000도쯤으로, 끓는 물보다 열 배나 뜨거워요.' },
    { e: '🌫️', q: '화산이 쾅 터질 때 하늘로 솟는 회색 구름은 무엇일까요?', a: ['🪨 아주 잘게 부서진 돌 (화산재)', '☁️ 비구름', '🍭 솜사탕'],
      why: '화산재는 돌이 아주 잘게 부서진 가루예요. 멀리까지 날아가 쌓여요.' },
    { e: '🍯', q: '쾅 하고 크게 터지는 화산의 마그마는 어떨까요?', a: ['🍯 끈적끈적해요', '💧 물처럼 묽어요', '🧊 꽁꽁 얼었어요'],
      why: '끈적한 마그마는 가스가 못 빠져나가서 힘이 모였다가 한꺼번에 쾅 터져요.' },
    { e: '🏝️', q: '제주도는 어떻게 생겼을까요?', a: ['🌋 화산에서 나온 용암이 쌓여서', '🏗️ 사람이 흙을 날라서', '🐢 큰 거북이 등이라서'],
      why: '제주도는 화산이 터져 나온 용암이 쌓여 생긴 섬이에요. 한라산도 화산이에요.' },
    { e: '🌍', q: '지구의 한가운데에는 무엇이 있을까요?', a: ['🔥 아주 뜨거운 쇠 공', '🧊 커다란 얼음', '💧 바다'],
      why: '한가운데는 해의 겉만큼 뜨거운 쇠 공이에요. 너무 세게 눌려서 녹지 못하고 딱딱해요.' },
    { e: '🌊', q: '쓰나미는 무엇 때문에 생길까요?', a: ['🫨 바다 밑 지진', '🌬️ 센 바람', '🐟 물고기 떼'],
      why: '바다 밑 땅이 지진으로 불쑥 움직이면 그 위 바닷물이 통째로 들어 올려져 쓰나미가 돼요.' },
    { e: '🚢', q: '넓은 바다 한가운데서 쓰나미는 어떻게 보일까요?', a: ['〰️ 낮아서 배에서도 잘 몰라요', '🏢 건물만큼 높아요', '🫧 거품만 생겨요'],
      why: '깊은 바다에서는 아주 낮고 넓어서 배도 잘 몰라요. 대신 비행기만큼 빨라요!' },
    { e: '🏖️', q: '쓰나미가 바닷가에 가까워지면 어떻게 될까요?', a: ['⬆️ 느려지면서 높아져요', '⬇️ 빨라지면서 낮아져요', '➖ 그대로예요'],
      why: '바다가 얕아지면 물결이 느려지고, 뒤의 물이 따라와 쌓이면서 높아져요.' },
    { e: '📢', q: '쓰나미 경보가 울리면 어떻게 할까요?', a: ['⛰️ 얼른 높은 곳으로 가요', '🏖️ 바닷가에 구경 가요', '🏊 바다에 들어가요'],
      why: '쓰나미 경보가 울리면 바닷가에서 멀리, 높은 곳으로 얼른 올라가요.' }
  ];
  var QUIZ_ROUNDS = 10;

  // 땅속 — 바깥에서 안으로. r 은 지구 반지름에 대한 몫
  var LAYERS = [
    { id: 'crust', name: '땅 껍질', r: 1, c1: '#8fbf6a', c2: '#6f9a4e',
      say: '우리가 사는 땅이에요. 지구에 비하면 사과 껍질처럼 아주 얇아요. 바다 밑은 7킬로미터, 땅 밑은 35킬로미터쯤이에요. 커다란 조각 여러 개로 갈라져 있는데, 이 조각을 판이라고 해요.' },
    { id: 'mantle', name: '맨틀', r: (6371 - 35) / 6371, c1: '#ffb36b', c2: '#e0703a',
      say: '뜨거운 돌이에요. 딱딱하지만 엿처럼 아주아주 천천히 흘러요. 그 위에 판이 얹혀서 같이 움직여요.' },
    { id: 'outer', name: '바깥 핵', r: 3480 / 6371, c1: '#ffd65c', c2: '#f29a2e',
      say: '녹아서 출렁이는 쇠예요. 이 쇠가 움직여서 지구가 커다란 자석이 돼요. 그래서 나침반이 북쪽을 가리켜요.' },
    { id: 'inner', name: '안쪽 핵', r: 1220 / 6371, c1: '#fff6c9', c2: '#ffd24a',
      say: '지구의 한가운데예요. 해의 겉만큼, 5000도 넘게 뜨거워요. 그런데 너무 세게 눌려서 녹지 못하고 딱딱한 쇠 공이에요.' }
  ];
  var DEPTHS = [[35, '35km'], [2900, '2900km'], [5150, '5100km'], [6371, '6400km · 한가운데']];

  // 가까이 본 껍질 — 누르는 곳
  var ZOOM_PARTS = {
    plate:  { name: '판', say: '땅 껍질 조각이에요. 맨틀 위에 떠서 1년에 손톱이 자라는 만큼 움직여요.' },
    mantle: { name: '맨틀', say: '뜨거운 맨틀이 아주 천천히 빙글빙글 돌아요. 그 위의 판이 같이 끌려가요.' },
    apart:  { name: '벌어지는 곳', say: '판과 판이 서로 멀어지는 곳이에요. 틈으로 마그마가 올라와 새 땅이 생겨요.' },
    meet:   { name: '부딪히는 곳', say: '판과 판이 부딪혀서 한쪽이 아래로 파고들어요. 여기서 지진이 많이 나고, 화산도 생겨요.' }
  };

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

  var state = {
    act: UI.loadValue(ACT_KEY) || 'inside',
    playing: false,
    deck: [], round: 0, stars: 0, locked: false,
    prompt: ''
  };
  if (!findAct(state.act)) state.act = 'inside';

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }

  /* ---------- 캔버스 ---------- */

  var W = 0, H = 0, dpr = 1;
  var pageEl = document.querySelector('.sci-page');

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
  }

  function emoji(ch, x, y, size) {
    ctx.font = Math.round(size) + 'px ' + EMOJI_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, x, y);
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

  // 글씨 이름표 (흰 바탕)
  function tag(text, x, y, opt) {
    opt = opt || {};
    var size = opt.size || 13;
    ctx.font = (opt.bold === false ? '' : '700 ') + size + 'px "Nanum Gothic", sans-serif';
    var w = ctx.measureText(text).width + 14, h = size + 10;
    var bx = opt.align === 'right' ? x - w : (opt.align === 'left' ? x : x - w / 2);
    bx = clamp(bx, 4, Math.max(4, W - w - 4));
    ctx.fillStyle = opt.bg || 'rgba(255,255,255,0.9)';
    roundRect(bx, y - h / 2, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = opt.color || '#3a2f3a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 7, y + 1);
    return { x: bx, y: y - h / 2, w: w, h: h };
  }

  // 막대 (모인 힘 · 가스 힘)
  function meter(x, y, w, k, label, color, mark) {
    tag(label, x, y, { align: 'left', size: 12 });
    var by = y + 14, bh = 12;
    ctx.fillStyle = 'rgba(60,50,60,0.15)';
    roundRect(x, by, w, bh, 6); ctx.fill();
    ctx.fillStyle = color;
    roundRect(x, by, Math.max(bh, w * clamp(k, 0, 1)), bh, 6); ctx.fill();
    if (mark != null) {
      ctx.fillStyle = '#3a2f3a';
      ctx.fillRect(x + w * mark - 1, by - 3, 2, bh + 6);
    }
  }

  /* =====================================================================
   * 🌍 땅속 구경
   * ===================================================================== */

  var inside = { sel: null, zoom: false, zt: 0, hits: [] };

  function startInside() {
    inside.sel = null;
    inside.zoom = false;
    el.score.textContent = '🌍';
    hideSay();
    setLabel('🌍 지구를 반으로 잘랐어요 — 눌러 봐요');
    state.prompt = '지구를 반으로 잘라 봤어요. 궁금한 곳을 눌러 봐요.';
    setTimeout(function () { speak(state.prompt); }, 300);
    ctrlInside();
  }

  function ctrlInside() {
    buildCtrl([
      { text: inside.zoom ? '🌍 지구 전체' : '🔍 껍질 가까이', on: inside.zoom, fn: function () {
        inside.zoom = !inside.zoom;
        inside.sel = null;
        if (window.SFX) SFX.tap();
        ctrlInside();
        if (inside.zoom) say('땅 껍질을 가까이 봐요. 껍질은 여러 조각(판)으로 갈라져서 움직여요. 눌러 봐요.');
        else say('지구를 반으로 잘라 봤어요. 궁금한 곳을 눌러 봐요.');
      } }
    ]);
  }

  function earthGeom() {
    var R = Math.min(W * 0.36, H * 0.42);
    var cx = W > H * 1.1 ? W * 0.42 : W / 2;
    return { cx: cx, cy: H * 0.52, R: R };
  }

  function drawInside() {
    ctx.fillStyle = '#eef7ff';
    ctx.fillRect(0, 0, W, H);
    if (inside.zoom) return drawZoom();
    var g = earthGeom(), cx = g.cx, cy = g.cy, R = g.R;
    // 껍질 — 진짜로는 1픽셀도 안 돼서 굵게
    var crustPx = Math.max(5, R * 0.03);
    for (var i = 0; i < LAYERS.length; i++) {
      var L = LAYERS[i], r = i === 0 ? R : (i === 1 ? R - crustPx : R * L.r);
      var grad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      grad.addColorStop(0, L.c1);
      grad.addColorStop(1, L.c2);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TWO_PI); ctx.fill();
      if (inside.sel === L.id) {
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(cx, cy, r - 1.5, 0, TWO_PI); ctx.stroke();
        ctx.restore();
      }
    }
    // 맨틀 속 흐름 (아주 천천히 도는 화살)
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (var k = 0; k < 6; k++) {
      var a0 = k * TWO_PI / 6 + clock * 0.05, rm = R * 0.78;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a0) * rm, cy + Math.sin(a0) * rm, R * 0.12, 0, Math.PI * 1.4); ctx.stroke();
    }
    // 위에 우리 집 — 크기 비교
    emoji('🏠', cx, cy - R - 10, 18);
    // 깊이 자 — 꼭대기에서 가운데로
    ctx.strokeStyle = 'rgba(58,47,58,0.6)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy); ctx.stroke();
    ctx.setLineDash([]);
    var right = cx + R + 8 < W - 90;
    DEPTHS.forEach(function (d, j) {
      var y = cy - R + R * d[0] / 6371;
      if (j === 0) y = cy - R + crustPx;
      ctx.fillStyle = '#3a2f3a';
      ctx.fillRect(cx - 4, y - 1, 8, 2);
      if (right) {
        ctx.strokeStyle = 'rgba(58,47,58,0.35)';
        ctx.beginPath(); ctx.moveTo(cx + 4, y); ctx.lineTo(cx + R + 12, y); ctx.stroke();
        tag(d[1], cx + R + 14, y, { align: 'left', size: 11, bold: false });
      } else {
        tag(d[1], cx + 8, y + (j === 0 ? 10 : 0), { align: 'left', size: 11, bold: false });
      }
    });
    // 이름표
    if (inside.sel) {
      var L2 = layerById(inside.sel);
      tag('👆 ' + L2.name, W / 2, 18, { size: 15 });
    } else {
      tag('진짜 껍질은 이보다 훨씬 얇아요', W / 2, H - 16, { size: 11, bold: false });
    }
  }

  function layerById(id) { for (var i = 0; i < LAYERS.length; i++) if (LAYERS[i].id === id) return LAYERS[i]; return null; }

  function tapInside(x, y) {
    if (inside.zoom) return tapZoom(x, y);
    var g = earthGeom(), d = Math.sqrt(Math.pow(x - g.cx, 2) + Math.pow(y - g.cy, 2));
    if (d > g.R + 16) return;
    var crustPx = Math.max(5, g.R * 0.03);
    var id;
    // 껍질은 얇아서 바깥 16px 까지 껍질로 칩니다
    if (d >= g.R - crustPx - 6) id = 'crust';
    else if (d >= g.R * LAYERS[2].r) id = 'mantle';
    else if (d >= g.R * LAYERS[3].r) id = 'outer';
    else id = 'inner';
    inside.sel = id;
    if (window.SFX) SFX.tap();
    var L = layerById(id);
    say(L.name + ' — ' + L.say);
  }

  // 가까이 본 껍질: 왼쪽에서 벌어지고(바다 밑 산맥), 오른쪽에서 부딪혀 파고듭니다
  function zoomGeom() {
    return { top: H * 0.3, plateH: Math.max(18, H * 0.08), apartX: W * 0.3, meetX: W * 0.72 };
  }

  function drawZoom() {
    var z = zoomGeom(), top = z.top, ph = z.plateH;
    // 하늘·바다
    ctx.fillStyle = '#cfe8ff';
    ctx.fillRect(0, 0, W, top);
    ctx.fillStyle = '#5aa7e0';
    ctx.fillRect(0, top - ph * 0.6, z.meetX, ph * 0.6);
    // 맨틀
    var mg = ctx.createLinearGradient(0, top, 0, H);
    mg.addColorStop(0, '#ffb36b');
    mg.addColorStop(1, '#e0703a');
    ctx.fillStyle = mg;
    ctx.fillRect(0, top, W, H - top);
    // 맨틀 흐름 — 벌어지는 곳 아래에서 올라와 양쪽으로
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    [[z.apartX - W * 0.15, -1], [z.apartX + W * 0.2, 1]].forEach(function (c) {
      var r = Math.min(W * 0.14, (H - top) * 0.32), mx = c[0], my = top + ph + r + 10;
      ctx.beginPath(); ctx.ellipse(mx, my, r * 1.1, r, 0, 0, TWO_PI); ctx.stroke();
      // 도는 화살 머리
      var a = (clock * 0.6 * c[1]) % TWO_PI;
      var px = mx + Math.cos(a) * r * 1.1, py = my + Math.sin(a) * r;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(px, py, 4, 0, TWO_PI); ctx.fill();
    });
    // 판 셋: [0, apartX] 왼쪽으로, [apartX, meetX] 오른쪽으로(바다 판, 오른쪽 끝에서 파고듦), [meetX, W] 대륙 판
    var drift = (clock * 12) % 40;
    // 바다 판 (오른쪽으로)
    ctx.fillStyle = '#6b5a4a';
    ctx.beginPath();
    ctx.moveTo(z.apartX + 3, top);
    ctx.lineTo(z.meetX, top);
    ctx.quadraticCurveTo(z.meetX + W * 0.08, top + ph, z.meetX + W * 0.12, top + ph * 4);
    ctx.lineTo(z.meetX + W * 0.12 - ph * 0.9, top + ph * 4.2);
    ctx.quadraticCurveTo(z.meetX + W * 0.04 - ph * 0.5, top + ph * 1.6, z.meetX - ph * 0.6, top + ph);
    ctx.lineTo(z.apartX + 3, top + ph);
    ctx.closePath();
    ctx.fill();
    // 왼쪽 바다 판 (왼쪽으로)
    ctx.fillRect(0, top, z.apartX - 3, ph);
    // 대륙 판
    ctx.fillStyle = '#8a7055';
    ctx.beginPath();
    ctx.moveTo(z.meetX + 4, top - ph * 0.6);
    ctx.lineTo(W, top - ph * 0.6);
    ctx.lineTo(W, top + ph * 1.4);
    ctx.lineTo(z.meetX + W * 0.06, top + ph * 1.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7cbf5a';
    ctx.fillRect(z.meetX + 4, top - ph * 0.6 - 5, W - z.meetX, 6);
    // 판 위 무늬가 흐릅니다 — 움직임
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (var x1 = z.apartX - 10 - drift; x1 > 4; x1 -= 40) ctx.fillRect(x1, top + ph * 0.42, 10, 3);
    for (var x2 = z.apartX + 10 + drift; x2 < z.meetX - 10; x2 += 40) ctx.fillRect(x2, top + ph * 0.42, 10, 3);
    // 벌어지는 틈의 마그마
    ctx.fillStyle = '#ff6a2a';
    ctx.fillRect(z.apartX - 3, top - 2, 6, ph + 4);
    // 부딪히는 곳 위의 화산
    var vx = z.meetX + W * 0.11, vy = top - ph * 0.6 - 4;
    ctx.fillStyle = '#7a5a45';
    ctx.beginPath(); ctx.moveTo(vx - 34, vy + 2); ctx.lineTo(vx - 6, vy - 34); ctx.lineTo(vx + 6, vy - 34); ctx.lineTo(vx + 34, vy + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,120,120,0.5)';
    ctx.beginPath(); ctx.arc(vx + 4 + Math.sin(clock) * 2, vy - 44, 8, 0, TWO_PI); ctx.arc(vx + 12, vy - 54, 10, 0, TWO_PI); ctx.fill();
    // 지진 반짝
    var flick = (Math.sin(clock * 3) > 0.6);
    if (flick) emoji('💥', z.meetX + W * 0.05, top + ph * 1.3, 20);

    // 화살 · 이름표
    emoji('⬅️', z.apartX - W * 0.13, top + ph * 0.5, 18);
    emoji('➡️', z.apartX + W * 0.13, top + ph * 0.5, 18);
    tag('벌어지는 곳', z.apartX, top - ph - 14, { size: 12 });
    tag('부딪히는 곳', z.meetX, top + ph * 2.4 + 16, { size: 12 });
    tag('판', z.apartX + (z.meetX - z.apartX) * 0.55, top + ph * 0.5, { size: 12 });
    tag('맨틀', W * 0.2, H - 20, { size: 12 });
    inside.hits = [
      { id: 'apart', x: z.apartX - 40, y: top - ph - 30, w: 80, h: ph * 2 + 30 },
      { id: 'meet', x: z.meetX - 40, y: top - ph, w: W * 0.2, h: ph * 4 },
      { id: 'plate', x: 0, y: top - 6, w: W, h: ph + 12 },
      { id: 'mantle', x: 0, y: top + ph, w: W, h: H - top - ph }
    ];
    if (inside.sel) tag('👆 ' + ZOOM_PARTS[inside.sel].name, W / 2, 18, { size: 15 });
  }

  function tapZoom(x, y) {
    for (var i = 0; i < inside.hits.length; i++) {
      var h = inside.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        inside.sel = h.id;
        if (window.SFX) SFX.tap();
        var p = ZOOM_PARTS[h.id];
        say(p.name + ' — ' + p.say);
        return;
      }
    }
  }

  /* =====================================================================
   * 🫨 지진 만들기 — 꽉 붙은 판을 밀면 휘다가 한꺼번에 미끄러집니다
   * ===================================================================== */

  var quake = {
    s: 0,            // 모인 힘 (0~1)
    limit: 0.9,      // 이만큼 모이면 미끄러짐
    sticky: true,    // 🪨 꽉 붙은 땅 / 🧈 미끄러운 땅
    push: false,
    off: 0,          // 미끄러져 쌓인 턱 (px)
    shake: 0, shakeT: 0, Q: 0,
    rings: [],
    count: 0,
    told: {}
  };

  function newLimit() { quake.limit = quake.sticky ? 0.85 + Math.random() * 0.15 : 0.18 + Math.random() * 0.14; }

  function startQuake() {
    quake.s = 0; quake.off = 0; quake.shake = 0; quake.rings = []; quake.count = 0; quake.told = {}; quake.push = false;
    newLimit();
    el.score.textContent = '🫨';
    hideSay();
    setLabel('👉 꾹 눌러서 땅 조각을 밀어 봐요');
    state.prompt = '땅 조각 두 개가 꽉 붙어 있어요. 밀기 단추를 꾹 눌러서 왼쪽 조각을 밀어 봐요. 언제 미끄러질까?';
    setTimeout(function () { speak(state.prompt); }, 300);
    ctrlQuake();
  }

  function ctrlQuake() {
    buildCtrl([
      { text: '👉 꾹 밀기', big: true, go: true, hold: function (on) { quake.push = on; } },
      { text: '🪨 꽉 붙은 땅', on: quake.sticky, fn: function () { setSticky(true); } },
      { text: '🧈 미끄러운 땅', on: !quake.sticky, fn: function () { setSticky(false); } },
      { text: '🔁 처음으로', fn: function () { quake.s = 0; quake.off = 0; quake.rings = []; newLimit(); if (window.SFX) SFX.tap(); } }
    ]);
  }

  function setSticky(v) {
    quake.sticky = v;
    newLimit();
    if (quake.s >= quake.limit) quake.s = quake.limit * 0.9;
    if (window.SFX) SFX.tap();
    ctrlQuake();
    say(v ? '꽉 붙은 땅이에요. 잘 안 미끄러지고 힘을 오래 모아요.' : '미끄러운 땅이에요. 조금만 밀어도 금방 미끄러져요.');
  }

  function quakeGeom() {
    var top = H * 0.42;
    return { top: top, fx: W * 0.52, fx2: W * 0.4, bottom: H, focusY: top + (H - top) * 0.62 };
  }
  function faultXAt(g, y) { return lerp(g.fx, g.fx2, (y - g.top) / (g.bottom - g.top)); }

  function stepQuake(dt) {
    if (quake.push && quake.shake <= 0) {
      quake.s = Math.min(1, quake.s + dt * 0.22);
      if (quake.s > 0.45 && !quake.told.bend) { quake.told.bend = true; say('꽉 붙어서 안 미끄러지고 힘이 모여요. 땅이 휘는 게 보여요?'); }
      if (quake.s >= quake.limit) slip();
    }
    if (quake.shake > 0) quake.shake = Math.max(0, quake.shake - dt);
    quake.rings.forEach(function (r) { r.r += dt * Math.max(W, H) * 0.55; });
    quake.rings = quake.rings.filter(function (r) { return r.r < Math.max(W, H) * 1.4; });
  }

  function slip() {
    var Q = quake.s;
    quake.Q = Q;
    quake.shakeT = 0.8 + Q * 3;
    quake.shake = quake.shakeT;
    quake.off = Math.min(H * 0.12, quake.off + Q * H * 0.03);
    quake.s = 0;
    quake.count += 1;
    newLimit();
    var g = quakeGeom();
    for (var i = 0; i < 1 + Math.round(Q * 3); i++) quake.rings.push({ x: faultXAt(g, g.focusY), y: g.focusY, r: -i * 40 });
    if (window.SFX) { if (Q > 0.6) SFX.thud(); else SFX.pop(); }
    var text = Q > 0.6
      ? '우르르 쾅! 오래 꽉 붙어 있다가 한꺼번에 미끄러져서 크게 흔들렸어요.'
      : '살짝 흔들! 힘이 조금 모였을 때 미끄러져서 작은 지진이에요.';
    if (quake.count === 1) text += ' 미끄러진 곳(진원)에서 흔들림이 동그랗게 퍼져요.';
    else if (quake.count === 3) text += ' 미끄러질 때마다 땅에 턱이 생겨 쌓여요.';
    showSay(Q > 0.6 ? '🫨 큰 지진!' : '🫨 작은 지진');
    say(text);
  }

  var HOUSES = [[0.12, '🏠'], [0.27, '🌳'], [0.36, '🏫'], [0.66, '🏡'], [0.8, '🌳'], [0.92, '🏢']];

  function drawQuake() {
    var g = quakeGeom(), top = g.top;
    var shakeK = quake.shakeT ? quake.shake / quake.shakeT : 0;
    var amp = quake.shake > 0 ? quake.Q * 7 * shakeK : 0;
    ctx.save();
    if (amp) ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp * 0.5);
    ctx.fillStyle = '#d9efff';
    ctx.fillRect(-10, -10, W + 20, top + 10);
    // 땅 — 층 무늬로 휘는 것이 보이게
    var bendPx = quake.s * H * 0.07;
    function leftLift(x) {   // 왼쪽 판이 휘어 오른 높이 (단층 가까이에서 가장 큼)
      var k = clamp(x / g.fx, 0, 1);
      return quake.off + bendPx * Math.pow(k, 2.2);
    }
    var layersCol = ['#a7845f', '#8f6f4f', '#a7845f', '#8f6f4f', '#a7845f'];
    // 두 판 사이 틈이 하늘색으로 비치지 않게 땅속 바탕을 먼저
    ctx.fillStyle = '#5a4230';
    ctx.beginPath(); ctx.moveTo(g.fx - 6, top - leftLift(g.fx)); ctx.lineTo(g.fx + 6, top); ctx.lineTo(g.fx2 + 6, H); ctx.lineTo(g.fx2 - 6, H); ctx.closePath(); ctx.fill();
    var bands = 5, bh = (H - top) / bands;
    // 왼쪽 판
    for (var b = 0; b < bands; b++) {
      ctx.fillStyle = layersCol[b];
      ctx.beginPath();
      for (var x = 0; x <= W; x += 8) {
        var y0 = top + b * bh, fx = faultXAt(g, y0);
        if (x > fx) { ctx.lineTo(fx, y0 - leftLift(fx) * (1 - b / bands)); break; }
        var yy = y0 - leftLift(x) * (1 - b / bands);
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      var y1 = top + (b + 1) * bh, fx1 = faultXAt(g, y1);
      ctx.lineTo(fx1, y1 - leftLift(fx1) * (1 - (b + 1) / bands));
      for (var x3 = fx1; x3 >= 0; x3 -= 8) ctx.lineTo(x3, y1 - leftLift(x3) * (1 - (b + 1) / bands));
      ctx.lineTo(0, y1 - leftLift(0) * (1 - (b + 1) / bands));
      ctx.closePath();
      ctx.fill();
    }
    // 오른쪽 판
    for (var b2 = 0; b2 < bands; b2++) {
      ctx.fillStyle = layersCol[(b2 + 1) % 2 === 0 ? 0 : 1];
      var ya = top + b2 * bh, yb = ya + bh;
      ctx.beginPath();
      ctx.moveTo(faultXAt(g, ya), ya); ctx.lineTo(W, ya); ctx.lineTo(W, yb); ctx.lineTo(faultXAt(g, yb), yb);
      ctx.closePath(); ctx.fill();
    }
    // 풀 (위 겉)
    ctx.strokeStyle = '#6fbf4a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (var xg = 0; xg <= g.fx; xg += 8) { var yg = top - leftLift(xg); if (xg === 0) ctx.moveTo(xg, yg); else ctx.lineTo(xg, yg); }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(g.fx, top); ctx.lineTo(W, top); ctx.stroke();
    // 단층 줄
    ctx.strokeStyle = 'rgba(60,30,20,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(g.fx, top - leftLift(g.fx)); ctx.lineTo(g.fx2, H); ctx.stroke();

    // 흔들림이 퍼지는 동그라미 (땅속에서만)
    ctx.save();
    ctx.beginPath(); ctx.rect(0, top - quake.off - 4, W, H); ctx.clip();
    quake.rings.forEach(function (r) {
      if (r.r <= 0) return;
      ctx.strokeStyle = 'rgba(255,255,255,' + clamp(0.8 - r.r / (Math.max(W, H) * 1.4), 0, 0.8) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TWO_PI); ctx.stroke();
    });
    ctx.restore();

    // 집·나무 — 진앙에서 가까울수록 크게 흔들림
    var epiX = faultXAt(g, g.focusY);
    HOUSES.forEach(function (h, i) {
      var x = h[0] * W, base = x < g.fx ? top - leftLift(x) : top;
      var near = Math.exp(-Math.abs(x - epiX) / (W * 0.5));
      var rot = quake.shake > 0 ? Math.sin(clock * 28 + i) * 0.18 * quake.Q * near * shakeK : 0;
      var sz = Math.min(40, W * 0.08);
      ctx.save();
      ctx.translate(x, base);
      ctx.rotate(rot);
      emoji(h[1], 0, -sz * 0.45, sz);
      ctx.restore();
    });

    // 진원·진앙 (한 번 흔들린 뒤)
    if (quake.count > 0) {
      var fxp = faultXAt(g, g.focusY);
      emoji('⭐', fxp, g.focusY, 18);
      tag('진원 — 미끄러진 곳', fxp + 14, g.focusY + 20, { align: 'left', size: 11 });
    }
    // 미는 손 화살
    var pushX = 18 + (quake.push ? Math.sin(clock * 12) * 3 : 0);
    emoji('👉', pushX + 14, top + (H - top) * 0.45, 30);
    ctx.restore();

    meter(10, 18, Math.min(150, W * 0.36), quake.s, '💪 모인 힘', quake.s > 0.6 ? '#ff6b6b' : '#ffb347', null);
  }

  /* =====================================================================
   * 🌋 화산 — 끈적한 마그마는 쾅, 묽은 마그마는 주르륵
   * ===================================================================== */

  var vol = {
    p: 0, sticky: true, fill: false,
    erupt: null,         // { kind, t, dur }
    ch: 0, cw: 0,        // 산 높이·반 폭 (px)
    parts: [], flows: [], ash: 0,
    count: 0, told: {}
  };

  function volLimit() { return vol.sticky ? 1 : 0.5; }

  function startVolcano() {
    vol.p = 0; vol.erupt = null; vol.parts = []; vol.flows = []; vol.ash = 0; vol.count = 0; vol.told = {}; vol.fill = false;
    vol.ch = H * 0.16; vol.cw = W * 0.16;
    el.score.textContent = '🌋';
    hideSay();
    setLabel('🔥 꾹 눌러서 마그마를 채워 봐요');
    state.prompt = '땅속 깊은 곳에 돌이 녹은 마그마가 있어요. 마그마 속에는 가스가 들어 있어요. 꾹 눌러서 마그마를 채워 봐요.';
    setTimeout(function () { speak(state.prompt); }, 300);
    ctrlVolcano();
  }

  function ctrlVolcano() {
    buildCtrl([
      { text: '🔥 꾹 채우기', big: true, go: true, hold: function (on) { vol.fill = on; } },
      { text: '🍯 끈적한 마그마', on: vol.sticky, fn: function () { setMagma(true); } },
      { text: '💧 묽은 마그마', on: !vol.sticky, fn: function () { setMagma(false); } },
      { text: '🔁 처음 산으로', fn: function () { vol.ch = H * 0.16; vol.cw = W * 0.16; vol.ash = 0; vol.flows = []; vol.p = 0; vol.count = 0; if (window.SFX) SFX.tap(); } }
    ]);
  }

  function setMagma(v) {
    if (vol.erupt) return;
    vol.sticky = v;
    vol.p = Math.min(vol.p, volLimit() * 0.9);
    if (window.SFX) SFX.tap();
    ctrlVolcano();
    say(v ? '끈적한 마그마예요. 꿀처럼 끈적해서 가스가 잘 못 빠져나가요.' : '묽은 마그마예요. 물처럼 잘 흘러서 가스가 쉽게 빠져나가요.');
  }

  function volGeom() {
    var ground = H * 0.6;
    return { ground: ground, cx: W * 0.5, chamberY: ground + (H - ground) * 0.68, chamberW: Math.min(W * 0.32, 220), chamberH: (H - ground) * 0.2 };
  }

  function stepVolcano(dt) {
    var g = volGeom();
    if (vol.fill && !vol.erupt) {
      vol.p = Math.min(volLimit(), vol.p + dt * (vol.sticky ? 0.25 : 0.2));
      if (vol.sticky && vol.p > 0.55 && !vol.told.press) { vol.told.press = true; say('끈적해서 가스가 못 빠져나가요. 힘이 꽉꽉 모여요…'); }
      if (vol.p >= volLimit()) startErupt(g);
    }
    // 묽은 마그마는 채우는 동안 꼭대기에서 가스가 뽀글뽀글 빠집니다
    if (!vol.sticky && vol.fill && !vol.erupt && vol.p > 0.25 && Math.random() < dt * 6) {
      vol.parts.push({ kind: 'gas', x: g.cx + (Math.random() - 0.5) * 8, y: g.ground - vol.ch, vx: (Math.random() - 0.5) * 10, vy: -30, life: 1.5, r: 5 });
    }
    var e = vol.erupt;
    if (e) {
      e.t += dt;
      var cx = g.cx, cy = g.ground - vol.ch;
      if (e.kind === 'boom') {
        if (e.t < 1.2) for (var i = 0; i < 6; i++) vol.parts.push({ kind: 'ash', x: cx + (Math.random() - 0.5) * 20, y: cy, vx: (Math.random() - 0.5) * 50, vy: -(120 + Math.random() * 160), life: 4 + Math.random() * 2, r: 8 + Math.random() * 10 });
        if (e.t < 0.6 && Math.random() < 0.7) vol.parts.push({ kind: 'rock', x: cx, y: cy, vx: (Math.random() - 0.5) * 260, vy: -(160 + Math.random() * 200), life: 3, r: 3 + Math.random() * 3 });
        vol.ash = Math.min(1, vol.ash + dt * 0.12);
        // 산이 뾰족하게 자람
        vol.ch += dt * H * 0.03; vol.cw += dt * W * 0.006;
      } else {
        if (e.t < 3.5) for (var j = 0; j < 3; j++) vol.parts.push({ kind: 'lava', x: cx + (Math.random() - 0.5) * 8, y: cy, vx: (Math.random() - 0.5) * 70, vy: -(80 + Math.random() * 90), life: 1.6, r: 3 + Math.random() * 3 });
        vol.flows.forEach(function (f) { f.len = Math.min(1.25, f.len + dt * 0.28); f.age += dt; });
        // 산이 넓게 자람
        vol.cw += dt * W * 0.022; vol.ch += dt * H * 0.004;
      }
      vol.p = Math.max(0, vol.p - dt * 0.4);
      if (e.t >= e.dur) endErupt();
    }
    vol.flows.forEach(function (f) { if (!vol.erupt || vol.erupt.kind !== 'flow') f.age += dt; });
    vol.flows = vol.flows.filter(function (f) { return f.age < 12; });
    vol.ch = Math.min(vol.ch, g.ground - 40);
    vol.cw = Math.min(vol.cw, W * 0.48);
    vol.parts.forEach(function (p) {
      p.life -= dt;
      if (p.kind === 'ash') { p.vy += 25 * dt; p.vx += (p.y < H * 0.15 ? 30 : 0) * dt; p.r += dt * 6; }
      else if (p.kind === 'gas') { p.r += dt * 6; }
      else p.vy += 300 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind !== 'ash' && p.kind !== 'gas' && p.y > g.ground) p.life = 0;
    });
    vol.parts = vol.parts.filter(function (p) { return p.life > 0; });
  }

  function startErupt(g) {
    var kind = vol.sticky ? 'boom' : 'flow';
    vol.erupt = { kind: kind, t: 0, dur: kind === 'boom' ? 6 : 6 };
    vol.count += 1;
    if (kind === 'flow') vol.flows.push({ side: -1, len: 0, age: 0 }, { side: 1, len: 0, age: 0 });
    if (window.SFX) { if (kind === 'boom') SFX.thud(); else SFX.splash(); }
    showSay(kind === 'boom' ? '💥 쾅!' : '🔥 주르륵!');
    say(kind === 'boom'
      ? '쾅! 모여 있던 가스가 한꺼번에 터졌어요. 하늘 높이 화산재가 솟아요. 화산재는 아주 잘게 부서진 돌이에요.'
      : '주르륵! 묽은 마그마는 가스가 쉽게 빠져서 쾅 터지지 않고 용암이 흘러내려요. 땅 위로 나온 마그마를 용암이라고 해요.');
  }

  function endErupt() {
    var kind = vol.erupt.kind;
    vol.erupt = null;
    vol.told.press = false;
    var shape = vol.ch / vol.cw;
    var text = kind === 'boom' ? '화산재와 돌이 쌓여서 산이 높아졌어요.' : '용암이 식어서 까만 돌이 됐어요. 산이 넓어졌어요.';
    if (vol.count >= 3) {
      if (shape > 0.85) text += ' 끈적한 마그마가 쌓이면 뾰족한 화산이 돼요.';
      else if (shape < 0.5) text += ' 묽은 용암이 쌓이면 넓고 완만한 화산이 돼요. 하와이 화산이 이래요.';
    }
    say(text);
  }

  function drawVolcano() {
    var g = volGeom(), cx = g.cx, ground = g.ground;
    // 하늘 — 화산재가 쌓이면 흐려짐
    var sky = ctx.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, mixC('#bfe3ff', '#9a9a9a', vol.ash * 0.6));
    sky.addColorStop(1, mixC('#e8f6ff', '#c4c4c4', vol.ash * 0.6));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, ground);
    // 땅속
    ctx.fillStyle = '#9b7b5c';
    ctx.fillRect(0, ground, W, H - ground);
    ctx.fillStyle = '#8a6b4e';
    for (var b = 1; b < 4; b++) ctx.fillRect(0, ground + (H - ground) * b / 4, W, 3);
    // 마그마 방
    var heat = 0.5 + 0.5 * Math.sin(clock * 3);
    ctx.fillStyle = vol.sticky ? '#e8572a' : '#ff8a2a';
    ctx.beginPath(); ctx.ellipse(cx, g.chamberY, g.chamberW / 2, g.chamberH / 2 + 4, 0, 0, TWO_PI); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,120,' + (0.25 + 0.2 * heat) + ')';
    ctx.beginPath(); ctx.ellipse(cx, g.chamberY, g.chamberW / 3, g.chamberH / 3, 0, 0, TWO_PI); ctx.fill();
    // 통로 — 마그마가 차오른 만큼
    var topY = ground - vol.ch, tube = 8;
    ctx.fillStyle = '#6b513d';
    ctx.fillRect(cx - tube / 2 - 2, topY, tube + 4, g.chamberY - topY);
    var level = vol.erupt ? 1 : clamp(vol.p / volLimit(), 0, 1);
    var ly = lerp(g.chamberY, topY, level);
    ctx.fillStyle = vol.sticky ? '#e8572a' : '#ff8a2a';
    ctx.fillRect(cx - tube / 2, ly, tube, g.chamberY - ly);
    // 가스 방울 — 힘이 모일수록 많고 큼
    var nb = Math.round(4 + vol.p * 14);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (var i = 0; i < nb; i++) {
      var bx = cx + Math.sin(i * 12.9) * g.chamberW * 0.35, by = g.chamberY + Math.cos(i * 7.7) * g.chamberH * 0.25;
      var br = 2 + vol.p * 4 * (0.5 + 0.5 * Math.sin(i + clock * 2));
      if (vol.sticky) { by -= 0; } else { by -= ((clock * 20 + i * 9) % (g.chamberH)); }
      ctx.beginPath(); ctx.arc(bx, by, br, 0, TWO_PI); ctx.fill();
    }
    // 산
    var cw = vol.cw, ch = vol.ch;
    var mg = ctx.createLinearGradient(0, topY, 0, ground);
    mg.addColorStop(0, '#8b6a52');
    mg.addColorStop(1, '#6f8f4f');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(cx - cw, ground);
    ctx.quadraticCurveTo(cx - cw * 0.35, ground - ch * 0.55, cx - 12, topY);
    ctx.lineTo(cx - 6, topY + 6);
    ctx.lineTo(cx + 6, topY + 6);
    ctx.lineTo(cx + 12, topY);
    ctx.quadraticCurveTo(cx + cw * 0.35, ground - ch * 0.55, cx + cw, ground);
    ctx.closePath();
    ctx.fill();
    // 통로를 산 안에도 보이게 (잘라 본 모습)
    ctx.fillStyle = '#6b513d';
    ctx.fillRect(cx - tube / 2 - 2, topY + 6, tube + 4, ground - topY - 6);
    if (ly < ground) {
      ctx.fillStyle = vol.sticky ? '#e8572a' : '#ff8a2a';
      ctx.fillRect(cx - tube / 2, Math.max(ly, topY + 6), tube, ground - Math.max(ly, topY + 6));
    }
    // 화산재 쌓인 땅
    if (vol.ash > 0.02) {
      ctx.fillStyle = 'rgba(120,120,120,' + (vol.ash * 0.6) + ')';
      ctx.fillRect(0, ground - 4, W, 5);
    }
    // 용암 흐름 — 산 비탈을 따라 내려가다 식어 까매집니다
    vol.flows.forEach(function (f) {
      var cool = clamp((f.age - 4) / 5, 0, 1);
      ctx.strokeStyle = mixC('#ff7a1a', '#3a2c28', cool);
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + f.side * 10, topY + 2);
      var n = 20;
      for (var k = 1; k <= n; k++) {
        var u = k / n * f.len;
        var px, py;
        if (u <= 1) {
          // 산 바깥선을 따라 (2차 곡선)
          var t = u;
          var x0 = cx + f.side * 12, y0 = topY, x1 = cx + f.side * cw * 0.35, y1 = ground - ch * 0.55, x2 = cx + f.side * cw, y2 = ground;
          px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2;
          py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2 - 3;
        } else {
          px = cx + f.side * (cw + (u - 1) * W * 0.3);
          py = ground - 3;
        }
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.lineCap = 'butt';
    });
    // 날리는 것들
    vol.parts.forEach(function (p) {
      if (p.kind === 'ash') ctx.fillStyle = 'rgba(110,110,110,' + clamp(p.life / 3, 0, 0.75) + ')';
      else if (p.kind === 'gas') ctx.fillStyle = 'rgba(255,255,255,' + clamp(p.life / 1.5, 0, 0.7) + ')';
      else if (p.kind === 'rock') ctx.fillStyle = '#3a2c28';
      else ctx.fillStyle = '#ff9a2a';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TWO_PI); ctx.fill();
    });
    // 이름표
    tag('마그마', cx + g.chamberW / 2 + 6, g.chamberY, { align: 'left', size: 12 });
    if (vol.count === 0) tag('화산', cx + cw * 0.45, ground - ch * 0.45, { align: 'left', size: 12 });
    meter(10, 18, Math.min(150, W * 0.36), vol.p / 1, '💨 가스 힘', vol.p > 0.6 ? '#ff6b6b' : '#ffb347', volLimit());
  }

  function mixC(c1, c2, k) {
    var a = hex(c1), b = hex(c2);
    return 'rgb(' + Math.round(lerp(a[0], b[0], k)) + ',' + Math.round(lerp(a[1], b[1], k)) + ',' + Math.round(lerp(a[2], b[2], k)) + ')';
  }
  function hex(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

  /* =====================================================================
   * 🌊 쓰나미 — 빠르기 √(g·깊이), 높이 ∝ 깊이^-¼
   * ===================================================================== */

  var DEEP = 4000;   // m

  var tsu = { phase: 'ready', wave: null, t: 0, lift: 0, runup: 0, people: 0, told: {}, queue: [], speaking: false };

  function startTsunami() {
    tsu.phase = 'ready'; tsu.wave = null; tsu.t = 0; tsu.lift = 0; tsu.runup = 0; tsu.people = 0; tsu.told = {}; tsu.queue = []; tsu.speaking = false;
    el.score.textContent = '🌊';
    hideSay();
    setLabel('🫨 바다 밑에서 지진이 나면?');
    state.prompt = '넓은 바다 밑에서 지진이 나면 바닷물은 어떻게 될까요? 단추를 눌러 봐요.';
    setTimeout(function () { speak(state.prompt); }, 300);
    ctrlTsunami();
  }

  function ctrlTsunami() {
    if (tsu.phase === 'ready') buildCtrl([{ text: '🫨 바다 밑 지진', big: true, go: true, fn: quakeSea }]);
    else if (tsu.phase === 'done') buildCtrl([{ text: '🔁 다시 해 보기', big: true, go: true, fn: function () { startTsunami(); } }]);
    else buildCtrl([]);
  }

  function tsuGeom() {
    var sea = H * 0.34, shore = W * 0.8, shelf = W * 0.52;
    return { sea: sea, shore: shore, shelf: shelf, floorMax: H * 0.92 - sea, srcX: W * 0.14 };
  }
  function depthAt(g, x) {     // m
    if (x <= g.shelf) return DEEP;
    if (x >= g.shore) return 0;
    var k = (x - g.shelf) / (g.shore - g.shelf);
    return DEEP * Math.pow(1 - ease(k), 2.2);
  }
  function floorY(g, x) { return g.sea + Math.sqrt(depthAt(g, x) / DEEP) * g.floorMax; }
  function landLift(g, x) { return x <= g.shore ? 0 : Math.min(1, (x - g.shore) / (W * 0.17)) * H * 0.2; }  // 바닷가에서 언덕까지 오르는 높이(px)

  function quakeSea() {
    var g = tsuGeom();
    tsu.phase = 'go';
    tsu.t = 0;
    tsu.wave = { x: g.srcX, A0: Math.max(6, H * 0.024), back: g.srcX };
    tsu.lift = 1;
    if (window.SFX) SFX.thud();
    ctrlTsunami();
    showSay('🫨 바다 밑 지진!');
    tell('바다 밑 땅이 갑자기 불쑥 솟았어요! 그 위의 바닷물이 통째로 들어 올려졌어요.');
    tell('📢 쓰나미 경보! 바닷가 사람들은 높은 곳으로 올라가요.');
  }

  // 말이 끊기지 않게 줄을 세워 차례로 읽습니다
  function tell(text) { tsu.queue.push(text); pump(); }
  function pump() {
    if (tsu.speaking || !tsu.queue.length) return;
    var t = tsu.queue.shift();
    tsu.speaking = true;
    setLabel(t);
    state.prompt = t;
    speak(t, function () { tsu.speaking = false; pump(); });
  }

  function stepTsunami(dt) {
    var g = tsuGeom(), w = tsu.wave;
    if (tsu.phase === 'go') {
      tsu.t += dt;
      if (tsu.t > 1.2) tsu.people = Math.min(1, tsu.people + dt / 3);
      if (w.x < g.shore - 2) {
        var d = Math.max(60, depthAt(g, w.x));
        var k = (W * 0.38) / (6 * Math.sqrt(9.8 * DEEP));   // 깊은 바다를 6초쯤에 건너게 (말할 틈)
        w.x += Math.sqrt(9.8 * d) * k * dt;
        w.back -= Math.sqrt(9.8 * DEEP) * k * dt;
        var real = depthAt(g, w.x);
        if (!tsu.told.deep && w.x > g.srcX + W * 0.12) { tsu.told.deep = true; tell('넓은 바다에서는 물결이 낮아서 배도 잘 몰라요. 그런데 1시간에 700킬로미터, 비행기만큼 빨라요!'); }
        if (!tsu.told.shallow && real < 600) { tsu.told.shallow = true; tell('바닷가에 가까워지면 바다가 얕아져서 느려지고, 물결이 점점 높아져요!'); }
      } else {
        tsu.runup = Math.min(1, tsu.runup + dt / 2.2);
        if (!tsu.told.land) { tsu.told.land = true; if (window.SFX) SFX.splash(); tell('바닷물이 땅 위로 밀려 들어와요! 그래서 쓰나미 경보가 울리면 얼른 높은 곳으로 가요.'); }
        if (tsu.runup >= 1) { tsu.phase = 'back'; tsu.t = 0; }
      }
    } else if (tsu.phase === 'back') {
      tsu.t += dt;
      tsu.runup = Math.max(0, 1 - tsu.t / 3);
      if (tsu.runup <= 0) { tsu.phase = 'done'; ctrlTsunami(); }
    }
    tsu.lift = Math.max(0, tsu.lift - dt * 0.6);
  }

  // 물결 높이(px, 화면용으로 부풀림)·폭 — 그린의 법칙
  function waveAt(g, x) {
    var w = tsu.wave;
    if (!w || tsu.phase !== 'go') return 0;
    var d = Math.max(60, depthAt(g, Math.min(w.x, g.shore - 2)));
    var A = w.A0 * Math.pow(DEEP / d, 0.25);
    var sig = W * 0.07 * Math.sqrt(d / DEEP) + W * 0.012;
    var main = A * Math.exp(-Math.pow((x - w.x) / sig, 2));
    var back = w.A0 * Math.exp(-Math.pow((x - w.back) / (W * 0.08), 2));
    return main + (w.back > -W * 0.2 ? back : 0);
  }

  function drawTsunami() {
    var g = tsuGeom();
    ctx.fillStyle = '#dff1ff';
    ctx.fillRect(0, 0, W, H);
    // 땅(바닷가 → 언덕) — 속은 바다 밑 땅과 같은 흙, 겉만 모래
    ctx.fillStyle = '#8a7055';
    ctx.beginPath();
    ctx.moveTo(g.shore - W * 0.02, g.sea + 6);
    for (var x = g.shore - W * 0.02; x <= W; x += 6) ctx.lineTo(x, g.sea - landLift(g, x));
    ctx.lineTo(W, H); ctx.lineTo(g.shore - W * 0.02, H); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8d29a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (var xs = g.shore - W * 0.01; xs <= W; xs += 6) { var ys = g.sea - landLift(g, xs) + 4; if (xs === g.shore - W * 0.01) ctx.moveTo(xs, ys); else ctx.lineTo(xs, ys); }
    ctx.stroke();
    ctx.fillStyle = '#7cbf5a';
    ctx.beginPath();
    for (var x1 = g.shore + W * 0.05; x1 <= W; x1 += 6) { var y1 = g.sea - landLift(g, x1); if (x1 === g.shore + W * 0.05) ctx.moveTo(x1, y1); else ctx.lineTo(x1, y1); }
    ctx.lineTo(W, g.sea - landLift(g, W) + 8);
    ctx.lineTo(g.shore + W * 0.05, g.sea - landLift(g, g.shore + W * 0.05) + 8);
    ctx.closePath(); ctx.fill();

    // 바다 — 겉을 따라 물결
    var surf = function (xx) { return g.sea - waveAt(g, xx); };
    ctx.fillStyle = '#4a9ad8';
    ctx.beginPath();
    ctx.moveTo(0, surf(0));
    for (var x2 = 0; x2 <= g.shore; x2 += 4) ctx.lineTo(x2, surf(x2));
    // 땅 위로 밀려 오른 물
    var runX = g.shore + tsu.runup * W * 0.11;
    if (tsu.runup > 0) {
      var h = tsu.wave ? tsu.wave.A0 * Math.pow(DEEP / 60, 0.25) * 1.4 : 0;
      for (var x3 = g.shore; x3 <= runX; x3 += 4) ctx.lineTo(x3, Math.min(g.sea - landLift(g, x3), g.sea - h * tsu.runup * (1 - (x3 - g.shore) / (W * 0.2))) - 2);
      ctx.lineTo(runX, g.sea - landLift(g, runX));
    }
    for (var x4 = Math.max(runX, g.shore); x4 >= 0; x4 -= 4) ctx.lineTo(x4, floorY(g, x4));
    ctx.closePath();
    ctx.fill();
    // 바다 밑 땅
    ctx.fillStyle = '#8a7055';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (var x5 = 0; x5 <= g.shore; x5 += 4) {
      var fy = floorY(g, x5);
      if (Math.abs(x5 - g.srcX) < W * 0.06) fy -= tsu.lift * 14 + (tsu.wave ? 6 : 0) * clamp(1 - Math.abs(x5 - g.srcX) / (W * 0.06), 0, 1);
      ctx.lineTo(x5, fy);
    }
    ctx.lineTo(g.shore, H);
    ctx.closePath();
    ctx.fill();
    if (tsu.wave) emoji('💥', g.srcX, floorY(g, g.srcX) - 4, 18 * (0.6 + tsu.lift));

    // 배 — 깊은 바다에선 살짝만 들썩
    var shipX = W * 0.34;
    emoji('🚢', shipX, surf(shipX) - 12, 26);
    // 바닷가 집과 사람
    var houseX = g.shore + W * 0.06;
    emoji('🏠', houseX, g.sea - landLift(g, houseX) - 14, 26);
    var px0 = g.shore + W * 0.03, px1 = W * 0.95;
    [0, 1].forEach(function (i) {
      var px = lerp(px0 + i * 14, px1 - i * 16, ease(tsu.people));
      emoji(i ? '🧒' : '👩', px, g.sea - landLift(g, px) - 12, 20);
    });
    emoji('⛰️', W * 0.95, g.sea - landLift(g, W) - 34, 22);

    // 빠르기 꼬리표
    if (tsu.wave && tsu.phase === 'go') {
      var wx = Math.min(tsu.wave.x, g.shore - 2), realD = Math.max(10, depthAt(g, wx));
      var kmh = Math.round(Math.sqrt(9.8 * realD) * 3.6 / 10) * 10;
      var icon = kmh >= 400 ? '✈️' : (kmh >= 120 ? '🚄' : '🚗');
      tag(icon + ' 1시간에 ' + kmh + 'km', wx, g.sea - waveAt(g, wx) - 26, { size: 12 });
    }
    tag('깊은 바다 4000m', W * 0.2, H - 16, { size: 11, bold: false });
    tag('바닷가', g.shore, H - 16, { size: 11, bold: false });
  }

  /* =====================================================================
   * ❓ 퀴즈
   * ===================================================================== */

  var quiz = { item: null, firstTry: true };

  function startQuiz() {
    state.deck = UI.shuffle(QUIZ.slice()).slice(0, QUIZ_ROUNDS);
    state.round = 0;
    state.stars = 0;
    el.score.textContent = '⭐ 0';
    nextQuiz();
  }

  function nextQuiz() {
    if (state.round >= state.deck.length) return finishQuiz();
    state.locked = false;
    quiz.item = state.deck[state.round];
    quiz.firstTry = true;
    hideSay();
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    var right = quiz.item.a[0];
    buildCtrl(UI.shuffle(quiz.item.a.slice()).map(function (t) {
      return { text: t, big: true, fn: function (b) { pickQuiz(t === right, t, b); } };
    }));
    setLabel(quiz.item.q + ' (' + (state.round + 1) + '/' + state.deck.length + ')');
    state.prompt = quiz.item.q;
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  // 틀리면 그 보기만 흐리게 두고 다시 고르게 합니다 (별은 첫 번에 맞혔을 때만)
  function pickQuiz(ok, text, btn) {
    if (state.locked) return;
    if (window.TTS) TTS.cancel();
    if (!ok) {
      quiz.firstTry = false;
      btn.disabled = true;
      if (window.SFX) SFX.wrong();
      showSay('다시 골라 봐요');
      return;
    }
    state.locked = true;
    btn.classList.add('picked');
    Array.prototype.forEach.call(el.ctrl.children, function (b) { b.disabled = (b !== btn); });
    if (quiz.firstTry) { state.stars += 1; UI.confettiAt(el.stage); }
    if (window.SFX) SFX.correct();
    el.score.textContent = '⭐ ' + state.stars;
    state.round += 1;
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    showSay('⭕ ' + text);
    var t = (quiz.firstTry ? '맞았어요! ' : '') + quiz.item.why;
    setLabel(t);
    state.prompt = t;
    speak(t, function () { setTimeout(nextQuiz, 900); });
  }

  function finishQuiz() {
    if (!state.playing || state.act !== 'quiz') return;
    state.playing = false;
    var total = state.deck.length;
    el.bar.style.width = '100%';
    UI.saveBest(BEST_KEY + '.quiz', state.stars, total);
    UI.saveBest(BEST_KEY, state.stars, total);
    el.endStars.textContent = UI.starLine(state.stars, total);
    el.endTitle.textContent = state.stars === total ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '잘했어요!';
    el.endText.textContent = total + '개 중에 ' + state.stars + '개를 맞혔어요!';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  function drawQuiz() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fff4ec');
    bg.addColorStop(1, '#ffe6d6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (!quiz.item) return;
    var size = Math.min(H * 0.55, W * 0.4);
    emoji(quiz.item.e, W / 2, H * 0.55 + Math.sin(clock * 2) * size * 0.03, size);
  }

  /* ---------- 누르기 ---------- */

  el.stage.addEventListener('pointerdown', function (e) {
    if (!state.playing || state.act !== 'inside') return;
    var r = el.stage.getBoundingClientRect();
    tapInside(e.clientX - r.left, e.clientY - r.top);
  });

  /* ---------- 그리기 · 흐름 ---------- */

  var clock = 0, last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    if (state.playing) {
      if (state.act === 'quake') stepQuake(dt);
      else if (state.act === 'volcano') stepVolcano(dt);
      else if (state.act === 'tsunami') stepTsunami(dt);
    }
    if (!W) return;
    if (state.act === 'inside') drawInside();
    else if (state.act === 'quake') drawQuake();
    else if (state.act === 'volcano') { if (!vol.cw) { vol.ch = H * 0.16; vol.cw = W * 0.16; } drawVolcano(); }
    else if (state.act === 'tsunami') drawTsunami();
    else drawQuiz();
  }

  // 단추 — fn(누르기) 또는 hold(꾹 누르는 동안 true)
  function buildCtrl(list) {
    el.ctrl.innerHTML = '';
    list.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'chip' + (o.big ? ' big' : '') + (o.go ? ' go' : '') + (o.on ? ' on' : '');
      b.textContent = o.text;
      if (o.off) b.disabled = true;
      if (o.hold) {
        b.classList.add('hold');
        var on = function (e) { if (e) e.preventDefault(); b.classList.add('pressing'); o.hold(true); };
        var off = function () { b.classList.remove('pressing'); o.hold(false); };
        b.addEventListener('pointerdown', on);
        b.addEventListener('pointerup', off);
        b.addEventListener('pointerleave', off);
        b.addEventListener('pointercancel', off);
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      } else {
        b.addEventListener('click', function () { o.fn(b); });
      }
      el.ctrl.appendChild(b);
    });
    setTimeout(fit, 0);
  }

  function showSay(text) { el.say.textContent = text; el.say.hidden = false; clearTimeout(showSay.t); showSay.t = setTimeout(hideSay, 2500); }
  function hideSay() { el.say.hidden = true; }
  function setLabel(text) { el.label.textContent = text; }
  function say(text) { state.prompt = text; setLabel(text); speak(text); }

  /* ---------- 놀이 진행 ---------- */

  function startGame() {
    state.playing = true;
    el.endOverlay.hidden = true;
    el.bar.style.width = '0%';
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    fit();
    if (state.act === 'inside') return startInside();
    if (state.act === 'quake') return startQuake();
    if (state.act === 'volcano') return startVolcano();
    if (state.act === 'tsunami') return startTsunami();
    startQuiz();
  }

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + (a.id === state.act ? ' on' : '');
      var best = a.id === 'quiz' ? UI.readBest(BEST_KEY + '.quiz') : null;
      b.innerHTML = '<span class="mi">' + a.icon + '</span><span class="mn">' + a.name + '</span>' +
                    '<span class="mb">' + (best ? '⭐ ' + best.stars + '/' + best.total : '') + '</span>';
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
    el.ctrl.innerHTML = '';
    hideSay();
    buildModeRow();
    el.startOverlay.hidden = false;
  });
  el.speakBtn.addEventListener('click', function () { speak(state.prompt); });
  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '땅은 왜 흔들릴까요?'; } });
  });

  var back = Catalog.backHref('quake.html');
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
    TTS.speak(text, LANG, { onend: once });
    setTimeout(once, 1000 + text.length * 200);
  }

  /* ---------- 시작 ---------- */

  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(el.stage);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  buildModeRow();
  fit();
  setLabel('🌋 지진과 화산');
  requestAnimationFrame(frame);
})();
