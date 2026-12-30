/* =========================================================================
 * 다니랜드 - 지진과 화산 (quake.html) — 과학 › 🌋 지구
 *
 * 다은이가 '왜 지진이 나? 화산은 왜 터져? 쓰나미는?' 을 물어서 만든 화면입니다 (2026-12-06).
 * 사용자가 과학에 새 묶음 '🌋 지구' 를 만들고 카드 한 장에 놀이를 여럿 넣기로 정했습니다.
 * 세 가지가 모두 '땅 껍질 조각(판)이 아주 천천히 움직여서' 라는 한 이야기라 한 장에 묶었습니다.
 * 뼈대는 다른 과학 화면과 같습니다(.sci-page · 캔버스 한 장 · .sci-ctrl). 글은 짧게, 그림 위주.
 *
 * 놀이 5가지
 *   inside  : 땅속 탐험 — ⛏️ 꾹 눌러 다니의 굴착기로 지구 한가운데까지 파 내려갑니다. 지렁이·화석·지하수·광산·
 *             지진이 생기는 곳·마그마·핵을 하나씩 만나고(👀 n/14), 깊이·온도가 진짜 값으로 오릅니다.
 *             다 파면 잘라 본 지구(껍질·맨틀·바깥 핵·안쪽 핵, 반지름 비율 진짜)에 판 길을 그리고, 층을 누르면 설명.
 *   quake   : 지진 만들기 — 👉 꾹 눌러 판을 밀면 힘이 모여 땅이 휘다가, 견디는 힘을 넘으면 한꺼번에 미끄러져 흔들립니다.
 *             🪨 꽉 붙은 땅(오래 모았다가 크게) / 🧈 미끄러운 땅(자주 작게). 미끄러진 만큼 땅에 턱이 쌓입니다
 *   volcano : 화산 — 🔥 꾹 눌러 마그마를 채우면 가스 힘이 모입니다. 🍯 끈적한 마그마는 가스가 못 빠져 쾅 터지고(화산재·돌),
 *             💧 묽은 마그마는 가스가 잘 빠져 용암이 흘러내립니다. 터질 때마다 산이 자랍니다 (끈적 → 뾰족, 묽음 → 넓고 완만)
 *   tsunami : 쓰나미 — 바다 밑 땅이 불쑥 솟아 물이 들어 올려지고, 물결이 바닷가로 갑니다.
 *   quiz    : 퀴즈 열 문제 — 카드의 ⭐ 는 이것만 (다른 놀이는 점수 없음)
 *
 * 진짜인 것
 *   - 땅속 층의 반지름 비율(6371 · 3480 · 1220km). 껍질은 진짜로는 1픽셀도 안 돼서 굵게 그리고 그렇게 말합니다.
 *   - 땅속 탐험의 깊이와 온도(`STOPS` · `TEMPS`). 만나는 곳 사이의 화면 거리는 같게 둬서 진짜 비율이 아닙니다.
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
    { id: 'inside',  name: '땅속 탐험',   art: 'planet/earth.jpg', desc: '꾹 눌러 땅을 파요 — 지구 한가운데까지 무엇을 만날까?' },
    { id: 'quake',   name: '지진 만들기', art: 'sci/quake/house.webp', desc: '땅 조각을 꾹 밀어 봐요 — 언제 미끄러질까?' },
    { id: 'volcano', name: '화산',       art: 'art/quake.webp', desc: '마그마를 채워 화산을 터뜨려 봐요 — 끈적한 것과 묽은 것' },
    { id: 'tsunami', name: '쓰나미',     art: 'sci/quake/boat.webp', desc: '바다 밑에서 지진이 나면 바닷물은 어떻게 될까?' },
    { id: 'quiz',    name: '퀴즈',       art: 'art/english/quiz.webp', desc: '열 문제를 풀어요' }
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
  var DEPTHS = [[35, '35km'], [2900, '2900km'], [5150, '5150km'], [6371, '6371km · 한가운데']];   // 땅속 탐험의 STOPS 와 같은 숫자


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

  /* 땅 위 소품 그림 (사용자가 그려 줌, sci/quake/ — 2026-12-08 WebP): 집·아파트·나무·배·등대·화산재.
     땅과 산은 계산해서 그리는 그림이라 그대로이고 소품만 그림입니다. 그림이 없으면 이모지로 */
  var QIMG = {};
  function qimg(n) { if (!QIMG[n]) { var im = new Image(); im.src = 'sci/quake/' + n + '.webp'; QIMG[n] = im; } return QIMG[n]; }
  ['house', 'apartment', 'tree', 'boat', 'lighthouse', 'ash'].forEach(qimg);
  var PROP_IMG = { '🏠': 'house', '🏡': 'house', '🌳': 'tree', '🏫': 'apartment', '🏢': 'apartment', '🚢': 'boat' };
  // 소품 하나 — 가운데 x, 밑동 bottom, 높이 h. 그림이 없으면 이모지 ch
  function prop(ch, x, bottom, h) {
    var im = qimg(PROP_IMG[ch] || ch);
    if (im.complete && im.naturalWidth) { var w = h * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, x - w / 2, bottom - h, w, h); }
    else emoji(ch, x, bottom - h * 0.45, h);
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
   * ⛏️ 땅속 탐험 — 다니가 굴착기를 타고 지구 한가운데까지 파고 내려갑니다
   *
   * 처음의 '땅속 구경'(잘라 본 지구를 누르면 설명)은 다은이에게 와닿지 않았습니다 (2026-12-07, 사용자) —
   * 할 거리가 없고, 말이 어렵고, 그림이 밋밋하고, 지진·화산과 왜 이어지는지 몰랐습니다.
   * 그래서 '지진과 화산은 땅속 어디서 생길까?' 를 찾으러 아이가 직접 꾹 눌러 파 내려가게 바꿨습니다.
   * 만나는 곳(`STOPS`)마다 멈춰 한두 문장만 읽고, 다 읽으면 (단추를 누르고 있으면) 저절로 다시 팝니다.
   * 칸과 칸 사이는 화면에서 같은 거리라 깊어질수록 깊이 숫자가 빨리 돕니다 — 그게 '얼마나 깊은지' 의 그림이고,
   * 오른쪽 위 작은 지구의 점이 껍질을 다 지나도록 거의 안 움직이는 것이 '껍질은 아주 얇다' 의 그림입니다.
   * 깊이·온도는 진짜 값입니다 (광산 4km 60도 · 콜라 시추공 12.262km 180도 · 대륙 껍질 35km · 핵 경계 2900km ·
   * 안쪽 핵 5150km · 한가운데 6371km). 끝나면 잘라 본 지구에 판 길을 그려 보여 주고, 층을 누르면 다시 설명합니다.
   * ===================================================================== */

  var STOPS = [
    { d: 0,      e: '🏠', name: '우리 집' },
    { d: 0.0005, e: '🪱', name: '지렁이', art: 'worm', wow: '꼬물꼬물!',
      say: '50센티미터 — 흙 속에 지렁이와 풀뿌리가 살아요.' },
    { d: 0.01,   e: '🦴', name: '화석', art: 'fossil', wow: '우와, 공룡 뼈다!',
      say: '10미터 — 아주 옛날 동물의 뼈가 돌처럼 굳은 화석이 묻혀 있기도 해요.' },
    // 지하철 — 서울 지하철은 대개 땅속 10~30m 로 다니고, 서울 지하철에서 가장 깊은 역은 8호선 산성역(땅에서 55m 쯤)입니다 (2026-12-08, 사용자 요청)
    { d: 0.02,   e: '🚇', name: '지하철', art: 'subway', wow: '지하철이다! 덜컹덜컹~',
      say: '20미터 — 땅속 굴로 지하철이 달려요. 지하철은 대개 이만큼 깊은 데로 다녀요. 서울 지하철에서 가장 깊은 역은 55미터쯤 내려가요.' },
    { d: 0.1,    e: '💧', name: '지하수', art: 'water', wow: '물이 똑똑!',
      say: '100미터 — 돌 틈에 물이 스며 있어요. 땅속의 물, 지하수예요. 우물물이 여기서 와요.' },
    { d: 1,      e: '♨️', name: '따뜻한 돌', art: 'warm', wow: '어, 따뜻해!',
      say: '1킬로미터 — 어, 따뜻해요! 땅은 깊이 갈수록 뜨거워져요. 그래서 온천이 생겨요.' },
    { d: 4,      e: '⛏️', name: '가장 깊은 광산', art: 'mine', wow: '아저씨들, 안녕!',
      say: '4킬로미터 — 사람이 걸어서 가 본 가장 깊은 곳, 금을 캐는 광산이에요. 돌이 60도나 뜨거워서 얼음으로 식혀요.' },
    { d: 12.262, e: '🕳️', name: '가장 깊은 구멍', art: 'hole', wow: '여기부턴 처음 가 봐!',
      say: '12킬로미터 — 사람이 판 가장 깊은 구멍은 여기서 멈췄어요. 돌이 180도나 뜨거웠거든요. 이제부터는 아무도 못 가 본 곳이에요!' },
    { d: 15,     e: '💥', name: '지진이 생기는 곳', art: 'quake', wow: '흔들흔들!',
      say: '지진은 대부분 이런 땅 껍질 속에서 생겨요. 꽉 붙어 밀리던 돌이 한꺼번에 미끄러지면 땅이 흔들려요.' },
    { d: 35,     e: '🍎', name: '껍질 끝', art: 'apple', wow: '사과 껍질 같아!',
      say: '35킬로미터 — 땅 껍질 끝! 지구에 비하면 사과 껍질만큼 얇아요. 여기부터는 뜨거운 맨틀이에요.' },
    { d: 100,    e: '🔥', name: '마그마가 생기는 곳', art: 'magma', wow: '앗, 뜨거!',
      say: '100킬로미터 — 화산 밑 이쯤에서 맨틀이 조금 녹으면 마그마가 돼요. 가벼운 마그마는 위로 올라가 화산으로 나와요.' },
    { d: 1000,   e: '🐌', name: '천천히 흐르는 돌', art: 'flow', wow: '느릿느릿~',
      say: '1000킬로미터 — 맨틀은 딱딱한 돌인데 엿처럼 아주 천천히 흘러요. 그 위에 얹힌 판도 같이 움직여서 지진과 화산이 생겨요.' },
    { d: 2900,   e: '🧲', name: '바깥 핵', art: 'outer', wow: '출렁출렁!',
      say: '2900킬로미터 — 녹아서 출렁이는 쇠예요! 이 쇠가 움직여서 지구가 커다란 자석이 돼요. 그래서 나침반이 북쪽을 가리켜요.' },
    { d: 5150,   e: '⚪', name: '안쪽 핵', art: 'inner', wow: '반짝반짝 쇠 공!',
      say: '5150킬로미터 — 딱딱한 쇠 공이에요. 해의 겉만큼 뜨거운데, 너무 세게 눌려서 녹지 못해요.' },
    { d: 6371,   e: '🎯', name: '지구 한가운데', art: 'center', wow: '도착이다!',
      say: '지구 한가운데, 6371킬로미터예요. 자동차로 쉬지 않고 달려도 사흘쯤 걸리는 길이에요.' }
  ];
  var LAST_STOP = STOPS.length - 1;
  // 땅속 온도 [깊이 km, 도] — 사이는 곧게 잇습니다
  var TEMPS = [[0, 15], [1, 40], [4, 60], [12.262, 180], [35, 600], [100, 1300], [670, 1900], [2900, 3700], [5150, 5000], [6371, 5400]];
  var DIG_SPEED = 1 / 2.2;          // 한 칸을 2.2초에
  var KID_HEAD = { x: 150, y: 100, w: 300, h: 310 };   // dress/costume-dani.webp 에서 얼굴 칸
  var kidImg = new Image();
  kidImg.src = 'dress/costume-dani.webp';

  var dig = { v: 0, found: 0, hold: false, pause: false, done: false, spin: 0, thudT: 0, pop: 0, bits: [], hits: [], sel: null,
              shake: 0, bubble: null, cheerT: 3, started: false, steamT: 0 };
  // 땅마다 다른 파는 소리 간격(초) · 굴착기 떨림(px) · 다니가 혼잣말로 하는 것
  var DIG_FEEL = {
    soil:   { every: 0.32, jit: 0.8, cheer: ['영차!', '흙이 폭신해~'] },
    rock:   { every: 0.16, jit: 2.2, cheer: ['드르르륵!', '돌이 단단해!', '영차 영차!'] },
    mantle: { every: 0.42, jit: 1.4, cheer: ['덥다 더워!', '땀이 뻘뻘!', '부글부글~'] },
    outer:  { every: 0.5,  jit: 1.0, cheer: ['출렁출렁~', '쇳물 수영이다!'] },
    inner:  { every: 0.24, jit: 2.0, cheer: ['눈부셔!', '거의 다 왔어!'] }
  };

  function digDepth(v) {
    if (v <= 0) return 0;
    if (v >= LAST_STOP) return STOPS[LAST_STOP].d;
    var i = Math.floor(v), f = v - i, a = STOPS[i].d, b = STOPS[i + 1].d;
    if (a <= 0) return b * f;
    return a * Math.pow(b / a, f);
  }

  function tempAt(d) {
    for (var i = 1; i < TEMPS.length; i++) {
      if (d <= TEMPS[i][0]) {
        var a = TEMPS[i - 1], b = TEMPS[i];
        return lerp(a[1], b[1], (d - a[0]) / (b[0] - a[0]));
      }
    }
    return TEMPS[TEMPS.length - 1][1];
  }

  function fmtDepth(d) {
    if (d < 0.001) return Math.round(d * 100000) + 'cm';
    if (d < 1) return Math.round(d * 1000) + 'm';
    if (d < 10) return (Math.round(d * 10) / 10) + 'km';
    return Math.round(d) + 'km';
  }

  function fmtTemp(t) {
    if (t < 100) return Math.round(t) + '도';
    if (t < 1000) return Math.round(t / 10) * 10 + '도';
    return Math.round(t / 100) * 100 + '도';
  }

  function hexRgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(c1, c2, k) {
    var a = hexRgb(c1), b = hexRgb(c2);
    k = clamp(k, 0, 1);
    return 'rgb(' + Math.round(lerp(a[0], b[0], k)) + ',' + Math.round(lerp(a[1], b[1], k)) + ',' + Math.round(lerp(a[2], b[2], k)) + ')';
  }

  // 깊이 → 땅 색과 종류
  function groundAt(d) {
    if (d < 0.003) return { kind: 'soil', c: '#8d5f3d' };
    if (d < 35) return { kind: 'rock', c: mix('#a39282', '#8a5a4a', Math.log(d / 0.003) / Math.log(35 / 0.003)) };
    if (d < 2900) return { kind: 'mantle', c: mix('#f08a3c', '#c9441f', Math.log(d / 35) / Math.log(2900 / 35)) };
    if (d < 5150) return { kind: 'outer', c: mix('#ffb733', '#ff9a1f', (d - 2900) / 2250) };
    return { kind: 'inner', c: '#ffeaa0' };
  }

  // 같은 b·k 면 늘 같은 값 (꾸밈 자리)
  function rnd(b, k) { var s = Math.sin(b * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }

  function digGeom() {
    var sw = clamp(W * 0.12, 46, 78);
    var mr = clamp(Math.min(W, H) * 0.12, 30, 64);
    return {
      sw: sw,
      sx: W > H ? W * 0.42 : W * 0.4,
      tipY: H * 0.46,
      seg: Math.max(H * 0.7, 220),
      mr: mr, mx: W - mr - 12, my: mr + 12
    };
  }

  function startInside() {
    dig.v = 0; dig.found = 0; dig.hold = false; dig.pause = false; dig.done = false;
    dig.spin = 0; dig.pop = 0; dig.bits = []; dig.sel = null; cut.sel = null;
    dig.shake = 0; dig.bubble = null; dig.cheerT = 3; dig.started = false;
    el.score.textContent = '👀 0/' + LAST_STOP;
    el.bar.style.width = '0%';
    hideSay();
    setLabel('⛏️ 다니를 꾹 누르면 땅을 파요');
    state.prompt = '지진과 화산은 땅속 어디에서 생길까요? 다니와 함께 지구 한가운데까지 파고 내려가 봐요! 다니를 꾹 누르거나 아래 파기 단추를 꾹 누르세요.';
    setTimeout(function () { speak(state.prompt); }, 300);
    ctrlDig();
  }

  function ctrlDig() {
    if (dig.done) {
      buildCtrl([{ text: '🔁 다시 파기', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); startInside(); } }]);
      return;
    }
    buildCtrl([{ text: '⛏️ 꾹 파기', big: true, go: true, hold: digPress }]);
    dig.btn = el.ctrl.querySelector('.chip.hold');
  }

  // 파기 — 아래 단추를 꾹 눌러도, 굴착기(다니)를 꾹 눌러도 됩니다 (2026-12-08 사용자: 다은이가 다니 얼굴부터 누름).
  // 어느 쪽으로 누르든 단추도 눌린 모양이 되어 '같은 단추' 라는 게 보입니다.
  function digPress(on) {
    dig.hold = on;
    if (dig.btn) dig.btn.classList.toggle('pressing', on);
    if (on && !dig.started) { dig.started = true; bubble('출발!'); }
  }

  // 굴착기를 누른 것인가 — 얼굴을 가리지 않게 굴착기보다 넉넉히, 그리고 위로 파 온 굴 줄기까지
  function onDrill(x, y) {
    var g = digGeom(), w = g.sw * 0.9;
    return Math.abs(x - g.sx) < Math.max(w * 0.85, 44) && y < g.tipY + 24;
  }

  function bubble(text) { dig.bubble = { text: text, t: 0 }; }

  function stepDig(dt) {
    dig.pop += dt;
    dig.shake = Math.max(0, dig.shake - dt * 0.7);
    if (dig.bubble) { dig.bubble.t += dt; if (dig.bubble.t > 2.6) dig.bubble = null; }
    // 튀는 부스러기 · 불꽃 · 김
    for (var i = dig.bits.length - 1; i >= 0; i--) {
      var p = dig.bits[i];
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.kind === 'steam' ? -40 : 600) * dt;
      if (p.t > p.life) dig.bits.splice(i, 1);
    }
    var g = digGeom(), d = digDepth(dig.v), gr = groundAt(d), t = tempAt(d);
    var w = g.sw * 0.9, top = g.tipY - w * 1.8;
    // 뜨거우면 굴착기에서 김이 납니다 (서 있어도)
    if (t > 100 && !dig.done) {
      dig.steamT -= dt;
      if (dig.steamT <= 0) {
        dig.steamT = 0.18;
        var sd = Math.random() < 0.5 ? -1 : 1;
        dig.bits.push({ kind: 'steam', x: g.sx + sd * w * 0.45, y: top + w * 0.3, vx: sd * 14, vy: -30, t: 0, life: 1.1, r: 4 + Math.random() * 3 });
      }
    }
    if (dig.done || dig.pause || !dig.hold) return;
    var feel = DIG_FEEL[gr.kind];
    var next = dig.found + 1;
    dig.v = Math.min(next, dig.v + dt * DIG_SPEED);
    dig.spin += dt;
    dig.thudT -= dt;
    if (dig.thudT <= 0) { if (window.SFX) SFX.dig(gr.kind); dig.thudT = feel.every; }
    if (dig.bits.length < 60) {
      var side = Math.random() < 0.5 ? -1 : 1, big = Math.random() < 0.25;
      dig.bits.push({ kind: 'bit', x: g.sx + side * g.sw * 0.3, y: g.tipY - 4, vx: side * (60 + Math.random() * 110), vy: -140 - Math.random() * 140,
                      t: 0, life: 0.75, r: big ? 5 : 3, c: gr.c });
      if (gr.kind === 'rock' || gr.kind === 'inner') {
        dig.bits.push({ kind: 'spark', x: g.sx + (Math.random() - 0.5) * 10, y: g.tipY - 2, vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 160, t: 0, life: 0.3 });
      }
      if (gr.kind === 'mantle' || gr.kind === 'outer') {
        dig.bits.push({ kind: 'glow', x: g.sx + side * g.sw * 0.25, y: g.tipY - 4, vx: side * (30 + Math.random() * 50), vy: -80 - Math.random() * 60, t: 0, life: 0.6, r: 4 });
      }
    }
    dig.cheerT -= dt;
    if (dig.cheerT <= 0) { dig.cheerT = 4 + Math.random() * 3; bubble(feel.cheer[Math.floor(Math.random() * feel.cheer.length)]); }
    if (dig.v >= next) arrive(next);
  }

  function arrive(i) {
    var s = STOPS[i];
    dig.found = i;
    dig.pause = true;
    dig.pop = 0;
    dig.sel = i;
    dig.cheerT = 4;
    bubble(s.wow);
    if (s.art === 'quake') { dig.shake = 1.6; if (window.SFX) SFX.rumble(); }
    else if (s.art === 'subway') { dig.shake = 0.5; if (window.SFX) SFX.rumble(); }
    else if (window.SFX) SFX.pop();
    el.score.textContent = '👀 ' + i + '/' + LAST_STOP;
    el.bar.style.width = Math.round(i / LAST_STOP * 100) + '%';
    state.prompt = s.say;
    setLabel(s.e + ' ' + s.name);
    speak(s.wow + ' ' + s.say, function () {
      if (i === LAST_STOP) return finishDig();
      setTimeout(function () { dig.pause = false; }, 400);
    });
  }

  function finishDig() {
    dig.done = true;
    dig.hold = false;
    dig.sel = null;
    if (window.SFX) SFX.finish();
    ctrlDig();
    say('이만큼 파고 내려왔어요! 계속 파면 지구 반대편, 남아메리카 우루과이 근처 바다가 나와요. 층을 눌러 봐요.');
  }

  function drawInside() {
    if (dig.done) return drawCut();
    drawDig();
  }

  function drawDig() {
    var g = digGeom(), sw = g.sw, sx = g.sx, seg = g.seg;
    var cam = dig.v;
    var surfY = g.tipY - cam * seg;   // v=0 (땅 위) 의 화면 높이
    function yOf(v) { return g.tipY + (v - cam) * seg; }
    function vOf(y) { return cam + (y - g.tipY) / seg; }
    var digging = dig.hold && !dig.pause && !dig.done;
    var jit = (digging ? DIG_FEEL[groundAt(digDepth(dig.v)).kind].jit : 0) + dig.shake * 7;
    ctx.save();
    if (jit) ctx.translate((Math.random() - 0.5) * jit * 2, (Math.random() - 0.5) * jit * 2);
    ctx.fillStyle = groundAt(digDepth(cam)).c;
    ctx.fillRect(-10, -10, W + 20, H + 20);

    // 하늘
    if (surfY > 0) {
      var sky = ctx.createLinearGradient(0, surfY - H, 0, surfY);
      sky.addColorStop(0, '#8fd0ff');
      sky.addColorStop(1, '#dff3ff');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, surfY);
      if (SUN_IMG.complete && SUN_IMG.naturalWidth) ctx.drawImage(SUN_IMG, W * 0.12 - 26, surfY - H * 0.32 - 26, 52, 52);
      else emoji('☀️', W * 0.12, surfY - H * 0.32, 34);
    }
    // 땅 — 줄마다 그 깊이의 색
    var y0 = Math.max(0, Math.floor(surfY));
    for (var y = y0; y < H; y += 3) {
      ctx.fillStyle = groundAt(digDepth(vOf(y + 1.5))).c;
      ctx.fillRect(0, y, W, 3);
    }
    // 꾸밈 — 깊이마다 다른 것
    var bTop = Math.floor(vOf(Math.max(0, surfY)) * 6), bBot = Math.ceil(vOf(H) * 6);
    for (var b = Math.max(0, bTop); b <= bBot; b++) {
      for (var k = 0; k < 4; k++) {
        var v = (b + rnd(b, k)) / 6, yy = yOf(v), d = digDepth(v), gr = groundAt(d);
        var xx = rnd(b, k + 9) * W;
        if (Math.abs(xx - sx) < sw * 0.8) continue;
        if (gr.kind === 'soil' || gr.kind === 'rock') {
          ctx.fillStyle = 'rgba(60,40,30,0.25)';
          ctx.beginPath(); ctx.ellipse(xx, yy, 5 + rnd(b, k + 3) * 9, 3 + rnd(b, k + 4) * 5, rnd(b, k + 5) * 3, 0, TWO_PI); ctx.fill();
          if (gr.kind === 'rock' && k === 0) {   // 돌 켜
            ctx.strokeStyle = 'rgba(255,255,255,0.12)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, yy);
            for (var sxp = 0; sxp <= W; sxp += 40) ctx.lineTo(sxp, yy + Math.sin(sxp * 0.02 + b) * 6);
            ctx.stroke();
          }
        } else if (gr.kind === 'mantle') {        // 천천히 올라가는 뜨거운 덩어리
          var rise = (clock * 6 + rnd(b, k + 7) * 40) % 40;
          ctx.fillStyle = 'rgba(255,220,120,0.28)';
          ctx.beginPath(); ctx.arc(xx, yy - rise, 8 + rnd(b, k + 3) * 14, 0, TWO_PI); ctx.fill();
        } else if (gr.kind === 'outer') {         // 출렁이는 쇳물
          ctx.strokeStyle = 'rgba(255,255,255,0.4)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (var wx = -20; wx <= 60; wx += 4) {
            var px = xx + wx + Math.sin(clock * 1.5 + b) * 20;
            var py = yy + Math.sin(wx * 0.12 + clock * 3 + k) * 5;
            if (wx === -20) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        } else {                                  // 반짝이는 쇠 알갱이
          var tw = 0.4 + 0.6 * Math.abs(Math.sin(clock * 2 + b + k));
          ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * tw) + ')';
          ctx.save(); ctx.translate(xx, yy); ctx.rotate(Math.PI / 4);
          ctx.fillRect(-5, -5, 10, 10);
          ctx.restore();
        }
      }
    }
    // 풀뿌리 (땅 바로 밑)
    if (surfY > -seg) {
      ctx.strokeStyle = '#6b4a2a';
      ctx.lineWidth = 2;
      for (var r = 0; r < 7; r++) {
        var rx = (r + 0.5) * W / 7;
        if (Math.abs(rx - sx) < sw) continue;
        ctx.beginPath(); ctx.moveTo(rx, surfY);
        ctx.quadraticCurveTo(rx + 10, surfY + seg * 0.25, rx - 6, surfY + seg * (0.35 + rnd(r, 1) * 0.3));
        ctx.stroke();
      }
      // 땅 위: 풀·우리 집
      ctx.fillStyle = '#7cbf5a';
      ctx.fillRect(0, surfY - 6, W, 8);
      prop('🏠', sx + sw * 0.5 + 70, surfY - 2, 56);
      prop('🌳', sx - sw * 0.5 - 70, surfY - 2, 64);
    }
    // 파 온 굴
    var shTop = Math.max(0, surfY), shBot = g.tipY - sw * 0.6;
    if (shBot > shTop) {
      ctx.fillStyle = 'rgba(30,18,14,0.55)';
      ctx.fillRect(sx - sw / 2, shTop, sw, shBot - shTop);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(sx - sw / 2, shTop, 4, shBot - shTop);
      ctx.fillRect(sx + sw / 2 - 4, shTop, 4, shBot - shTop);
    }
    // 층이 바뀌는 곳 — 점선과 이름
    [[35, '땅 껍질 ↑   맨틀 ↓'], [2900, '맨틀 ↑   바깥 핵 ↓'], [5150, '바깥 핵 ↑   안쪽 핵 ↓']].forEach(function (L) {
      for (var i = 1; i <= LAST_STOP; i++) {
        if (STOPS[i].d !== L[0]) continue;
        var ly = yOf(i);
        if (ly < -20 || ly > H + 20) return;
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke();
        ctx.setLineDash([]);
        // 그 칸의 그림과 반대쪽에 (그림은 짝수 칸이 왼쪽)
        if (i % 2 === 0) tag(L[1], W - 8, ly - 16, { align: 'right', size: 12 });
        else tag(L[1], 8, ly - 16, { align: 'left', size: 12 });
      }
    });
    // 만난 것들 — 움직이는 그림 (다음 것은 ❓)
    dig.hits = [];
    var A = clamp(Math.min(W, H) * 0.3, 80, 170);
    for (var j = 1; j <= Math.min(LAST_STOP, dig.found + 1); j++) {
      var sy = yOf(j);
      if (sy < -A || sy > H + A) continue;
      var left = j % 2 === 0;
      var room = left ? sx - sw / 2 - 10 : W - sx - sw / 2 - 10;
      var a = Math.min(A, room * 0.92);
      var ex = left ? sx - sw / 2 - 6 - a / 2 : sx + sw / 2 + 6 + a / 2;
      if (j > dig.found) {
        ctx.globalAlpha = 0.45 + 0.2 * Math.sin(clock * 4);
        ctx.fillStyle = '#000';
        emoji('❓', ex, sy, a * 0.45);
        ctx.globalAlpha = 1;
        continue;
      }
      var s = STOPS[j];
      var f = j === dig.found ? dig.pop : 99;
      if (s.art === 'quake') drawFault(sy, Math.min(1, f * 1.5) * 10);
      var pop = f < 0.4 ? 0.6 + 0.4 * ease(f / 0.4) + 0.15 * Math.sin(f / 0.4 * Math.PI) : 1;
      if (dig.sel === j) {
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath(); ctx.arc(ex, sy, a * 0.6, 0, TWO_PI); ctx.fill();
      }
      drawArt(s.art, ex, sy, a * pop, f);
      var t = tag(s.name, ex, sy + a * 0.5 + 10, { size: 12 });
      dig.hits.push({ i: j, x: ex - a / 2, y: sy - a / 2, w: a, h: a + t.h + 14 });
    }
    // 부스러기 · 불꽃 · 김
    dig.bits.forEach(function (p) {
      var k = p.t / p.life;
      if (p.kind === 'spark') {
        ctx.strokeStyle = 'rgba(255,230,120,' + (1 - k) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      } else if (p.kind === 'steam') {
        ctx.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - k)) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + k * 1.5), 0, TWO_PI); ctx.fill();
      } else if (p.kind === 'glow') {
        ctx.fillStyle = 'rgba(255,220,120,' + (1 - k) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TWO_PI); ctx.fill();
      } else {
        ctx.fillStyle = p.c;
        ctx.globalAlpha = 1 - k;
        ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(p.x - p.r, p.y + p.r * 0.3, p.r * 2, p.r * 0.7);
        ctx.globalAlpha = 1;
      }
    });
    ctx.globalAlpha = 1;
    // 굴착기
    var d0 = digDepth(dig.v), t0 = tempAt(d0);
    drawDrill(sx, g.tipY, sw * 0.9, t0);
    ctx.restore();
    drawPressHint(sx, g.tipY - sw * 0.9 * 0.95, sw * 0.9, dig.started, dig.hold && !dig.pause && !dig.done);
    // 다니의 말 — 그 칸 그림의 반대쪽
    if (dig.bubble) {
      var bs = dig.found % 2 === 0 ? 1 : -1;
      var w9 = sw * 0.9, wy9 = g.tipY - w9 * 0.7 - w9 * 1.1 * 0.52;
      drawBubble(sx + bs * (w9 / 2 + 14), wy9, dig.bubble.text, bs, dig.bubble.t);
    }
    // 뜨거우면 가장자리가 붉게
    if (t0 > 150) {
      var heat = clamp(Math.log(t0 / 150) / Math.log(5400 / 150), 0, 1) * 0.35;
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, 'rgba(255,60,0,0)');
      vg.addColorStop(1, 'rgba(255,60,0,' + heat + ')');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }
    // 깊이 · 온도
    tag('⬇️ 깊이 ' + fmtDepth(d0), 8, 20, { align: 'left', size: 15 });
    tag('🌡️ ' + fmtTemp(t0), 8, 50, { align: 'left', size: 15, color: t0 > 100 ? '#c23a10' : '#3a2f3a' });
    drawMiniEarth(g, d0);
  }

  /* ---------- 만나는 곳의 그림 (캔버스) — 100칸 상자(-50~50) 안에 그리고 크기는 drawArt 가 맞춥니다 ---------- */

  function blob(x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TWO_PI); ctx.fill(); }
  function line(pts, color, lw) {
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
  }
  function poly(pts, fill, stroke, lw) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }
  function sparkle(x, y, r, a) {
    ctx.fillStyle = 'rgba(255,255,255,' + a + ')';
    poly([x, y - r, x + r * 0.25, y - r * 0.25, x + r, y, x + r * 0.25, y + r * 0.25, x, y + r, x - r * 0.25, y + r * 0.25, x - r, y, x - r * 0.25, y - r * 0.25], ctx.fillStyle);
  }

  var ART = {
    worm: function () {
      blob(0, 4, 48, 30, 'rgba(60,35,20,0.45)');
      [[-40, -30, -30, 0, -38, 20], [10, -34, 20, -10, 8, 8], [36, -30, 30, -8, 42, 12]].forEach(function (r) {
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.quadraticCurveTo(r[2], r[3], r[4], r[5]); ctx.stroke();
      });
      var pts = [];
      for (var i = 0; i <= 16; i++) pts.push(-34 + i * 4.4, 6 + Math.sin(clock * 4 - i * 0.55) * 7);
      line(pts, '#e98a96', 10);
      line(pts.slice(18, 24), '#d06a7a', 11);                 // 두꺼운 띠
      ctx.strokeStyle = 'rgba(150,60,70,0.45)'; ctx.lineWidth = 1.2;
      for (var j = 2; j < pts.length - 2; j += 4) {
        ctx.beginPath(); ctx.moveTo(pts[j], pts[j + 1] - 4.5); ctx.lineTo(pts[j], pts[j + 1] + 4.5); ctx.stroke();
      }
      blob(pts[pts.length - 2] + 2, pts[pts.length - 1], 5.5, 5, '#f09aa5');   // 지렁이는 눈이 없습니다
    },

    fossil: function (f) {
      blob(0, 0, 52, 36, '#b9a68f');
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1.5; ctx.stroke();
      var bone = '#f6eedc', edge = '#a8977a';
      // 다리
      line([-6, 4, -10, 22, -3, 27], bone, 4.5);
      line([12, 0, 14, 20, 21, 24], bone, 4.5);
      // 갈비뼈
      for (var r = 0; r < 6; r++) {
        var t = 0.42 + r * 0.06, bx = qb(-44, -8, 24, t), by = qb(12, -14, -6, t);
        ctx.strokeStyle = bone; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - 6, by + 10, bx - 3, by + 17); ctx.stroke();
      }
      // 등뼈 (꼬리 → 목)
      for (var s = 0; s <= 1.001; s += 0.065) {
        var px = qb(-46, -8, 24, s), py = qb(12, -14, -6, s), rr = 1.6 + s * 2.2;
        blob(px, py, rr + 0.8, rr, bone);
        ctx.strokeStyle = edge; ctx.lineWidth = 0.8; ctx.stroke();
      }
      // 머리뼈
      poly([22, -12, 34, -19, 46, -16, 50, -8, 46, -1, 30, 1, 22, -4], bone, edge, 1.2);
      blob(35, -10, 3.2, 3, '#7a6a55');
      for (var k = 0; k < 4; k++) line([32 + k * 4, 1, 33 + k * 4, 4], bone, 1.4);
      if (f < 2) for (var q = 0; q < 4; q++) sparkle(-30 + q * 22, -24 + (q % 2) * 40, 5, 0.9 * (1 - f / 2));
    },

    subway: function () {
      // 둥근 굴 — 콘크리트 테두리 · 어두운 속 · 벽 등
      blob(0, 4, 52, 40, '#a49d93');
      blob(0, 4, 46, 34, '#3e3a44');
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 4, 46, 34, 0, 0, TWO_PI); ctx.clip();
      for (var l = 0; l < 4; l++) {
        var lx = -36 + l * 24;
        blob(lx, -20, 3, 2, '#ffe9a0');
        var lg = ctx.createRadialGradient(lx, -20, 1, lx, -20, 14);
        lg.addColorStop(0, 'rgba(255,230,150,0.35)'); lg.addColorStop(1, 'rgba(255,230,150,0)');
        ctx.fillStyle = lg; ctx.fillRect(lx - 14, -34, 28, 28);
      }
      // 바닥 · 레일
      ctx.fillStyle = '#4a454c'; ctx.fillRect(-50, 26, 100, 14);
      line([-50, 27, 50, 27], '#c8c8c8', 1.6);
      for (var k = -48; k < 50; k += 8) line([k, 29, k + 3, 33], '#6b5a48', 2);
      // 달리는 열차 (왼쪽 → 오른쪽, 되풀이)
      var tx = ((clock * 28) % 150) - 118;
      var tg = ctx.createLinearGradient(0, -6, 0, 26);
      tg.addColorStop(0, '#f2f4f6'); tg.addColorStop(1, '#b9c0c8');
      for (var c = 0; c < 2; c++) {
        var cx = tx + c * 46;
        ctx.fillStyle = tg; roundRect(cx, -6, 44, 32, 6); ctx.fill();
        ctx.fillStyle = '#2fa84f'; ctx.fillRect(cx, 14, 44, 4);           // 초록 띠
        for (var w = 0; w < 3; w++) { ctx.fillStyle = '#9fd7ff'; roundRect(cx + 4 + w * 13, -1, 10, 9, 2); ctx.fill(); }
        blob(cx + 10, 25, 3, 3, '#333'); blob(cx + 34, 25, 3, 3, '#333');
      }
      // 앞 유리 · 불빛
      var fx = tx + 90;
      ctx.fillStyle = '#5a6a78'; roundRect(fx - 6, -2, 6, 10, 2); ctx.fill();
      var hl = ctx.createLinearGradient(fx, 0, fx + 40, 0);
      hl.addColorStop(0, 'rgba(255,250,200,0.6)'); hl.addColorStop(1, 'rgba(255,250,200,0)');
      ctx.fillStyle = hl; poly([fx, 8, fx + 40, -2, fx + 40, 26], hl);
      ctx.restore();
      // 굴 테두리 이음매
      ctx.strokeStyle = 'rgba(60,55,50,0.4)'; ctx.lineWidth = 1.2;
      for (var a = 0; a < 8; a++) {
        var an = a * TWO_PI / 8;
        line([Math.cos(an) * 46, 4 + Math.sin(an) * 34, Math.cos(an) * 52, 4 + Math.sin(an) * 40], 'rgba(60,55,50,0.4)', 1.2);
      }
    },

    water: function () {
      blob(0, 8, 48, 28, '#3f97d8');
      // 자갈 사이로 물이 비칩니다
      for (var i = 0; i < 14; i++) {
        var gx = -38 + rnd(i, 1) * 76, gy = -6 + rnd(i, 2) * 30;
        if (((gx * gx) / 2304 + ((gy - 8) * (gy - 8)) / 784) > 0.9) continue;
        blob(gx, gy, 6 + rnd(i, 3) * 4, 5 + rnd(i, 4) * 3, '#a59a8f');
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (var x = -30; x <= 30; x += 3) { var wy = -14 + Math.sin(x * 0.2 + clock * 3) * 1.5; if (x === -30) ctx.moveTo(x, wy); else ctx.lineTo(x, wy); }
      ctx.stroke();
      // 똑똑 떨어지는 방울과 파문
      for (var d = 0; d < 2; d++) {
        var ph = (clock * 0.9 + d * 0.5) % 1, dx = -12 + d * 22, dy = -48 + ph * 34;
        ctx.fillStyle = '#8fd2ff';
        ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, Math.PI); ctx.lineTo(dx, dy - 8); ctx.closePath(); ctx.fill();
        if (ph > 0.7) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (1 - (ph - 0.7) / 0.3) + ')'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(dx, -14, (ph - 0.7) * 50, (ph - 0.7) * 12, 0, 0, TWO_PI); ctx.stroke();
        }
      }
    },

    warm: function () {
      var gl = ctx.createRadialGradient(0, 10, 4, 0, 10, 52);
      gl.addColorStop(0, 'rgba(255,140,60,0.75)');
      gl.addColorStop(1, 'rgba(255,140,60,0)');
      ctx.fillStyle = gl; ctx.fillRect(-55, -45, 110, 100);
      blob(0, 26, 34, 10, '#8fd3ff');
      blob(0, 24, 30, 6, '#b8e6ff');
      for (var i = 0; i < 3; i++) {                     // 김
        var x0 = -16 + i * 16, ph = (clock * 0.6 + i * 0.33) % 1;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - ph)) + ')'; ctx.lineWidth = 4;
        ctx.beginPath();
        for (var y = 18; y >= -40; y -= 3) {
          var yy = y - ph * 16, xx = x0 + Math.sin(yy * 0.13 + clock * 3 + i) * 5;
          if (y === 18) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.stroke();
      }
      for (var b = 0; b < 3; b++) {                     // 뽀글
        var bp = (clock * 0.8 + b * 0.3) % 1;
        ctx.strokeStyle = 'rgba(255,255,255,' + (1 - bp) + ')'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(-14 + b * 14, 26 - bp * 8, 2.5, 0, TWO_PI); ctx.stroke();
      }
    },

    mine: function () {
      ctx.fillStyle = '#2b1d16';
      roundRect(-52, -28, 104, 56, 10); ctx.fill();
      var lamp = 0.55 + 0.1 * Math.sin(clock * 7);
      var lg = ctx.createRadialGradient(0, -14, 2, 0, -14, 40);
      lg.addColorStop(0, 'rgba(255,220,120,' + lamp + ')');
      lg.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = lg; ctx.fillRect(-52, -28, 104, 56);
      [-38, -4, 30].forEach(function (x) {          // 나무 버팀목
        line([x, 28, x, -24], '#9a6a3a', 5);
        line([x - 9, -24, x + 9, -24], '#9a6a3a', 5);
      });
      line([-52, 25, 52, 25], '#777', 2); line([-52, 21, 52, 21], '#777', 2);   // 레일
      // 등불 (흔들)
      var sw = Math.sin(clock * 2) * 4;
      line([0, -28, sw, -18], '#555', 1.2);
      blob(sw, -15, 3.5, 4, '#ffe680');
      // 수레와 금
      poly([-34, 6, -10, 6, -13, 19, -31, 19], '#7d848c', '#4d545c', 1.5);
      [[-29, 4], [-23, 2], [-17, 4], [-25, 6], [-14, 6]].forEach(function (n) { blob(n[0], n[1], 3.6, 3, '#ffd23f'); });
      blob(-29, 21, 3, 3, '#333'); blob(-15, 21, 3, 3, '#333');
      // 얼음 덩어리
      ctx.fillStyle = '#d7f1ff'; ctx.strokeStyle = '#8ccbe8'; ctx.lineWidth = 1.2;
      [[36, 10], [44, 14], [39, 2]].forEach(function (c) { ctx.fillRect(c[0] - 4, c[1] - 4, 8, 8); ctx.strokeRect(c[0] - 4, c[1] - 4, 8, 8); });
      // 광부 — 곡괭이를 휘두릅니다
      var hx = 14, a = -0.9 + Math.sin(clock * 5) * 0.7;
      ctx.fillStyle = 'rgba(255,240,150,0.25)';
      poly([hx + 3, -14, hx + 40, -26, hx + 40, -4]);
      ctx.fillStyle = 'rgba(255,240,150,0.25)'; ctx.fill();
      ctx.fillStyle = '#3e6fb0'; roundRect(hx - 5, -6, 10, 16, 3); ctx.fill();
      line([hx - 3, 10, hx - 4, 20], '#2d4f80', 3.5); line([hx + 3, 10, hx + 4, 20], '#2d4f80', 3.5);
      blob(hx, -11, 5.5, 5.5, '#f2c9a0');
      ctx.fillStyle = '#ffc928'; ctx.beginPath(); ctx.arc(hx, -12, 6.5, Math.PI, 0); ctx.fill();
      blob(hx + 6, -13, 1.8, 1.8, '#fff7b0');
      var ex = hx + 4 + Math.cos(a) * 14, ey = -3 + Math.sin(a) * 14;
      line([hx + 4, -3, ex, ey], '#f2c9a0', 3);
      line([hx + 4, -3, ex + Math.cos(a) * 4, ey + Math.sin(a) * 4], '#8a5a2a', 2);
      line([ex + Math.cos(a + 1.57) * 6, ey + Math.sin(a + 1.57) * 6, ex - Math.cos(a + 1.57) * 6, ey - Math.sin(a + 1.57) * 6], '#888', 2.5);
    },

    hole: function (f, top) {
      line([0, top, 0, 0], '#2c2a30', 7);
      line([-1.5, top, -1.5, -2], 'rgba(255,255,255,0.25)', 1.5);
      var p = 0.5 + 0.5 * Math.sin(clock * 3);
      var gl = ctx.createRadialGradient(0, 4, 1, 0, 4, 26);
      gl.addColorStop(0, 'rgba(255,90,0,' + (0.5 + p * 0.3) + ')');
      gl.addColorStop(1, 'rgba(255,90,0,0)');
      ctx.fillStyle = gl; ctx.fillRect(-30, -24, 60, 56);
      poly([-6, -2, 6, -2, 0, 10], '#b0b6bc', '#555', 1);
      for (var i = 0; i < 3; i++) {                     // 아지랑이
        ctx.strokeStyle = 'rgba(255,230,200,0.5)'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (var y = 0; y > -40; y -= 3) { var xx = 12 + i * 8 + Math.sin(y * 0.3 + clock * 4 + i) * 2; if (y === 0) ctx.moveTo(xx, y); else ctx.lineTo(xx, y); }
        ctx.stroke();
      }
    },

    quake: function () {
      // 금(drawFault)은 화면을 가로질러 따로 그립니다
      // 진원에서 퍼지는 흔들림
      for (var i = 0; i < 3; i++) {
        var r = (clock * 30 + i * 20) % 60;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - r / 60)) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(2, 2, r, 0, TWO_PI); ctx.stroke();
      }
      blob(2, 2, 4, 4, '#ffdd55');
      // 서로 반대로 미끄러지는 화살
      poly([-30, -20, -24, -28, -18, -20], 'rgba(255,255,255,0.8)'); line([-24, -24, -24, -6], 'rgba(255,255,255,0.8)', 3);
      poly([24, 24, 30, 32, 36, 24], 'rgba(255,255,255,0.8)'); line([30, 28, 30, 10], 'rgba(255,255,255,0.8)', 3);
    },

    apple: function () {
      blob(0, 2, 42, 40, '#d8262f');
      blob(0, 2, 38.5, 36.5, '#fff1d0');
      ctx.strokeStyle = 'rgba(200,170,110,0.5)'; ctx.lineWidth = 1.2;
      for (var i = 0; i < 5; i++) {
        var a = -Math.PI / 2 + i * TWO_PI / 5;
        ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(Math.cos(a + 0.3) * 10, 2 + Math.sin(a + 0.3) * 10, Math.cos(a) * 14, 2 + Math.sin(a) * 14); ctx.stroke();
      }
      blob(-4, 0, 2.6, 4.5, '#6b3b1a'); blob(4, 0, 2.6, 4.5, '#6b3b1a');
      line([0, -36, 3, -48], '#6b4a2a', 3);
      ctx.fillStyle = '#5fae3e';
      ctx.beginPath(); ctx.ellipse(12, -44, 9, 4, -0.4, 0, TWO_PI); ctx.fill();
      // 껍질을 가리키는 화살
      var bob = Math.sin(clock * 4) * 2;
      line([46 + bob, -30 - bob, 34, -20], '#fff', 3);
      poly([31, -17, 38, -18, 34, -24], '#fff');
    },

    magma: function () {
      ctx.strokeStyle = 'rgba(255,140,40,0.55)'; ctx.lineWidth = 12;   // 위로 가는 길
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (var y = 0; y >= -130; y -= 5) ctx.lineTo(Math.sin(y * 0.05) * 8, y);
      ctx.stroke();
      var p = 0.5 + 0.5 * Math.sin(clock * 2.5);
      var gl = ctx.createRadialGradient(0, 8, 3, 0, 8, 42 + p * 4);
      gl.addColorStop(0, '#fff3a0');
      gl.addColorStop(0.45, '#ff8a1a');
      gl.addColorStop(1, 'rgba(255,60,0,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(0, 8, 46, 32, 0, 0, TWO_PI); ctx.fill();
      for (var i = 0; i < 6; i++) {                     // 위로 오르는 마그마 방울
        var yy = -((clock * 22 + i * 24) % 140), xx = Math.sin(yy * 0.05) * 8;
        var r = Math.max(2, 7 + yy * 0.03);
        blob(xx, yy, r, r * 1.15, '#ffb347');
        blob(xx - r * 0.3, yy - r * 0.3, r * 0.35, r * 0.35, '#fff0a0');
      }
      for (var b = 0; b < 4; b++) {
        var bp = (clock * 0.7 + b * 0.25) % 1;
        ctx.strokeStyle = 'rgba(255,240,180,' + (1 - bp) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(-24 + b * 16, 14 - bp * 14, 3, 0, TWO_PI); ctx.stroke();
      }
    },

    flow: function () {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, 0, 46, 32, 0, 0, TWO_PI); ctx.stroke();
      for (var i = 0; i < 3; i++) {                     // 아주 천천히 도는 화살
        var a = clock * 0.35 + i * TWO_PI / 3, ax = Math.cos(a) * 46, ay = Math.sin(a) * 32;
        var tx = -Math.sin(a) * 46, ty = Math.cos(a) * 32, tl = Math.sqrt(tx * tx + ty * ty);
        tx /= tl; ty /= tl;
        poly([ax + tx * 9, ay + ty * 9, ax - ty * 6, ay + tx * 6, ax + ty * 6, ay - tx * 6], '#fff');
      }
      // 달팽이 — 맨틀만큼은 아니지만 느림보
      var sx = Math.sin(clock * 0.3) * 8;
      blob(sx + 2, 10, 20, 6, '#f0d0a8');
      line([sx + 16, 6, sx + 20, -6], '#d9b48a', 2); line([sx + 12, 6, sx + 14, -6], '#d9b48a', 2);
      blob(sx + 20, -7, 2, 2, '#333'); blob(sx + 14, -7, 2, 2, '#333');
      blob(sx - 2, -2, 13, 13, '#c98a4b');
      ctx.strokeStyle = '#7a4a20'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (var t = 0; t < 12; t += 0.3) { var rr = 11 - t * 0.85, px = sx - 2 + Math.cos(t) * rr, py = -2 + Math.sin(t) * rr; if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.stroke();
    },

    outer: function () {
      for (var arm = 0; arm < 3; arm++) {               // 출렁이며 도는 쇳물
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (var r = 4; r <= 46; r += 2) {
          var a = arm * TWO_PI / 3 + r * 0.1 + clock * 1.2, px = Math.cos(a) * r, py = Math.sin(a) * r * 0.7;
          if (r === 4) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      // 나침반 — 북쪽을 가리킵니다
      var cx = 30, cy = 28, n = -Math.PI / 2 + Math.sin(clock * 2.2) * 0.25;
      blob(cx, cy, 15, 15, '#ffffff');
      ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#333'; ctx.font = '700 7px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('N', cx, cy - 10);
      poly([cx + Math.cos(n) * 11, cy + Math.sin(n) * 11, cx + Math.cos(n + 1.57) * 3, cy + Math.sin(n + 1.57) * 3, cx - Math.cos(n + 1.57) * 3, cy - Math.sin(n + 1.57) * 3], '#e0302a');
      poly([cx - Math.cos(n) * 11, cy - Math.sin(n) * 11, cx + Math.cos(n + 1.57) * 3, cy + Math.sin(n + 1.57) * 3, cx - Math.cos(n + 1.57) * 3, cy - Math.sin(n + 1.57) * 3], '#3a6ad8');
    },

    inner: function () {
      var g = ctx.createRadialGradient(-12, -14, 3, 0, 0, 36);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, '#fff0b8');
      g.addColorStop(1, '#d9a040');
      blob(0, 0, 34, 34, g);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2;   // 쇠 결정 무늬
      poly([-18, -10, 0, -20, 18, -8, 14, 14, -6, 20, -22, 6], null, 'rgba(255,255,255,0.45)', 1.2);
      line([0, -20, -2, 2, 14, 14], 'rgba(255,255,255,0.4)', 1.2); line([-22, 6, -2, 2, 18, -8], 'rgba(255,255,255,0.4)', 1.2);
      for (var i = 0; i < 4; i++) {                     // 사방에서 꾹 누르는 힘
        var a = Math.PI / 4 + i * Math.PI / 2, d = 48 + Math.sin(clock * 3) * 4;
        var bx = Math.cos(a) * d, by = Math.sin(a) * d, ux = -Math.cos(a), uy = -Math.sin(a);
        line([bx - ux * 6, by - uy * 6, bx + ux * 4, by + uy * 4], 'rgba(120,60,20,0.75)', 4);
        poly([bx + ux * 10, by + uy * 10, bx + uy * 6, by - ux * 6, bx - uy * 6, by + ux * 6], 'rgba(120,60,20,0.75)');
      }
      sparkle(-10, -12, 7, 0.5 + 0.5 * Math.abs(Math.sin(clock * 3)));
      sparkle(14, 8, 4, 0.5 + 0.5 * Math.abs(Math.sin(clock * 2 + 1)));
    },

    center: function (f) {
      var gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 50);
      gl.addColorStop(0, 'rgba(255,255,220,0.95)');
      gl.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = gl; ctx.fillRect(-55, -55, 110, 110);
      ctx.save(); ctx.rotate(clock * 0.5);
      var pts = [];
      for (var i = 0; i < 10; i++) { var r = i % 2 ? 13 : 32, a = -Math.PI / 2 + i * Math.PI / 5; pts.push(Math.cos(a) * r, Math.sin(a) * r); }
      poly(pts, '#ffd23f', '#e0a000', 2);
      ctx.restore();
      var cols = ['#ff6b8b', '#5cc8ff', '#7ed957', '#ffb347', '#b78bff'];
      for (var k = 0; k < 16; k++) {                    // 꽃가루
        var ph = (clock * 0.5 + rnd(k, 1)) % 1, a2 = rnd(k, 2) * TWO_PI, d = 10 + ph * 50;
        ctx.globalAlpha = 1 - ph;
        ctx.fillStyle = cols[k % cols.length];
        ctx.save(); ctx.translate(Math.cos(a2) * d, Math.sin(a2) * d + ph * 10); ctx.rotate(ph * 8 + k);
        ctx.fillRect(-2.5, -1.5, 5, 3);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  };

  /* 만나는 곳의 그림 (Codex, sci/quake/dig-*.webp — 2026-12-20 사용자: 땅속 탐험도 그림으로). ART 와 같은 100칸 상자에 그리고,
     그림은 가만히 있으니 움직임은 흔들기·찌부러뜨리기와 덧그린 것(방울·김·흔들림 고리·화살)으로 냅니다. 그림을 못 받으면 위 ART 로 */
  var DIG = {};
  ['worm', 'fossil', 'subway', 'water', 'warm', 'mine', 'hole', 'quake', 'apple', 'magma', 'flow', 'outer', 'inner', 'center', 'drill'].forEach(function (n) {
    var im = new Image(); im.src = 'sci/quake/dig-' + n + '.webp'; DIG[n] = im;
  });
  var SUN_IMG = new Image(); SUN_IMG.src = 'art/study/sunny.webp';
  function digReady(n) { var im = DIG[n]; return !!(im && im.complete && im.naturalWidth); }
  // 그림 한 장을 (x, y) 가운데에 너비 w 로 — 그린 높이를 돌려줌
  function dpic(n, x, y, w) {
    var im = DIG[n], h = w * im.naturalHeight / im.naturalWidth;
    ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
    return h;
  }
  function wobble(n, w, rx, ry, rot, sq) {
    ctx.save();
    ctx.translate(Math.sin(clock * 0.9) * rx, Math.sin(clock * 1.6) * ry);
    ctx.rotate(Math.sin(clock * 1.6) * rot);
    var k = 1 + Math.sin(clock * 3) * sq;
    ctx.scale(k, 1 / k);
    var h = dpic(n, 0, 0, w);
    ctx.restore();
    return h;
  }
  var DIG_PIC = {
    worm: function () {
      ctx.save(); ctx.transform(1, 0, Math.sin(clock * 3) * 0.06, 1, 0, 0);
      var k = 1 + Math.sin(clock * 4) * 0.04; ctx.scale(k, 1 / k);
      dpic('worm', 0, 0, 98);
      ctx.restore();
    },
    fossil: function (f) {
      dpic('fossil', 0, 0, 100);
      if (f < 2) for (var q = 0; q < 4; q++) sparkle(-30 + q * 22, -24 + (q % 2) * 40, 5, 0.9 * (1 - f / 2));
    },
    subway: function () {
      ctx.save(); ctx.translate(0, Math.abs(Math.sin(clock * 9)) * -1.2);
      dpic('subway', 0, 0, 96);
      ctx.restore();
    },
    water: function () {
      var h = dpic('water', 0, 6, 96);
      for (var d = 0; d < 2; d++) {                     // 똑똑 떨어지는 방울과 파문
        var ph = (clock * 0.9 + d * 0.5) % 1, dx = -12 + d * 22, dy = -48 + ph * 34;
        ctx.fillStyle = '#8fd2ff';
        ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, Math.PI); ctx.lineTo(dx, dy - 8); ctx.closePath(); ctx.fill();
        if (ph > 0.7) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (1 - (ph - 0.7) / 0.3) + ')'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(dx, 6 - h * 0.05, (ph - 0.7) * 50, (ph - 0.7) * 12, 0, 0, TWO_PI); ctx.stroke();
        }
      }
    },
    warm: function () {
      var gl = ctx.createRadialGradient(0, 10, 4, 0, 10, 56);
      gl.addColorStop(0, 'rgba(255,140,60,' + (0.4 + 0.15 * Math.sin(clock * 2)) + ')');
      gl.addColorStop(1, 'rgba(255,140,60,0)');
      ctx.fillStyle = gl; ctx.fillRect(-58, -48, 116, 106);
      dpic('warm', 0, 4, 98);
      for (var i = 0; i < 3; i++) {                     // 김
        var x0 = -16 + i * 16, ph = (clock * 0.6 + i * 0.33) % 1;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - ph)) + ')'; ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (var y = -10; y >= -52; y -= 3) {
          var yy = y - ph * 14, xx = x0 + Math.sin(yy * 0.13 + clock * 3 + i) * 5;
          if (y === -10) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.stroke();
      }
    },
    mine: function () {
      dpic('mine', 0, 0, 100);
      var lamp = 0.35 + 0.12 * Math.sin(clock * 7);
      var lg = ctx.createRadialGradient(8, -22, 2, 8, -22, 30);
      lg.addColorStop(0, 'rgba(255,230,140,' + lamp + ')');
      lg.addColorStop(1, 'rgba(255,230,140,0)');
      ctx.fillStyle = lg; ctx.fillRect(-22, -52, 60, 60);
    },
    hole: function (f, top) {
      var w = 96, h = w * DIG.hole.naturalHeight / DIG.hole.naturalWidth;
      line([-1, top, -1, -h / 2 + 4], '#7d858d', 6);            // 땅 위에서부터 내려온 쇠 막대
      line([-2.5, top, -2.5, -h / 2 + 4], 'rgba(255,255,255,0.35)', 1.5);
      var p = 0.5 + 0.5 * Math.sin(clock * 3);
      ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * p;
      dpic('hole', 0, 0, w);
      ctx.restore();
    },
    quake: function () {
      for (var i = 0; i < 3; i++) {                     // 진원에서 퍼지는 흔들림
        var r = (clock * 30 + i * 20) % 60;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - r / 60)) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(2, 2, r, 0, TWO_PI); ctx.stroke();
      }
      ctx.save(); ctx.translate(Math.sin(clock * 30) * 1.5 * (Math.sin(clock * 2) > 0.3 ? 1 : 0), 0);
      dpic('quake', 0, 0, 96);
      ctx.restore();
    },
    apple: function () {
      dpic('apple', 0, 2, 88);
      var bob = Math.sin(clock * 4) * 2;                // 껍질을 가리키는 화살
      line([54 + bob, -34 - bob, 42, -24], '#fff', 3);
      poly([39, -21, 46, -22, 42, -28], '#fff');
    },
    magma: function () {
      var p = 0.5 + 0.5 * Math.sin(clock * 2.5);
      var gl = ctx.createRadialGradient(0, 10, 3, 0, 10, 52 + p * 4);
      gl.addColorStop(0, 'rgba(255,200,80,0.55)');
      gl.addColorStop(1, 'rgba(255,60,0,0)');
      ctx.fillStyle = gl; ctx.fillRect(-58, -48, 116, 112);
      var k = 1 + Math.sin(clock * 2.5) * 0.05;
      ctx.save(); ctx.translate(0, 30); ctx.scale(k, 1 / k); dpic('magma', 0, -30, 96); ctx.restore();
    },
    flow: function () {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, 0, 50, 36, 0, 0, TWO_PI); ctx.stroke();
      for (var i = 0; i < 3; i++) {                     // 아주 천천히 도는 화살
        var a = clock * 0.35 + i * TWO_PI / 3, ax = Math.cos(a) * 50, ay = Math.sin(a) * 36;
        var tx = -Math.sin(a) * 50, ty = Math.cos(a) * 36, tl = Math.sqrt(tx * tx + ty * ty);
        tx /= tl; ty /= tl;
        poly([ax + tx * 9, ay + ty * 9, ax - ty * 6, ay + tx * 6, ax + ty * 6, ay - tx * 6], '#fff');
      }
      ctx.save(); ctx.translate(Math.sin(clock * 0.3) * 6, 0);
      dpic('flow', 0, 2, 80);
      ctx.restore();
    },
    outer: function () {
      var gl = ctx.createRadialGradient(-8, 0, 4, -8, 0, 54);
      gl.addColorStop(0, 'rgba(255,220,120,' + (0.35 + 0.15 * Math.sin(clock * 2)) + ')');
      gl.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = gl; ctx.fillRect(-60, -50, 120, 100);
      wobble('outer', 98, 0, 2, 0.03, 0.03);
    },
    inner: function () {
      for (var i = 0; i < 4; i++) {                     // 사방에서 꾹 누르는 힘
        var a = Math.PI / 4 + i * Math.PI / 2, d = 50 + Math.sin(clock * 3) * 4;
        var bx = Math.cos(a) * d, by = Math.sin(a) * d, ux = -Math.cos(a), uy = -Math.sin(a);
        line([bx - ux * 6, by - uy * 6, bx + ux * 4, by + uy * 4], 'rgba(120,60,20,0.75)', 4);
        poly([bx + ux * 10, by + uy * 10, bx + uy * 6, by - ux * 6, bx - uy * 6, by + ux * 6], 'rgba(120,60,20,0.75)');
      }
      var k = 1 - Math.abs(Math.sin(clock * 3)) * 0.03;
      ctx.save(); ctx.scale(k, k); dpic('inner', 0, 0, 80); ctx.restore();
      sparkle(-12, -14, 7, 0.5 + 0.5 * Math.abs(Math.sin(clock * 3)));
    },
    center: function () {
      var gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
      gl.addColorStop(0, 'rgba(255,255,220,0.95)');
      gl.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = gl; ctx.fillRect(-55, -55, 110, 110);
      ctx.save(); ctx.translate(0, Math.sin(clock * 2) * 3); ctx.rotate(Math.sin(clock * 1.5) * 0.08);
      dpic('center', 0, 0, 90);
      ctx.restore();
      var cols = ['#ff6b8b', '#5cc8ff', '#7ed957', '#ffb347', '#ffe066'];
      for (var k = 0; k < 16; k++) {                    // 꽃가루
        var ph = (clock * 0.5 + rnd(k, 1)) % 1, a2 = rnd(k, 2) * TWO_PI, d = 10 + ph * 50;
        ctx.globalAlpha = 1 - ph;
        ctx.fillStyle = cols[k % cols.length];
        ctx.save(); ctx.translate(Math.cos(a2) * d, Math.sin(a2) * d + ph * 10); ctx.rotate(ph * 8 + k);
        ctx.fillRect(-2.5, -1.5, 5, 3);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  };

  // 지진 칸: 화면을 가로지르는 금 — 위아래 돌이 서로 어긋납니다
  function drawFault(y, slip) {
    var pts = [];
    for (var x = -10; x <= W + 10; x += 24) pts.push(x, y + (x - W / 2) * 0.12 + (rnd(x, 3) - 0.5) * 10);
    ctx.save();
    ctx.translate(0, -slip / 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1] - 14);
    for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1] - 14);
    ctx.stroke();
    ctx.restore();
    line(pts, '#2a1d16', 4);
    line(pts, 'rgba(255,200,120,' + (0.25 + 0.25 * Math.sin(clock * 6)) + ')', 1.5);
  }

  function qb(a, b, c, t) { return (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c; }

  function drawArt(id, x, y, a, f) {
    var u = a / 100;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(u, u);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (DIG_PIC[id] && digReady(id)) DIG_PIC[id](f, -y / u - 10);
    else ART[id](f, -y / u - 10);
    ctx.restore();
  }

  // 다니의 말풍선 — 굴착기 창 옆
  function drawBubble(x, y, text, side, k) {
    var size = 17;
    ctx.font = size + 'px "Jua", "Nanum Gothic", sans-serif';
    var w = ctx.measureText(text).width + 22, h = size + 16;
    var sc = k < 0.15 ? 0.6 + k / 0.15 * 0.4 : 1;
    var bx = side > 0 ? x : x - w;
    bx = clamp(bx, 4, W - w - 4);
    ctx.save();
    ctx.translate(bx + w / 2, y);
    ctx.scale(sc, sc);
    ctx.translate(-(bx + w / 2), -y);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(58,47,58,0.25)';
    ctx.lineWidth = 2;
    roundRect(bx, y - h / 2, w, h, h / 2);
    ctx.fill(); ctx.stroke();
    var tx = side > 0 ? bx + 6 : bx + w - 6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(tx, y - 5); ctx.lineTo(tx - side * 12, y + 4); ctx.lineTo(tx, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2f3a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 11, y + 1);
    ctx.restore();
  }

  // 굴착기: 노란 몸통 · 창 안의 다니 · 돌아가는 송곳 (뜨거워질수록 붉어집니다)
  // 굴착기 그림(Codex, dig-drill.webp) — 큰 창 자리는 투명이라 그 뒤에 다니 얼굴을 그립니다.
  // 창 자리(가운데·반지름)는 그림에서 잰 비율 — 그림을 바꾸면 다시 재기. 그림 높이를 몸통+송곳(w 의 1.8배)에 맞춤
  var DRILL = { ratio: 304 / 227, winX: 0.498, winY: 0.429, winR: 0.257 };
  var tintCv = null;
  function drawDrillPic(x, tipY, w, temp) {
    var hot = clamp(Math.log(Math.max(temp, 60) / 60) / Math.log(5400 / 60), 0, 1);
    var dh = w * 1.8, dw = dh / DRILL.ratio, top = tipY - dh;
    var wx = x - dw / 2 + DRILL.winX * dw, wy = top + DRILL.winY * dh, wr = DRILL.winR * dw;
    var hop = dig.pop < 0.4 && !dig.done && dig.found > 0 ? -Math.sin(dig.pop / 0.4 * Math.PI) * wr * 0.35 : 0;
    // 창 속 — 다니
    ctx.save();
    ctx.beginPath(); ctx.arc(wx, wy, wr + 2, 0, TWO_PI);
    ctx.fillStyle = '#d6f0ff'; ctx.fill(); ctx.clip();
    if (kidImg.complete && kidImg.naturalWidth) {
      var hs = wr * 2.2;
      ctx.drawImage(kidImg, KID_HEAD.x, KID_HEAD.y, KID_HEAD.w, KID_HEAD.h, wx - hs / 2, wy - hs * 0.46 + hop, hs, hs * KID_HEAD.h / KID_HEAD.w);
    } else emoji('👧', wx, wy + hop, wr * 1.5);
    if (temp > 40) {                                 // 더우면 볼이 빨개지고 땀이 흐릅니다
      ctx.fillStyle = 'rgba(255,80,60,' + (0.12 + hot * 0.2) + ')';
      ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
      var sp = (clock * 0.8) % 1;
      ctx.fillStyle = 'rgba(120,200,255,' + (1 - sp) + ')';
      var dx = wx + wr * 0.55, dy = wy - wr * 0.3 + sp * wr * 0.8 + hop;
      ctx.beginPath(); ctx.arc(dx, dy, wr * 0.11, 0, Math.PI); ctx.lineTo(dx, dy - wr * 0.25); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';         // 유리 반짝
    ctx.beginPath(); ctx.ellipse(wx - wr * 0.4, wy - wr * 0.45, wr * 0.32, wr * 0.16, -0.6, 0, TWO_PI); ctx.fill();
    ctx.restore();
    // 굴착기 — 뜨거워질수록 붉게 (그림만 물들이려고 작은 캔버스에 칠함)
    var im = DIG.drill, spin = dig.hold && !dig.pause && !dig.done ? Math.sin(dig.spin * 40) * 0.6 : 0;
    ctx.save();
    ctx.translate(x, tipY); ctx.rotate(spin * 0.02); ctx.translate(-x, -tipY);
    if (hot > 0.02) {
      if (!tintCv) tintCv = document.createElement('canvas');
      tintCv.width = im.naturalWidth; tintCv.height = im.naturalHeight;
      var tc = tintCv.getContext('2d');
      tc.clearRect(0, 0, tintCv.width, tintCv.height);
      tc.drawImage(im, 0, 0);
      tc.globalCompositeOperation = 'source-atop';
      tc.fillStyle = 'rgba(255,80,30,' + (hot * 0.45).toFixed(3) + ')';
      tc.fillRect(0, 0, tintCv.width, tintCv.height);
      tc.globalCompositeOperation = 'source-over';
      ctx.drawImage(tintCv, x - dw / 2, top, dw, dh);
    } else ctx.drawImage(im, x - dw / 2, top, dw, dh);
    ctx.restore();
  }

  function drawDrill(x, tipY, w, temp) {
    if (digReady('drill')) return drawDrillPic(x, tipY, w, temp);
    var coneH = w * 0.7, bodyH = w * 1.1, top = tipY - coneH - bodyH;
    var hot = clamp(Math.log(Math.max(temp, 60) / 60) / Math.log(5400 / 60), 0, 1);
    // 송곳
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - w * 0.42, tipY - coneH);
    ctx.lineTo(x + w * 0.42, tipY - coneH);
    ctx.lineTo(x, tipY);
    ctx.closePath();
    ctx.fillStyle = mix('#9aa4ae', '#ff7a3a', hot * 0.8);
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = '#5d6670';
    ctx.lineWidth = 3;
    var off = (dig.spin * 60) % 12;
    for (var yy = tipY - coneH - 12 + off; yy < tipY + 12; yy += 12) {
      ctx.beginPath(); ctx.moveTo(x - w, yy - w * 0.25); ctx.lineTo(x + w, yy + w * 0.25); ctx.stroke();
    }
    ctx.restore();
    // 몸통
    ctx.fillStyle = mix('#ffc93c', '#ff6a3c', hot * 0.7);
    roundRect(x - w / 2, top, w, bodyH, w * 0.22);
    ctx.fill();
    // 리벳
    ctx.fillStyle = 'rgba(120,70,0,0.45)';
    [[-0.36, 0.12], [0.36, 0.12], [-0.36, 0.88], [0.36, 0.88]].forEach(function (r) {
      ctx.beginPath(); ctx.arc(x + r[0] * w, top + r[1] * bodyH, w * 0.035, 0, TWO_PI); ctx.fill();
    });
    ctx.strokeStyle = '#c98a00';
    ctx.lineWidth = 3;
    ctx.stroke();
    // 창 + 다니
    var wr = w * 0.34, wy = top + bodyH * 0.48;
    // 만나면 깜짝 놀라 폴짝
    var hop = dig.pop < 0.4 && !dig.done && dig.found > 0 ? -Math.sin(dig.pop / 0.4 * Math.PI) * wr * 0.35 : 0;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, wy, wr, 0, TWO_PI);
    ctx.fillStyle = '#d6f0ff';
    ctx.fill();
    ctx.clip();
    if (kidImg.complete && kidImg.naturalWidth) {
      var hs = wr * 2.2;
      ctx.drawImage(kidImg, KID_HEAD.x, KID_HEAD.y, KID_HEAD.w, KID_HEAD.h, x - hs / 2, wy - hs * 0.46 + hop, hs, hs * KID_HEAD.h / KID_HEAD.w);
    } else {
      emoji('👧', x, wy + hop, wr * 1.5);
    }
    // 더우면 볼이 빨개지고 땀이 흐릅니다
    if (temp > 40) {
      ctx.fillStyle = 'rgba(255,80,60,' + (0.12 + hot * 0.2) + ')';
      ctx.fillRect(x - wr, wy - wr, wr * 2, wr * 2);
      var sp = (clock * 0.8) % 1;
      ctx.fillStyle = 'rgba(120,200,255,' + (1 - sp) + ')';
      var dx = x + wr * 0.55, dy = wy - wr * 0.3 + sp * wr * 0.8 + hop;
      ctx.beginPath(); ctx.arc(dx, dy, wr * 0.11, 0, Math.PI); ctx.lineTo(dx, dy - wr * 0.25); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#7a5a00';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, wy, wr, 0, TWO_PI); ctx.stroke();
    // 위 불빛
    ctx.fillStyle = Math.sin(clock * 6) > 0 ? '#ff5a4a' : '#ffb0a0';
    ctx.beginPath(); ctx.arc(x, top - 4, 5, 0, TWO_PI); ctx.fill();
  }

  // 오른쪽 위 작은 잘라 본 지구 — 다니가 지금 어디쯤인지 (반지름 비율 진짜라 껍질에선 점이 거의 안 움직입니다)
  function drawMiniEarth(g, d) {
    var cx = g.mx, cy = g.my, R = g.mr;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(cx, cy, R + 6, 0, TWO_PI); ctx.fill();
    [[1, '#8fbf6a'], [(6371 - 35) / 6371, '#f08a3c'], [3480 / 6371, '#ffb733'], [1220 / 6371, '#ffeaa0']].forEach(function (L) {
      ctx.fillStyle = L[1];
      ctx.beginPath(); ctx.arc(cx, cy, R * L[0], 0, TWO_PI); ctx.fill();
    });
    var py = cy - R + R * d / 6371;
    ctx.strokeStyle = '#d0281a';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx, cy - R - 2); ctx.lineTo(cx, py); ctx.stroke();
    ctx.fillStyle = '#d0281a';
    ctx.beginPath(); ctx.arc(cx, py, 4.5, 0, TWO_PI); ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    tag('다니는 여기', cx, cy + R + 16, { size: 11, bold: false });
  }

  function tapDig(x, y) {
    for (var i = 0; i < dig.hits.length; i++) {
      var h = dig.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        if (dig.pause) return;   // 처음 읽는 중에는 끊지 않습니다
        var s = STOPS[h.i];
        dig.sel = h.i;
        if (window.SFX) SFX.tap();
        state.prompt = s.say;
        setLabel(s.e + ' ' + s.name);
        bubble(s.wow);
        if (s.art === 'quake') dig.shake = 1;
        speak(s.say);
        return;
      }
    }
  }

  /* ---------- 다 파고 나서: 잘라 본 지구에 판 길 ---------- */

  var cut = { sel: null };

  function earthGeom() {
    var R = Math.min(W * 0.36, H * 0.42);
    var cx = W > H * 1.1 ? W * 0.42 : W / 2;
    return { cx: cx, cy: H * 0.52, R: R };
  }

  function drawCut() {
    ctx.fillStyle = '#eef7ff';
    ctx.fillRect(0, 0, W, H);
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
      if (cut.sel === L.id) {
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
    // 다니가 판 길 — 우리 집에서 한가운데까지
    ctx.strokeStyle = '#3a2016';
    ctx.lineWidth = Math.max(5, R * 0.04);
    ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + R); ctx.stroke();
    ctx.setLineDash([]);
    emoji('🏠', cx, cy - R - 14, 24);
    var bob = Math.sin(clock * 3) * 3;
    if (kidImg.complete && kidImg.naturalWidth) {
      var hs = Math.max(30, R * 0.2);
      ctx.drawImage(kidImg, KID_HEAD.x, KID_HEAD.y, KID_HEAD.w, KID_HEAD.h, cx - hs / 2, cy - hs / 2 + bob, hs, hs * KID_HEAD.h / KID_HEAD.w);
    } else {
      emoji('👧', cx, cy + bob, Math.max(26, R * 0.16));
    }
    tag('반대편 🌊', cx, cy + R + 14, { size: 12, bold: false });
    // 깊이 자
    var right = cx + R + 8 < W - 90;
    DEPTHS.forEach(function (d, j) {
      var y = cy - R + R * d[0] / 6371;
      if (j === 0) y = cy - R + crustPx;
      if (right) {
        ctx.strokeStyle = 'rgba(58,47,58,0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx + 6, y); ctx.lineTo(cx + R + 12, y); ctx.stroke();
        tag(d[1], cx + R + 14, y, { align: 'left', size: 11, bold: false });
      }
    });
    if (cut.sel) tag('👆 ' + layerById(cut.sel).name, W / 2, 18, { size: 15 });
  }

  function layerById(id) { for (var i = 0; i < LAYERS.length; i++) if (LAYERS[i].id === id) return LAYERS[i]; return null; }

  function tapCut(x, y) {
    var g = earthGeom(), d = Math.sqrt(Math.pow(x - g.cx, 2) + Math.pow(y - g.cy, 2));
    if (d > g.R + 16) return;
    var crustPx = Math.max(5, g.R * 0.03);
    var id;
    // 껍질은 얇아서 바깥 16px 까지 껍질로 칩니다
    if (d >= g.R - crustPx - 6) id = 'crust';
    else if (d >= g.R * LAYERS[2].r) id = 'mantle';
    else if (d >= g.R * LAYERS[3].r) id = 'outer';
    else id = 'inner';
    cut.sel = id;
    if (window.SFX) SFX.tap();
    var L = layerById(id);
    say(L.name + ' — ' + L.say);
  }

  function tapInside(x, y) {
    if (dig.done) tapCut(x, y);
    else tapDig(x, y);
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
      prop(h[1], 0, 2, h[1] === '🌳' ? sz * 1.15 : sz * 1.05);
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
      if (p.kind === 'ash') {   // 화산재 — 그림 구름이 퍼지며 옅어짐
        var ai = qimg('ash');
        if (ai.complete && ai.naturalWidth) { ctx.save(); ctx.globalAlpha = clamp(p.life / 3, 0, 0.85); ctx.drawImage(ai, p.x - p.r * 1.4, p.y - p.r, p.r * 2.8, p.r * 2.8 * ai.naturalHeight / ai.naturalWidth); ctx.restore(); return; }
        ctx.fillStyle = 'rgba(110,110,110,' + clamp(p.life / 3, 0, 0.75) + ')';
      }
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
    prop('🚢', shipX, surf(shipX) + 4, 30);
    // 바닷가 집과 사람
    var houseX = g.shore + W * 0.06;
    var lhX = g.shore + W * 0.018;
    prop('lighthouse', lhX, g.sea - landLift(g, lhX) + 1, 40);   // 바닷가 등대
    prop('🏠', houseX, g.sea - landLift(g, houseX) + 1, 28);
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
    UI.scienceStars(el.endStars, state.stars, total);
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
    var r = el.stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!dig.done && onDrill(x, y)) {
      e.preventDefault();
      try { el.stage.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
      dig.daniHold = true; dig.pressAt = clock;
      digPress(true);
      return;
    }
    tapInside(x, y);
  });
  function releaseDani() {
    if (!dig.daniHold) return;
    dig.daniHold = false;
    digPress(false);
    // 톡 누르고 떼면 꾹 누르라고 알려 줍니다
    if (clock - dig.pressAt < 0.3 && !dig.pause && !dig.done) bubble('꾹 누르고 있어 줘!');
  }
  el.stage.addEventListener('pointerup', releaseDani);
  // 손을 어디서 떼든 꾹이 풀립니다 — 자막 덮개가 단추 위에 뜨면 단추가 떼는 것을 못 받아서 꾹이 남아 있었음 (2026-12-08)
  document.addEventListener('pointerup', function () { if (dig.hold && !dig.daniHold) digPress(false); });
  document.addEventListener('pointercancel', function () { if (dig.hold) digPress(false); dig.daniHold = false; });
  el.stage.addEventListener('pointercancel', releaseDani);
  el.stage.addEventListener('contextmenu', function (e) { if (state.act === 'inside') e.preventDefault(); });
  el.stage.style.touchAction = 'none';   // 꾹 누르는 동안 화면이 끌려가지 않게

  // 굴착기·잠수함을 누를 수 있다는 표시 — 한 번도 안 눌렀을 땐 숨 쉬는 테두리와 👆 꾹!, 누르는 동안엔 노란 빛
  function drawPressHint(x, cy, w, started, holding) {
    if (!started) {
      var p = 0.5 + 0.5 * Math.sin(clock * 4);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 + 0.4 * p) + ')';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(x, cy, w * (1.05 + 0.12 * p), 0, TWO_PI); ctx.stroke();
      emoji('👆', x + w * 0.75, cy + w * 0.75 + Math.sin(clock * 6) * 5, Math.max(28, w * 0.45));
      tag('꾹!', x - w * 0.95, cy - w * 0.9, { size: 15, bg: '#fff3bf' });
    } else if (holding) {
      ctx.strokeStyle = 'rgba(255,214,60,0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, cy, w * 1.08, 0, TWO_PI); ctx.stroke();
    }
  }

  /* ---------- 그리기 · 흐름 ---------- */

  var clock = 0, last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    if (state.playing) {
      if (state.act === 'inside') stepDig(dt);
      else if (state.act === 'quake') stepQuake(dt);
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
      UI.scienceControl(b, o.text);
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
      b.innerHTML = '<img class="mode-art" src="' + a.art + '" alt=""><span class="mn">' + a.name + '</span>' +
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
    TTS.speak(text, LANG, { onend: once, wait: !!then });
    setTimeout(once, TTS.holdMs ? TTS.holdMs(text, 1000 + text.length * 200) : 1000 + text.length * 200);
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
