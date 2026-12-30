/* =========================================================================
 * 다니랜드 - 바다 탐험 (sea.html) — 과학 › 🌋 지구
 *
 * 땅속 탐험(quake.js)에서 굴착기 창에 다니 얼굴이 나오는 것을 다은이가 좋아해서, 사용자가
 * '바다도 땅속처럼 — 다니가 잠수함을 타고' 를 청했습니다 (2026-12-07). 새 카드로 만들고 퀴즈도 넣기로 정했습니다.
 * 뼈대는 땅속 탐험과 같습니다 — 꾹 누르는 단추로 내려가다 만나는 곳(`STOPS`)마다 멈춰 한두 문장을 읽고,
 * 칸과 칸 사이는 화면에서 같은 거리라 깊어질수록 깊이 숫자가 빨리 돕니다. 오른쪽 위 깊이 막대(진짜 비율)의 점은
 * 처음 여러 곳을 지나도록 거의 안 움직입니다 — 그것이 '바다가 얼마나 깊은지' 의 그림입니다.
 *
 * 놀이 2가지
 *   dive : 잠수함 탐험 — ⬇️ 꾹 잠수. 산호초에서 마리아나 해구 바닥(10935m)까지 열세 곳(👀 n/13).
 *          200m 에서 햇빛이 거의 사라져 잠수함 불을 켭니다. 다 내려가면 진짜 비율로 그린 바다 단면에
 *          지나온 곳과 에베레스트(넣어도 2km 가 잠김)를 보여 주고, 지나온 곳을 누르면 다시 읽습니다.
 *   quiz : 퀴즈 열 문제 — 카드의 ⭐ 는 이것만
 *
 * 진짜인 것
 *   - 만나는 곳의 깊이(`STOPS`): 공기통 잠수 40m 쯤까지 · 햇빛 200m · 깜깜한 바다 1000m · 향유고래 2000m ·
 *     넓은 바다 바닥 4000m 쯤(평균 3700m) · 해구 6000m 부터 · 물고기가 사는 가장 깊은 곳 8000m 쯤(꼼치) ·
 *     에베레스트 8849m · 챌린저 해연 10935m.
 *   - 물 온도(`TEMPS`, 따뜻한 바다 기준 — 깊은 바다는 2~4도, 맨 밑은 눌려서 조금 올라 2.5도쯤)와
 *     물이 누르는 힘(10m 마다 공기만큼 더해짐 — 1 + 깊이/10 배).
 *   - 단면 그림(`drawMap`)의 세로는 진짜 비율이고, 에베레스트도 같은 비율로 넣었습니다.
 * 진짜가 아닌 것
 *   - 잠수 중 칸 사이의 화면 거리(같게 둠), 생물 크기, 바다 밑 모양(단면의 땅 모양은 그림).
 *   - 바다 밑 굴뚝(열수구)은 해구가 아니라 바다 밑 산줄기에 있습니다 — 길 옆에 둔 것은 보여 주려는 것.
 *
 * 기록 키: daniland.best.sea.quiz · daniland.best.sea(카드의 ⭐), 마지막 놀이는 daniland.seaAct.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var BEST_KEY = 'daniland.best.sea';
  var ACT_KEY = 'daniland.seaAct';
  var TWO_PI = Math.PI * 2;
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var PRAISE = ['바다 박사!', '최고예요!', '척척박사!'];

  var ACTS = [
    { id: 'dive', name: '잠수함 탐험', art: 'art/study/fish.webp', desc: '꾹 눌러 잠수해요 — 바다에서 가장 깊은 곳까지 무엇을 만날까?' },
    { id: 'quiz', name: '퀴즈',       art: 'art/english/quiz.webp', desc: '열 문제를 풀어요' }
  ];

  // 퀴즈 — 첫 보기가 정답 (보일 때는 섞습니다)
  var QUIZ = [
    { e: '🐠', q: '산호초는 어떤 바다에 있을까요?', a: ['☀️ 햇빛이 드는 얕은 바다', '🌑 깜깜하고 깊은 바다', '🧊 꽁꽁 언 바다 밑'],
      why: '산호는 햇빛이 있어야 살 수 있어서, 햇빛이 환히 드는 얕고 따뜻한 바다에 산호초가 생겨요.' },
    { e: '🔦', q: '바다 깊이 내려가면 왜 깜깜해질까요?', a: ['☀️ 햇빛이 깊이까지 못 들어와서', '🐟 물고기가 불을 꺼서', '🌙 바닷속은 늘 밤이라서'],
      why: '햇빛은 물을 지나면서 점점 줄어들어요. 200미터쯤이면 거의 안 닿고, 1000미터 아래는 아주 깜깜해요.' },
    { e: '🏮', q: '초롱아귀는 머리의 불빛으로 무엇을 할까요?', a: ['🐟 작은 물고기를 꾀어 잡아먹어요', '📖 책을 읽어요', '🚦 길을 알려 줘요'],
      why: '깜깜한 바다에서는 불빛이 눈에 잘 띄어요. 작은 물고기가 불빛을 보고 다가오면 꿀꺽!' },
    { e: '🐋', q: '향유고래는 깊이 내려갈 때 어떻게 숨을 쉴까요?', a: ['😤 숨을 꾹 참아요', '🐟 아가미로 쉬어요', '🤿 공기통을 메요'],
      why: '고래는 물고기가 아니라 우리처럼 공기로 숨을 쉬어요. 물 위에서 숨을 크게 쉬고 한 시간쯤 참으며 내려가요.' },
    { e: '💪', q: '바다 깊이 내려갈수록 물이 누르는 힘은 어떻게 될까요?', a: ['⬆️ 점점 세져요', '⬇️ 점점 약해져요', '➖ 똑같아요'],
      why: '위에 있는 물이 많아질수록 더 세게 눌러요. 10미터 내려갈 때마다 공기가 누르는 만큼씩 더해져요.' },
    { e: '🛟', q: '깊이 가는 잠수함은 왜 아주 튼튼하게 만들까요?', a: ['💪 물이 아주 세게 눌러서', '🦈 상어가 물어서', '🎀 예뻐 보이려고'],
      why: '가장 깊은 곳에서는 물이 누르는 힘이 공기의 1000배가 넘어요. 약한 잠수함은 찌그러져요.' },
    { e: '🌊', q: '바다에서 가장 깊은 곳은 어디일까요?', a: ['🕳️ 마리아나 해구', '🏞️ 한강', '🛁 욕조'],
      why: '태평양의 마리아나 해구예요. 가장 깊은 곳이 1만 935미터, 11킬로미터쯤 돼요.' },
    { e: '🏔️', q: '가장 높은 산 에베레스트를 가장 깊은 바다에 넣으면 어떻게 될까요?', a: ['🌊 산꼭대기까지 물에 다 잠겨요', '⛰️ 산꼭대기가 물 밖으로 나와요', '💦 바다가 넘쳐요'],
      why: '에베레스트는 8849미터, 가장 깊은 바다는 1만 935미터라서 산을 넣어도 2킬로미터나 물에 잠겨요.' },
    { e: '♨️', q: '바다 밑 굴뚝에서 나오는 뜨거운 물은 무엇이 데웠을까요?', a: ['🔥 땅속 마그마', '☀️ 해', '🐋 고래'],
      why: '바닷물이 바다 밑 땅속으로 스며들었다가 마그마 가까이에서 뜨거워져 굴뚝으로 뿜어 나와요.' },
    { e: '🦑', q: '눈이 농구공만큼 큰 바다 동물은 누구일까요?', a: ['🦑 대왕오징어', '🦀 꽃게', '🐡 복어'],
      why: '대왕오징어의 눈은 농구공만 해요. 어두운 바다에서도 잘 보려고 눈이 커요.' },
    { e: '🐢', q: '바다거북은 어떻게 숨을 쉴까요?', a: ['🌬️ 물 위로 올라와 공기로 쉬어요', '🐟 아가미로 물속에서 쉬어요', '😶 숨을 안 쉬어요'],
      why: '바다거북은 물고기가 아니라 파충류라서 물 위에 코를 내밀고 공기로 숨을 쉬어요.' },
    { e: '🤿', q: '공기통을 멘 잠수부는 얼마나 깊이 내려갈까요?', a: ['🤿 40미터쯤', '🐋 2000미터', '🕳️ 바다 맨 밑까지'],
      why: '사람은 공기통이 있어도 40미터쯤까지만 내려가요. 더 깊이는 튼튼한 잠수함을 타야 해요.' },
    { e: '🧩', q: '바다 밑의 아주 깊은 골짜기, 해구는 어떻게 생겼을까요?', a: ['🧩 판이 다른 판 밑으로 들어가서', '🐋 고래가 파서', '🌧️ 비가 많이 와서'],
      why: '땅 껍질 조각인 판 하나가 다른 판 밑으로 파고들면서 깊은 골짜기가 생겼어요. 그래서 해구 둘레엔 지진도 많아요.' },
    { e: '❄️', q: '깊은 바다의 물은 어떨까요?', a: ['❄️ 냉장고 안처럼 차가워요', '🛁 목욕물처럼 따뜻해요', '♨️ 펄펄 끓어요'],
      why: '햇빛이 닿지 않는 깊은 바다는 2도에서 4도쯤으로, 냉장고 안처럼 차가워요.' },
    { e: '🦐', q: '바다에서 가장 깊은 곳에도 생물이 살까요?', a: ['🦐 네, 작은 새우 같은 동물이 살아요', '🚫 아무것도 없어요', '🦖 공룡이 살아요'],
      why: '가장 깊은 곳에도 옆새우라는 작은 새우 같은 동물이 살아요. 바다는 어디에나 생물이 있어요.' }
  ];
  var QUIZ_ROUNDS = 10;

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
    act: UI.loadValue(ACT_KEY) || 'dive',
    playing: false,
    deck: [], round: 0, stars: 0, locked: false,
    prompt: ''
  };
  if (!findAct(state.act)) state.act = 'dive';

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
    ctx.fillStyle = '#000';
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

  function hexRgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(c1, c2, k) {
    var a = hexRgb(c1), b = hexRgb(c2);
    k = clamp(k, 0, 1);
    return 'rgb(' + Math.round(lerp(a[0], b[0], k)) + ',' + Math.round(lerp(a[1], b[1], k)) + ',' + Math.round(lerp(a[2], b[2], k)) + ')';
  }

  // 같은 b·k 면 늘 같은 값 (꾸밈 자리)
  function rnd(b, k) { var s = Math.sin(b * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }

  /* =====================================================================
   * 🐋 잠수함 탐험
   * ===================================================================== */

  var STOPS = [
    { d: 0,     e: '🚢', name: '바다 위' },
    { d: 5,     e: '🐠', name: '산호초', art: 'reef', wow: '알록달록!',
      say: '5미터 — 햇빛이 환한 얕은 바다예요. 산호초 사이에 알록달록한 물고기가 숨어 살아요.' },
    { d: 12,    e: '🐢', name: '바다거북', art: 'turtle', wow: '거북아, 안녕!',
      say: '12미터 — 바다거북이 헤엄쳐요. 물고기가 아니라서 숨은 물 위에 올라가 공기로 쉬어요.' },
    { d: 35,    e: '🤿', name: '잠수부', art: 'diver', wow: '아저씨, 안녕!',
      say: '35미터 — 공기통을 멘 잠수부예요. 사람은 공기통이 있어도 40미터쯤까지만 내려와요. 물이 점점 세게 누르거든요.' },
    { d: 200,   e: '💡', name: '어두워지는 곳', art: 'dusk', wow: '어두워졌다! 불 켜!',
      say: '200미터 — 햇빛이 거의 닿지 않아서 어둑어둑해요. 잠수함 불을 켜요! 물은 점점 차가워져요.' },
    { d: 500,   e: '🦑', name: '대왕오징어', art: 'squid', wow: '눈이 엄청 커!',
      say: '500미터 — 대왕오징어예요. 눈이 농구공만 해서 어두운 바다에서도 잘 봐요.' },
    { d: 1000,  e: '🏮', name: '초롱아귀', art: 'angler', wow: '불빛이다!',
      say: '1000미터 — 햇빛이 하나도 없는 깜깜한 바다예요. 초롱아귀는 머리의 불빛으로 작은 물고기를 꾀어 잡아먹어요.' },
    { d: 2000,  e: '🐋', name: '향유고래', art: 'whale', wow: '우와, 고래다!',
      say: '2000미터 — 향유고래가 숨을 꾹 참고 여기까지 내려와 오징어를 잡아요. 한 시간쯤 숨을 참을 수 있어요.' },
    { d: 2500,  e: '♨️', name: '바다 밑 굴뚝', art: 'vent', wow: '굴뚝에서 연기가?!',
      say: '2500미터 — 바다 밑 굴뚝에서 400도나 되는 뜨거운 물이 까맣게 뿜어 나와요. 땅속 마그마가 데운 물이에요. 둘레에 관벌레와 게가 모여 살아요.' },
    { d: 4000,  e: '🐙', name: '덤보문어', art: 'dumbo', wow: '귀가 펄럭펄럭!',
      say: '4000미터 — 넓은 바다 바닥은 대부분 이만큼 깊어요. 귀처럼 생긴 지느러미를 펄럭이는 덤보문어가 살아요.' },
    { d: 6000,  e: '🥒', name: '해구', art: 'trench', wow: '골짜기로 들어간다!',
      say: '6000미터 — 바다 바닥의 깊은 골짜기, 해구로 들어가요. 판 하나가 다른 판 밑으로 파고들어서 생겼어요. 해삼이 느릿느릿 기어요.' },
    { d: 8000,  e: '🐟', name: '꼼치', art: 'snail', wow: '말랑말랑 물고기!',
      say: '8000미터 — 물고기가 사는 가장 깊은 곳이에요. 말랑말랑한 꼼치가 살아요. 더 깊으면 물고기도 살지 못해요.' },
    { d: 8849,  e: '🏔️', name: '에베레스트만큼', art: 'everest', wow: '산이 쏙 들어가겠다!',
      say: '8849미터 — 세상에서 가장 높은 산, 에베레스트의 높이만큼 내려왔어요. 그런데 바다는 아직 2킬로미터나 더 깊어요!' },
    { d: 10935, e: '🎯', name: '가장 깊은 곳', art: 'bottom', wow: '도착이다!',
      say: '바다에서 가장 깊은 곳, 마리아나 해구의 바닥이에요. 1만 935미터, 11킬로미터쯤이에요. 물이 누르는 힘이 공기의 1000배가 넘어요. 그래도 작은 옆새우가 살아요!' }
  ];
  var LAST_STOP = STOPS.length - 1;
  var DEEPEST = STOPS[LAST_STOP].d;
  var LIGHT_STOP = 4;               // '어두워지는 곳' — 여기서 잠수함 불을 켭니다
  // 물 온도 [깊이 m, 도] — 따뜻한 바다 기준, 사이는 곧게 잇습니다
  var TEMPS = [[0, 27], [50, 25], [100, 22], [200, 15], [500, 8], [1000, 4.5], [2000, 2.8], [4000, 1.6], [6000, 1.6], [8000, 2], [10935, 2.5]];
  // 물 빛깔 [깊이 m, 색] — 깊이의 로그로 섞습니다
  var WATER = [[0, '#6fd0f2'], [30, '#329fd6'], [200, '#12558f'], [1000, '#082545'], [4000, '#04172d'], [11000, '#020b18']];
  var DIVE_SPEED = 1 / 2.4;         // 한 칸을 2.4초에
  var KID_HEAD = { x: 150, y: 100, w: 300, h: 310 };   // dress/costume-dani.webp 에서 얼굴 칸 (땅속 탐험과 같음)
  var kidImg = new Image();
  kidImg.src = 'dress/costume-dani.webp';
  // 그림 (Codex, sci/sea/ — 2026-12-20 사용자: 캔버스 그림이 남아 있음). 못 받으면 아래 캔버스 그림(ART·fish·jelly·drawSub)으로 그립니다.
  // 물빛·햇살·불빛·깊이 막대·다 내려간 뒤의 단면은 원리를 보여 주는 그림이라 캔버스 그대로입니다.
  var pic = {};
  ['reef', 'turtle', 'diver', 'jelly', 'squid', 'angler', 'whale', 'vent', 'dumbo', 'cucumber', 'snailfish', 'amphipod',
   'sub', 'prop', 'everest', 'ship', 'fish1', 'fish2', 'fish3', 'fish4', 'jelly-s', 'gull'].forEach(function (n) {
    var im = new Image();
    im.src = 'sci/sea/' + n + '.webp';
    pic[n] = im;
  });
  pic.sun = new Image();
  pic.sun.src = 'art/study/sunny.webp';
  function ready(n) { var im = pic[n]; return !!(im && im.complete && im.naturalWidth); }
  // 그림 한 장을 (x, y) 가운데에 너비 w 로 — 높이는 그림 비율대로. 돌려준 값은 그린 높이
  function art(n, x, y, w, flip) {
    var im = pic[n], h = w * im.naturalHeight / im.naturalWidth;
    if (flip) {
      ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1);
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
    }
    return h;
  }

  var dive = { v: 0, found: 0, hold: false, pause: false, done: false, spin: 0, pop: 0, bits: [], hits: [], sel: null,
               bubble: null, cheerT: 3, started: false, lights: false, lightT: 0, blubT: 0, creakT: 6 };
  // 바다 층마다 다니가 혼잣말로 하는 것
  var FEEL = {
    sun:  ['보글보글~', '물이 시원해!', '물고기 안녕!'],
    dusk: ['파랗다 파래!', '점점 어두워져'],
    dark: ['깜깜해!', '반짝이는 게 있어!', '하나도 안 무서워!'],
    deep: ['끼익… 튼튼해!', '물이 꾹꾹 눌러!', '거의 다 왔어!']
  };

  function diveDepth(v) {
    if (v <= 0) return 0;
    if (v >= LAST_STOP) return DEEPEST;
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

  function waterAt(d) {
    var l = Math.log(d + 10);
    for (var i = 1; i < WATER.length; i++) {
      if (d <= WATER[i][0]) {
        var a = WATER[i - 1], b = WATER[i];
        return mix(a[1], b[1], (l - Math.log(a[0] + 10)) / (Math.log(b[0] + 10) - Math.log(a[0] + 10)));
      }
    }
    return WATER[WATER.length - 1][1];
  }

  function zoneOf(d) { return d < 200 ? 'sun' : (d < 1000 ? 'dusk' : (d < 6000 ? 'dark' : 'deep')); }

  function comma(n) {
    n = String(Math.round(n));
    return n.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function fmtDepth(d) { return d < 10 ? (Math.round(d * 10) / 10) + 'm' : comma(d) + 'm'; }
  function fmtTemp(t) { return t < 10 ? (Math.round(t * 10) / 10) + '도' : Math.round(t) + '도'; }
  // 물이 누르는 힘 — 10m 마다 공기 하나만큼 (바다 위의 공기 1 포함)
  function pressAt(d) { return 1 + d / 10; }

  function diveGeom() {
    var sw = clamp(W * 0.24, 96, 170), subY = H * 0.42;
    var A = clamp(Math.min(W * 0.32, H * 0.45), 80, 190);
    // 폰은 오른쪽 생물이 막대 바로 밑까지 오므로 막대를 생물 위에서 끝냅니다
    var gh = W < 600 ? clamp(subY - A / 2 - 44, 60, 220) : clamp(H * 0.42, 110, 220);
    return {
      sw: sw, A: A,
      sx: W / 2,
      subY: subY,
      seg: Math.max(H * 0.7, 220),
      gx: W - 20, gy: 16, gh: gh
    };
  }

  function startDive() {
    dive.v = 0; dive.found = 0; dive.hold = false; dive.pause = false; dive.done = false;
    dive.spin = 0; dive.pop = 0; dive.bits = []; dive.sel = null; dive.lights = false; dive.lightT = 0;
    dive.bubble = null; dive.cheerT = 3; dive.started = false; dive.creakT = 6;
    map.hits = [];
    el.score.textContent = '👀 0/' + LAST_STOP;
    el.bar.style.width = '0%';
    hideSay();
    setLabel('⬇️ 다니를 꾹 누르면 잠수해요');
    state.prompt = '바다는 얼마나 깊을까요? 다니와 잠수함을 타고 바다에서 가장 깊은 곳까지 내려가 봐요! 다니를 꾹 누르거나 아래 잠수 단추를 꾹 누르세요.';
    setTimeout(function () { speak(state.prompt); }, 300);
    ctrlDive();
  }

  function ctrlDive() {
    if (dive.done) {
      buildCtrl([{ text: '🔁 다시 잠수', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); startDive(); } }]);
      return;
    }
    buildCtrl([{ text: '⬇️ 꾹 잠수', big: true, go: true, hold: divePress }]);
    dive.btn = el.ctrl.querySelector('.chip.hold');
  }

  // 잠수 — 아래 단추를 꾹 눌러도, 잠수함(다니)을 꾹 눌러도 됩니다 (땅속 탐험과 같은 규칙, 2026-12-08)
  function divePress(on) {
    dive.hold = on;
    if (dive.btn) dive.btn.classList.toggle('pressing', on);
    if (on && !dive.started) { dive.started = true; bubble('출발!'); if (window.SFX && SFX.bubble) SFX.bubble(); }
  }

  function onSub(x, y) {
    var g = diveGeom();
    return Math.abs(x - g.sx) < g.sw * 0.7 && Math.abs(y - g.subY) < g.sw * 0.55;
  }

  function bubble(text) { dive.bubble = { text: text, t: 0 }; }

  function stepDive(dt) {
    dive.pop += dt;
    if (dive.lights) dive.lightT += dt;
    if (dive.bubble) { dive.bubble.t += dt; if (dive.bubble.t > 2.6) dive.bubble = null; }
    for (var i = dive.bits.length - 1; i >= 0; i--) {
      var p = dive.bits[i];
      p.t += dt; p.x += (p.vx + Math.sin(p.t * 6 + p.ph) * 14) * dt; p.y += p.vy * dt;
      if (p.t > p.life) dive.bits.splice(i, 1);
    }
    if (dive.done || dive.pause || !dive.hold) return;
    var g = diveGeom(), d = diveDepth(dive.v), next = dive.found + 1;
    dive.v = Math.min(next, dive.v + dt * DIVE_SPEED);
    dive.spin += dt;
    // 물을 채우는 공기 방울(위로) · 프로펠러 거품
    if (dive.bits.length < 70 && Math.random() < 0.6) {
      var L = g.sw, R = L * 0.3;
      var fromTop = Math.random() < 0.5;
      dive.bits.push({ x: g.sx + (fromTop ? (Math.random() - 0.5) * L * 0.5 : -L * 0.55), y: g.subY + (fromTop ? -R : 0),
                       vx: (Math.random() - 0.5) * 20, vy: -70 - Math.random() * 70, t: 0, life: 1.4, r: 2 + Math.random() * 4, ph: Math.random() * 6 });
    }
    dive.blubT -= dt;
    if (dive.blubT <= 0) { if (window.SFX && SFX.bubble) SFX.bubble(); dive.blubT = 0.7 + Math.random() * 0.5; }
    if (d > 6000) {
      dive.creakT -= dt;
      if (dive.creakT <= 0) { if (window.SFX && SFX.creak) SFX.creak(); dive.creakT = 5 + Math.random() * 4; }
    }
    dive.cheerT -= dt;
    if (dive.cheerT <= 0) {
      var c = FEEL[zoneOf(d)];
      dive.cheerT = 4 + Math.random() * 3;
      bubble(c[Math.floor(Math.random() * c.length)]);
    }
    if (dive.v >= next) arrive(next);
  }

  function arrive(i) {
    var s = STOPS[i];
    dive.found = i;
    dive.pause = true;
    dive.pop = 0;
    dive.sel = i;
    dive.cheerT = 4;
    bubble(s.wow);
    if (i === LIGHT_STOP) { dive.lights = true; dive.lightT = 0; }
    if (window.SFX) { if (SFX.ping) SFX.ping(); else SFX.pop(); }
    el.score.textContent = '👀 ' + i + '/' + LAST_STOP;
    el.bar.style.width = Math.round(i / LAST_STOP * 100) + '%';
    state.prompt = s.say;
    setLabel(s.e + ' ' + s.name);
    speak(s.wow + ' ' + s.say, function () {
      if (i === LAST_STOP) return finishDive();
      setTimeout(function () { dive.pause = false; }, 400);
    });
  }

  function finishDive() {
    dive.done = true;
    dive.hold = false;
    dive.sel = null;
    map.sel = null;
    if (window.SFX) SFX.finish();
    ctrlDive();
    say('이만큼 내려왔어요! 이 그림은 바다 깊이를 진짜 비율로 그린 거예요. 에베레스트 산을 넣어도 다 잠겨요. 지나온 곳을 눌러 봐요.');
  }

  function drawDiveAct() {
    if (dive.done) return drawMap();
    drawDive();
  }

  function drawDive() {
    var g = diveGeom(), sw = g.sw, sx = g.sx, seg = g.seg;
    var cam = dive.v;
    function yOf(v) { return g.subY + (v - cam) * seg; }
    function vOf(y) { return cam + (y - g.subY) / seg; }
    var surfY = yOf(-0.32);           // 바다 위 — 처음엔 잠수함이 물 바로 밑에 떠 있습니다
    var d0 = diveDepth(cam);

    ctx.fillStyle = waterAt(d0);
    ctx.fillRect(0, 0, W, H);

    // 하늘 · 해 · 배
    if (surfY > 0) {
      var sky = ctx.createLinearGradient(0, surfY - H, 0, surfY);
      sky.addColorStop(0, '#8fd0ff');
      sky.addColorStop(1, '#e4f6ff');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, surfY);
      if (ready('sun')) art('sun', W * 0.12, surfY - H * 0.3, 44);
      else emoji('☀️', W * 0.12, surfY - H * 0.3, 34);
      if (ready('ship')) art('ship', sx + sw * 0.95, surfY - 24 + Math.sin(clock * 1.5) * 2, 76);
      else emoji('🚢', sx + sw * 0.9, surfY - 22 + Math.sin(clock * 1.5) * 2, 54);
      var gx = W * 0.3 + Math.sin(clock * 0.7) * 30;
      if (ready('gull')) art('gull', gx, surfY - H * 0.22 + Math.sin(clock * 3) * 3, 40, Math.cos(clock * 0.7) < 0);
      else emoji('🐦', gx, surfY - H * 0.22, 22);
    }
    // 물 — 줄마다 그 깊이의 색
    var y0 = Math.max(0, Math.floor(surfY));
    for (var y = y0; y < H; y += 3) {
      ctx.fillStyle = waterAt(diveDepth(vOf(y + 1.5)));
      ctx.fillRect(0, y, W, 3);
    }
    // 물결
    if (surfY > -10 && surfY < H) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.moveTo(0, surfY);
      for (var wx = 0; wx <= W; wx += 8) ctx.lineTo(wx, surfY + Math.sin(wx * 0.04 + clock * 2) * 3);
      ctx.lineTo(W, surfY + 6); ctx.lineTo(0, surfY + 6); ctx.closePath(); ctx.fill();
    }
    // 햇살 — 얕은 데서만
    var sunK = clamp(1 - Math.log(d0 + 1) / Math.log(220), 0, 1);
    if (sunK > 0) {
      for (var r = 0; r < 5; r++) {
        var rx = (r + 0.5) * W / 5 + Math.sin(clock * 0.4 + r) * 20;
        var top = Math.max(0, surfY);
        var grd = ctx.createLinearGradient(0, top, 0, top + H);
        grd.addColorStop(0, 'rgba(255,255,255,' + (0.18 * sunK) + ')');
        grd.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.moveTo(rx - 14, top); ctx.lineTo(rx + 14, top); ctx.lineTo(rx + 70, top + H); ctx.lineTo(rx + 10, top + H); ctx.closePath(); ctx.fill();
      }
    }
    drawDeco(g, yOf, vOf, surfY);
    drawWalls(yOf, vOf);
    // 맨 밑 진흙 바닥
    var floorY = yOf(LAST_STOP) + sw * 0.55;
    if (floorY < H) {
      ctx.fillStyle = '#3d362f';
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var fx = 0; fx <= W; fx += 12) ctx.lineTo(fx, floorY + Math.sin(fx * 0.05) * 4 + rnd(fx, 2) * 4);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(0, floorY + 4, W, 3);
    }

    // 잠수함 불빛 — 생물보다 먼저 그려야 오른쪽 생물이 빛에 덮이지 않습니다
    var diving = dive.hold && !dive.pause && !dive.done;
    var bob = diving ? 0 : Math.sin(clock * 1.6) * 3;
    var tilt = diving ? 0.1 : Math.sin(clock * 1.1) * 0.03;
    drawSubLight(sx, g.subY + bob, sw, tilt);
    // 만난 것들 — 움직이는 그림 (다음 것은 ❓). 잠수함은 프로펠러까지 몸 길이의 0.65 배 옆으로 나옵니다
    dive.hits = [];
    var half = sw * 0.66;
    var A = g.A;
    for (var j = 1; j <= Math.min(LAST_STOP, dive.found + 1); j++) {
      var sy = yOf(j);
      if (sy < -A || sy > H + A) continue;
      var left = j % 2 === 0;
      var room = left ? sx - half - 10 : W - sx - half - 10;
      var a = Math.min(A, room * 0.92);
      var ex = left ? sx - half - 6 - a / 2 : sx + half + 6 + a / 2;
      if (j > dive.found) {
        ctx.globalAlpha = 0.45 + 0.2 * Math.sin(clock * 4);
        emoji('❓', ex, sy, a * 0.45);
        ctx.globalAlpha = 1;
        continue;
      }
      var s = STOPS[j];
      var f = j === dive.found ? dive.pop : 99;
      var pop = f < 0.4 ? 0.6 + 0.4 * ease(f / 0.4) + 0.15 * Math.sin(f / 0.4 * Math.PI) : 1;
      // 깜깜한 데서는 잠수함 불이 비춘 것처럼 둘레를 밝힙니다
      if (STOPS[j].d >= 200) {
        var lg = ctx.createRadialGradient(ex, sy, a * 0.1, ex, sy, a * 0.75);
        lg.addColorStop(0, 'rgba(150,210,255,0.28)');
        lg.addColorStop(1, 'rgba(150,210,255,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(ex - a, sy - a, a * 2, a * 2);
      }
      if (dive.sel === j) {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.beginPath(); ctx.arc(ex, sy, a * 0.6, 0, TWO_PI); ctx.fill();
      }
      drawArt(s.art, ex, sy, a * pop, f);
      var t = tag(s.name, ex, sy + a * 0.5 + 10, { size: 12 });
      dive.hits.push({ i: j, x: ex - a / 2, y: sy - a / 2, w: a, h: a + t.h + 14 });
    }
    // 공기 방울
    dive.bits.forEach(function (p) {
      var k = p.t / p.life;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 * (1 - k)) + ')';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TWO_PI); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.5 * (1 - k)) + ')';
      ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.3, 0, TWO_PI); ctx.fill();
    });
    // 잠수함
    drawSub(sx, g.subY + bob, sw, d0, tilt);
    drawPressHint(sx, g.subY + bob, sw * 0.62, dive.started, diving);
    // 다니의 말 — 그 칸 그림의 반대쪽
    if (dive.bubble) {
      var bs = dive.found % 2 === 0 ? 1 : -1;
      drawBubble(sx + bs * (sw / 2 + 4), g.subY - sw * 0.42, dive.bubble.text, bs, dive.bubble.t);
    }
    // 깊이 · 온도 · 누르는 힘
    tag('⬇️ 깊이 ' + fmtDepth(d0), 8, 20, { align: 'left', size: 15 });
    tag('🌡️ ' + fmtTemp(tempAt(d0)), 8, 50, { align: 'left', size: 15, color: tempAt(d0) < 5 ? '#1d5fae' : '#3a2f3a' });
    tag('💪 누르는 힘 ' + comma(pressAt(d0)) + '배', 8, 80, { align: 'left', size: 13 });
    drawGauge(g, d0);
  }

  // 꾸밈 — 얕은 데는 물고기 떼, 어스름엔 해파리, 깜깜한 데는 반짝이는 불빛과 '바다 눈'(가라앉는 작은 부스러기)
  function drawDeco(g, yOf, vOf, surfY) {
    var bTop = Math.floor(vOf(Math.max(0, surfY)) * 5), bBot = Math.ceil(vOf(H) * 5);
    for (var b = Math.max(0, bTop); b <= bBot; b++) {
      for (var k = 0; k < 3; k++) {
        var v = (b + rnd(b, k)) / 5, yy = yOf(v), d = diveDepth(v), z = zoneOf(d);
        var xx = rnd(b, k + 9) * W;
        if (z === 'sun') {
          var dir = rnd(b, k + 2) < 0.5 ? -1 : 1, sp = 18 + rnd(b, k + 3) * 20;
          var ci = Math.floor(rnd(b, k + 4) * 4);
          var col = ['#ffb347', '#ffe066', '#7fd1ff', '#ff8fa3'][ci];
          for (var n = 0; n < 3; n++) {
            var fx = ((xx + dir * clock * sp + n * 22) % (W + 60) + W + 60) % (W + 60) - 30;
            var fy = yy + n * 9 - 9 + Math.sin(clock * 2 + n) * 2;
            if (ready('fish' + (ci + 1))) art('fish' + (ci + 1), fx, fy, 24, dir < 0);
            else fish(fx, fy, 9, dir, col);
          }
        } else if (z === 'dusk') {
          var jx = xx + Math.sin(clock * 0.5 + b) * 16, jy = yy + Math.sin(clock * 1.2 + k) * 8;
          var jr = 10 + rnd(b, k + 5) * 6;
          if (ready('jelly-s')) {
            ctx.globalAlpha = 0.6;
            ctx.save(); ctx.translate(jx, jy); ctx.scale(1 + Math.sin(clock * 3 + b) * 0.06, 1 - Math.sin(clock * 3 + b) * 0.06);
            art('jelly-s', 0, jr * 0.4, jr * 2);
            ctx.restore();
            ctx.globalAlpha = 1;
          } else {
            jelly(jx, jy, jr, 'rgba(200,170,255,0.55)');
          }
        } else {
          var tw = Math.max(0, Math.sin(clock * (1 + rnd(b, k + 6)) + b * 3 + k));
          ctx.fillStyle = 'rgba(120,255,230,' + (0.8 * tw) + ')';
          ctx.beginPath(); ctx.arc(xx, yy, 2 + tw * 2, 0, TWO_PI); ctx.fill();
          ctx.fillStyle = 'rgba(120,255,230,' + (0.15 * tw) + ')';
          ctx.beginPath(); ctx.arc(xx, yy, 9 * tw + 2, 0, TWO_PI); ctx.fill();
        }
      }
    }
    // 바다 눈 — 화면에 붙어 천천히 가라앉습니다 (깊을수록 잘 보임)
    var d0 = diveDepth(dive.v);
    if (d0 > 150) {
      var k2 = clamp(Math.log(d0 / 150) / Math.log(20), 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,' + (0.5 * k2) + ')';
      for (var s = 0; s < 40; s++) {
        var px = rnd(s, 1) * W + Math.sin(clock * 0.5 + s) * 6;
        var py = ((rnd(s, 2) * H + clock * (6 + rnd(s, 3) * 8) - dive.v * g.seg * 0.15) % H + H) % H;
        ctx.fillRect(px, py, 1.6, 1.6);
      }
    }
  }

  // 해구 벽 — 6000m 부터 양쪽에 바위 벽이 생깁니다
  function drawWalls(yOf, vOf) {
    var vStart = 10;                 // STOPS[10] = 6000m (해구)
    var y0 = Math.max(0, yOf(vStart - 0.5));
    if (y0 >= H) return;
    for (var y = Math.floor(y0); y < H; y += 6) {
      var v = vOf(y), k = clamp((v - (vStart - 0.5)) / 1.2, 0, 1);
      var w = W * 0.075 * k;
      if (w < 1) continue;
      var j1 = rnd(Math.floor(y + dive.v * 300) % 997, 1) * 8, j2 = rnd(Math.floor(y + dive.v * 300) % 997, 2) * 8;
      ctx.fillStyle = '#1e1b24';
      ctx.fillRect(0, y, w + j1, 6);
      ctx.fillRect(W - w - j2, y, w + j2, 6);
    }
  }

  // 깊이 막대 — 0 ~ 10935m 진짜 비율. 점은 처음 여러 곳을 지나도록 거의 안 움직입니다
  function drawGauge(g, d) {
    var x = g.gx, top = g.gy, h = g.gh, w = 12;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    roundRect(x - w / 2 - 4, top - 4, w + 8, h + 8, 8); ctx.fill();
    for (var i = 0; i < h; i += 2) {
      ctx.fillStyle = waterAt(DEEPEST * i / h);
      ctx.fillRect(x - w / 2, top + i, w, 2);
    }
    var py = top + h * d / DEEPEST;
    ctx.fillStyle = '#ffd23f';
    ctx.strokeStyle = '#7a5a00';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, py, 6, 0, TWO_PI); ctx.fill(); ctx.stroke();
    tag('다니는 여기', x, top + h + 18, { size: 11, bold: false, align: 'right' });
  }

  /* ---------- 작은 생물 (화면 단위) ---------- */

  function fish(x, y, s, dir, body, stripes) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * s / 16, s / 16);
    var wag = Math.sin(clock * 9 + x * 0.1) * 0.3;
    ctx.save(); ctx.translate(-13, 0); ctx.rotate(wag);
    poly([2, 0, -10, -8, -10, 8], body);
    ctx.restore();
    blob(0, 0, 16, 9, body);
    if (stripes) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 9, 0, 0, TWO_PI); ctx.clip();
      [[-7, 4], [4, 4]].forEach(function (s2) {
        ctx.fillStyle = '#222'; ctx.fillRect(s2[0] - 1, -10, s2[1] + 2, 20);
        ctx.fillStyle = '#fff'; ctx.fillRect(s2[0], -10, s2[1], 20);
      });
      ctx.restore();
    }
    blob(9, -2, 2.8, 2.8, '#fff'); blob(9.7, -2, 1.5, 1.5, '#222');
    ctx.restore();
  }

  function jelly(x, y, r, col) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.quadraticCurveTo(x, y + r * 0.35, x - r, y); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.5;
    for (var i = 0; i < 4; i++) {
      var tx = x - r * 0.6 + i * r * 0.4;
      ctx.beginPath(); ctx.moveTo(tx, y);
      ctx.quadraticCurveTo(tx + Math.sin(clock * 3 + i) * 4, y + r, tx + Math.sin(clock * 3 + i + 1) * 3, y + r * 1.8);
      ctx.stroke();
    }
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
    poly([x, y - r, x + r * 0.25, y - r * 0.25, x + r, y, x + r * 0.25, y + r * 0.25, x, y + r, x - r * 0.25, y + r * 0.25, x - r, y, x - r * 0.25, y - r * 0.25],
         'rgba(255,255,255,' + a + ')');
  }
  function bubbles(x, y, n, spread) {
    for (var i = 0; i < n; i++) {
      var ph = (clock * 0.7 + i / n) % 1;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - ph)) + ')'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(x + Math.sin(ph * 9 + i) * spread, y - ph * 40, 2 + ph * 2.5, 0, TWO_PI); ctx.stroke();
    }
  }

  var ART = {
    reef: function () {
      blob(0, 42, 52, 10, '#f3dca2');
      // 가지 산호
      [[-34, '#ff7a8a'], [26, '#ffa64d']].forEach(function (c, ci) {
        var bx = c[0];
        line([bx, 40, bx, 8], c[1], 6);
        line([bx, 22, bx - 10, 6, bx - 12, -6], c[1], 5);
        line([bx, 18, bx + 9, 2, bx + 8, -12], c[1], 5);
        line([bx, 8, bx + 2, -8], c[1], 5);
        blob(bx - 12, -7, 3.5, 3.5, c[1]); blob(bx + 8, -13, 3.5, 3.5, c[1]); blob(bx + 2, -9, 3.5, 3.5, c[1]);
        if (ci === 1) for (var p = 0; p < 4; p++) blob(bx - 6 + p * 5, 30 - p * 6, 1.6, 1.6, 'rgba(255,255,255,0.6)');
      });
      // 뇌산호
      blob(2, 34, 16, 10, '#c9a0e8');
      ctx.strokeStyle = 'rgba(120,70,160,0.6)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-10, 32); ctx.bezierCurveTo(-4, 26, 2, 38, 8, 30); ctx.bezierCurveTo(12, 26, 14, 34, 14, 34); ctx.stroke();
      // 말미잘 — 살랑살랑
      for (var t = 0; t < 9; t++) {
        var ax = 40 + (t - 4) * 2.2, tip = Math.sin(clock * 2 + t * 0.6) * 6;
        line([ax, 40, ax + (t - 4) * 1.6 + tip * 0.5, 26, ax + (t - 4) * 2.4 + tip, 16], '#7be0b0', 3);
      }
      // 흰동가리 — 산호 둘레를 돕니다
      var a = clock * 0.9, fx = Math.cos(a) * 26, fy = -16 + Math.sin(a * 2) * 6;
      fish(fx, fy, 15, -Math.sin(a) >= 0 ? 1 : -1, '#ff8c1a', true);
      fish(-Math.cos(a + 2) * 30, -32 + Math.sin(a * 1.5) * 4, 10, Math.sin(a + 2) >= 0 ? 1 : -1, '#4aa8ff');
      bubbles(-20, 0, 3, 3);
    },

    turtle: function () {
      ctx.save();
      ctx.translate(Math.sin(clock * 0.6) * 6, Math.sin(clock * 1.2) * 4);
      var fl = Math.sin(clock * 2.4) * 0.45;
      // 지느러미 (뒤 → 앞)
      ctx.save(); ctx.translate(-22, 12); ctx.rotate(0.6 - fl * 0.5); blob(-6, 0, 11, 5, '#8fbf6a'); ctx.restore();
      ctx.save(); ctx.translate(14, 14); ctx.rotate(0.5 + fl); blob(10, 0, 20, 6, '#8fbf6a'); ctx.restore();
      ctx.save(); ctx.translate(14, -14); ctx.rotate(-0.5 - fl); blob(10, 0, 20, 6, '#8fbf6a'); ctx.restore();
      // 등딱지
      blob(-4, 0, 32, 22, '#4f7f3a');
      blob(-4, -1, 28, 18, '#6f9f4f');
      ctx.strokeStyle = '#3f6a2c'; ctx.lineWidth = 1.6;
      poly([-12, -8, 2, -8, 8, 0, 2, 8, -12, 8, -18, 0], null, '#3f6a2c', 1.6);
      line([-12, -8, -18, -16], '#3f6a2c', 1.6); line([2, -8, 8, -16], '#3f6a2c', 1.6);
      line([-12, 8, -18, 16], '#3f6a2c', 1.6); line([2, 8, 8, 16], '#3f6a2c', 1.6);
      // 머리
      blob(34, -1, 10, 8, '#a8cf82');
      blob(38, -4, 2.4, 2.4, '#222'); blob(38.6, -4.6, 0.8, 0.8, '#fff');
      ctx.strokeStyle = '#4f7f3a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(37, 1, 4, 0.2, 1.4); ctx.stroke();
      ctx.restore();
      bubbles(44, -10, 2, 2);
    },

    diver: function () {
      ctx.save();
      ctx.translate(0, Math.sin(clock * 1.4) * 3);
      var kick = Math.sin(clock * 4) * 0.35;
      // 다리 · 오리발
      [[1, kick], [-1, -kick]].forEach(function (L) {
        ctx.save(); ctx.translate(-18, 4 + L[0] * 3); ctx.rotate(L[1]);
        line([0, 0, -20, 0], '#2b2f3a', 6);
        poly([-20, -3, -34, -9, -34, 9, -20, 3], '#ffcc00');
        ctx.restore();
      });
      // 몸 · 공기통
      ctx.fillStyle = '#2b2f3a'; roundRect(-22, -6, 36, 14, 7); ctx.fill();
      ctx.fillStyle = '#e6553a'; roundRect(-18, -16, 26, 9, 4); ctx.fill();
      ctx.fillStyle = '#c0c6cc'; ctx.fillRect(8, -15, 4, 6);
      // 팔
      line([8, 2, 22, 10], '#2b2f3a', 5);
      // 머리 · 물안경
      blob(22, -2, 9, 8, '#f2c9a0');
      ctx.fillStyle = '#2b2f3a'; ctx.beginPath(); ctx.arc(22, -4, 9.5, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#7fd1ff'; roundRect(22, -6, 9, 6, 2.5); ctx.fill();
      ctx.strokeStyle = '#2b2f3a'; ctx.lineWidth = 1.5; ctx.stroke();
      blob(28, 4, 2.4, 2.4, '#555');
      line([12, -11, 26, 4], '#555', 1.4);
      ctx.restore();
      bubbles(30, -8, 4, 3);
    },

    dusk: function () {
      // 위는 아직 파랗고 아래로 갈수록 깜깜 — 그 사이를 해파리가 지나갑니다
      var gr = ctx.createLinearGradient(0, -48, 0, 48);
      gr.addColorStop(0, 'rgba(90,170,230,0.85)');
      gr.addColorStop(1, 'rgba(5,20,40,0.85)');
      ctx.fillStyle = gr;
      roundRect(-46, -46, 92, 92, 18); ctx.fill();
      for (var r = 0; r < 3; r++) {                 // 희미해지는 햇살
        var rx = -24 + r * 22;
        var lg = ctx.createLinearGradient(0, -46, 0, 10);
        lg.addColorStop(0, 'rgba(255,255,255,0.35)');
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = lg;
        poly([rx - 4, -46, rx + 4, -46, rx + 12, 10, rx + 2, 10], lg);
      }
      var p = 0.55 + 0.35 * Math.sin(clock * 3);
      var jy = 8 + Math.sin(clock * 1.2) * 6;
      var gl = ctx.createRadialGradient(0, jy, 2, 0, jy, 30);
      gl.addColorStop(0, 'rgba(210,170,255,' + (0.6 * p) + ')');
      gl.addColorStop(1, 'rgba(210,170,255,0)');
      ctx.fillStyle = gl; ctx.fillRect(-40, jy - 30, 80, 60);
      var squeeze = 1 + Math.sin(clock * 3) * 0.12;
      ctx.save(); ctx.translate(0, jy); ctx.scale(squeeze, 1 / squeeze);
      jelly(0, 0, 16, 'rgba(230,200,255,0.9)');
      ctx.restore();
      blob(-5, jy - 6, 2, 3, 'rgba(255,255,255,0.8)');
    },

    squid: function () {
      ctx.save();
      ctx.translate(Math.sin(clock * 0.8) * 4, Math.sin(clock * 1.3) * 3);
      ctx.rotate(-0.5);
      // 다리 여덟 + 긴 다리 둘
      for (var i = 0; i < 8; i++) {
        var by = -9 + i * 2.6, wv = Math.sin(clock * 3 + i);
        ctx.strokeStyle = '#c4473a'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-14, by);
        ctx.quadraticCurveTo(-32, by + wv * 6, -42, by * 1.6 + wv * 8);
        ctx.stroke();
      }
      [[-1, 0], [1, 1.5]].forEach(function (L) {
        ctx.strokeStyle = '#c4473a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-14, L[0] * 4);
        ctx.quadraticCurveTo(-40, L[0] * 14 + Math.sin(clock * 2 + L[1]) * 8, -54, L[0] * 20 + Math.sin(clock * 2.5 + L[1]) * 10);
        ctx.stroke();
        blob(-54, L[0] * 20 + Math.sin(clock * 2.5 + L[1]) * 10, 4, 2.5, '#c4473a');
      });
      // 몸통 · 지느러미
      poly([40, 0, 52, -8, 50, 8], '#d9503f');
      ctx.fillStyle = '#e0604e';
      ctx.beginPath(); ctx.moveTo(-14, -12); ctx.quadraticCurveTo(20, -16, 46, 0); ctx.quadraticCurveTo(20, 16, -14, 12); ctx.closePath(); ctx.fill();
      for (var s = 0; s < 6; s++) blob(4 + s * 6, -3 + (s % 2) * 6, 1.6, 1.6, 'rgba(150,40,30,0.5)');
      // 머리 · 아주 큰 눈
      blob(-12, 0, 10, 12, '#e0604e');
      blob(-12, 0, 9, 9, '#ffffff');
      blob(-13, 0.5, 6, 6, '#1d1d2a');
      blob(-15, -2, 1.8, 1.8, '#ffffff');
      ctx.restore();
    },

    angler: function () {
      var p = 0.6 + 0.4 * Math.sin(clock * 3);
      // 꾀임 불빛 둘레
      var gl = ctx.createRadialGradient(26, -34, 1, 26, -34, 34);
      gl.addColorStop(0, 'rgba(180,255,240,' + (0.7 * p) + ')');
      gl.addColorStop(1, 'rgba(180,255,240,0)');
      ctx.fillStyle = gl; ctx.fillRect(-10, -70, 72, 72);
      // 작은 물고기 — 불빛에 다가갔다가 놀라서 달아납니다
      var ph = (clock * 0.35) % 1, fx = 50 - ph * 22;
      if (ph < 0.85) fish(fx, -34 + Math.sin(clock * 3) * 2, 7, -1, '#9fc4d8');
      // 몸
      blob(-4, 4, 28, 24, '#3d3550');
      blob(-10, 12, 18, 10, '#4a4160');
      poly([-30, 4, -48, -10, -48, 18], '#3d3550');                // 꼬리
      poly([-6, -18, 4, -28, 8, -18], '#3d3550');                  // 등지느러미
      // 입과 이빨
      ctx.fillStyle = '#1a1424';
      ctx.beginPath(); ctx.moveTo(24, -2); ctx.quadraticCurveTo(4, 8, 24, 18); ctx.quadraticCurveTo(28, 8, 24, -2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (var t = 0; t < 4; t++) {
        poly([22 - t * 3, 1 + t * 1.2, 19 - t * 3, 1 + t * 1.2, 20.5 - t * 3, 6 + t * 1.2], '#fff');
        poly([22 - t * 3, 15 - t * 0.6, 19 - t * 3, 15 - t * 0.6, 20.5 - t * 3, 10 - t * 0.6], '#fff');
      }
      // 눈
      blob(8, -6, 4, 4, '#f6f0c8'); blob(8.5, -6, 2, 2, '#111');
      // 낚싯대와 불빛
      ctx.strokeStyle = '#5a5070'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(2, -20); ctx.quadraticCurveTo(14, -48, 26, -36); ctx.stroke();
      blob(26, -34, 5, 5, 'rgba(210,255,245,' + (0.6 + 0.4 * p) + ')');
      blob(25, -35, 2, 2, '#ffffff');
    },

    whale: function () {
      ctx.save();
      ctx.translate(Math.sin(clock * 0.5) * 4, 0);
      ctx.rotate(0.28);                                            // 머리를 숙이고 내려갑니다
      var tf = Math.sin(clock * 1.8) * 0.4;
      // 꼬리
      ctx.save(); ctx.translate(-40, -2); ctx.rotate(tf);
      ctx.fillStyle = '#7a8798';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -4, -18, -16); ctx.quadraticCurveTo(-12, -2, -18, 14); ctx.quadraticCurveTo(-10, 4, 0, 0); ctx.fill();
      ctx.restore();
      // 몸 — 네모난 큰 머리
      ctx.fillStyle = '#8795a6';
      ctx.beginPath();
      ctx.moveTo(-40, -2);
      ctx.quadraticCurveTo(-20, -12, 0, -16);
      ctx.lineTo(42, -16);
      ctx.quadraticCurveTo(52, -15, 52, -4);
      ctx.lineTo(52, 4);
      ctx.quadraticCurveTo(50, 12, 36, 12);
      ctx.lineTo(0, 14);
      ctx.quadraticCurveTo(-20, 10, -40, 2);
      ctx.closePath(); ctx.fill();
      // 아래턱 · 주름
      line([10, 13, 44, 11], '#56606e', 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.2;
      for (var w = 0; w < 4; w++) { ctx.beginPath(); ctx.moveTo(-20 + w * 8, -9); ctx.quadraticCurveTo(-18 + w * 8, 0, -20 + w * 8, 8); ctx.stroke(); }
      // 눈 · 가슴지느러미
      blob(30, 3, 2.6, 2.6, '#111'); blob(30.6, 2.3, 0.8, 0.8, '#fff');
      ctx.save(); ctx.translate(18, 10); ctx.rotate(0.6 + tf * 0.5); blob(4, 0, 7, 3, '#7a8798'); ctx.restore();
      ctx.restore();
      // 잡으러 가는 오징어
      ctx.save(); ctx.translate(40, 36 + Math.sin(clock * 2) * 3); ctx.rotate(0.3);
      blob(0, 0, 8, 3.5, '#e8a090');
      for (var t = 0; t < 4; t++) line([-7, -1.5 + t, -14, -3 + t * 2 + Math.sin(clock * 4 + t)], '#e8a090', 1.2);
      ctx.restore();
    },

    vent: function () {
      // 바닥
      blob(0, 44, 52, 8, '#2e2824');
      // 굴뚝
      poly([-20, 44, -14, 10, -11, -12, -4, -14, 0, 0, 6, 20, 12, 44], '#3b322e', '#221c19', 1.5);
      ctx.strokeStyle = 'rgba(255,120,40,' + (0.5 + 0.3 * Math.sin(clock * 4)) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-10, 30); ctx.lineTo(-6, 18); ctx.lineTo(-9, 8); ctx.stroke();
      // 뿜어 나오는 까만 물
      for (var i = 0; i < 8; i++) {
        var ph = (clock * 0.45 + i / 8) % 1;
        var r = 4 + ph * 14;
        ctx.fillStyle = 'rgba(25,20,22,' + (0.85 * (1 - ph)) + ')';
        ctx.beginPath(); ctx.arc(-7 + Math.sin(ph * 6 + i) * 5 * ph, -14 - ph * 50, r, 0, TWO_PI); ctx.fill();
      }
      // 아지랑이
      ctx.strokeStyle = 'rgba(255,200,150,0.35)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (var y = -14; y > -40; y -= 3) { var x = -16 + Math.sin(y * 0.4 + clock * 5) * 2; if (y === -14) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
      // 관벌레 — 하얀 대롱과 빨간 머리
      for (var t = 0; t < 5; t++) {
        var tx = 18 + t * 6, top = 18 - (t % 2) * 8, sw2 = Math.sin(clock * 2 + t) * 2;
        line([tx, 44, tx + sw2 * 0.5, top], '#f2efe6', 3.4);
        blob(tx + sw2, top - 3, 3.2, 4.2, '#e0303a');
      }
      // 하얀 게
      var cx = -32 + Math.sin(clock * 1.2) * 6;
      blob(cx, 38, 7, 4.5, '#f4f1ea');
      line([cx - 6, 38, cx - 11, 34], '#f4f1ea', 1.6); line([cx + 6, 38, cx + 11, 34], '#f4f1ea', 1.6);
      line([cx - 4, 41, cx - 8, 45], '#f4f1ea', 1.4); line([cx + 4, 41, cx + 8, 45], '#f4f1ea', 1.4);
      blob(cx - 2, 35, 1, 1, '#333'); blob(cx + 2, 35, 1, 1, '#333');
    },

    dumbo: function () {
      ctx.save();
      ctx.translate(0, Math.sin(clock * 1.4) * 6);
      var fl = Math.sin(clock * 3) * 0.5;
      // 귀 지느러미
      ctx.save(); ctx.translate(-16, -16); ctx.rotate(-0.5 + fl); blob(-8, 0, 12, 6, '#f6b7a8'); ctx.restore();
      ctx.save(); ctx.translate(16, -16); ctx.rotate(0.5 - fl); blob(8, 0, 12, 6, '#f6b7a8'); ctx.restore();
      // 다리 우산
      ctx.fillStyle = 'rgba(240,160,150,0.85)';
      ctx.beginPath(); ctx.moveTo(-22, 4);
      for (var i = 0; i <= 8; i++) {
        var x = -22 + i * 5.5, y = 24 + (i % 2 ? -4 : 2) + Math.sin(clock * 2 + i) * 2 * (1 - fl * 0.3);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(22, 4); ctx.closePath(); ctx.fill();
      // 머리
      blob(0, -6, 22, 20, '#f4a495');
      blob(-6, -14, 7, 5, 'rgba(255,255,255,0.35)');
      blob(-8, -2, 3.4, 3.4, '#2a1d22'); blob(8, -2, 3.4, 3.4, '#2a1d22');
      blob(-7, -3, 1.1, 1.1, '#fff'); blob(9, -3, 1.1, 1.1, '#fff');
      blob(-13, 4, 3, 1.6, 'rgba(255,110,120,0.5)'); blob(13, 4, 3, 1.6, 'rgba(255,110,120,0.5)');
      ctx.restore();
      // 바닥
      blob(0, 46, 50, 6, 'rgba(90,80,70,0.8)');
    },

    trench: function () {
      // 진흙 바닥 · 지나간 자국
      blob(0, 30, 52, 16, '#4a4038');
      var x = -26 + ((clock * 4) % 52);
      ctx.strokeStyle = 'rgba(30,25,20,0.5)'; ctx.lineWidth = 3;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(-40, 28); ctx.lineTo(x - 18, 26); ctx.stroke();
      ctx.setLineDash([]);
      // 해삼 — 느릿느릿
      var sq = 1 + Math.sin(clock * 2) * 0.08;
      ctx.save(); ctx.translate(x, 20); ctx.scale(sq, 1 / sq);
      ctx.fillStyle = 'rgba(245,170,195,0.9)';
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 8, 0, 0, TWO_PI); ctx.fill();
      for (var f = 0; f < 6; f++) blob(-14 + f * 6, 7, 1.8, 2.6, 'rgba(230,140,170,0.95)');
      for (var s = 0; s < 4; s++) line([-10 + s * 7, -7, -11 + s * 7, -12 + Math.sin(clock * 3 + s)], 'rgba(245,170,195,0.9)', 1.6);
      blob(16, -1, 1.4, 1.4, '#5a2a3a');
      ctx.restore();
      // 판이 밑으로 파고드는 화살
      var b = Math.sin(clock * 2) * 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-44, -26 + b); ctx.quadraticCurveTo(-24, -24 + b, -10, -6 + b); ctx.stroke();
      poly([-6, -2 + b, -14, -6 + b, -8, -12 + b], 'rgba(255,255,255,0.7)');
      ctx.font = '700 9px "Nanum Gothic", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText('판', -46, -34);
    },

    snail: function () {
      ctx.save();
      ctx.translate(Math.sin(clock * 0.7) * 6, Math.sin(clock * 1.1) * 4);
      // 말랑한 몸 — 꼬리로 갈수록 가늘어지며 꿈틀
      var pts = [];
      for (var i = 0; i <= 12; i++) {
        var t = i / 12, x = 16 - t * 60, y = Math.sin(clock * 3 - t * 4) * 4 * t;
        pts.push([x, y, 14 * (1 - t) + 1.5]);
      }
      for (var j = pts.length - 1; j >= 0; j--) blob(pts[j][0], pts[j][1], pts[j][2], pts[j][2] * 0.9, 'rgba(250,210,215,0.85)');
      blob(10, -2, 10, 7, 'rgba(255,230,235,0.5)');
      // 비치는 속
      blob(2, 2, 6, 4, 'rgba(230,150,170,0.6)');
      // 눈 · 입
      blob(18, -4, 2.6, 2.6, '#2a1d22'); blob(18.6, -4.6, 0.8, 0.8, '#fff');
      line([24, 3, 27, 2], '#c08090', 1.2);
      ctx.restore();
      bubbles(-30, 10, 2, 2);
    },

    everest: function () {
      // 산 — 같은 높이만큼 내려온 것을 견줍니다
      poly([-48, 40, -14, -34, -4, -24, 6, -40, 48, 40], '#8a8f9e', '#6a6f7e', 1.5);
      poly([-14, -34, -4, -24, 6, -40, 14, -26, 6, -22, -2, -16, -10, -22, -20, -22], '#ffffff');
      // 깃발
      line([6, -40, 6, -56], '#5a4a3a', 1.6);
      var fl = Math.sin(clock * 6) * 2;
      poly([6, -56, 20, -52 + fl, 6, -48], '#ff5a5a');
      // 높이 자
      var b = Math.sin(clock * 2) * 1.5;
      line([40, 40, 40, -40], 'rgba(255,255,255,0.85)', 1.6);
      line([36, -40, 44, -40], 'rgba(255,255,255,0.85)', 1.6);
      line([36, 40, 44, 40], 'rgba(255,255,255,0.85)', 1.6);
      ctx.save(); ctx.translate(46, b); ctx.rotate(-Math.PI / 2);
      ctx.font = '700 10px "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillStyle = '#ffffff'; ctx.fillText('8,849m', 0, 0);
      ctx.restore();
    },

    bottom: function (f) {
      blob(0, 34, 54, 14, '#4a4038');
      // 옆새우 — 퐁퐁 뜁니다
      for (var i = 0; i < 4; i++) {
        var ph = (clock * 0.8 + i * 0.27) % 1, hop = Math.sin(ph * Math.PI) * 14;
        var x = -34 + i * 20 + ph * 6, y = 26 - hop;
        ctx.strokeStyle = 'rgba(250,235,215,0.95)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y, 5, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
        line([x + 5, y, x + 9, y - 5], 'rgba(250,235,215,0.95)', 1);
        blob(x + 4, y - 2, 0.9, 0.9, '#222');
      }
      // 다니의 깃발
      line([30, 34, 30, -14], '#d9d2c6', 2);
      var fl = Math.sin(clock * 3) * 2;
      poly([30, -14, 50, -9 + fl, 30, -4], '#ffd23f', '#c99a00', 1);
      emoji('⭐', 38, -9 + fl * 0.5, 8);
      // 반짝이 꽃가루
      var cols = ['#ff6b8b', '#5cc8ff', '#7ed957', '#ffb347', '#b78bff'];
      for (var k = 0; k < 14; k++) {
        var p2 = (clock * 0.5 + rnd(k, 1)) % 1, a2 = rnd(k, 2) * TWO_PI, d = 10 + p2 * 44;
        ctx.globalAlpha = 1 - p2;
        ctx.fillStyle = cols[k % cols.length];
        ctx.save(); ctx.translate(Math.cos(a2) * d, -10 + Math.sin(a2) * d * 0.6); ctx.rotate(p2 * 8 + k);
        ctx.fillRect(-2.5, -1.5, 5, 3);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (f < 2) sparkle(-20, -26, 6, 0.9 * (1 - f / 2));
    }
  };

  // 만나는 곳의 그림(Codex) — ART 와 같은 100칸 상자. 그림은 가만히 있고 움직임은 흔들기·찌부러뜨리기와 덧그린 것(방울·불빛·연기)
  var PIC_ART = {
    reef: function () {
      ctx.save(); ctx.transform(1, 0, Math.sin(clock * 1.5) * 0.04, 1, 0, 0);
      art('reef', 0, 4, 98);
      ctx.restore();
      bubbles(-24, -20, 3, 3);
    },
    turtle: function () {
      ctx.save();
      ctx.translate(Math.sin(clock * 0.6) * 6, Math.sin(clock * 1.2) * 4); ctx.rotate(Math.sin(clock * 1.2) * 0.06);
      art('turtle', 0, 0, 98);
      ctx.restore();
      bubbles(46, -16, 2, 2);
    },
    diver: function () {
      ctx.save();
      ctx.translate(Math.sin(clock * 0.5) * 4, Math.sin(clock * 1.4) * 3); ctx.rotate(Math.sin(clock * 1.4) * 0.05);
      art('diver', 0, 0, 98);
      ctx.restore();
      bubbles(30, -24, 3, 3);
    },
    dusk: function () {
      var p = 0.55 + 0.35 * Math.sin(clock * 3), jy = Math.sin(clock * 1.2) * 6;
      var gl = ctx.createRadialGradient(0, jy, 4, 0, jy, 46);
      gl.addColorStop(0, 'rgba(255,220,190,' + (0.45 * p) + ')');
      gl.addColorStop(1, 'rgba(160,210,255,0)');
      ctx.fillStyle = gl; ctx.fillRect(-50, jy - 50, 100, 100);
      var sq = 1 + Math.sin(clock * 3) * 0.08;
      ctx.save(); ctx.translate(0, jy); ctx.scale(sq, 1 / sq);
      art('jelly', 0, 0, 70);
      ctx.restore();
    },
    squid: function () {
      var s = Math.sin(clock * 3) * 0.05;
      ctx.save();
      ctx.translate(Math.sin(clock * 0.8) * 4, Math.sin(clock * 1.3) * 3); ctx.scale(1 + s, 1 - s);
      art('squid', 0, 0, 100);
      ctx.restore();
    },
    angler: function () {
      var p = 0.6 + 0.4 * Math.sin(clock * 3), by = Math.sin(clock * 1.2) * 3;
      // 작은 물고기 — 불빛에 다가갔다가 놀라서 달아납니다
      var ph = (clock * 0.35) % 1;
      if (ph < 0.85 && ready('fish3')) art('fish3', 60 - ph * 16, -26 + Math.sin(clock * 3) * 2, 16, true);
      var h = art('angler', 0, by, 96);
      // 꾀임 불빛 — 그림 속 전구 자리(그림의 가로 0.917 · 세로 0.237)
      var lx = -48 + 0.917 * 96, ly = by - h / 2 + 0.237 * h;
      var gl = ctx.createRadialGradient(lx, ly, 1, lx, ly, 26);
      gl.addColorStop(0, 'rgba(200,255,245,' + (0.75 * p) + ')');
      gl.addColorStop(1, 'rgba(180,255,240,0)');
      ctx.fillStyle = gl; ctx.fillRect(lx - 26, ly - 26, 52, 52);
    },
    whale: function () {
      ctx.save();
      ctx.translate(Math.sin(clock * 0.5) * 4, Math.sin(clock * 0.9) * 2); ctx.rotate(0.14 + Math.sin(clock * 0.8) * 0.03);
      art('whale', 0, 0, 102);
      ctx.restore();
    },
    vent: function () {
      var h = art('vent', 0, 2, 96);
      // 굴뚝 꼭대기(그림의 가로 0.42 · 세로 0.27)에서 까만 물이 계속 뿜어 나옵니다
      var cx = -48 + 0.42 * 96, cy = 2 - h / 2 + 0.27 * h;
      for (var i = 0; i < 6; i++) {
        var ph = (clock * 0.45 + i / 6) % 1;
        ctx.fillStyle = 'rgba(40,36,40,' + (0.7 * (1 - ph)) + ')';
        ctx.beginPath(); ctx.arc(cx + ph * 18 + Math.sin(ph * 6 + i) * 3, cy - ph * 30, 3 + ph * 9, 0, TWO_PI); ctx.fill();
      }
    },
    dumbo: function () {
      var s = Math.sin(clock * 3) * 0.06;
      ctx.save();
      ctx.translate(0, Math.sin(clock * 1.4) * 6); ctx.scale(1 + s, 1 - s);
      art('dumbo', 0, 0, 88);
      ctx.restore();
    },
    trench: function () {
      var s = Math.sin(clock * 2) * 0.05;
      ctx.save(); ctx.translate(Math.sin(clock * 0.4) * 6, 22); ctx.scale(1 + s, 1 - s);
      art('cucumber', 0, 0, 92);
      ctx.restore();
      // 판이 밑으로 파고드는 화살
      var b = Math.sin(clock * 2) * 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-44, -36 + b); ctx.quadraticCurveTo(-24, -34 + b, -10, -16 + b); ctx.stroke();
      poly([-6, -12 + b, -14, -16 + b, -8, -22 + b], 'rgba(255,255,255,0.7)');
      ctx.font = '700 9px "Nanum Gothic", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText('판', -46, -44);
    },
    snail: function () {
      ctx.save();
      ctx.translate(Math.sin(clock * 0.7) * 6, Math.sin(clock * 1.1) * 4);
      ctx.transform(1, Math.sin(clock * 3) * 0.04, 0, 1, 0, 0);
      art('snailfish', 0, 0, 100);
      ctx.restore();
      bubbles(-34, 6, 2, 2);
    },
    everest: function () {
      var h = art('everest', -8, 4, 80);
      var top = 4 - h / 2 + 0.17 * h, base = 4 + h / 2;   // 깃발 아래 산꼭대기 ~ 산 밑
      var b = Math.sin(clock * 2) * 1.5;
      line([40, base, 40, top], 'rgba(255,255,255,0.85)', 1.6);
      line([36, top, 44, top], 'rgba(255,255,255,0.85)', 1.6);
      line([36, base, 44, base], 'rgba(255,255,255,0.85)', 1.6);
      ctx.save(); ctx.translate(46, (top + base) / 2 + b); ctx.rotate(-Math.PI / 2);
      ctx.font = '700 10px "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillStyle = '#ffffff'; ctx.fillText('8,849m', 0, 0);
      ctx.restore();
    },
    bottom: function (f) {
      ctx.save(); ctx.translate(-10, 12 - Math.abs(Math.sin(clock * 2.5)) * 4);
      art('amphipod', 0, 0, 80);
      ctx.restore();
      // 다니의 깃발 · 반짝이 꽃가루는 캔버스 그대로
      line([34, 40, 34, -14], '#d9d2c6', 2);
      var fl = Math.sin(clock * 3) * 2;
      poly([34, -14, 52, -9 + fl, 34, -4], '#ffd23f', '#c99a00', 1);
      var cols = ['#ff6b8b', '#5cc8ff', '#7ed957', '#ffb347', '#ffe066'];
      for (var k = 0; k < 14; k++) {
        var p2 = (clock * 0.5 + rnd(k, 1)) % 1, a2 = rnd(k, 2) * TWO_PI, d = 10 + p2 * 44;
        ctx.globalAlpha = 1 - p2;
        ctx.fillStyle = cols[k % cols.length];
        ctx.save(); ctx.translate(Math.cos(a2) * d, -10 + Math.sin(a2) * d * 0.6); ctx.rotate(p2 * 8 + k);
        ctx.fillRect(-2.5, -1.5, 5, 3);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (f < 2) sparkle(-20, -26, 6, 0.9 * (1 - f / 2));
    }
  };
  var PIC_OF = { dusk: 'jelly', trench: 'cucumber', snail: 'snailfish', bottom: 'amphipod' };

  function drawArt(id, x, y, a, f) {
    var u = a / 100;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(u, u);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (PIC_ART[id] && ready(PIC_OF[id] || id)) PIC_ART[id](f);
    else ART[id](f);
    ctx.restore();
  }

  // 다니의 말풍선 — 잠수함 옆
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
    ctx.beginPath(); ctx.moveTo(tx, y - 5); ctx.lineTo(tx - side * 12, y + 8); ctx.lineTo(tx, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2f3a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 11, y + 1);
    ctx.restore();
  }

  // 다니의 머리 (코디 놀이 그림에서 얼굴만) — 없으면 이모지
  function kidHead(cx, cy, hs) {
    if (kidImg.complete && kidImg.naturalWidth) {
      ctx.drawImage(kidImg, KID_HEAD.x, KID_HEAD.y, KID_HEAD.w, KID_HEAD.h, cx - hs / 2, cy - hs * 0.46, hs, hs * KID_HEAD.h / KID_HEAD.w);
    } else {
      emoji('👧', cx, cy, hs * 0.7);
    }
  }

  // 잠수함 불 — 켤 때 몇 번 깜빡입니다
  function lightLevel() {
    if (!dive.lights) return 0;
    return Math.min(1, dive.lightT * 3) * (dive.lightT < 0.5 ? (Math.sin(dive.lightT * 40) > 0 ? 1 : 0.3) : 1);
  }

  // (200m 부터) 앞 아래를 비추는 불빛 — 생물보다 먼저 그립니다
  function drawSubLight(x, y, L, tilt) {
    var lightK = lightLevel();
    if (lightK <= 0) return;
    var R = L * 0.3, nx = ready('sub') ? L * SUB.nose : L * 0.47, ny = ready('sub') ? 0 : R * 0.25, len = L * 1.7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    var lg = ctx.createLinearGradient(nx, ny, nx + len * 0.6, ny + len * 0.8);
    lg.addColorStop(0, 'rgba(255,248,200,' + (0.5 * lightK) + ')');
    lg.addColorStop(1, 'rgba(255,248,200,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo(nx, ny - 3);
    ctx.lineTo(nx + Math.cos(0.3) * len, ny + Math.sin(0.3) * len);
    ctx.lineTo(nx + Math.cos(1.1) * len, ny + Math.sin(1.1) * len);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // 잠수함 — 노란 몸통 · 큰 창 안의 다니 · 도는 프로펠러
  // 잠수함 그림(sci/sea/sub.webp, 큰 창 자리는 투명) — 그림 너비는 몸 길이 L 의 1.3 배, 큰 창 가운데가 몸의 축(y=0).
  // 창 자리(win)·코(nose)·꼬리(tail)는 그림에서 잰 비율이라 그림을 바꾸면 다시 재세요.
  var SUB = { k: 1.3, ratio: 383 / 524, winX: 0.672, winY: 0.671, winR: 0.137, left: -0.68, nose: 0.6, tailY: -0.035 };

  function drawSubPic(x, y, L, d, tilt) {
    var lightK = lightLevel();
    var iw = L * SUB.k, ih = iw * SUB.ratio, ix = L * SUB.left, iy = -ih * SUB.winY;
    var wx = ix + iw * SUB.winX, wy = 0, wr = iw * SUB.winR;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    // 프로펠러 — 꼬리 뒤에서 빙글빙글 (옆에서 보면 날개가 늘었다 줄었다)
    if (ready('prop')) {
      var sp = Math.cos(dive.spin * 25);
      ctx.save(); ctx.translate(ix - L * 0.01, L * SUB.tailY); ctx.rotate(Math.PI / 2); ctx.scale(Math.max(0.15, Math.abs(sp)), 1);
      art('prop', 0, 0, L * 0.36);
      ctx.restore();
    }
    // 큰 창 안 — 다니
    var hop = dive.pop < 0.4 && !dive.done && dive.found > 0 ? -Math.sin(dive.pop / 0.4 * Math.PI) * wr * 0.3 : 0;
    ctx.save();
    ctx.beginPath(); ctx.arc(wx, wy, wr + 2, 0, TWO_PI);
    ctx.fillStyle = d > 200 ? '#3b5a7a' : '#d6f0ff';
    ctx.fill();
    ctx.clip();
    kidHead(wx, wy + hop, wr * 2.2);
    if (d > 200) {
      ctx.fillStyle = 'rgba(80,160,255,' + clamp(Math.log(d / 200) / Math.log(50), 0, 1) * 0.18 + ')';
      ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(wx - wr * 0.4, wy - wr * 0.45, wr * 0.35, wr * 0.15, -0.6, 0, TWO_PI); ctx.fill();
    ctx.restore();
    ctx.drawImage(pic.sub, ix, iy, iw, ih);
    // 앞 등 — 불을 켜면 빛남
    if (lightK > 0) {
      var gl = ctx.createRadialGradient(L * SUB.nose, 0, 1, L * SUB.nose, 0, L * 0.09);
      gl.addColorStop(0, 'rgba(255,250,210,' + lightK + ')');
      gl.addColorStop(1, 'rgba(255,250,210,0)');
      ctx.fillStyle = gl; ctx.fillRect(L * (SUB.nose - 0.1), -L * 0.1, L * 0.2, L * 0.2);
    }
    ctx.restore();
  }

  function drawSub(x, y, L, d, tilt) {
    if (ready('sub')) return drawSubPic(x, y, L, d, tilt);
    var R = L * 0.3;
    var lightK = lightLevel();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    // 꼬리 날개
    poly([-L * 0.38, -R * 0.4, -L * 0.56, -R * 1.05, -L * 0.6, -R * 0.2], '#f2b705', '#b88800', 2);
    poly([-L * 0.38, R * 0.4, -L * 0.56, R * 1.05, -L * 0.6, R * 0.2], '#f2b705', '#b88800', 2);
    // 프로펠러
    var sp = Math.cos(dive.spin * 25);
    ctx.fillStyle = '#8a95a0';
    ctx.beginPath(); ctx.ellipse(-L * 0.6, -R * 0.35 * sp, R * 0.12, R * 0.4 * Math.abs(sp) + 1, 0, 0, TWO_PI); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-L * 0.6, R * 0.35 * sp, R * 0.12, R * 0.4 * Math.abs(sp) + 1, 0, 0, TWO_PI); ctx.fill();
    blob(-L * 0.6, 0, R * 0.12, R * 0.12, '#5d6670');
    // 탑 · 잠망경
    ctx.fillStyle = '#ffc93c';
    roundRect(-L * 0.16, -R * 1.5, L * 0.28, R * 0.75, 6); ctx.fill();
    ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 2.5; ctx.stroke();
    line([-L * 0.04, -R * 1.5, -L * 0.04, -R * 1.95, L * 0.06, -R * 1.95], '#7a8590', 3);
    // 탑 위 불빛
    ctx.fillStyle = Math.sin(clock * 6) > 0 ? '#ff5a4a' : '#ffb0a0';
    ctx.beginPath(); ctx.arc(L * 0.08, -R * 1.58, 3.5, 0, TWO_PI); ctx.fill();
    // 몸통
    var body = ctx.createLinearGradient(0, -R, 0, R);
    body.addColorStop(0, '#ffe066');
    body.addColorStop(0.6, '#ffc93c');
    body.addColorStop(1, '#e8a400');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, L / 2, R, 0, 0, TWO_PI); ctx.fill();
    ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 3; ctx.stroke();
    // 띠 · 리벳
    ctx.strokeStyle = 'rgba(200,120,0,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-L * 0.3, -R * 0.8); ctx.quadraticCurveTo(-L * 0.36, 0, -L * 0.3, R * 0.8); ctx.stroke();
    ctx.fillStyle = 'rgba(150,90,0,0.45)';
    for (var rv = 0; rv < 5; rv++) { ctx.beginPath(); ctx.arc(-L * 0.36 + rv * L * 0.07, R * 0.7, 1.8, 0, TWO_PI); ctx.fill(); }
    // 작은 창 둘
    [-L * 0.2, -L * 0.07].forEach(function (px) {
      blob(px, -R * 0.05, R * 0.2, R * 0.2, '#9fdcff');
      ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 2; ctx.stroke();
    });
    // 큰 창 + 다니
    var wx = L * 0.2, wy = -R * 0.02, wr = R * 0.82;
    var hop = dive.pop < 0.4 && !dive.done && dive.found > 0 ? -Math.sin(dive.pop / 0.4 * Math.PI) * wr * 0.3 : 0;
    ctx.save();
    ctx.beginPath(); ctx.arc(wx, wy, wr, 0, TWO_PI);
    var inside = d > 200 ? '#3b5a7a' : '#d6f0ff';
    ctx.fillStyle = inside;
    ctx.fill();
    ctx.clip();
    kidHead(wx, wy + hop, wr * 2.2);
    // 깊으면 창 안이 계기판 불빛으로 살짝 푸릅니다
    if (d > 200) {
      ctx.fillStyle = 'rgba(80,160,255,' + clamp(Math.log(d / 200) / Math.log(50), 0, 1) * 0.18 + ')';
      ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
    }
    // 유리 반짝임
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(wx - wr * 0.4, wy - wr * 0.45, wr * 0.35, wr * 0.15, -0.6, 0, TWO_PI); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(wx, wy, wr, 0, TWO_PI); ctx.stroke();
    // 앞 등
    blob(L * 0.47, R * 0.25, 4, 4, lightK > 0 ? '#fff8c8' : '#c9b26a');
    ctx.restore();
  }

  function tapDive(x, y) {
    for (var i = 0; i < dive.hits.length; i++) {
      var h = dive.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        if (dive.pause) return;   // 처음 읽는 중에는 끊지 않습니다
        var s = STOPS[h.i];
        dive.sel = h.i;
        if (window.SFX) SFX.tap();
        state.prompt = s.say;
        setLabel(s.e + ' ' + s.name);
        bubble(s.wow);
        speak(s.say);
        return;
      }
    }
  }

  /* ---------- 다 내려간 뒤: 진짜 비율로 그린 바다 단면 ---------- */

  var map = { sel: null, hits: [] };
  // 바다 밑 모양 [화면 가로의 몫, 깊이 m] — 그림입니다 (해구가 가운데쯤)
  var FLOOR = [[0, 60], [0.08, 150], [0.2, 3600], [0.36, 4100], [0.46, 5200], [0.53, 8800], [0.56, 10935], [0.6, 8200], [0.68, 5400], [0.82, 4300], [1, 4600]];
  var TRENCH_X = 0.56;

  function floorAt(k) {
    for (var i = 1; i < FLOOR.length; i++) {
      if (k <= FLOOR[i][0]) { var a = FLOOR[i - 1], b = FLOOR[i]; return lerp(a[1], b[1], (k - a[0]) / (b[0] - a[0])); }
    }
    return FLOOR[FLOOR.length - 1][1];
  }

  function drawMap() {
    var top = 40, bot = H - 42, xt = W * TRENCH_X;
    function yD(d) { return top + (bot - top) * d / DEEPEST; }
    // 하늘
    var sky = ctx.createLinearGradient(0, 0, 0, top);
    sky.addColorStop(0, '#9fd8ff'); sky.addColorStop(1, '#e4f6ff');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, top);
    // 물 (줄마다 그 깊이의 색)
    for (var y = top; y < H; y += 3) {
      ctx.fillStyle = waterAt((y - top) / (bot - top) * DEEPEST);
      ctx.fillRect(0, y, W, 3);
    }
    // 바다 밑 땅
    ctx.fillStyle = '#5a4b3e';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (var x = 0; x <= W; x += 4) ctx.lineTo(x, yD(floorAt(x / W)) + Math.sin(x * 0.2) * 1.5);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3d3229'; ctx.lineWidth = 2; ctx.stroke();
    // 햇빛 · 어스름 경계 (점선)
    [200, 1000].forEach(function (z) {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(0, yD(z)); ctx.lineTo(W, yD(z)); ctx.stroke();
      ctx.setLineDash([]);
    });
    // 에베레스트를 해구에 넣어 보기 (같은 비율)
    var base = yD(DEEPEST), peak = yD(DEEPEST - 8849), hw = (base - peak) * 0.55;
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(xt - hw, base); ctx.lineTo(xt - hw * 0.25, peak + (base - peak) * 0.08); ctx.lineTo(xt, peak);
    ctx.lineTo(xt + hw * 0.2, peak + (base - peak) * 0.12); ctx.lineTo(xt + hw, base); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    poly([xt - hw * 0.12, peak + (base - peak) * 0.13, xt, peak, xt + hw * 0.1, peak + (base - peak) * 0.14], 'rgba(255,255,255,0.7)');
    // 잠수함이 내려온 길
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.moveTo(xt, top); ctx.lineTo(xt, base); ctx.stroke(); ctx.setLineDash([]);
    if (ready('ship')) art('ship', xt, top - 16 + Math.sin(clock * 1.5) * 1.5, 44);
    else emoji('🚢', xt, top - 14 + Math.sin(clock * 1.5) * 1.5, 30);
    // 바다 위 물결
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(0, top - 2, W, 3);
    // 지나온 곳 — 이름표는 겹치지 않게 아래로 밀고 점과 줄로 잇습니다
    map.hits = [];
    var last = { l: top - 30, r: top - 30 }, gap = W < 500 ? 23 : 25;
    var fsz = W < 500 ? 11 : 12;
    for (var i = 1; i <= LAST_STOP; i++) {
      var s = STOPS[i], dy = yD(s.d), side = i % 2 ? 'r' : 'l';
      var ly = Math.max(dy, last[side] + gap);
      last[side] = ly;
      var lx = side === 'r' ? xt + 34 : xt - 34;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(xt, dy); ctx.lineTo(lx, ly); ctx.stroke();
      ctx.fillStyle = map.sel === i ? '#ffd23f' : '#ffffff';
      ctx.beginPath(); ctx.arc(xt, dy, 3.5, 0, TWO_PI); ctx.fill();
      var t = tag(s.e + ' ' + s.name + ' ' + fmtDepth(s.d), lx, ly,
                  { size: fsz, align: side === 'r' ? 'left' : 'right', bg: map.sel === i ? '#fff3b0' : 'rgba(255,255,255,0.9)' });
      map.hits.push({ i: i, x: t.x - 4, y: t.y - 4, w: t.w + 8, h: t.h + 8 });
    }
    // 바닥의 다니
    var hs = clamp(W * 0.07, 30, 50), bob = Math.sin(clock * 2) * 2;
    ctx.save();
    ctx.beginPath(); ctx.arc(xt, base - hs * 0.5 + bob, hs * 0.5, 0, TWO_PI);
    ctx.fillStyle = '#ffc93c'; ctx.fill();
    ctx.clip();
    kidHead(xt, base - hs * 0.5 + bob, hs * 1.05);
    ctx.restore();
    ctx.strokeStyle = '#c98a00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(xt, base - hs * 0.5 + bob, hs * 0.5, 0, TWO_PI); ctx.stroke();
    // 에베레스트 이름 · 비율 알림
    tag('🏔️ 에베레스트를 넣어도 2km 가 잠겨요', W - 8, H - 14, { align: 'right', size: fsz });
    tag('깊이는 진짜 비율', 8, H - 14, { align: 'left', size: fsz, bold: false });
  }

  function tapMap(x, y) {
    for (var i = 0; i < map.hits.length; i++) {
      var h = map.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        var s = STOPS[h.i];
        map.sel = h.i;
        if (window.SFX) SFX.tap();
        state.prompt = s.say;
        setLabel(s.e + ' ' + s.name);
        speak(s.say);
        return;
      }
    }
  }

  function tapDiveAct(x, y) {
    if (dive.done) tapMap(x, y);
    else tapDive(x, y);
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
    bg.addColorStop(0, '#e6f7ff');
    bg.addColorStop(1, '#bfe6fb');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 6; i++) {             // 올라가는 거품
      var ph = (clock * 0.25 + i / 6) % 1;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - ph)) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W * (0.1 + i * 0.16) + Math.sin(ph * 8 + i) * 8, H * (1 - ph), 4 + i % 3 * 3, 0, TWO_PI); ctx.stroke();
    }
    if (!quiz.item) return;
    var size = Math.min(H * 0.55, W * 0.4);
    var qy = H * 0.55 + Math.sin(clock * 2) * size * 0.03;
    // 그 생물·물건의 그림이 있으면 그림으로 (나머지는 이모지)
    var qp = { '🐠': 'reef', '🏮': 'angler', '🐋': 'whale', '🛟': 'sub', '🏔️': 'everest', '♨️': 'vent',
               '🦑': 'squid', '🐢': 'turtle', '🤿': 'diver', '🦐': 'amphipod' }[quiz.item.e];
    if (qp && ready(qp)) {
      var im = pic[qp], qw = Math.min(size * 1.5, size * 1.3 * im.naturalWidth / im.naturalHeight, W * 0.8);
      art(qp, W / 2, qy, qw);
    } else {
      emoji(quiz.item.e, W / 2, qy, size);
    }
  }

  /* ---------- 누르기 ---------- */

  el.stage.addEventListener('pointerdown', function (e) {
    if (!state.playing || state.act !== 'dive') return;
    var r = el.stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!dive.done && onSub(x, y)) {
      e.preventDefault();
      try { el.stage.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
      dive.daniHold = true; dive.pressAt = clock;
      divePress(true);
      return;
    }
    tapDiveAct(x, y);
  });
  function releaseDani() {
    if (!dive.daniHold) return;
    dive.daniHold = false;
    divePress(false);
    if (clock - dive.pressAt < 0.3 && !dive.pause && !dive.done) bubble('꾹 누르고 있어 줘!');
  }
  el.stage.addEventListener('pointerup', releaseDani);
  // 손을 어디서 떼든 꾹이 풀립니다 — 자막 덮개가 단추 위에 뜨면 단추가 떼는 것을 못 받아서 꾹이 남아 있었음 (2026-12-08)
  document.addEventListener('pointerup', function () { if (dive.hold && !dive.daniHold) divePress(false); });
  document.addEventListener('pointercancel', function () { if (dive.hold) divePress(false); dive.daniHold = false; });
  el.stage.addEventListener('pointercancel', releaseDani);
  el.stage.addEventListener('contextmenu', function (e) { if (state.act === 'dive') e.preventDefault(); });
  el.stage.style.touchAction = 'none';

  // 누를 수 있다는 표시 — 땅속 탐험과 같음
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
    if (state.playing && state.act === 'dive') stepDive(dt);
    if (!W) return;
    if (state.act === 'dive') drawDiveAct();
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
    if (state.act === 'dive') return startDive();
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
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '바다는 얼마나 깊을까요?'; } });
  });

  var back = Catalog.backHref('sea.html');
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
  setLabel('🐋 바다 탐험');
  requestAnimationFrame(frame);
})();
