/* =========================================================================
 * 다니랜드 - 소리 (sound.html) — 과학 › ⚡ 힘과 에너지
 *
 * 2026-12-01 사용자가 남긴 할 일(과학 카드 '소리')을 2026-12-08 만들었습니다. 놀이 넷은 사용자가 다 골랐습니다.
 * 뼈대는 다른 과학 화면과 같고(.sci-page · 캔버스 한 장 · .sci-ctrl), 다니(js/dani.js, 온몸)가 그림 안에서 북채를 들고 치고,
 * 물병을 채로 두드리고, 귀를 기울여 듣습니다 (사용자 '재밌게, 다니 캐릭터 넣으면 베스트', 2026-12-08).
 * 소리 파일은 없습니다 — 이 화면의 소리는 모두 WebAudio 로 그 자리에서 만듭니다(`Synth`). 효과음 모듈(sfx.js)과 따로 둔 까닭은
 * '꽉 잡기' 로 울리는 소리를 바로 멈춰야 해서입니다(SFX 는 멈출 수 없음).
 *
 * 놀이 4가지
 *   vibe   : 떨려야 소리가 나요 — 고무줄을 튕기고 북을 쳐 봅니다. 세게 = 크게(떨림 폭), 짧은 줄 = 높게(반 길이 = 두 배 빠르기 = 한 옥타브),
 *            북 위 쌀알이 튀고, 🤚 꽉 잡으면 떨림과 소리가 함께 멈춥니다. 할 일 다섯(✅)을 다 하면 끝 (daniland.best.sound.vibe n/5)
 *   bottle : 물병 실로폰 — 병 여덟, 물을 끌어 올리고 내리면 소리 높이가 바뀝니다(두드릴 때는 물이 많을수록 낮음). 처음엔 도레미로 맞춰 두고,
 *            🎵 노래 따라 치기(반짝반짝 작은 별 · 나비야). 점수 없음
 *   medium : 소리는 무엇을 타고 갈까 — 공기·물·책상·실 전화(팽팽/느슨)·우주·공기 뺀 병, 들릴지 먼저 맞히고 알갱이 물결로 봅니다 (⭐ n/7)
 *   quiz   : 퀴즈 열 문제 — 카드의 ⭐ 는 이것만 (daniland.best.sound.quiz · daniland.best.sound)
 *
 * 진짜인 것: 줄 길이 반 → 높이 두 배(옥타브) · 두드리는 물병은 물이 많을수록 낮음 · 소리 빠르기(공기 340m/s, 물 1500m/s) ·
 *           진공에서는 소리가 거의 전해지지 않음.
 * 진짜가 아닌 것: 화면의 떨림·물결은 눈에 보이게 아주 느리게 그렸습니다(진짜 떨림은 1초에 수백 번). 물병 높이 식(`bottleFreq`)은
 *           도레미가 고르게 나오게 맞춘 근사입니다.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var BEST_KEY = 'daniland.best.sound';
  var ACT_KEY = 'daniland.soundAct';
  var TWO_PI = Math.PI * 2;
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var PRAISE = ['소리 박사!', '최고예요!', '척척박사!'];

  var ACTS = [
    { id: 'vibe',   name: '떨려야 소리가 나요', art: 'sci/sound/drum.webp', desc: '고무줄을 튕기고 북을 쳐 봐요 — 떨림이 멈추면 소리는?' },
    { id: 'bottle', name: '물병 실로폰',       art: 'art/water.webp', desc: '물 높이를 바꿔 소리를 맞추고 노래를 연주해요' },
    { id: 'medium', name: '무엇을 타고 갈까',   art: 'art/english/mode-listen.webp', desc: '물속·책상·실 전화·우주 — 소리가 들릴까? 먼저 맞혀 봐요' },
    { id: 'quiz',   name: '퀴즈',             art: 'art/english/quiz.webp', desc: '열 문제를 풀어요' }
  ];

  var QUIZ = [
    { e: '🥁', q: '소리는 어떻게 생길까요?', a: ['〰️ 물건이 떨려서', '🔥 물건이 뜨거워서', '🏋️ 물건이 무거워서'],
      why: '북·줄·목청처럼 무언가가 빠르게 떨리면 소리가 나요.' },
    { e: '🔔', q: '울리는 종을 손으로 꽉 잡으면 어떻게 될까요?', a: ['🤫 떨림이 멈춰서 소리도 멈춰요', '📢 소리가 더 커져요', '🎵 소리가 높아져요'],
      why: '떨림이 멈추면 소리도 멈춰요. 소리는 떨림이니까요.' },
    { e: '🎸', q: '기타 줄을 세게 튕기면 소리가 어떻게 될까요?', a: ['📢 커져요', '🎵 높아져요', '🤫 작아져요'],
      why: '세게 튕기면 줄이 크게 떨려서 소리가 커져요. 높이는 그대로예요.' },
    { e: '✂️', q: '줄을 짧게 잡고 튕기면 어떤 소리가 날까요?', a: ['⬆️ 높은 소리', '⬇️ 낮은 소리', '🔇 소리가 안 나요'],
      why: '짧은 줄은 더 빨리 떨려서 높은 소리가 나요. 반으로 짧아지면 두 배 빨리 떨려요.' },
    { e: '🍾', q: '물병을 두드릴 때, 물이 많이 든 병은 어떤 소리가 날까요?', a: ['⬇️ 낮은 소리', '⬆️ 높은 소리', '➖ 모두 똑같아요'],
      why: '물이 많으면 무거워서 천천히 떨려요. 그래서 두드리면 낮은 소리가 나요.' },
    { e: '🚀', q: '우주에서 큰 소리를 지르면 옆 우주인이 들을까요?', a: ['🔇 안 들려요', '👂 아주 잘 들려요', '🔁 메아리로 들려요'],
      why: '우주에는 소리를 전해 줄 공기가 없어서 들리지 않아요. 그래서 우주인은 무전기로 이야기해요.' },
    { e: '🏊', q: '물속에서도 소리가 들릴까요?', a: ['👂 네, 물을 타고 전해져요', '🔇 아니요, 하나도 안 들려요', '🫧 거품만 들려요'],
      why: '물속에서도 소리가 전해져요. 공기보다 네 배쯤 빨리 가요.' },
    { e: '⚡', q: '번개가 번쩍한 뒤에 천둥소리가 늦게 들리는 까닭은?', a: ['💡 빛이 소리보다 훨씬 빨라서', '😴 천둥이 늦잠을 자서', '☁️ 구름이 소리를 막아서'],
      why: '빛은 눈 깜짝할 새에 오지만 소리는 1초에 340미터쯤밖에 못 가서 늦게 와요.' },
    { e: '🥫', q: '실 전화는 실을 어떻게 해야 잘 들릴까요?', a: ['📏 팽팽하게 당겨요', '〰️ 느슨하게 늘어뜨려요', '✂️ 실을 끊어요'],
      why: '팽팽한 실이 떨림을 잘 전해 줘요. 느슨하면 떨림이 가다가 사라져요.' },
    { e: '🦇', q: '박쥐는 깜깜한 밤에 어떻게 부딪히지 않고 날까요?', a: ['🔊 소리를 내고 메아리를 들어서', '🔦 손전등을 켜서', '👃 냄새로만'],
      why: '박쥐는 아주 높은 소리를 내고, 물건에 부딪혀 돌아오는 메아리로 앞에 뭐가 있는지 알아요.' },
    { e: '⛰️', q: '산에서 "야호!" 하면 다시 들려오는 소리는?', a: ['🔁 메아리', '⛈️ 천둥', '🌬️ 바람'],
      why: '소리가 멀리 있는 산에 부딪혀 되돌아오는 것이 메아리예요.' },
    { e: '🐘', q: '사람은 못 듣는 아주 낮은 소리로 멀리 있는 친구와 이야기하는 동물은?', a: ['🐘 코끼리', '🐢 거북', '🐌 달팽이'],
      why: '코끼리는 사람 귀에 안 들리는 아주 낮은 소리로 멀리 있는 친구와 이야기해요.' },
    { e: '🐶', q: '개는 사람과 견줘 소리를 어떻게 들을까요?', a: ['⬆️ 사람이 못 듣는 높은 소리도 들어요', '🔇 하나도 못 들어요', '➖ 사람과 똑같아요'],
      why: '개는 사람이 못 듣는 아주 높은 소리도 들을 수 있어요. 그래서 개 호루라기는 사람에게 잘 안 들려요.' },
    { e: '⚽', q: '공기 속에서 소리는 1초에 얼마나 갈까요?', a: ['⚽ 340미터쯤 (축구장 세 개 넘게)', '🐌 1미터', '🌍 지구 한 바퀴'],
      why: '소리는 공기 속에서 1초에 340미터쯤 가요. 축구장 세 개를 넘게 가는 빠르기예요.' }
  ];
  var QUIZ_ROUNDS = 10;

  // 무엇을 타고 갈까 — 첫 보기가 정답
  var MEDIA = [
    { id: 'air', name: '공기', q: '다니가 "안녕!" 하고 말하면 옆의 친구가 들을까요?', a: ['👂 들려요', '🔇 안 들려요'], hear: true, v: 1,
      why: '소리는 공기 알갱이를 차례로 밀면서 전해져요. 공기 속에서는 1초에 340미터쯤 가요.', speed: '1초에 340m' },
    { id: 'water', name: '물', q: '수영장 물속에서 친구가 돌멩이 두 개를 딱딱 부딪치면, 물속의 다니가 들을까요?', a: ['👂 들려요', '🔇 안 들려요'], hear: true, v: 2.2,
      why: '물속에서도 소리가 전해져요. 물에서는 공기보다 네 배쯤 빨리, 1초에 1500미터쯤 가요.', speed: '1초에 1500m' },
    { id: 'desk', name: '책상', q: '책상 한쪽 끝에 귀를 대고 반대쪽 끝을 톡톡 두드리면 들릴까요?', a: ['👂 들려요', '🔇 안 들려요'], hear: true, v: 3,
      why: '나무 같은 단단한 것도 소리를 전해요. 귀를 대면 공기로 들을 때보다 더 또렷하게 들려요.' },
    { id: 'tight', name: '팽팽한 실 전화', q: '종이컵 두 개를 실로 이어 팽팽하게 당기고 말하면 들릴까요?', a: ['👂 들려요', '🔇 안 들려요'], hear: true, v: 1.6,
      why: '말소리가 컵 바닥을 떨게 하고, 팽팽한 실이 그 떨림을 건너편 컵까지 전해 줘요.' },
    { id: 'loose', name: '느슨한 실 전화', q: '이번엔 실을 느슨하게 늘어뜨리고 말해요. 잘 들릴까요?', a: ['🔇 잘 안 들려요', '👂 잘 들려요'], hear: false, v: 1.6,
      why: '실이 느슨하면 떨림이 실을 타고 가다가 사라져서 잘 안 들려요.' },
    { id: 'space', name: '우주', q: '공기가 없는 우주에서 다니가 소리를 지르면 옆의 친구가 들을까요?', a: ['🔇 안 들려요', '👂 들려요'], hear: false, v: 1,
      why: '우주에는 소리를 전해 줄 공기 알갱이가 없어서 들리지 않아요. 그래서 우주인은 무전기로 이야기해요.' },
    { id: 'jar', name: '공기를 뺀 병', q: '유리병 속 공기를 다 빼고, 그 안에서 알람 시계를 울리면 들릴까요?', a: ['🔇 거의 안 들려요', '👂 잘 들려요'], hear: false, v: 1,
      why: '병 속에 공기가 없으니 떨림이 유리병까지 가지 못해 거의 안 들려요. 공기를 다시 넣으면 들려요.' }
  ];

  // 물병 — 두드리면 물이 많을수록 낮습니다. 도레미가 고르게 나오도록 맞춘 근사식
  var NOTES = [
    { n: '도', f: 523.25 }, { n: '레', f: 587.33 }, { n: '미', f: 659.25 }, { n: '파', f: 698.46 },
    { n: '솔', f: 783.99 }, { n: '라', f: 880 }, { n: '시', f: 987.77 }, { n: '높은 도', f: 1046.5 }
  ];
  var F0 = 1100, ALPHA = 1.3;
  function bottleFreq(fill) { return F0 / (1 + ALPHA * fill); }
  function fillFor(f) { return (F0 / f - 1) / ALPHA; }
  var SONGS = [
    { name: '반짝반짝 작은 별', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    { name: '나비야', notes: [4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4, 4, 2, 2, 2, 3, 1, 1, 1, 0, 2, 4, 4, 2, 2, 2] }
  ];
  var WATER_COLORS = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#38d9a9', '#4dabf7', '#2f6fd6', '#f783ac'];   // 시는 보라 대신 진한 파랑(사용자가 자주색을 아주 싫어함)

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
    act: UI.loadValue(ACT_KEY) || 'vibe',
    playing: false,
    deck: [], round: 0, stars: 0, locked: false,
    prompt: ''
  };
  if (!findAct(state.act)) state.act = 'vibe';

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function rnd(b, k) { var s = Math.sin(b * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }
  // 받침이 있으면 a(을·은·이), 없으면 b(를·는·가)
  function josa(word, a, b) {
    var c = word.charCodeAt(word.length - 1);
    if (c < 0xac00 || c > 0xd7a3) return word + b;
    return word + ((c - 0xac00) % 28 ? a : b);
  }

  /* ---------- 소리 만들기 (WebAudio) ---------- */

  var Synth = (function () {
    var ac = null, out = null, voices = [];
    function audio() {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      if (!ac) { ac = new C(); out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination); }
      if (ac.state === 'suspended') { try { ac.resume(); } catch (e) { /* 무시 */ } }
      return ac;
    }
    function env(g, t0, vol, dur) {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    }
    function keep(g, end) {
      var now = ac.currentTime;
      voices = voices.filter(function (v) { return v.end > now; });
      voices.push({ g: g, end: end });
    }
    function osc(type, f, g, t0, dur) {
      var o = ac.createOscillator();
      o.type = type; o.frequency.setValueAtTime(f, t0);
      o.connect(g); o.start(t0); o.stop(t0 + dur + 0.05);
      return o;
    }
    return {
      unlock: audio,
      // 고무줄 — 세모파 + 배음, 천천히 잦아듦
      pluck: function (f, vol) {
        if (!audio()) return;
        var t0 = ac.currentTime, dur = 1.8, g = ac.createGain();
        g.connect(out); env(g, t0, vol, dur);
        osc('triangle', f, g, t0, dur);
        var g2 = ac.createGain(); g2.gain.value = 0.35; g2.connect(g);
        osc('sine', f * 2, g2, t0, dur);
        keep(g, t0 + dur);
      },
      // 북 — 낮은 음이 내려가며 + 잡음
      drum: function (vol) {
        if (!audio()) return;
        var t0 = ac.currentTime, dur = 0.7, g = ac.createGain();
        g.connect(out); env(g, t0, vol * 1.2, dur);
        var o = ac.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(60, t0 + 0.4);
        o.connect(g); o.start(t0); o.stop(t0 + dur + 0.05);
        var n = Math.floor(ac.sampleRate * 0.25), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        var src = ac.createBufferSource(); src.buffer = buf;
        var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
        var gn = ac.createGain(); gn.gain.value = 0.5;
        src.connect(lp); lp.connect(gn); gn.connect(g); src.start(t0);
        keep(g, t0 + dur);
      },
      // 유리병 — 맑은 사인파 + 높은 배음 조금
      glass: function (f, vol) {
        if (!audio()) return;
        var t0 = ac.currentTime, dur = 1.4, g = ac.createGain();
        g.connect(out); env(g, t0, vol, dur);
        osc('sine', f, g, t0, dur);
        var g2 = ac.createGain(); g2.gain.value = 0.12; g2.connect(g);
        osc('sine', f * 2.76, g2, t0, dur * 0.4);
        keep(g, t0 + dur);
      },
      // 짧은 소리 (들렸을 때) — 'ding' 또는 '딱딱'
      blip: function (kind) {
        if (!audio()) return;
        var t0 = ac.currentTime;
        var seq = kind === 'knock' ? [[0, 900], [0.16, 900]] : (kind === 'ring' ? [[0, 1600], [0.1, 1600], [0.2, 1600], [0.3, 1600]] : [[0, 660], [0.14, 880]]);
        seq.forEach(function (s) {
          var g = ac.createGain(); g.connect(out); env(g, t0 + s[0], 0.25, 0.25);
          osc(kind === 'knock' ? 'square' : 'sine', s[1], g, t0 + s[0], 0.25);
        });
      },
      // 🤚 꽉 잡기 — 울리던 소리를 모두 곧바로 멈춥니다
      stopAll: function () {
        if (!ac) return 0;
        var t = ac.currentTime, n = 0;
        voices.forEach(function (v) {
          if (v.end <= t) return;
          n += 1;
          v.g.gain.cancelScheduledValues(t);
          v.g.gain.setValueAtTime(Math.max(0.0001, v.g.gain.value), t);
          v.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        });
        voices = [];
        return n;
      }
    };
  })();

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

  function blob(x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TWO_PI); ctx.fill(); }

  /* ---------- 다니 (온몸 — js/dani.js) ---------- */

  // act: 'jump' 폴짝 · 'cheer' 세 번 폴짝 · 'shake' 도리도리. hold: 잠깐 손에 드는 것 { e, until, hand, rot }
  var dani = { text: '', t: 99, jumpT: 9, jumps: 0, shakeT: 9, hold: null, swingT: 9 };

  function daniSay(text, act) {
    dani.text = text; dani.t = 0;
    if (act === 'jump') { dani.jumpT = 0; dani.jumps = 1; }
    else if (act === 'cheer') { dani.jumpT = 0; dani.jumps = 3; }
    else if (act === 'shake') dani.shakeT = 0;
  }

  function daniLift() {
    var n = Math.floor(dani.jumpT / 0.45);
    return n >= dani.jumps ? 0 : Dani.hop(dani.jumpT - n * 0.45, 1, 0.45);
  }

  function drawDaniAt(x, footY, h, side, extra) {
    var lift = daniLift() * h * 0.16;
    var o = { jump: lift, shake: dani.shakeT < 0.6 ? 1 - dani.shakeT / 0.6 : 0, clock: clock };
    if (dani.hold && clock < dani.hold.until) o.hold = { e: dani.hold.e, hand: dani.hold.hand || 'r', rot: dani.hold.rot || 0, size: dani.hold.size };
    if (extra) for (var k in extra) o[k] = extra[k];
    Dani.draw(ctx, x, footY, h, o);
    Dani.bubble(ctx, x + side * h * 0.12, footY - h - 18 - lift, dani.text, side, dani.t, W);
  }

  /* =====================================================================
   * 🥁 떨려야 소리가 나요
   * ===================================================================== */

  var MISSIONS = [
    { id: 'pluck', e: '🎸', text: '고무줄 튕기기' },
    { id: 'loud',  e: '💪', text: '세게 튕기기' },
    { id: 'high',  e: '✂️', text: '짧은 줄 튕기기' },
    { id: 'drum',  e: '🥁', text: '북 치기' },
    { id: 'grab',  e: '🤚', text: '꽉 잡아 멈추기' }
  ];
  var STR_F = { long: 196, short: 392 };      // 반 길이 = 두 배 높이 (한 옥타브)
  var vb = { strong: false, len: 'long', s: { a: 0, t: 0 }, d: { a: 0, t: 0 }, grains: [], done: {}, finished: false };

  function startVibe() {
    vb.strong = false; vb.len = 'long'; vb.s = { a: 0, t: 0 }; vb.d = { a: 0, t: 0 }; vb.done = {}; vb.finished = false;
    vb.grains = [];
    for (var i = 0; i < 12; i++) vb.grains.push({ u: (i + 0.5) / 12 * 0.8 + 0.1 + (rnd(i, 1) - 0.5) * 0.04, h: 0, v: 0 });
    el.score.textContent = '✅ 0/' + MISSIONS.length;
    el.bar.style.width = '0%';
    ctrlVibe();
    var t = '소리는 어떻게 생길까요? 고무줄을 손가락으로 톡 튕기고, 북을 쳐 봐요. 무엇이 떨리는지 잘 봐요!';
    setLabel('👆 고무줄을 튕기고 북을 쳐 봐요');
    state.prompt = t;
    daniSay('무엇이 떨릴까?');
    setTimeout(function () { speak(t); }, 300);
  }

  function ctrlVibe() {
    buildCtrl([
      { text: vb.strong ? '💪 세게' : '🤏 살살', big: true, on: vb.strong, fn: function () { vb.strong = !vb.strong; if (window.SFX) SFX.tap(); ctrlVibe(); } },
      { text: vb.len === 'long' ? '📏 긴 줄' : '✂️ 짧은 줄', big: true, on: vb.len === 'short', fn: function () { vb.len = vb.len === 'long' ? 'short' : 'long'; vb.s.a = 0; if (window.SFX) SFX.tap(); ctrlVibe(); } },
      { text: '🤚 꽉 잡기', big: true, fn: grab }
    ]);
  }

  function mark(id) {
    if (vb.done[id]) return;
    vb.done[id] = true;
    var n = Object.keys(vb.done).length;
    el.score.textContent = '✅ ' + n + '/' + MISSIONS.length;
    el.bar.style.width = Math.round(n / MISSIONS.length * 100) + '%';
    if (n >= MISSIONS.length && !vb.finished) {
      vb.finished = true;
      UI.saveBest(BEST_KEY + '.vibe', MISSIONS.length, MISSIONS.length);
      setTimeout(function () {
        UI.confettiAt(el.stage);
        if (window.SFX) SFX.finish();
        var t = '다 해 봤어요! 소리는 떨림이에요. 세게 떨면 큰 소리, 빨리 떨면 높은 소리. 떨림이 멈추면 소리도 멈춰요.';
        setLabel('🏆 소리는 떨림이에요!');
        state.prompt = t;
        daniSay('소리는 떨림이야!', 'cheer');
        speak(t);
      }, 900);
    }
  }

  // 그림 (사용자가 그려 줌, sci/sound/ — 2026-12-08 WebP): 상자 기타(세로 그림을 눕혀 씀, 고무줄은 캔버스로 떨림) · 북(윗면 가죽 가운데가
  // 그림의 (0.5, 0.272), 가죽 가로 반지름이 그림 너비의 0.43)
  var VIMG = {};
  function vimg(n) { if (!VIMG[n]) { var im = new Image(); im.src = 'sci/sound/' + n + '.webp'; VIMG[n] = im; } return VIMG[n]; }
  function vok(im) { return im && im.complete && im.naturalWidth; }
  ['boxguitar', 'drum', 'stick'].forEach(vimg);
  /* 물병 실로폰·무엇을 타고 갈까의 그림 (Codex, sci/sound/ — 2026-12-20 사용자: 캔버스 그림을 그림으로). 물병·선반·종이컵·자명종·두드리는 손·지구·돌멩이·유리 덮개·친구 둘.
     물 높이·떨림 알갱이·소리 고리는 계산해서 그리는 그림이라 캔버스 그대로이고, 그림을 못 받으면 예전 그림·이모지로 그립니다 */
  ['bottle', 'shelf', 'cup', 'alarm', 'knock', 'earth', 'pebbles', 'jar', 'friend-talk', 'friend-astro'].forEach(vimg);
  var SIMG = { ear: 'art/study/ear.webp', note: 'art/study/song.webp', diver: 'sci/sea/diver.webp' };
  Object.keys(SIMG).forEach(function (k) { var im = new Image(); im.src = SIMG[k]; VIMG[k] = im; });
  function vok(n) { var im = VIMG[n]; return !!(im && im.complete && im.naturalWidth); }
  // 그림 한 장 — 가운데 (x, y), 긴 쪽이 size. 그림이 없으면 이모지 ch
  function vpic(n, ch, x, y, size, rot) {
    if (!vok(n)) { if (ch) emoji(ch, x, y, size); return; }
    var im = VIMG[n], k = size / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
    else ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
  }
  function vibeGeom() {
    var wide = W > H * 1.1;
    var scopeH = clamp(H * 0.16, 50, 90);
    var top = scopeH + 34, bottom = H - 16;
    var g = {};
    g.scope = { x: 10, y: 8, w: W - 20, h: scopeH };
    if (wide) {
      // 가로 화면 — 고무줄 상자 · 북 · 오른쪽 끝에 다니
      g.gt = { x: W * 0.04, y: top + (bottom - top) * 0.25, w: W * 0.42, h: (bottom - top) * 0.5 };
      g.dr = { cx: W * 0.64, top: top + (bottom - top) * 0.3, rx: Math.min(W * 0.13, (bottom - top) * 0.45), h: (bottom - top) * 0.55 };
      g.dh = clamp(bottom - top + 20, 100, 280);
      g.dx = W - g.dh * 0.3 - 8;
    } else {
      // 세로 화면 — 위에 고무줄 상자(아래 이름표 자리까지), 그 밑에 북 (북 윗면 타원이 이름표에 닿지 않게)
      var mid = top + (bottom - top) * 0.42;
      g.gt = { x: W * 0.06, y: top + 4, w: W * 0.88, h: (mid - top) * 0.7 };
      var rx = Math.min(W * 0.28, (bottom - mid) * 0.42);
      var dTop = mid + 12 + rx * 0.3;
      g.dr = { cx: W * 0.6, top: dTop, rx: rx, h: Math.max(30, bottom - dTop - rx * 0.3 - 6) };
      g.dh = clamp(bottom - mid, 90, 230);          // 다니는 북 왼쪽에
      g.dx = Math.min(g.dh * 0.3 + 8, g.dr.cx - rx - g.dh * 0.22);
    }
    g.foot = H - 8;
    var gt = g.gt;
    g.sy = gt.y + gt.h * 0.42;
    g.x0 = gt.x + gt.w * 0.07;
    g.x1 = gt.x + gt.w * 0.93;
    g.xb = vb.len === 'long' ? g.x1 : (g.x0 + g.x1) / 2;   // 연필(받침) 자리 — 떨리는 끝
    return g;
  }

  function pluck() {
    var vol = vb.strong ? 0.55 : 0.14;
    vb.s = { a: vb.strong ? 1 : 0.35, t: 0 };
    Synth.pluck(STR_F[vb.len], vol);
    mark('pluck');
    if (vb.strong) mark('loud');
    if (vb.len === 'short') mark('high');
    daniSay(vb.len === 'short' ? '높은 소리! 띵~' : (vb.strong ? '띠잉~ 크다!' : '띵~'), vb.strong ? 'jump' : null);
  }

  function hitDrum() {
    var vol = vb.strong ? 0.7 : 0.2;
    vb.d = { a: vb.strong ? 1 : 0.35, t: 0 };
    Synth.drum(vol);
    vb.grains.forEach(function (gr) { gr.v = (vb.strong ? 260 : 110) * (0.7 + Math.random() * 0.6); });
    mark('drum');
    dani.hold = { e: '🥢', until: clock + 0.6, hand: 'l', rot: -0.4 };
    daniSay(vb.strong ? '쿵! 쌀알이 펄쩍!' : '퉁! 쌀알이 톡톡', vb.strong ? 'cheer' : 'jump');
  }

  function grab() {
    var was = vb.s.a > 0.04 || vb.d.a > 0.04;
    var n = Synth.stopAll();
    vb.s.a = 0; vb.d.a = 0;
    if (window.SFX && !was) SFX.tap();
    if (was || n) {
      mark('grab');
      dani.hold = { e: '✋', until: clock + 1.5, hand: 'r', size: 150 };
      daniSay('떨림이 멈추니까 소리도 뚝!');
      setLabel('🤚 떨림이 멈추면 소리도 멈춰요');
    } else {
      daniSay('먼저 소리를 내 봐요');
    }
  }

  function stepVibe(dt) {
    vb.s.t += dt; vb.d.t += dt;
    vb.s.a *= Math.exp(-dt / 0.9);
    vb.d.a *= Math.exp(-dt / 0.35);
    vb.grains.forEach(function (gr) {
      if (gr.v === 0 && gr.h === 0) return;
      gr.h += gr.v * dt; gr.v -= 900 * dt;
      if (gr.h <= 0) { gr.h = 0; gr.v = Math.abs(gr.v) > 60 ? Math.abs(gr.v) * 0.3 : 0; }
    });
  }

  function tapVibe(x, y) {
    var g = vibeGeom();
    if (Math.abs(y - g.sy) < Math.max(34, g.gt.h * 0.3) && x > g.x0 - 10 && x < g.x1 + 10) {
      if (x <= g.xb + 6) pluck();
      else { daniSay('연필 너머는 안 떨려요'); if (window.SFX) SFX.tap(); }
      return;
    }
    var d = g.dr;
    if (x > d.cx - d.rx - 10 && x < d.cx + d.rx + 10 && y > d.top - d.rx * 0.4 && y < d.top + d.h + 10) hitDrum();
  }

  function drawScope(g) {
    var s = g.scope;
    ctx.fillStyle = '#20303a';
    roundRect(s.x, s.y, s.w, s.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(120,255,200,0.15)'; ctx.lineWidth = 1;
    for (var gx = s.x + 20; gx < s.x + s.w; gx += 30) { ctx.beginPath(); ctx.moveTo(gx, s.y + 4); ctx.lineTo(gx, s.y + s.h - 4); ctx.stroke(); }
    var mid = s.y + s.h / 2, amp = s.h * 0.42;
    var cyc = vb.len === 'short' ? 16 : 8;     // 높은 소리 = 촘촘한 물결
    ctx.strokeStyle = '#7dffc8'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (var i = 0; i <= 200; i++) {
      var u = i / 200, x = s.x + 8 + u * (s.w - 16);
      var y = vb.s.a * Math.sin(TWO_PI * cyc * u - clock * 12) + vb.d.a * Math.sin(TWO_PI * 3 * u - clock * 8) * (0.8 + 0.2 * Math.sin(u * 47));
      y = mid - clamp(y, -1.1, 1.1) * amp * 0.85;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    tag('〰️ 소리 그림', s.x + 6, s.y + 14, { align: 'left', size: 11, bg: 'rgba(255,255,255,0.75)' });
  }

  function drawVibe() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fff8ec'); bg.addColorStop(1, '#ffe9cf');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var g = vibeGeom(), gt = g.gt;
    drawScope(g);
    // 할 일 다섯
    var mx = W - 8;
    for (var m = MISSIONS.length - 1; m >= 0; m--) {
      var t = tag((vb.done[MISSIONS[m].id] ? '✅' : '⬜') + MISSIONS[m].e, mx, g.scope.y + g.scope.h + 16, { align: 'right', size: 12 });
      mx = t.x - 4;
    }
    // 고무줄 상자 (상자 기타) — 세로 그림을 눕혀 상자 칸에 맞춤
    var bxi = vimg('boxguitar');
    if (vok(bxi)) {
      ctx.save(); ctx.translate(gt.x + gt.w / 2, gt.y + gt.h / 2); ctx.rotate(-Math.PI / 2);
      ctx.drawImage(bxi, -gt.h / 2, -gt.w / 2, gt.h, gt.w);
      ctx.restore();
    } else {
      ctx.fillStyle = '#c98a4b'; roundRect(gt.x, gt.y, gt.w, gt.h, 14); ctx.fill();
      blob(gt.x + gt.w * 0.5, gt.y + gt.h * 0.6, Math.min(gt.w * 0.14, gt.h * 0.3), Math.min(gt.w * 0.14, gt.h * 0.3) * 0.8, '#4a2e18');
    }
    // 못
    blob(g.x0, g.sy, 6, 6, '#777'); blob(g.x1, g.sy, 6, 6, '#777');
    // 연필 받침 (짧은 줄일 때)
    if (vb.len === 'short') {
      ctx.fillStyle = '#ffd43b'; ctx.fillRect(g.xb - 5, gt.y + 4, 10, gt.h - 8);
      ctx.fillStyle = '#f4a3a3'; ctx.fillRect(g.xb - 5, gt.y + 4, 10, 10);
      ctx.fillStyle = '#e9c79a'; ctx.beginPath(); ctx.moveTo(g.xb - 5, gt.y + gt.h - 4); ctx.lineTo(g.xb + 5, gt.y + gt.h - 4); ctx.lineTo(g.xb, gt.y + gt.h + 8); ctx.fill();
      // 받침 너머는 떨리지 않는 줄
      ctx.strokeStyle = '#e0505a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(g.xb, g.sy); ctx.lineTo(g.x1, g.sy); ctx.stroke();
    }
    // 떨리는 줄 — 흐릿한 떨림 폭 + 지금 모양
    var L = g.xb - g.x0, A = vb.s.a * Math.min(26, gt.h * 0.3);
    var fv = vb.len === 'short' ? 22 : 11;
    if (A > 0.4) {
      ctx.fillStyle = 'rgba(224,80,90,0.22)';
      ctx.beginPath(); ctx.moveTo(g.x0, g.sy);
      for (var i = 0; i <= 40; i++) ctx.lineTo(g.x0 + L * i / 40, g.sy - A * Math.sin(Math.PI * i / 40));
      for (var j = 40; j >= 0; j--) ctx.lineTo(g.x0 + L * j / 40, g.sy + A * Math.sin(Math.PI * j / 40));
      ctx.fill();
    }
    ctx.strokeStyle = '#e0505a'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (var k = 0; k <= 40; k++) {
      var yy = g.sy + A * Math.sin(Math.PI * k / 40) * Math.cos(vb.s.t * fv * TWO_PI);
      if (k === 0) ctx.moveTo(g.x0, yy); else ctx.lineTo(g.x0 + L * k / 40, yy);
    }
    ctx.stroke();
    tag(vb.len === 'short' ? '✂️ 짧은 줄 — 높은 소리' : '📏 긴 줄 — 낮은 소리', gt.x + gt.w / 2, gt.y + gt.h + 18, { size: 12 });
    // 북
    var d = g.dr, dm = vb.d.a * Math.sin(vb.d.t * 14 * TWO_PI) * d.rx * 0.08;
    var dri = vimg('drum');
    if (vok(dri)) {   // 북 그림 — 가죽 가운데를 d.top 에, 칠 때 통째로 살짝 떨림
      var dw = d.rx / 0.43, dhh = dw * dri.naturalHeight / dri.naturalWidth;
      ctx.drawImage(dri, d.cx - dw / 2 + dm * 0.3, d.top - 0.272 * dhh, dw, dhh);
    } else {
      ctx.fillStyle = '#e8553a'; ctx.fillRect(d.cx - d.rx, d.top, d.rx * 2, d.h);
      ctx.fillStyle = '#fff6e6';
      ctx.beginPath(); ctx.ellipse(d.cx, d.top + dm, d.rx, d.rx * 0.3, 0, 0, TWO_PI); ctx.fill();
    }
    if (vb.d.a > 0.05) {
      for (var r = 0; r < 2; r++) {
        var rr = ((vb.d.t * 1.5 + r * 0.5) % 1);
        ctx.strokeStyle = 'rgba(232,85,58,' + (0.5 * (1 - rr) * vb.d.a) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(d.cx, d.top, d.rx * (1 + rr * 0.6), d.rx * 0.3 * (1 + rr * 0.6), 0, 0, TWO_PI); ctx.stroke();
      }
    }
    // 쌀알
    vb.grains.forEach(function (gr) {
      var gx = d.cx - d.rx * 0.8 + gr.u * d.rx * 1.6;
      var gy = d.top + dm + (rnd(gr.u * 100, 3) - 0.5) * d.rx * 0.25 - gr.h;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(gr.u * 9 + gr.h * 0.05);
      blob(0, 0, 4, 2.2, '#fffdf5'); ctx.strokeStyle = '#d9cfb8'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    });
    if (W > H * 1.1) tag('🥁 북 위의 쌀알', d.cx, d.top + d.h + d.rx * 0.3 + 18, { size: 12 });
    drawDaniAt(g.dx, g.foot, g.dh, W > H * 1.1 ? -1 : 1);
  }

  /* =====================================================================
   * 🍾 물병 실로폰
   * ===================================================================== */

  var bt = { fills: [], ring: [], drag: null, song: null, pos: 0, last: null };
  Dani.preload('astro');

  function tuneBottles() { bt.fills = NOTES.map(function (n) { return fillFor(n.f); }); }

  function startBottle() {
    tuneBottles();
    bt.ring = NOTES.map(function () { return -9; });
    bt.drag = null; bt.song = null; bt.pos = 0; bt.last = null;
    el.score.textContent = '🍾';
    el.bar.style.width = '0%';
    ctrlBottle();
    var t = '물병을 톡 두드려 봐요. 물이 많은 병은 낮은 소리, 물이 적은 병은 높은 소리가 나요. 물을 손가락으로 끌어 올리고 내려 보세요.';
    setLabel('👆 병을 두드리고, 물을 끌어 올리고 내려 봐요');
    state.prompt = t;
    daniSay('물이 많으면 낮은 소리!');
    setTimeout(function () { speak(t); }, 300);
  }

  function ctrlBottle() {
    var list = SONGS.map(function (s, i) {
      return { text: '🎵 ' + s.name, big: true, on: bt.song === i, fn: function () { startSong(i); } };
    });
    list.push({ text: '💧 도레미로', fn: function () { tuneBottles(); bt.song = null; ctrlBottle(); if (window.SFX) SFX.tap(); daniSay('도레미로 맞췄어!'); } });
    list.push({ text: '🔀 섞기', fn: function () {
      bt.fills = bt.fills.map(function () { return 0.05 + Math.random() * 0.8; });
      bt.song = null; ctrlBottle(); if (window.SFX) SFX.tap();
      daniSay('귀로 들으며 맞춰 볼까?');
      setLabel('🔀 물을 끌어 도레미로 맞춰 봐요 (맞으면 이름이 나와요)');
    } });
    buildCtrl(list);
  }

  function startSong(i) {
    tuneBottles();
    bt.song = i; bt.pos = 0;
    ctrlBottle();
    if (window.SFX) SFX.tap();
    var t = josa(SONGS[i].name, '을', '를') + ' 연주해요. 반짝이는 병을 차례로 두드려요!';
    setLabel('🎵 ' + SONGS[i].name + ' — 반짝이는 병을 두드려요');
    state.prompt = t;
    daniSay('같이 연주하자!');
    speak(t);
  }

  // 왼쪽에 다니가 채를 들고 서고, 병 여덟은 그 오른쪽에
  function bottleGeom() {
    var n = NOTES.length;
    var top = 40, bottom = H - 34;
    var bh = Math.min(bottom - top, 260);
    var dh = clamp(bh * 1.05, 90, 250), left = dh * 0.42 + 12;
    var sp = (W - left - 10) / n;
    var bw = Math.min(sp * 0.72, 74);
    if (vok('bottle')) {             // 그림 물병(동그란 몸 · 좁은 목) — 높이는 그림 비율대로, 선반은 겹쳐 뜨는 단추 줄 위에
      bw = Math.min(sp * 0.86, 110);
      var cover = el.ctrl.hidden ? 0 : el.ctrl.offsetHeight + 12;
      bottom = Math.max(top + 60, H - cover - 30);
      bh = Math.min(bottom - top, bw * VIMG.bottle.naturalHeight / VIMG.bottle.naturalWidth);
    }
    var y0 = bottom - bh;
    return { n: n, sp: sp, bw: bw, y0: y0, bh: bh, bottom: bottom, neck: bh * 0.28, left: left, dh: dh };
  }
  function bottleX(g, i) { return g.left + g.sp * (i + 0.5); }

  function bottleAt(x, y) {
    var g = bottleGeom();
    var i = Math.floor((x - g.left) / g.sp);
    if (i < 0 || i >= g.n) return -1;
    var cx = bottleX(g, i);
    if (Math.abs(x - cx) > g.bw * 0.6 || y < g.y0 - 10 || y > g.bottom + 10) return -1;
    return i;
  }

  function fillFromY(y) {
    var g = bottleGeom(), bodyTop = g.y0 + g.neck, bodyH = g.bottom - bodyTop;
    return clamp((g.bottom - y) / bodyH, 0.02, 0.9);
  }

  function noteName(i) {
    var f = bottleFreq(bt.fills[i]);
    for (var k = 0; k < NOTES.length; k++) {
      if (Math.abs(1200 * Math.log(f / NOTES[k].f) / Math.LN2) < 30) return NOTES[k].n;
    }
    return '?';
  }

  function ringBottle(i) {
    bt.ring[i] = clock;
    dani.swingT = 0;
    bt.last = i;
    Synth.glass(bottleFreq(bt.fills[i]), 0.35);
    if (bt.song != null) {
      var song = SONGS[bt.song];
      if (i === song.notes[bt.pos]) {
        bt.pos += 1;
        el.bar.style.width = Math.round(bt.pos / song.notes.length * 100) + '%';
        if (bt.pos >= song.notes.length) {
          var name = song.name;
          bt.song = null;
          ctrlBottle();
          UI.confettiAt(el.stage);
          setTimeout(function () { if (window.SFX) SFX.finish(); }, 1200);
          var t = name + ' 연주 끝! 정말 잘했어요.';
          setLabel('👏 ' + t);
          state.prompt = t;
          daniSay('짝짝짝! 멋진 연주!', 'cheer');
          setTimeout(function () { speak(t); }, 900);
        }
      }
    }
  }

  function downBottle(x, y) {
    var i = bottleAt(x, y);
    if (i < 0) return;
    bt.drag = { i: i, y: y, moved: false };
  }
  function moveBottle(x, y) {
    if (!bt.drag) return;
    if (!bt.drag.moved && Math.abs(y - bt.drag.y) < 8) return;
    if (bt.song != null) return;              // 노래 중에는 물을 안 바꿉니다
    bt.drag.moved = true;
    bt.fills[bt.drag.i] = fillFromY(y);
  }
  function upBottle() {
    if (!bt.drag) return;
    var i = bt.drag.i;
    if (!bt.drag.moved) ringBottle(i);
    else {
      ringBottle(i);
      var nm = noteName(i);
      daniSay(nm === '?' ? '음… 무슨 소리지?' : '♪ ' + nm + '!');
    }
    bt.drag = null;
  }

  function drawBottle() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#f1f8ff'); bg.addColorStop(1, '#ddeefa');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var g = bottleGeom(), pic = vok('bottle');
    // 선반
    if (vok('shelf')) ctx.drawImage(VIMG.shelf, -6, g.bottom - 3, W + 12, 18);
    else { ctx.fillStyle = '#c99a6b'; ctx.fillRect(0, g.bottom, W, 10); }
    var next = bt.song != null ? SONGS[bt.song].notes[bt.pos] : -1;
    for (var i = 0; i < g.n; i++) {
      var cx = bottleX(g, i), bw = g.bw;
      var rt = clock - bt.ring[i];
      var wob = rt < 0.6 ? Math.sin(rt * 60) * 2 * (1 - rt / 0.6) : 0;
      var bodyTop = g.y0 + g.neck, nw = bw * 0.38;
      ctx.save(); ctx.translate(cx + wob, 0);
      // 다음에 칠 병은 반짝
      if (i === next) {
        var gl = 0.4 + 0.4 * Math.abs(Math.sin(clock * 5));
        ctx.fillStyle = 'rgba(255,220,80,' + gl + ')';
        roundRect(-bw / 2 - 8, g.y0 - 8, bw + 16, g.bh + 16, 14); ctx.fill();
        var ay = g.y0 - 14 - Math.abs(Math.sin(clock * 5)) * 6;
        ctx.fillStyle = '#ff8a3d';
        ctx.beginPath(); ctx.moveTo(0, ay + 6); ctx.lineTo(-10, ay - 6); ctx.lineTo(-4, ay - 6); ctx.lineTo(-4, ay - 18); ctx.lineTo(4, ay - 18); ctx.lineTo(4, ay - 6); ctx.lineTo(10, ay - 6); ctx.closePath(); ctx.fill();
      }
      if (pic) {
        // 그림 물병 위에 물 — 그림의 몸(아래 동그라미)과 목 안에서만, 아래부터 채움
        ctx.drawImage(VIMG.bottle, -bw / 2, g.y0, bw, g.bh);
        var bt0 = g.y0 + g.bh * 0.34, bb = g.y0 + g.bh * 0.95, lvl = bb - (bb - bt0) * bt.fills[i];
        ctx.save();
        ctx.beginPath(); ctx.ellipse(0, g.y0 + g.bh * 0.63, bw * 0.44, g.bh * 0.32, 0, 0, TWO_PI); ctx.clip();
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = WATER_COLORS[i];
        ctx.fillRect(-bw / 2, lvl, bw, bb - lvl + 6);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(-bw / 2, lvl, bw, 2.5);
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath(); ctx.ellipse(-bw * 0.22, g.y0 + g.bh * 0.55, bw * 0.06, g.bh * 0.12, 0.3, 0, TWO_PI); ctx.fill();
      } else {
      // 물
      var fh = (g.bottom - bodyTop) * bt.fills[i];
      ctx.fillStyle = WATER_COLORS[i];
      roundRect(-bw / 2 + 3, g.bottom - fh, bw - 6, fh - 2, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(-bw / 2 + 3, g.bottom - fh, bw - 6, 3);
      // 유리
      ctx.strokeStyle = 'rgba(80,90,130,0.7)'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-nw / 2, g.y0); ctx.lineTo(-nw / 2, g.y0 + g.neck * 0.45);
      ctx.quadraticCurveTo(-bw / 2, g.y0 + g.neck * 0.6, -bw / 2, bodyTop);
      ctx.lineTo(-bw / 2, g.bottom - 8); ctx.quadraticCurveTo(-bw / 2, g.bottom, -bw / 2 + 8, g.bottom);
      ctx.lineTo(bw / 2 - 8, g.bottom); ctx.quadraticCurveTo(bw / 2, g.bottom, bw / 2, g.bottom - 8);
      ctx.lineTo(bw / 2, bodyTop); ctx.quadraticCurveTo(bw / 2, g.y0 + g.neck * 0.6, nw / 2, g.y0 + g.neck * 0.45);
      ctx.lineTo(nw / 2, g.y0);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-bw / 2 + 6, bodyTop + 6, 4, (g.bottom - bodyTop) * 0.5);
      }
      // 울림 고리
      if (rt < 0.8) {
        for (var r = 0; r < 2; r++) {
          var k = rt / 0.8 + r * 0.2;
          if (k > 1) continue;
          ctx.strokeStyle = 'rgba(60,140,220,' + (0.6 * (1 - k)) + ')'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, (g.y0 + g.bottom) / 2, bw * (0.6 + k * 0.6), -0.6, 0.6); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, (g.y0 + g.bottom) / 2, bw * (0.6 + k * 0.6), Math.PI - 0.6, Math.PI + 0.6); ctx.stroke();
        }
      }
      ctx.restore();
      var nm = noteName(i);
      tag(nm === '높은 도' ? '도↑' : nm, cx, g.bottom + 22, { size: 13, color: nm === '?' ? '#999' : '#2f6f9f' });
    }
    // 노래 줄
    if (bt.song != null) {
      var song = SONGS[bt.song], show = 10, from = Math.max(0, bt.pos - 3);
      var txt = song.notes.slice(from, from + show).map(function (nn, k) {
        var s = NOTES[nn].n === '높은 도' ? '도↑' : NOTES[nn].n;
        return from + k === bt.pos ? '[' + s + ']' : s;
      }).join(' ');
      tag('🎵 ' + txt, W - 8, 20, { align: 'right', size: W < 500 ? 12 : 14 });
    }
    // 다니 — 채를 휘두르며, 노래할 때는 몸을 흔들흔들
    var sw = dani.swingT < 0.25 ? Math.sin(dani.swingT / 0.25 * Math.PI) : 0;
    var lean = bt.last != null && dani.swingT < 0.4 ? 0.06 : 0;
    drawDaniAt(g.left * 0.48, g.bottom + 4, g.dh, 1, {
      walk: bt.song != null ? clock * 0.35 : 0, tilt: lean,
      hold: vok('stick') ? { hand: 'r', rot: -0.4 + sw * 1.3, draw: function (c) { c.drawImage(VIMG.stick, -30, -170, 200, 200); } }
                        : { e: '🥢', hand: 'r', rot: -1.1 + sw * 1.3, size: 190 }
    });
    // 친 병에서 다니 쪽으로 날아오는 음표
    if (bt.last != null && clock - bt.ring[bt.last] < 1) {
      var k = clock - bt.ring[bt.last];
      ctx.globalAlpha = 1 - k;
      vpic('note', '🎵', lerp(bottleX(g, bt.last), g.left * 0.6, k * 0.6), g.y0 - 10 - k * 40, 28);
      ctx.globalAlpha = 1;
    }
  }

  /* =====================================================================
   * 👂 무엇을 타고 갈까
   * ===================================================================== */

  var md = { list: [], idx: 0, item: null, phase: 'ask', t: 0, right: false, heard: false };

  function startMedium() {
    md.list = MEDIA.slice();
    md.idx = 0;
    state.stars = 0;
    el.score.textContent = '⭐ 0';
    nextMedium();
  }

  function nextMedium() {
    if (md.idx >= md.list.length) return finishMedium();
    md.item = md.list[md.idx];
    md.phase = 'ask'; md.t = 0; md.heard = false;
    el.bar.style.width = Math.round(md.idx / md.list.length * 100) + '%';
    var right = md.item.a[0];
    buildCtrl(UI.shuffle(md.item.a.slice()).map(function (t) {
      return { text: t, big: true, fn: function (b) { pickMedium(t === right, t, b); } };
    }));
    setLabel(md.item.q + ' (' + (md.idx + 1) + '/' + md.list.length + ')');
    state.prompt = md.item.q;
    dani.text = '';
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function pickMedium(ok, text, btn) {
    if (md.phase !== 'ask') return;
    if (window.TTS) TTS.cancel();
    md.right = ok;
    md.phase = 'go';
    md.t = 0;
    btn.classList.add('picked');
    Array.prototype.forEach.call(el.ctrl.children, function (b) { b.disabled = true; });
    if (window.SFX) SFX.tap();
    setLabel('👀 소리가 어떻게 가는지 봐요');
  }

  // 듣는 다니는 오른쪽에 온몸으로 섭니다 (책상만 귀를 대고 얼굴만)
  function mediumGeom() {
    var hs = clamp(Math.min(W, H) * 0.22, 60, 120);
    var dh = clamp(H * 0.62, 100, 280), dx = W - dh * 0.28 - 10, foot = H * 0.5 + dh * 0.5;
    return { sx: W * 0.14, lx: W - 14 - hs / 2, y: H * 0.5, hs: hs, x0: W * 0.24, x1: dx - dh * 0.32, dh: dh, dx: dx, foot: foot };
  }

  // 파동이 끝까지 가는 데 걸리는 시간 (초) — 빠르기가 빠를수록 짧음
  function travelTime() { return 2.4 / md.item.v; }

  function stepMedium(dt) {
    if (md.phase !== 'go') return;
    md.t += dt;
    var it = md.item, T = travelTime();
    var reach = it.hear ? T : (it.id === 'loose' ? T * 0.55 : 0);
    if (!md.heard && it.hear && md.t >= T) {
      md.heard = true;
      Synth.blip(it.id === 'water' || it.id === 'desk' ? 'knock' : 'hello');
      daniSay('들려!', 'cheer');
    }
    if (md.t >= Math.max(T, reach) + 1.2) {
      md.phase = 'done';
      if (!it.hear) daniSay(it.id === 'loose' ? '…잘 안 들려' : '…? 하나도 안 들려', 'shake');
      if (md.right) { state.stars += 1; UI.confettiAt(el.stage); if (window.SFX) SFX.correct(); }
      el.score.textContent = '⭐ ' + state.stars;
      var t = (md.right ? '맞았어요! ' : '정답은 ' + it.a[0].replace(/^\S+\s/, '') + '. ') + it.why;
      setLabel(t);
      state.prompt = t;
      speak(t, function () {
        buildCtrl([{ text: md.idx + 1 >= md.list.length ? '끝 ▶' : '다음 ▶', big: true, go: true, fn: function () {
          if (window.SFX) SFX.tap();
          md.idx += 1;
          nextMedium();
        } }]);
      });
    }
  }

  function finishMedium() {
    if (!state.playing) return;
    state.playing = false;
    var total = md.list.length;
    el.bar.style.width = '100%';
    UI.saveBest(BEST_KEY + '.medium', state.stars, total);
    showEnd(state.stars, total, total + '문제 중에 ' + state.stars + '개를 맞혔어요!');
  }

  // 알갱이 — 소리가 지나가는 곳에서 앞뒤로 흔들립니다 (세로 줄무늬처럼 빽빽한 곳 = 눌린 곳)
  function particles(x0, x1, y0, y1, gap, color, front, fade, r) {
    ctx.fillStyle = color;
    for (var x = x0; x <= x1; x += gap) {
      for (var y = y0; y <= y1; y += gap) {
        var jx = (rnd(x, y) - 0.5) * gap * 0.5, jy = (rnd(y, x) - 0.5) * gap * 0.5;
        var px = x + jx, dx = 0;
        if (front != null && px < front) {
          var env = clamp((front - px) / 40, 0, 1) * (fade ? clamp(1 - (px - x0) / fade, 0, 1) : 1);
          dx = Math.sin((px - clock * 260) * 0.08) * gap * 0.45 * env;
        }
        ctx.beginPath(); ctx.arc(px + dx, y + jy, r || 2.2, 0, TWO_PI); ctx.fill();
      }
    }
  }

  // 말소리 — 입에서 퍼지는 고리 셋
  function talkWaves(x, y, s) {
    for (var i = 0; i < 3; i++) {
      var k = (clock * 1.5 + i / 3) % 1;
      ctx.strokeStyle = 'rgba(60,110,170,' + (0.7 * (1 - k)) + ')'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, s * (0.08 + k * 0.25), -0.6, 0.6); ctx.stroke();
    }
  }

  function drawMedium() {
    var it = md.item;
    if (!it) { ctx.fillStyle = '#eef6ff'; ctx.fillRect(0, 0, W, H); return; }
    var g = mediumGeom(), T = travelTime();
    var going = md.phase !== 'ask';
    var span = g.x1 - g.x0;
    var front = going ? g.x0 + span * clamp(md.t / T, 0, 1.2) : null;
    // 바탕
    var bgc = { air: ['#e9f6ff', '#d6efff'], water: ['#7cc8f2', '#2f86c8'], desk: ['#fff6e6', '#f2e2c4'], tight: ['#f4f9ff', '#e6f1ff'],
                loose: ['#f4f9ff', '#e6f1ff'], space: ['#0b1030', '#02040f'], jar: ['#eef6ff', '#dcecff'] }[it.id];
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, bgc[0]); bg.addColorStop(1, bgc[1]);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var gap = clamp(W / 40, 14, 24);
    var y = g.y, src = g.sx;
    if (it.id === 'air') {
      particles(g.x0 - 20, g.x1 + 10, y - H * 0.25, y + H * 0.25, gap, 'rgba(90,120,160,0.45)', front);
      var fs = g.dh * 0.82;
      vpic('friend-talk', '🧒', src, g.foot - fs / 2, fs);
      if (going && md.t < 1) talkWaves(src + fs * 0.22, g.foot - fs * 0.78, g.hs);
    } else if (it.id === 'water') {
      for (var b = 0; b < 8; b++) { var ph = (clock * 0.3 + b / 8) % 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * (1 - ph)) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(W * (0.1 + b * 0.11), H * (1 - ph), 4, 0, TWO_PI); ctx.stroke(); }
      particles(g.x0 - 20, g.x1 + 10, y - H * 0.3, y + H * 0.3, gap * 0.75, 'rgba(255,255,255,0.45)', front);
      vpic('diver', '🤿', src, y, g.hs * 1.5);
      if (going && md.t < 1.2) vpic('pebbles', '🪨', src + g.hs * 0.55, y + g.hs * 0.3 + Math.sin(clock * 20) * 3, g.hs * 0.35);
    } else if (it.id === 'desk') {
      var dy = y + g.hs * 0.45, dh = Math.max(30, H * 0.1);
      ctx.fillStyle = '#c98a4b'; ctx.fillRect(W * 0.08, dy, W * 0.86, dh);
      ctx.strokeStyle = 'rgba(120,70,30,0.35)'; ctx.lineWidth = 1.5;
      for (var l = 0; l < 3; l++) { ctx.beginPath(); ctx.moveTo(W * 0.08, dy + dh * (0.25 + l * 0.25)); ctx.bezierCurveTo(W * 0.3, dy + dh * (0.15 + l * 0.25), W * 0.6, dy + dh * (0.4 + l * 0.2), W * 0.94, dy + dh * (0.25 + l * 0.25)); ctx.stroke(); }
      ctx.fillStyle = '#9a6332'; ctx.fillRect(W * 0.1, dy + dh, 10, H - dy - dh); ctx.fillRect(W * 0.9 - 10, dy + dh, 10, H - dy - dh);
      ctx.save(); ctx.beginPath(); ctx.rect(W * 0.08, dy, W * 0.86, dh); ctx.clip();
      particles(g.x0 - 30, g.x1 + 10, dy + 5, dy + dh - 4, gap * 0.6, 'rgba(90,50,20,0.45)', front, null, 1.8);
      ctx.restore();
      var knock = going && md.t < 1 ? Math.abs(Math.sin(md.t * 14)) * 10 : 0;
      vpic('knock', '✊', src, dy - 18 - knock, g.hs * 0.55);
      y = dy - g.hs * 0.3;                     // 다니는 책상에 귀를 댑니다
    } else if (it.id === 'tight' || it.id === 'loose') {
      var cy = y, cxL = src + g.hs * 0.3, cxR = g.lx - g.hs * 0.55;
      var sag = it.id === 'loose' ? H * 0.22 : 0;
      ctx.strokeStyle = '#7a6a55'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (var s = 0; s <= 60; s++) {
        var u = s / 60, sx = lerp(cxL, cxR, u), sy = cy + sag * Math.sin(Math.PI * u);
        var wv = 0;
        if (going) {
          var fu = clamp(md.t / T, 0, 1.2) * (it.id === 'loose' ? 0.55 : 1);
          if (u < fu) wv = Math.sin(u * 60 - clock * 30) * 3 * clamp((fu - u) * 8, 0, 1) * (it.id === 'loose' ? clamp(1 - u / 0.55, 0, 1) : 1);
        }
        if (s === 0) ctx.moveTo(sx, sy + wv); else ctx.lineTo(sx, sy + wv);
      }
      ctx.stroke();
      vpic('friend-talk', '🧒', src - g.hs * 0.35, cy + g.dh * 0.82 * 0.28, g.dh * 0.82);
      vpic('cup', '🥤', cxL, cy, g.hs * 0.4, -Math.PI / 2);    // 컵 입구는 말하는 쪽, 바닥(실 구멍)은 실 쪽
      vpic('cup', '🥤', cxR, cy, g.hs * 0.4, Math.PI / 2);
      tag(it.id === 'loose' ? '〰️ 느슨한 실' : '📏 팽팽한 실', W / 2, cy - 24 + (it.id === 'loose' ? 0 : 0), { size: 12 });
    } else if (it.id === 'space') {
      for (var st = 0; st < 60; st++) blob(rnd(st, 1) * W, rnd(st, 2) * H, 1.2, 1.2, 'rgba(255,255,255,' + (0.4 + 0.5 * Math.abs(Math.sin(clock + st))) + ')');
      vpic('earth', '🌍', W * 0.5, H * 0.92 + H * 0.12, H * 0.62);
      vpic('friend-astro', '🧑‍🚀', src, y, g.dh * 0.75);
      if (going && md.t < 1.5) {
        // 소리가 나아가지 못하고 그 자리에서 사라짐
        var k = clamp(md.t / 1.5, 0, 1);
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * (1 - k)) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(src + g.hs * 0.5, y - g.hs * 0.3, 10 + k * 20, -0.7, 0.7); ctx.stroke();
      }
      tag('공기 알갱이가 없어요', W / 2, H * 0.18, { size: 13 });
    } else if (it.id === 'jar') {
      particles(g.x0 + W * 0.05, g.x1 + 10, y - H * 0.25, y + H * 0.25, gap, 'rgba(90,120,160,0.45)', null);
      var jx = src, jr = g.hs * 0.62;
      if (vok('jar') && vok('alarm')) {
        var shk = going && md.t < 2 ? Math.sin(clock * 50) * 3 : 0;
        vpic('alarm', '', jx + shk, y + jr * 0.35, jr * 0.95);
        ctx.globalAlpha = 0.85; vpic('jar', '', jx, y + jr * 0.05, jr * 2.6); ctx.globalAlpha = 1;
        tag('공기를 뺀 병', jx, y + jr + 30, { size: 12 });
      } else {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.moveTo(jx - jr, y + jr); ctx.lineTo(jx - jr, y - jr * 0.4); ctx.quadraticCurveTo(jx - jr, y - jr * 1.3, jx, y - jr * 1.3);
      ctx.quadraticCurveTo(jx + jr, y - jr * 1.3, jx + jr, y - jr * 0.4); ctx.lineTo(jx + jr, y + jr); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(80,120,170,0.8)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#8a8f9a'; ctx.fillRect(jx - jr - 8, y + jr, jr * 2 + 16, 8);
      var shake = going && md.t < 2 ? Math.sin(clock * 50) * 3 : 0;
      emoji('⏰', jx + shake, y + jr * 0.2, jr * 0.9);
      tag('공기를 뺀 병', jx, y + jr + 24, { size: 12 });
      }
    }
    // 빠르기 이름표
    if (it.speed && going) tag('💨 ' + it.speed, W / 2, 20, { size: 13 });
    tag(it.name, 8, 20, { align: 'left', size: 13 });
    // 듣는 다니 — 책상은 귀를 댄 얼굴만, 나머지는 온몸 (우주에서는 우주복)
    var hx, hy, hr;
    if (it.id === 'desk') {
      hx = g.lx; hy = y; hr = g.hs / 2;
      Dani.head(ctx, g.lx, y, g.hs, md.heard ? '#3fbf6a' : '#ffb347');
      Dani.bubble(ctx, g.lx - g.hs / 2, y - g.hs * 0.75, dani.text, -1, dani.t, W);
    } else {
      drawDaniAt(g.dx, g.foot, g.dh, -1, it.id === 'space' ? { costume: 'astro' } : null);
      var lift = daniLift() * g.dh * 0.16;
      hx = g.dx; hy = g.foot - g.dh * 0.8 - lift; hr = g.dh * 0.16;
    }
    vpic('ear', '👂', hx - hr * 1.15, hy, hr * 0.7);
    if (md.phase === 'done' && !it.hear) emoji('❓', hx + hr * 0.8, hy - hr * 1.1, hr * 0.6);
    if (md.heard) vpic('note', '🎵', hx + hr * 0.8, hy - hr * 1.1 - Math.abs(Math.sin(clock * 4)) * 6, hr * 0.75);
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
    showEnd(state.stars, total, total + '개 중에 ' + state.stars + '개를 맞혔어요!');
  }

  function drawQuiz() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fff8ec');
    bg.addColorStop(1, '#ffe6c9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (!quiz.item) return;
    var size = Math.min(H * 0.55, W * 0.4);
    emoji(quiz.item.e, W / 2, H * 0.55 + Math.sin(clock * 2) * size * 0.03, size);
  }

  function showEnd(stars, total, text) {
    UI.scienceStars(el.endStars, stars, total);
    el.endTitle.textContent = stars === total ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '잘했어요!';
    el.endText.textContent = text;
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  /* ---------- 누르기 ---------- */

  function local(e) { var r = el.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  el.stage.addEventListener('pointerdown', function (e) {
    if (!state.playing) return;
    var p = local(e);
    if (state.act === 'vibe') tapVibe(p.x, p.y);
    else if (state.act === 'bottle') { downBottle(p.x, p.y); if (bt.drag) { e.preventDefault(); try { el.stage.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } } }
  });
  el.stage.addEventListener('pointermove', function (e) {
    if (!state.playing || state.act !== 'bottle' || !bt.drag) return;
    var p = local(e);
    moveBottle(p.x, p.y);
  });
  el.stage.addEventListener('pointerup', function () { if (state.act === 'bottle') upBottle(); });
  el.stage.addEventListener('pointercancel', function () { bt.drag = null; });
  el.stage.style.touchAction = 'none';

  /* ---------- 그리기 · 흐름 ---------- */

  var clock = 0, last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    dani.t += dt; dani.jumpT += dt; dani.shakeT += dt; dani.swingT += dt;
    if (state.playing) {
      if (state.act === 'vibe') stepVibe(dt);
      else if (state.act === 'medium') stepMedium(dt);
    }
    if (!W) return;
    if (state.act === 'vibe') drawVibe();
    else if (state.act === 'bottle') drawBottle();
    else if (state.act === 'medium') drawMedium();
    else drawQuiz();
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

  function showSay(text) { el.say.textContent = text; el.say.hidden = false; clearTimeout(showSay.t); showSay.t = setTimeout(hideSay, 2500); }
  function hideSay() { el.say.hidden = true; }
  function setLabel(text) { el.label.textContent = text; }

  /* ---------- 놀이 진행 ---------- */

  function startGame() {
    state.playing = true;
    state.locked = false;
    el.endOverlay.hidden = true;
    el.bar.style.width = '0%';
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    hideSay();
    fit();
    if (state.act === 'vibe') return startVibe();
    if (state.act === 'bottle') return startBottle();
    if (state.act === 'medium') return startMedium();
    startQuiz();
  }

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function bestText(id) {
    if (id === 'bottle') return '';
    var b = UI.readBest(BEST_KEY + '.' + id);
    if (!b) return '';
    return id === 'vibe' ? '✅' : '⭐ ' + b.stars + '/' + b.total;
  }

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + (a.id === state.act ? ' on' : '');
      b.innerHTML = '<img class="mode-art" src="' + a.art + '" alt=""><span class="mn">' + a.name + '</span>' +
                    '<span class="mb">' + bestText(a.id) + '</span>';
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
    Synth.unlock();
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
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '소리는 어떻게 생길까요?'; } });
  });

  var back = Catalog.backHref('sound.html');
  bindGo(el.backBtn, back);
  bindGo(el.startHome, back);
  bindGo(el.endHome, 'index.html');

  function bindGo(btn, href) {
    btn.addEventListener('click', function () {
      if (window.TTS) TTS.cancel();
      Synth.stopAll();
      window.location.href = href;
    });
  }

  /* ---------- 읽어 주기 ---------- */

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
  setLabel('🥁 소리');
  requestAnimationFrame(frame);
})();
