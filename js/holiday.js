/* =========================================================================
 * 다니랜드 - 다니의 명절 (holiday.html) — 사회
 *
 * 2026-12-08 사용자가 고른 사회 카드 넷 중 하나. 다니(js/dani.js)가 한복을 입고 설날·추석을 지냅니다. 뼈대는 js/playkit.js.
 *
 * 놀이
 *   seol  : 🎍 설날 아침 — 한복 입기 → 세배 → 새해 인사 → 세뱃돈과 덕담 → 떡국(한 살 더!) 다섯 걸음, 걸음마다 셋 중 하나 ⭐
 *   song  : 🌕 송편 빚기 — 반죽 떼기 · 동글동글 · 꾹 · 소 넣기(깨·콩·밤) · 오므리기를 눌러서, 다섯 개 빚어 찌면 보름달이 떠요 (해냄 🏆)
 *   yut   : 🎲 윷놀이 — 할머니와 한 말씩, 바깥 길 20칸을 먼저 한 바퀴 돌면 이김. 윷가락은 하나하나 평평한 쪽(배)이 0.6 으로 엎어지고
 *           배 개수로 도·개·걸·윷·모(모는 배가 0). 윷·모는 한 번 더, 상대 말을 잡으면 상대는 처음으로 가고 한 번 더 (이기면 🏆)
 *           진짜 윷판은 지름길(가운데로 가로지르는 길)이 있지만 다섯 살용으로 바깥 길만 씁니다 — 화면에 적어 둠.
 *   quiz  : 열 문제
 * 사실: 설날은 음력 1월 1일, 추석은 음력 8월 15일. 떡국을 먹으면 한 살 더 먹는다고 해요. 세배 뒤 어른은 덕담과 세뱃돈.
 * 기록: daniland.best.holiday.<놀이> · daniland.best.holiday(카드의 ⭐ = 퀴즈)
 * ========================================================================= */

(function () {
  var SEOL = [
    { q: '설날 아침이에요! 무엇을 입을까요?', a: ['✨ 색동 한복', '🩱 수영복', '🦸 망토'], why: '설날에는 고운 한복을 입어요. 소매가 알록달록한 줄무늬인 것을 색동이라고 해요.', act: 'wear', line: '한복 예쁘지?' },
    { q: '할머니 할아버지께 무엇을 할까요?', a: ['🙇 세배 (큰절)', '💃 춤추기', '🙈 숨바꼭질'], why: '새해 첫날 어른께 큰절로 인사하는 것을 세배라고 해요.', act: 'bow', line: '꾸벅!' },
    { q: '세배하면서 무슨 말을 할까요?', a: ['🙏 새해 복 많이 받으세요', '🎂 생일 축하해요', '😴 안녕히 주무세요'], why: '"새해 복 많이 받으세요!" 하고 인사해요.', act: 'say', line: '새해 복 많이 받으세요!' },
    { q: '세배를 받은 할머니가 무엇을 주실까요?', a: ['👛 세뱃돈과 좋은 말씀', '🎄 크리스마스 선물', '🎃 사탕 바구니'], why: '어른들은 세뱃돈과 함께 "건강하게 자라라" 같은 좋은 말씀을 해 주세요. 이 말을 덕담이라고 해요.', act: 'money', line: '고맙습니다!' },
    { q: '설날에 먹는 음식은 무엇일까요?', a: ['🍲 떡국', '🍉 수박', '🍦 아이스크림'], why: '설날에는 떡국을 먹어요. 떡국을 먹으면 나이를 한 살 더 먹는다고 해요!', act: 'eat', line: '한 살 더!' }
  ];

  var FILL = [{ n: '깨', c: '#5a4a3a' }, { n: '콩', c: '#c8a46a' }, { n: '밤', c: '#e8c78a' }];
  var DOUGH = ['#fbf7ee', '#f8c8d4', '#a8c98a'];
  var SONG_N = 5;

  var YUT = [{ n: '모', e: '🐴', k: 5 }, { n: '도', e: '🐷', k: 1 }, { n: '개', e: '🐶', k: 2 }, { n: '걸', e: '🐑', k: 3 }, { n: '윷', e: '🐮', k: 4 }];   // 배 개수 0~4
  var P_FLAT = 0.6, TRACK = 20;

  var QUIZ = [
    { e: '🍲', q: '설날에 먹는 음식은?', a: ['🍲 떡국', '🍉 수박', '🍕 피자'], why: '설날에는 떡국을 먹어요. 한 살 더 먹는다고 해요.' },
    { e: '🌕', q: '추석에 빚어 먹는 떡은?', a: ['🥟 송편', '🍰 케이크', '🍩 도넛'], why: '추석에는 반달 모양 송편을 빚어 솔잎을 깔고 쪄 먹어요.' },
    { e: '🌕', q: '추석 밤하늘에 뜨는 달은?', a: ['🌕 둥근 보름달', '🌙 가는 초승달', '🌑 안 보이는 달'], why: '추석은 음력 8월 15일이라 둥근 보름달이 떠요. 달을 보며 소원을 빌어요.' },
    { e: '🙇', q: '설날 아침 어른께 하는 큰절을 뭐라고 할까요?', a: ['🙇 세배', '👋 하이파이브', '🤝 악수'], why: '새해 첫날 어른께 큰절로 인사하는 것이 세배예요.' },
    { e: '👛', q: '세배를 하면 어른이 주시는 돈은?', a: ['👛 세뱃돈', '🎁 용돈 카드', '🪙 동전 놀이'], why: '세배를 받은 어른은 세뱃돈과 좋은 말씀(덕담)을 주세요.' },
    { e: '📅', q: '설날은 언제일까요?', a: ['🎍 음력 1월 1일', '🎄 12월 25일', '🎃 10월 31일'], why: '설날은 음력으로 한 해가 시작되는 첫날이에요.' },
    { e: '🌾', q: '추석은 어떤 때일까요?', a: ['🍂 가을, 곡식과 과일을 거둘 때', '❄️ 한겨울', '🌸 봄꽃 필 때'], why: '추석은 가을에 햇곡식과 햇과일을 거두어 감사하는 날이에요.' },
    { e: '💃', q: '추석 밤 손에 손 잡고 둥글게 돌며 노래하는 놀이는?', a: ['💃 강강술래', '🎳 볼링', '🏀 농구'], why: '보름달 아래서 손을 잡고 둥글게 돌며 노래하는 놀이가 강강술래예요.' },
    { e: '🪁', q: '설날에 하늘 높이 날리며 노는 것은?', a: ['🪁 연', '🎈 풍선 비행기', '🚀 로켓'], why: '설날 무렵 바람을 타고 연을 날리며 놀아요.' },
    { e: '🎲', q: '윷놀이에서 "모"가 나오면?', a: ['🐴 다섯 칸 가고 한 번 더', '🐷 한 칸만 가요', '⏸️ 쉬어요'], why: '모는 다섯 칸! 윷과 모가 나오면 한 번 더 던져요.' },
    { e: '✨', q: '우리나라 전통 옷의 이름은?', a: ['✨ 한복', '👕 티셔츠', '🧥 패딩'], why: '우리나라 전통 옷은 한복이에요. 명절이나 잔칫날에 입어요.' },
    { e: '🎲', q: '윷놀이에서 "도"는 무슨 동물일까요?', a: ['🐷 돼지', '🐴 말', '🐮 소'], why: '도는 돼지, 개는 개, 걸은 양, 윷은 소, 모는 말이에요.' }
  ];

  var H_ = { act: null, i: 0, phase: '', t: 0, firstTry: true, hanbok: false, age: 0,
             songs: [], cur: null, moon: 0,
             pos: [0, 0], turn: 0, sticks: null, throwT: 0, msg: '', extra: 0, won: null, moving: null };

  var K = Kit.create({
    bestKey: 'daniland.best.holiday', actKey: 'daniland.holidayAct', backFile: 'holiday.html', title: '🎍 다니의 명절',
    sample: '새해 복 많이 받으세요!',
    praise: ['복 많이 받아요!', '최고예요!', '척척박사!'],
    acts: [
      { id: 'seol', name: '설날 아침', icon: '🎍', desc: '한복 입고 세배하고 떡국 먹기 — 차례대로 골라요', best: 'stars' },
      { id: 'song', name: '송편 빚기', icon: '🌕', desc: '추석 송편을 다섯 개 빚어 쪄요', best: 'done' },
      { id: 'yut', name: '윷놀이', icon: '🎲', desc: '할머니와 윷놀이 — 먼저 한 바퀴 돌면 이겨요', best: 'done' },
      { id: 'quiz', name: '퀴즈', icon: '❓', desc: '열 문제 — 맞히면 ⭐', best: 'stars' }
    ],
    quiz: QUIZ, quizBg: ['#fff1f1', '#ffe0e0'],
    start: start, step: step, draw: draw, tap: tap
  });
  var ctx = K.ctx;
  Dani.preload(null, 'hanbok');

  function start(act) {
    H_.act = act; H_.t = 0; H_.phase = '';
    K.state.stars = 0;
    K.ctrl([]);
    if (act === 'seol') return startSeol();
    if (act === 'song') return startSong();
    startYut();
  }

  function geom() {
    var W = K.W(), H = K.H(), dh = K.clamp(H * 0.62, 100, 280);
    return { W: W, H: H, dh: dh, dx: dh * 0.3 + 8, foot: H - 8, left: dh * 0.6 + 16 };
  }

  /* ===== 🎍 설날 아침 ===== */
  function startSeol() { H_.i = -1; H_.hanbok = false; H_.age = 0; K.score('⭐ 0'); K.say('설날이다!', 'jump'); nextSeol(); }
  function nextSeol() {
    H_.i += 1;
    K.bar(H_.i / SEOL.length);
    if (H_.i >= SEOL.length) return K.finish(K.state.stars, SEOL.length, '설날 아침 ' + SEOL.length + '걸음 중에 ' + K.state.stars + '걸음을 한 번에 맞혔어요!', 'daniland.best.holiday.seol');
    var s = SEOL[H_.i], right = s.a[0];
    H_.phase = 'ask'; H_.t = 0; H_.firstTry = true;
    K.ctrl(UI.shuffle(s.a.slice()).map(function (t) { return { text: t, big: true, fn: function (b) { pickSeol(t === right, b); } }; }));
    K.label(s.q + ' (' + (H_.i + 1) + '/' + SEOL.length + ')');
    K.speak(s.q);
  }
  function pickSeol(ok, btn) {
    if (H_.phase !== 'ask') return;
    if (window.TTS) TTS.cancel();
    if (!ok) { H_.firstTry = false; btn.disabled = true; if (window.SFX) SFX.wrong(); K.say('음… 아닌 것 같아', 'shake'); return; }
    var s = SEOL[H_.i];
    Array.prototype.forEach.call(K.el.ctrl.children, function (b) { b.disabled = true; });
    btn.classList.add('picked');
    H_.phase = 'act'; H_.t = 0;
    if (s.act === 'wear') H_.hanbok = true;
    if (s.act === 'eat') H_.age = 1;
    if (H_.firstTry) { K.state.stars += 1; UI.confettiAt(K.el.stage); }
    if (window.SFX) SFX.correct();
    K.score('⭐ ' + K.state.stars);
    K.say(s.line, s.act === 'bow' ? null : 'jump');
    K.label('✅ ' + s.why);
    K.speak(s.why, function () { K.ctrl([{ text: H_.i + 1 >= SEOL.length ? '설날 끝 ▶' : '다음 ▶', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); nextSeol(); } }]); });
  }
  function drawRoom(W, H) {
    ctx.fillStyle = '#fbeedd'; ctx.fillRect(0, 0, W, H);
    // 병풍
    var pw = Math.min(W * 0.5, 420), px = W - pw - 20;
    for (var i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#f4e2c4' : '#efd8b2'; ctx.fillRect(px + i * pw / 4, H * 0.08, pw / 4, H * 0.55);
      K.emoji(['🌸', '🦢', '🌲', '🌕'][i], px + (i + 0.5) * pw / 4, H * 0.3, 30);
    }
    ctx.fillStyle = '#d9a46a'; ctx.fillRect(0, H * 0.78, W, H * 0.22);
    ctx.fillStyle = '#c98f5b'; for (var x = 0; x < W; x += 60) ctx.fillRect(x, H * 0.78, 2, H * 0.22);
  }
  function drawSeol() {
    var g = geom(), W = g.W, H = g.H, c = K.clock();
    drawRoom(W, H);
    var gx = W * 0.72;
    K.emoji('👵', gx, g.foot - g.dh * 0.38, g.dh * 0.5);
    K.emoji('👴', gx + g.dh * 0.42, g.foot - g.dh * 0.38, g.dh * 0.5);
    var s = SEOL[H_.i] || {}, acting = H_.phase === 'act', k = K.clamp(H_.t / 1.2, 0, 1);
    var o = {}, dh = g.dh * (1 + H_.age * 0.06), dx = g.dx + (H_.i >= 1 ? W * 0.12 : 0);
    if (H_.hanbok) o.wear = 'hanbok';
    if (acting && s.act === 'wear' && k < 0.6) for (var sp = 0; sp < 6; sp++) K.emoji('✨', dx + Math.cos(sp + c * 3) * dh * 0.3, g.foot - dh * 0.5 + Math.sin(sp * 2 + c * 3) * dh * 0.35, 22);
    if (acting && s.act === 'bow') { var b = Math.sin(K.clamp(H_.t / 1.6, 0, 1) * Math.PI); dh *= 1 - b * 0.35; o.tilt = b * 0.5; }
    if (acting && s.act === 'money') o.hold = { e: '👛', hand: 'r', size: 170 };
    if (acting && s.act === 'eat') { K.emoji('🍲', dx + dh * 0.45, g.foot - dh * 0.3, dh * 0.3); if (k > 0.5) K.tag('🎂 한 살 더!', dx, g.foot - dh - 40, { size: 16, bg: '#fff3bf' }); }
    K.dani(dx, g.foot, dh, 1, o);
  }

  /* ===== 🌕 송편 빚기 ===== */
  // 한 개 빚는 걸음: tear(1번) → roll(3번) → press(1번) → fill(고르기) → pinch(2번)
  var SONG_STEPS = [
    { id: 'tear', n: 1, say: '반죽을 조금 떼어요 — 반죽을 눌러요' },
    { id: 'roll', n: 3, say: '동글동글 굴려요 — 세 번 눌러요' },
    { id: 'press', n: 1, say: '엄지로 꾹 눌러 오목하게 — 눌러요' },
    { id: 'fill', n: 0, say: '소를 넣어요 — 깨·콩·밤 중에 골라요' },
    { id: 'pinch', n: 2, say: '꼭꼭 오므려 반달 모양으로 — 두 번 눌러요' }
  ];
  function startSong() {
    H_.songs = []; H_.moon = 0; H_.phase = 'make';
    K.score('🥟 0/' + SONG_N);
    K.say('송편 빚자!', 'jump');
    var t = '추석에는 송편을 빚어요. 반죽을 눌러서 송편을 다섯 개 만들어 봐요!';
    K.speak(t);
    newSong();
  }
  function newSong() {
    H_.cur = { step: 0, taps: 0, color: DOUGH[H_.songs.length % 3], fill: null, pop: 0 };
    songStep();
  }
  function songStep() {
    var st = SONG_STEPS[H_.cur.step];
    K.label('🥟 ' + (H_.songs.length + 1) + '번째 송편: ' + st.say);
    if (st.id === 'fill') {
      K.ctrl(FILL.map(function (f) { return { text: (f.n === '깨' ? '⚫ ' : (f.n === '콩' ? '🫘 ' : '🌰 ')) + f.n, big: true, fn: function () { H_.cur.fill = f; if (window.SFX) SFX.pop(); K.say(f.n + ' 쏙!', 'jump'); H_.cur.step += 1; H_.cur.taps = 0; songStep(); } }; }));
    } else K.ctrl([]);
  }
  function songGeom() {
    var g = geom(), W = g.W, H = g.H;
    return { g: g, cx: Math.max(g.left + (W - g.left) * 0.4, W * 0.45), cy: H * 0.5, r: K.clamp(Math.min(W, H) * 0.14, 34, 80) };
  }
  function tapSong(x, y) {
    if (H_.phase !== 'make' || !H_.cur) return;
    var sg = songGeom(), st = SONG_STEPS[H_.cur.step];
    if (st.id === 'fill') return;
    if (Math.sqrt((x - sg.cx) * (x - sg.cx) + (y - sg.cy) * (y - sg.cy)) > sg.r * 1.6) return;
    H_.cur.taps += 1; H_.cur.pop = 0;
    if (window.SFX) SFX.tap();
    if (H_.cur.taps < st.n) return;
    H_.cur.step += 1; H_.cur.taps = 0;
    if (H_.cur.step >= SONG_STEPS.length) {
      H_.songs.push({ color: H_.cur.color, fill: H_.cur.fill });
      if (window.SFX) SFX.correct();
      K.score('🥟 ' + H_.songs.length + '/' + SONG_N);
      K.bar(H_.songs.length / SONG_N);
      K.say(H_.songs.length < SONG_N ? '송편 하나 완성!' : '다 빚었다!', 'jump');
      if (H_.songs.length >= SONG_N) {
        H_.cur = null;
        H_.phase = 'ready';
        K.label('🍃 솔잎을 깔고 쪄요!');
        K.ctrl([{ text: '🍃 솔잎 깔고 찌기', big: true, go: true, fn: steam }]);
        return;
      }
      return newSong();
    }
    songStep();
  }
  function steam() {
    H_.phase = 'steam'; H_.t = 0;
    K.ctrl([]);
    K.label('♨️ 칙칙… 송편을 쪄요');
    K.say('솔잎 냄새 좋다!', 'jump');
    if (window.SFX) SFX.pop();
  }
  function stepSong(dt) {
    if (H_.cur) H_.cur.pop += dt;
    if (H_.phase === 'steam' && H_.t > 3) {
      H_.phase = 'moon'; H_.t = 0;
      UI.saveBest('daniland.best.holiday.song', 1, 1);
      if (window.SFX) SFX.finish();
      K.say('보름달아, 소원을 들어줘!', 'cheer');
      var t = '맛있는 송편 완성! 추석 밤에는 둥근 보름달이 떠요. 보름달을 보며 소원을 빌어요.';
      K.label('🌕 ' + t);
      K.speak(t, function () { K.finish(1, 1, '송편 ' + SONG_N + '개를 빚었어요! 소원도 빌었어요.'); });
    }
  }
  function songpyeon(x, y, r, color, fill, shape) {
    // shape: 0 덩어리 · 1 공 · 2 오목 · 3 소 넣음 · 4 반달
    ctx.save(); ctx.translate(x, y);
    if (shape >= 4) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, r * 0.25, r, Math.PI, 0); ctx.quadraticCurveTo(0, r * 0.55, -r, r * 0.25); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.moveTo(-r * 0.8, r * 0.05); ctx.quadraticCurveTo(0, -r * 0.15, r * 0.8, r * 0.05); ctx.stroke();
    } else {
      var squ = shape === 0 ? 0.75 : 1;
      K.blob(0, 0, r * (shape === 0 ? 1.1 : 1), r * squ, color);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, r * (shape === 0 ? 1.1 : 1), r * squ, 0, 0, K.TWO_PI); ctx.stroke();
      if (shape >= 2) K.blob(0, -r * 0.05, r * 0.5, r * 0.32, 'rgba(0,0,0,0.12)');
      if (shape >= 3 && fill) for (var i = 0; i < 6; i++) K.blob((i % 3 - 1) * r * 0.18, -r * 0.05 + (i < 3 ? -1 : 1) * r * 0.08, r * 0.08, r * 0.06, fill.c);
    }
    ctx.restore();
  }
  function drawSong() {
    var sg = songGeom(), g = sg.g, W = g.W, H = g.H, c = K.clock();
    var night = H_.phase === 'moon' ? K.clamp(H_.t / 2, 0, 1) : 0;
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, night ? 'rgba(20,30,70,1)' : '#fbeedd'); bg.addColorStop(1, night ? '#3a3f6a' : '#f6e2c2');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (night) {
      for (var s = 0; s < 30; s++) K.blob(K.rnd(s, 1) * W, K.rnd(s, 2) * H * 0.5, 1.4, 1.4, 'rgba(255,255,255,' + night + ')');
      var my = K.lerp(H * 0.6, H * 0.22, night);
      var gl = ctx.createRadialGradient(W * 0.75, my, 10, W * 0.75, my, 90);
      gl.addColorStop(0, 'rgba(255,240,170,1)'); gl.addColorStop(0.5, 'rgba(255,230,150,0.9)'); gl.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = gl; ctx.fillRect(W * 0.75 - 90, my - 90, 180, 180);
      K.blob(W * 0.75, my, 50, 50, '#fff3b0');
    }
    // 상 · 쟁반
    ctx.fillStyle = '#b07a4a'; ctx.fillRect(g.left - 10, H * 0.72, W - g.left, H * 0.28);
    var plateX = W - Math.min(W * 0.3, 240) - 10, plateY = H * 0.8, pw = Math.min(W * 0.3, 240);
    K.blob(plateX + pw / 2, plateY, pw / 2, 18, '#ffffff');
    if (H_.phase === 'steam' || H_.phase === 'moon') for (var l = 0; l < 10; l++) { ctx.strokeStyle = '#3f8f2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(plateX + 10 + l * pw / 10, plateY - 4); ctx.lineTo(plateX + 20 + l * pw / 10, plateY - 14); ctx.stroke(); }
    H_.songs.forEach(function (s, i) { songpyeon(plateX + pw * (0.15 + i * 0.17), plateY - 14, 16, s.color, s.fill, 4); });
    if (H_.phase === 'steam') for (var st = 0; st < 5; st++) { var ph = (c * 0.6 + st / 5) % 1; K.blob(plateX + pw * (0.2 + st * 0.15), plateY - 30 - ph * 60, 10 + ph * 12, 8 + ph * 8, 'rgba(255,255,255,' + (0.8 * (1 - ph)) + ')'); }
    // 빚는 중
    if (H_.cur) {
      var stp = SONG_STEPS[H_.cur.step], squish = H_.cur.pop < 0.2 ? 1 - Math.sin(H_.cur.pop / 0.2 * Math.PI) * 0.15 : 1;
      var shape = { tear: 0, roll: 1, press: 2, fill: 2, pinch: 3 }[stp.id];
      if (stp.id === 'roll') shape = H_.cur.taps > 0 ? 1 : 0;
      if (stp.id === 'pinch' && H_.cur.taps > 0) shape = 4;
      if (stp.id === 'tear') { K.blob(sg.cx, sg.cy + sg.r * 0.3, sg.r * 1.4, sg.r * 0.8, H_.cur.color); K.tag('👆 반죽', sg.cx, sg.cy - sg.r, { size: 13 }); }
      else songpyeon(sg.cx, sg.cy, sg.r * squish, H_.cur.color, H_.cur.fill, shape);
      if (stp.id !== 'fill') K.emoji('👆', sg.cx + sg.r * 0.9, sg.cy + sg.r * 0.9 + Math.sin(c * 6) * 4, 30);
      if (stp.n > 1) K.tag(H_.cur.taps + '/' + stp.n, sg.cx, sg.cy + sg.r * 1.4, { size: 13 });
    }
    K.dani(g.dx, g.foot, g.dh, 1, { wear: 'hanbok', hold: H_.phase === 'moon' ? { e: '🙏', hand: 'r', size: 150, rot: -0.3 } : null });
  }

  /* ===== 🎲 윷놀이 ===== */
  function startYut() {
    H_.pos = [0, 0]; H_.turn = 0; H_.sticks = null; H_.msg = ''; H_.extra = 0; H_.won = null; H_.moving = null; H_.lap = [false, false];
    K.score('🎲');
    K.say('할머니, 윷놀이해요!', 'jump');
    var t = '할머니와 윷놀이를 해요. 윷을 던져서 나온 만큼 말이 가요. 먼저 한 바퀴 돌아오면 이겨요!';
    K.label('🎲 다니 차례 — 윷을 던져요 (바깥 길 한 바퀴)');
    K.speak(t);
    yutCtrl();
  }
  function yutCtrl() {
    if (H_.won != null) return K.ctrl([]);
    K.ctrl([{ text: H_.turn === 0 ? '🥢 윷 던지기' : '👵 할머니 차례…', big: true, go: H_.turn === 0, off: H_.turn !== 0 || !!H_.moving || (H_.sticks && H_.throwT < 1.4), fn: function () { if (H_.turn === 0) throwYut(); } }]);
  }
  function throwYut() {
    if (H_.moving || (H_.sticks && H_.throwT < 1.4) || H_.won != null) return;
    var flats = 0, st = [];
    for (var i = 0; i < 4; i++) { var f = Math.random() < P_FLAT; st.push(f); if (f) flats++; }
    H_.sticks = st; H_.throwT = 0; H_.res = YUT[flats];
    if (window.SFX) SFX.tap();
    yutCtrl();
  }
  function afterThrow() {
    var r = H_.res, who = H_.turn, name = who === 0 ? '다니' : '할머니';
    var from = H_.pos[who], to = from + r.k;
    H_.moving = { who: who, from: from, to: Math.min(to, TRACK), t: 0 };
    var again = r.k >= 4;
    H_.msg = r.e + ' ' + r.n + '! ' + r.k + '칸' + (again ? ' · 한 번 더!' : '');
    K.say(who === 0 ? r.n + '다!' : '할머니는 ' + r.n + '!', who === 0 && r.k >= 4 ? 'cheer' : (who === 0 ? 'jump' : null));
    if (window.SFX) SFX.pop();
    H_.pendingAgain = again;
  }
  function afterMove() {
    var mv = H_.moving, who = mv.who, other = 1 - who;
    H_.pos[who] = mv.to; H_.moving = null;
    var again = H_.pendingAgain;
    if (H_.pos[who] >= TRACK) {
      H_.won = who;
      K.ctrl([]);
      if (who === 0) { UI.saveBest('daniland.best.holiday.yut', 1, 1); UI.confettiAt(K.el.stage); K.say('내가 이겼다!', 'cheer'); }
      else K.say('할머니 최고!', 'jump');
      var t = who === 0 ? '다니가 먼저 한 바퀴 돌았어요! 이겼어요!' : '할머니가 먼저 돌았어요. 한 판 더 해요!';
      K.label('🏁 ' + t);
      K.speak(t, function () { K.finish(who === 0 ? 1 : 0, 1, who === 0 ? '할머니를 이겼어요! 윷놀이 대장!' : '아깝다! 다음엔 이길 수 있어요.'); });
      return;
    }
    // 잡기 — 같은 칸이면 상대는 처음으로, 한 번 더
    if (H_.pos[who] > 0 && H_.pos[who] === H_.pos[other]) {
      H_.pos[other] = 0;
      again = true;
      H_.msg = (who === 0 ? '할머니 말을 잡았다! ' : '할머니가 다니 말을 잡았다! ') + '한 번 더!';
      K.say(who === 0 ? '잡았다!' : '앗, 잡혔다!', who === 0 ? 'cheer' : 'shake');
      if (window.SFX) SFX.correct();
    }
    H_.sticks = null;
    if (!again) H_.turn = other;
    K.label(H_.turn === 0 ? '🎲 다니 차례 — 윷을 던져요' : '👵 할머니 차례');
    yutCtrl();
    if (H_.turn === 1) setTimeout(function () { if (H_.turn === 1 && H_.won == null && K.state.playing) throwYut(); }, 900);
  }
  function stepYut(dt) {
    if (H_.sticks) {
      var was = H_.throwT;
      H_.throwT += dt;
      if (was < 1.2 && H_.throwT >= 1.2) afterThrow();
      if (was < 1.4 && H_.throwT >= 1.4 && !H_.moving) yutCtrl();
    }
    if (H_.moving) { H_.moving.t += dt; if (H_.moving.t >= (H_.moving.to - H_.moving.from) * 0.3 + 0.2) afterMove(); }
  }
  function station(i, b) {
    // 0 = 오른쪽 아래(출발·도착), 거꾸로(시계 반대) 돌아갑니다
    i = ((i % TRACK) + TRACK) % TRACK;
    var side = Math.floor(i / 5), k = (i % 5) / 5, x, y;
    if (side === 0) { x = b.x + b.s; y = b.y + b.s * (1 - k); }
    else if (side === 1) { x = b.x + b.s * (1 - k); y = b.y; }
    else if (side === 2) { x = b.x; y = b.y + b.s * k; }
    else { x = b.x + b.s * k; y = b.y + b.s; }
    return { x: x, y: y };
  }
  // 세로(폰)는 윷판이 위에 크게, 다니는 아래 왼쪽에 작게, 윷가락은 아래 오른쪽에
  function yutGeom() {
    var g = geom(), W = g.W, H = g.H, tall = W < H * 0.9;
    if (tall) {
      var s = Math.min(W - 70, H * 0.5);
      g.b = { x: (W - s) / 2, y: 44, s: s };
      g.dh = K.clamp(H - (44 + s + 40), 80, 220); g.dx = g.dh * 0.3 + 8;
      g.st = { x: g.dh * 0.6 + 20, y: 44 + s + 40, w: W - g.dh * 0.6 - 30, h: H - (44 + s + 40) };
    } else {
      var s2 = Math.min(H - 70, (W - g.left) * 0.62);
      g.b = { x: g.left + 20, y: 40, s: s2 };
      g.st = { x: g.left + s2 + 60, y: 0, w: W - (g.left + s2 + 60) - 14, h: H };
    }
    return g;
  }
  function drawYut() {
    var g = yutGeom(), W = g.W, H = g.H, c = K.clock();
    ctx.fillStyle = '#fbeedd'; ctx.fillRect(0, 0, W, H);
    var b = g.b, s = b.s;
    ctx.fillStyle = '#f4dcb0'; K.rr(b.x - 20, b.y - 20, s + 40, s + 40, 14); ctx.fill();
    ctx.strokeStyle = '#a0703a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + s, b.y + s); ctx.moveTo(b.x + s, b.y); ctx.lineTo(b.x, b.y + s); ctx.stroke();
    ctx.strokeRect(b.x, b.y, s, s);
    for (var i = 0; i < TRACK; i++) {
      var p = station(i, b), big = i % 5 === 0;
      K.blob(p.x, p.y, big ? 13 : 9, big ? 13 : 9, big ? '#c0392b' : '#8a5a2a');
    }
    K.tag('출발·도착', b.x + s, b.y + s + 26, { size: 11 });
    K.tag('바깥 길만 돌아요', b.x + s / 2, b.y + s / 2, { size: 11, bold: false });
    // 말 — 다니(얼굴) · 할머니
    [0, 1].forEach(function (who) {
      var p, mv = H_.moving;
      if (mv && mv.who === who) {
        var steps = mv.to - mv.from, f = K.clamp(mv.t / (steps * 0.3 + 0.001), 0, 1) * steps;
        var a = station(mv.from + Math.floor(f), b), bb = station(mv.from + Math.min(steps, Math.floor(f) + 1), b), fr = f - Math.floor(f);
        p = { x: K.lerp(a.x, bb.x, fr), y: K.lerp(a.y, bb.y, fr) - Math.sin(fr * Math.PI) * 14 };
      } else p = station(Math.min(H_.pos[who], TRACK), b);
      var off = who === 0 ? -8 : 8;
      if (who === 0) Dani.head(ctx, p.x + off, p.y - 4, 34, '#ffb347');
      else { K.blob(p.x + off, p.y - 4, 17, 17, '#ffffff'); K.emoji('👵', p.x + off, p.y - 4, 26); }
    });
    // 윷가락
    var sx = g.st.x, sw = g.st.w, sy = g.st.y, sh = g.st.h, stl = Math.min(84, sh * 0.5);
    if (H_.sticks && sw > 60) {
      var flying = H_.throwT < 1.2;
      for (var k = 0; k < 4; k++) {
        var x = sx + sw * (0.15 + k * 0.23), y = sy + sh * 0.35 + (flying ? -Math.sin(H_.throwT / 1.2 * Math.PI) * 60 : 0);
        ctx.save(); ctx.translate(x, y); ctx.rotate(flying ? H_.throwT * 9 + k : (k - 1.5) * 0.08);
        var flat = flying ? Math.sin(H_.throwT * 20 + k) > 0 : H_.sticks[k];
        ctx.fillStyle = flat ? '#f6e2b8' : '#a0703a'; K.rr(-9, -stl / 2, 18, stl, 9); ctx.fill();
        ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.stroke();
        if (flat) { ctx.strokeStyle = '#a0703a'; ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(5, -10); ctx.moveTo(5, -20); ctx.lineTo(-5, -10); ctx.stroke(); }
        ctx.restore();
      }
      if (!flying) { K.emoji(H_.res.e, sx + sw / 2, sy + sh * 0.62, Math.min(50, sh * 0.25)); K.tag(H_.res.n + ' — ' + H_.res.k + '칸', sx + sw / 2, sy + sh * 0.8, { size: 16, bg: '#fff3bf' }); }
    }
    if (H_.msg) K.tag(H_.msg, b.x + s / 2, 16, { size: 13 });
    if (W >= H * 0.9) K.emoji('👵', W - 40, H - 50, 64);
    K.dani(g.dx, g.foot, g.dh, 1, { wear: 'hanbok' });
  }

  /* ===== 흐름 ===== */
  function step(dt) {
    H_.t += dt;
    if (H_.act === 'song') stepSong(dt);
    else if (H_.act === 'yut') stepYut(dt);
  }
  function tap(x, y) { if (H_.act === 'song') tapSong(x, y); }
  function draw() {
    var W = K.W(), H = K.H();
    if (!H_.act) { ctx.fillStyle = '#fbeedd'; ctx.fillRect(0, 0, W, H); return; }
    if (H_.act === 'seol') drawSeol();
    else if (H_.act === 'song') drawSong();
    else drawYut();
  }
})();
