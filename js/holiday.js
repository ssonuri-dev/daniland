/* =========================================================================
 * 다니랜드 - 다니의 명절 (holiday.html) — 사회
 *
 * 2026-12-08 사용자가 고른 사회 카드 넷 중 하나. 다니(js/dani.js)가 한복을 입고 설날·추석을 지냅니다. 뼈대는 js/playkit.js.
 *
 * 놀이
 *   seol  : 🎍 설날 아침 — 한복 입기 → 세배 → 새해 인사 → 세뱃돈과 덕담 → 떡국(한 살 더!) 다섯 걸음, 걸음마다 셋 중 하나 ⭐
 *   song  : 🌕 송편 빚기 — 반죽 떼기 · 동글동글 · 꾹 · 소 넣기(깨·콩·밤) · 오므리기를 눌러서, 다섯 개 빚어 찌면 보름달이 떠요 (해냄 🏆)
 *           그림은 song/ 폴더(사용자가 그려 줌) — 아래 '송편 빚기' 머리 주석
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
  Dani.preloadPose('hanbok-kneel'); Dani.preloadPose('hanbok-bow');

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
  /* 한옥 방 · 할머니 할아버지 — 2026-12-08 사용자: '할머니 집이랑 할머니 할아버지가 이모지라 구려 보여'.
   * 방(장판·창호문·그림 병풍)과 두 분(한복 입고 방석에 앉은 모습, 얼굴까지)을 전부 캔버스로 그립니다. */
  function drawRoom(W, H) {
    var floor = H * 0.64;
    // 벽 · 나무 기둥과 인방
    ctx.fillStyle = '#f6eddc'; ctx.fillRect(0, 0, W, floor);
    ctx.fillStyle = '#8b5a2b'; ctx.fillRect(0, H * 0.04, W, H * 0.035); ctx.fillRect(0, floor - H * 0.03, W, H * 0.03);
    ctx.fillRect(W * 0.02, 0, W * 0.025, floor); ctx.fillRect(W * 0.4, 0, W * 0.025, floor);
    // 창호문 (나무 창살 + 한지에 비치는 아침 햇빛)
    var dx0 = W * 0.08, dw = W * 0.28, dy0 = H * 0.11, dhh = floor - H * 0.03 - dy0;
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(dx0, dy0, dw, dhh);
    ctx.fillStyle = 'rgba(255,220,150,0.35)'; ctx.fillRect(dx0, dy0, dw, dhh);
    ctx.strokeStyle = '#9a6a3a'; ctx.lineWidth = 2;
    var cs = Math.max(14, dw / 9);
    for (var lx = dx0 + cs; lx < dx0 + dw - 2; lx += cs) { ctx.beginPath(); ctx.moveTo(lx, dy0); ctx.lineTo(lx, dy0 + dhh); ctx.stroke(); }
    for (var ly = dy0 + cs; ly < dy0 + dhh - 2; ly += cs) { ctx.beginPath(); ctx.moveTo(dx0, ly); ctx.lineTo(dx0 + dw, ly); ctx.stroke(); }
    ctx.lineWidth = 5; ctx.strokeRect(dx0, dy0, dw, dhh);
    ctx.beginPath(); ctx.moveTo(dx0 + dw / 2, dy0); ctx.lineTo(dx0 + dw / 2, dy0 + dhh); ctx.stroke();
    K.blob(dx0 + dw / 2 - 8, dy0 + dhh * 0.55, 4, 4, '#c9a14a'); K.blob(dx0 + dw / 2 + 8, dy0 + dhh * 0.55, 4, 4, '#c9a14a');
    folding(W * 0.47, H * 0.1, W * 0.51, floor - H * 0.03 - H * 0.1);
    // 장판
    var fg = ctx.createLinearGradient(0, floor, 0, H); fg.addColorStop(0, '#d9a85c'); fg.addColorStop(1, '#e8bd74');
    ctx.fillStyle = fg; ctx.fillRect(0, floor, W, H - floor);
    ctx.strokeStyle = 'rgba(150,100,40,0.22)'; ctx.lineWidth = 1;
    for (var r = 1; r < 5; r++) { var y = floor + (H - floor) * (r * r) / 25; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (var x = -W; x < W * 2; x += 90) { ctx.beginPath(); ctx.moveTo(W / 2 + (x - W / 2) * 0.55, floor); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, floor + 4, W, (H - floor) * 0.18);
  }
  // 그림 병풍 — 여섯 폭에 매화 · 소나무 · 해와 산 · 학을 번갈아
  function folding(x, y, w, h) {
    var n = 6, pw = w / n;
    for (var i = 0; i < n; i++) {
      var px = x + i * pw;
      ctx.fillStyle = '#7a2e22'; ctx.fillRect(px, y, pw, h);
      ctx.fillStyle = i % 2 ? '#f7ecd4' : '#f2e4c6'; ctx.fillRect(px + 4, y + 6, pw - 8, h - 12);
      var cx = px + pw / 2, by = y + h - 10, ih = h - 24;
      ctx.save(); ctx.beginPath(); ctx.rect(px + 4, y + 6, pw - 8, h - 12); ctx.clip();
      var kind = i % 4;
      if (kind === 0) {          // 매화
        ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px + 6, by); ctx.quadraticCurveTo(cx - pw * 0.1, by - ih * 0.5, cx + pw * 0.3, by - ih * 0.85);
        ctx.moveTo(cx - pw * 0.05, by - ih * 0.45); ctx.quadraticCurveTo(cx + pw * 0.2, by - ih * 0.5, cx + pw * 0.35, by - ih * 0.4); ctx.stroke();
        for (var b = 0; b < 9; b++) K.blob(cx + (K.rnd(b, i) - 0.4) * pw * 0.7, by - ih * (0.3 + K.rnd(b, i + 9) * 0.6), 4, 4, b % 3 ? '#f48fb1' : '#ffffff');
      } else if (kind === 1) {   // 소나무
        ctx.fillStyle = '#6b4a2e'; ctx.fillRect(cx - 3, by - ih * 0.7, 6, ih * 0.7);
        for (var t = 0; t < 3; t++) K.blob(cx + (t - 1) * pw * 0.18, by - ih * (0.55 + t % 2 * 0.15), pw * 0.24, ih * 0.07, '#3f7a4a');
        K.blob(cx, by - ih * 0.8, pw * 0.22, ih * 0.07, '#4d8b57');
      } else if (kind === 2) {   // 해와 산
        K.blob(cx, by - ih * 0.75, pw * 0.16, pw * 0.16, '#e2453c');
        ctx.fillStyle = '#4f8a6e'; ctx.beginPath(); ctx.moveTo(px, by); ctx.lineTo(cx - pw * 0.2, by - ih * 0.45); ctx.lineTo(cx, by - ih * 0.3); ctx.lineTo(cx + pw * 0.25, by - ih * 0.55); ctx.lineTo(px + pw, by); ctx.fill();
        ctx.fillStyle = '#6aa1c9'; ctx.fillRect(px, by - ih * 0.1, pw, ih * 0.1);
      } else {                   // 학
        var hy = by - ih * 0.55;
        K.blob(cx, hy, pw * 0.16, ih * 0.06, '#ffffff');
        ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - pw * 0.12, hy); ctx.quadraticCurveTo(cx - pw * 0.3, hy - ih * 0.12, cx - pw * 0.22, hy - ih * 0.2); ctx.stroke();
        K.blob(cx - pw * 0.22, hy - ih * 0.2, 3, 3, '#e2453c');
        ctx.beginPath(); ctx.moveTo(cx - 2, hy + ih * 0.04); ctx.lineTo(cx - 4, by - ih * 0.15); ctx.moveTo(cx + 4, hy + ih * 0.04); ctx.lineTo(cx + 6, by - ih * 0.15); ctx.stroke();
        ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.moveTo(cx + pw * 0.08, hy - 2); ctx.lineTo(cx + pw * 0.22, hy + 4); ctx.lineTo(cx + pw * 0.08, hy + 6); ctx.fill();
      }
      ctx.restore();
    }
  }

  // 할머니·할아버지 얼굴. who 'gm' | 'gp', o.open 입 벌려 웃기
  function elderFace(x, y, r, who, o) {
    o = o || {};
    var skin = '#f5d0ac';
    if (who === 'gm') {   // 쪽머리 + 비녀 (뒤로 보이는 쪽)
      ctx.strokeStyle = '#d4a63a'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - r * 1.25, y + r * 0.55); ctx.lineTo(x - r * 0.35, y + r * 0.55); ctx.stroke();
      K.blob(x - r * 0.8, y + r * 0.55, r * 0.42, r * 0.32, '#bdbdc6');
    }
    K.blob(x - r * 0.95, y + r * 0.1, r * 0.18, r * 0.24, skin); K.blob(x + r * 0.95, y + r * 0.1, r * 0.18, r * 0.24, skin);   // 귀
    K.blob(x, y, r, r * 1.05, skin);
    if (who === 'gm') {   // 가운데 가르마로 곱게 빗어 넘긴 흰머리
      ctx.fillStyle = '#c9c9d2'; ctx.beginPath();
      ctx.arc(x, y - r * 0.05, r * 1.07, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(x + r * 0.55, y - r * 0.72, x, y - r * 0.6);
      ctx.quadraticCurveTo(x - r * 0.55, y - r * 0.72, x - r * 1.06, y + r * 0.08); ctx.fill();
      ctx.strokeStyle = 'rgba(150,150,165,0.6)'; ctx.lineWidth = 1;
      for (var hl = -2; hl <= 2; hl++) { if (!hl) continue; ctx.beginPath(); ctx.moveTo(x + hl * r * 0.12, y - r * 1.05); ctx.quadraticCurveTo(x + hl * r * 0.45, y - r * 0.8, x + hl * r * 0.48, y - r * 0.15); ctx.stroke(); }
      ctx.strokeStyle = '#a9a9b4'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - r * 1.08); ctx.lineTo(x, y - r * 0.62); ctx.stroke();
    } else {              // 옆머리만 남은 흰머리
      ctx.fillStyle = '#d6d6dc';
      ctx.beginPath(); ctx.ellipse(x - r * 0.82, y - r * 0.25, r * 0.26, r * 0.42, 0.3, 0, K.TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.82, y - r * 0.25, r * 0.26, r * 0.42, -0.3, 0, K.TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y - r * 0.92, r * 0.5, r * 0.16, 0, 0, K.TWO_PI); ctx.fill();
    }
    // 눈썹 · 웃는 눈 · 눈가 주름
    ctx.strokeStyle = who === 'gp' ? '#b8b8c0' : '#8a7f78'; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.11;
    ctx.beginPath(); ctx.moveTo(x - r * 0.55, y - r * 0.32); ctx.lineTo(x - r * 0.2, y - r * 0.36); ctx.moveTo(x + r * 0.2, y - r * 0.36); ctx.lineTo(x + r * 0.55, y - r * 0.32); ctx.stroke();
    ctx.strokeStyle = '#4a3428'; ctx.lineWidth = r * 0.09;
    ctx.beginPath(); ctx.arc(x - r * 0.37, y - r * 0.08, r * 0.15, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.37, y - r * 0.08, r * 0.15, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,110,80,0.6)'; ctx.lineWidth = r * 0.04;
    ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.1); ctx.lineTo(x - r * 0.72, y - r * 0.02); ctx.moveTo(x + r * 0.6, y - r * 0.1); ctx.lineTo(x + r * 0.72, y - r * 0.02); ctx.stroke();
    if (who === 'gp') {   // 동그란 안경
      ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = r * 0.06;
      ctx.beginPath(); ctx.arc(x - r * 0.37, y - r * 0.1, r * 0.25, 0, K.TWO_PI); ctx.moveTo(x + r * 0.62, y - r * 0.1); ctx.arc(x + r * 0.37, y - r * 0.1, r * 0.25, 0, K.TWO_PI);
      ctx.moveTo(x - r * 0.12, y - r * 0.12); ctx.lineTo(x + r * 0.12, y - r * 0.12); ctx.stroke();
    }
    // 코 · 볼 · 입
    ctx.strokeStyle = 'rgba(170,110,80,0.7)'; ctx.lineWidth = r * 0.06;
    ctx.beginPath(); ctx.arc(x, y + r * 0.18, r * 0.1, 0.2, Math.PI - 0.2); ctx.stroke();
    K.blob(x - r * 0.55, y + r * 0.28, r * 0.17, r * 0.11, 'rgba(255,130,130,0.35)');
    K.blob(x + r * 0.55, y + r * 0.28, r * 0.17, r * 0.11, 'rgba(255,130,130,0.35)');
    if (o.open) {
      ctx.fillStyle = '#9a3a3a'; ctx.beginPath(); ctx.arc(x, y + r * 0.42, r * 0.2, 0, Math.PI); ctx.fill();
    } else {
      ctx.strokeStyle = '#9a4a3a'; ctx.lineWidth = r * 0.07;
      ctx.beginPath(); ctx.arc(x, y + r * 0.34, r * 0.2, 0.3, Math.PI - 0.3); ctx.stroke();
    }
    if (who === 'gp') {   // 흰 콧수염
      K.blob(x - r * 0.14, y + r * 0.31, r * 0.16, r * 0.06, '#e4e4ea'); K.blob(x + r * 0.14, y + r * 0.31, r * 0.16, r * 0.06, '#e4e4ea');
    }
  }

  // 방석에 앉은 어른 (s = 앉은 키). o: nod(0~1) · open · give(세뱃돈 봉투 내밀기, 0~1)
  function elder(x, base, s, who, o) {
    o = o || {};
    var gm = who === 'gm', skin = '#f5d0ac';
    var top = gm ? '#fbe3ea' : '#f3ecd9', low = '#7a4fa0', vest = '#2f4a6e';
    // 방석
    K.blob(x, base - s * 0.02, s * 0.52, s * 0.08, gm ? '#c0392b' : '#2e6da4');
    K.blob(x, base - s * 0.05, s * 0.46, s * 0.065, gm ? '#e2584a' : '#4a8ac4');
    ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, base - s * 0.05, s * 0.36, s * 0.045, 0, 0, K.TWO_PI); ctx.stroke();
    if (gm) {   // 치마 — 가슴께부터 넓게 퍼짐
      ctx.fillStyle = low; ctx.beginPath();
      ctx.moveTo(x - s * 0.17, base - s * 0.6); ctx.lineTo(x + s * 0.17, base - s * 0.6);
      ctx.quadraticCurveTo(x + s * 0.5, base - s * 0.25, x + s * 0.46, base - s * 0.06);
      ctx.lineTo(x - s * 0.46, base - s * 0.06); ctx.quadraticCurveTo(x - s * 0.5, base - s * 0.25, x - s * 0.17, base - s * 0.6); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1.5;
      for (var f = -2; f <= 2; f++) { ctx.beginPath(); ctx.moveTo(x + f * s * 0.05, base - s * 0.55); ctx.lineTo(x + f * s * 0.13, base - s * 0.08); ctx.stroke(); }
    } else {    // 바지 (책상다리) + 버선
      ctx.fillStyle = '#d8cbaa'; ctx.beginPath(); ctx.ellipse(x, base - s * 0.15, s * 0.37, s * 0.11, 0, 0, K.TWO_PI); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - s * 0.3, base - s * 0.12); ctx.quadraticCurveTo(x, base - s * 0.22, x + s * 0.3, base - s * 0.12); ctx.stroke();
      K.blob(x - s * 0.3, base - s * 0.08, s * 0.07, s * 0.04, '#ffffff'); K.blob(x + s * 0.3, base - s * 0.08, s * 0.07, s * 0.04, '#ffffff');
    }
    // 저고리
    var ty = gm ? -0.76 : -0.76, tb = gm ? -0.56 : -0.26;
    ctx.fillStyle = top; K.rr(x - s * 0.19, base + s * ty, s * 0.38, s * (tb - ty), s * 0.08); ctx.fill();
    if (!gm) { ctx.fillStyle = vest; K.rr(x - s * 0.15, base - s * 0.7, s * 0.3, s * 0.42, s * 0.05); ctx.fill();
      K.blob(x, base - s * 0.52, s * 0.018, s * 0.018, '#d4a63a'); K.blob(x, base - s * 0.42, s * 0.018, s * 0.018, '#d4a63a'); }
    // 동정 (흰 깃) · 고름
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.moveTo(x - s * 0.08, base - s * 0.76); ctx.lineTo(x + s * 0.06, base - s * 0.62); ctx.moveTo(x + s * 0.08, base - s * 0.76); ctx.lineTo(x - s * 0.02, base - s * 0.66); ctx.stroke();
    if (gm) {
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = s * 0.03;
      ctx.beginPath(); ctx.moveTo(x + s * 0.04, base - s * 0.6); ctx.lineTo(x - s * 0.02, base - s * 0.4); ctx.moveTo(x + s * 0.04, base - s * 0.6); ctx.lineTo(x + s * 0.09, base - s * 0.42); ctx.stroke();
      K.blob(x + s * 0.04, base - s * 0.6, s * 0.03, s * 0.022, '#c0392b');
    }
    // 소매와 손 — 무릎 위에 가지런히, give 면 앞(왼쪽)으로 봉투를 내밈
    ctx.lineCap = 'round'; ctx.strokeStyle = top; ctx.lineWidth = s * 0.11;
    var g = o.give || 0;
    var lh = { x: K.lerp(x - s * 0.12, x - s * 0.5, g), y: K.lerp(base - s * 0.34, base - s * 0.52, g) };
    ctx.beginPath(); ctx.moveTo(x - s * 0.17, base - s * 0.7); ctx.quadraticCurveTo(x - s * 0.3, base - s * 0.45, lh.x, lh.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.17, base - s * 0.7); ctx.quadraticCurveTo(x + s * 0.3, base - s * 0.45, x + s * 0.1, base - s * 0.34); ctx.stroke();
    K.blob(x + s * 0.08, base - s * 0.33, s * 0.045, s * 0.04, skin);
    K.blob(lh.x - s * 0.02, lh.y + s * 0.01, s * 0.045, s * 0.04, skin);
    if (g > 0.3) {   // 세뱃돈 봉투
      ctx.save(); ctx.translate(lh.x - s * 0.08, lh.y - s * 0.02); ctx.rotate(-0.15);
      ctx.fillStyle = '#ffffff'; K.rr(-s * 0.09, -s * 0.06, s * 0.18, s * 0.12, 3); ctx.fill();
      ctx.strokeStyle = '#d4a63a'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#c0392b'; ctx.font = '700 ' + Math.round(s * 0.08) + 'px "Jua", "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('복', 0, 1);
      ctx.restore();
    }
    // 목 · 얼굴 (끄덕)
    ctx.fillStyle = skin; ctx.fillRect(x - s * 0.04, base - s * 0.82, s * 0.08, s * 0.08);
    var nod = (o.nod || 0) * s * 0.03;
    elderFace(x, base - s * 0.93 + nod, s * 0.15, who, o);
  }
  // 떡국 한 그릇 (소반 위)
  function tteokguk(x, base, s) {
    ctx.fillStyle = '#8b5a2b'; ctx.fillRect(x - s * 0.08, base - s * 0.34, s * 0.06, s * 0.34); ctx.fillRect(x + s * 0.02, base - s * 0.34, s * 0.06, s * 0.34);
    K.blob(x, base - s * 0.36, s * 0.5, s * 0.1, '#a0703a'); K.blob(x, base - s * 0.39, s * 0.48, s * 0.09, '#c08a4a');
    var by = base - s * 0.5;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - s * 0.3, by); ctx.quadraticCurveTo(x - s * 0.28, by + s * 0.14, x, by + s * 0.14); ctx.quadraticCurveTo(x + s * 0.28, by + s * 0.14, x + s * 0.3, by); ctx.fill();
    ctx.strokeStyle = '#3d6fc4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - s * 0.27, by + s * 0.05); ctx.quadraticCurveTo(x, by + s * 0.11, x + s * 0.27, by + s * 0.05); ctx.stroke();
    K.blob(x, by, s * 0.3, s * 0.06, '#f3ead6');
    for (var i = 0; i < 6; i++) K.blob(x + (i - 2.5) * s * 0.085, by + (i % 2 ? -1 : 1) * s * 0.015, s * 0.05, s * 0.025, '#ffffff');
    ctx.fillStyle = '#f5c842'; ctx.fillRect(x - s * 0.1, by - s * 0.02, s * 0.08, s * 0.015);
    ctx.fillStyle = '#2f3a2a'; ctx.fillRect(x + s * 0.02, by - s * 0.01, s * 0.1, s * 0.015);
    for (var st = 0; st < 3; st++) {
      var ph = (K.clock() * 0.6 + st / 3) % 1;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - ph)) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + (st - 1) * s * 0.1, by - s * 0.04 - ph * s * 0.3); ctx.quadraticCurveTo(x + (st - 1) * s * 0.1 + 6, by - s * 0.1 - ph * s * 0.3, x + (st - 1) * s * 0.1, by - s * 0.16 - ph * s * 0.3); ctx.stroke();
    }
  }
  function drawSeol() {
    var g = geom(), W = g.W, H = g.H, c = K.clock();
    drawRoom(W, H);
    var s = SEOL[H_.i] || {}, acting = H_.phase === 'act', k = K.clamp(H_.t / 1.2, 0, 1);
    // 할머니(다니 쪽) · 할아버지 — 병풍 앞 방석에 나란히
    // 세로(폰)는 다니를 줄이고 두 분을 키워 키를 맞춥니다 — 그냥 두면 다니만 크고 두 분이 발밑에 작게 겹쳤습니다
    var tall = W < H * 0.9, ddh = tall ? Math.min(g.dh, W * 0.55) : g.dh;
    var es = tall ? W * 0.3 : Math.min(g.dh * 0.95, W * 0.26), base = g.foot - 4;
    var gpx = Math.min(W * 0.84, W - es * 0.55), gmx = gpx - es * 0.98;
    var nod = acting && (s.act === 'bow' || s.act === 'say') ? Math.abs(Math.sin(H_.t * 5)) * (H_.t < 1.6 ? 1 : 0) : 0;
    var open = acting && (s.act === 'say' || s.act === 'money' || s.act === 'eat');
    elder(gpx, base, es, 'gp', { nod: nod, open: open });
    elder(gmx, base, es, 'gm', { nod: nod, open: open, give: acting && s.act === 'money' ? K.clamp(H_.t / 0.8, 0, 1) * (H_.t < 2.4 ? 1 : 0) : 0 });
    var o = {}, dh = ddh * (1 + H_.age * 0.06), dx = tall ? ddh * 0.3 + 8 : g.dx + (H_.i >= 1 ? W * 0.12 : 0);
    if (H_.hanbok) o.wear = 'hanbok';
    if (acting && s.act === 'wear' && k < 0.6) for (var sp = 0; sp < 6; sp++) K.emoji('✨', dx + Math.cos(sp + c * 3) * dh * 0.3, g.foot - dh * 0.5 + Math.sin(sp * 2 + c * 3) * dh * 0.35, 22);
    // 세배: 무릎 꿇고 앉아(0.35초) → 모은 손 위로 이마를 숙여 큰절(0.6~1.9초 머무름) → 일어나 다시 섭니다
    var bowAng = null;
    if (acting && s.act === 'bow') {
      var bt = H_.t;
      if (bt < 0.35) dh *= 1 - bt / 0.35 * 0.12;
      else if (bt < 2.6) { var be = bt < 0.6 ? 0 : (bt < 1.1 ? (bt - 0.6) / 0.5 : (bt < 1.9 ? 1 : (bt < 2.3 ? 1 - (bt - 1.9) / 0.4 : 0))); bowAng = be; }
    }
    if (acting && s.act === 'money' && H_.t > 2.0) o.hold = { e: '👛', hand: 'r', size: 150 };
    if (bowAng != null) { dx = Math.max(dx, dh * 0.36 + 6); Dani.kneel(ctx, dx, g.foot, dh, { wear: 'hanbok', bow: bowAng }); K.dani(dx, g.foot, dh * 0.62, 1, { alpha: 0 }); }
    else K.dani(dx, g.foot, dh, 1, o);
    if (acting && s.act === 'eat') { tteokguk(dx + dh * (tall ? 0.36 : 0.42), g.foot, dh * (tall ? 0.45 : 0.6)); if (k > 0.5) K.tag('🎂 한 살 더!', dx, g.foot - dh - 40, { size: 16, bg: '#fff3bf' }); }
  }

  /* ===== 🌕 송편 빚기 =====
   * 그림은 전부 사용자가 그려 준 것(2026-12-08, song/ 폴더) — 처음엔 흰 타원·갈색 네모로 그렸다가 '허접' 해서 바꿨습니다.
   *   bg-day.jpg 송편 빚는 마루(큰 상) · bg-night.jpg 추석 밤 마당(보름달)
   *   dough-<w|p|g>-<1~4>.png 반죽(흰·분홍·쑥) 덩어리 → 공 → 오목한 그릇 → 반달 송편
   *   fill-<sesame|bean|chestnut>.png 소 더미(오목한 반죽 위에 얹음) · fill-bowls.png 소 그릇(세 칸 — 칸을 눌러 고름)
   *   dough-bowl.png 반죽 그릇(눌러서 반죽을 뗌) · tray.png 쟁반 · steamer.png 솔잎 깐 찜기 · steamer-lid.png · pine.png
   * 배경 위 자리는 그림 기준 비율(u, v)로 적고 `bgFit()` 이 화면에 맞춥니다(가로가 넉넉하면 위를 잘라 상이 보이게). */
  // 한 개 빚는 걸음: tear(1번) → roll(3번) → press(1번) → fill(고르기) → pinch(2번)
  var SONG_STEPS = [
    { id: 'tear', n: 1, say: '반죽 그릇을 눌러 반죽을 조금 떼어요' },
    { id: 'roll', n: 3, say: '동글동글 굴려요 — 세 번 눌러요' },
    { id: 'press', n: 1, say: '엄지로 꾹 눌러 오목하게 — 눌러요' },
    { id: 'fill', n: 0, say: '소를 넣어요 — 그릇에서 깨·콩·밤 중에 골라요' },
    { id: 'pinch', n: 2, say: '꼭꼭 오므려 반달 모양으로 — 두 번 눌러요' }
  ];
  var DOUGH_KEY = ['w', 'p', 'g'];
  var FILL_KEY = { '깨': 'sesame', '콩': 'bean', '밤': 'chestnut' };
  var FILL_SPOT = { '깨': [0.3, 0.33], '콩': [0.7, 0.33], '밤': [0.5, 0.72] };   // fill-bowls 그림 안 칸 자리
  var SP = {};
  function sp(name) {
    if (!SP[name]) { var im = new Image(); im.src = 'song/' + name; SP[name] = im; }
    return SP[name];
  }
  ['bg-day.jpg', 'bg-night.jpg', 'dough-bowl.png', 'fill-bowls.png', 'tray.png', 'steamer.png', 'steamer-lid.png', 'pine.png',
   'fill-sesame.png', 'fill-bean.png', 'fill-chestnut.png'].forEach(sp);
  DOUGH_KEY.forEach(function (k) { for (var i = 1; i <= 4; i++) sp('dough-' + k + '-' + i + '.png'); });
  function ok(im) { return im.complete && im.naturalWidth; }
  // 그림 im 을 가운데 (x, y)에 너비 w 로 (sy 는 세로 눌림)
  function put(name, x, y, w, sy, rot) {
    var im = sp(name); if (!ok(im)) return;
    var h = w * im.naturalHeight / im.naturalWidth;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(1, sy || 1);
    ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
  }
  // 1536×1024 배경을 화면에 덮어 그리는 자리 — 넘치는 쪽을 ax(가로)·ay(세로, 1 이면 아래를 맞춤 — 상이 보이게) 비율로 자름
  function bgFit(W, H, ax, ay) {
    var s = Math.max(W / 1536, H / 1024), w = 1536 * s, h = 1024 * s, x = (W - w) * ax, y = (H - h) * (ay == null ? 1 : ay);
    return { s: s, w: w, k: w, P: function (u, v) { return { x: x + u * w, y: y + v * h }; }, draw: function (name, a) {
      var im = sp(name); if (!ok(im)) return; ctx.globalAlpha = a == null ? 1 : a; ctx.drawImage(im, x, y, w, h); ctx.globalAlpha = 1; } };
  }
  function startSong() {
    H_.songs = []; H_.moon = 0; H_.phase = 'make';
    K.score('🥟 0/' + SONG_N);
    K.say('송편 빚자!', 'jump');
    var t = '추석에는 송편을 빚어요. 반죽을 눌러서 송편을 다섯 개 만들어 봐요!';
    K.speak(t);
    newSong();
  }
  function newSong() {
    var ci = H_.songs.length % 3;
    H_.cur = { step: 0, taps: 0, ci: ci, color: DOUGH[ci], fill: null, pop: 9, fly: 9 };
    songStep();
  }
  function songStep() {
    var st = SONG_STEPS[H_.cur.step];
    K.label('🥟 ' + (H_.songs.length + 1) + '번째 송편: ' + st.say);
    if (st.id === 'fill') K.ctrl(FILL.map(function (f) { return { text: (f.n === '깨' ? '⚫ ' : (f.n === '콩' ? '🫘 ' : '🌰 ')) + f.n, big: true, fn: function () { pickFill(f); } }; }));
    else K.ctrl([]);
  }
  function pickFill(f) {
    if (!H_.cur || SONG_STEPS[H_.cur.step].id !== 'fill') return;
    H_.cur.fill = f; H_.cur.pop = 0;
    if (window.SFX) SFX.pop();
    K.say(f.n + ' 쏙!', 'jump');
    H_.cur.step += 1; H_.cur.taps = 0; songStep();
  }
  // 놀이 자리 (화면 좌표)
  function songGeom() {
    var g = geom(), W = g.W, H = g.H, tall = W < H * 1.2;
    var bf = bgFit(W, H, tall ? 0.62 : 0.5), k = bf.k;
    if (tall) { g.dh = Math.min(g.dh, H * 0.42, W * 0.62); g.dx = g.dh * 0.28 + 4; }
    var o = { g: g, bf: bf, k: k };
    o.bowl = bf.P(0.40, 0.58); o.bowlW = k * 0.17;
    o.work = bf.P(0.60, 0.62); o.workW = k * 0.13;
    o.fills = bf.P(0.45, 0.78); o.fillsW = k * 0.13;
    o.tray = bf.P(0.80, 0.76); o.trayW = k * 0.25;
    o.steam = bf.P(0.86, 0.52); o.steamW = k * 0.17;
    // 세로(폰)는 배경 자리를 따르면 물건이 화면 밖으로 나가고 다니와 겹쳐서, 화면 비율로 따로 놓습니다(다니는 왼쪽 아래)
    if (tall) {
      o.k = k = W * 1.6;
      o.bowl = { x: W * 0.26, y: H * 0.3 }; o.bowlW = W * 0.36;
      o.steam = { x: W * 0.78, y: H * 0.27 }; o.steamW = W * 0.32;
      o.work = { x: W * 0.56, y: H * 0.52 }; o.workW = W * 0.32;
      o.fills = { x: W * 0.5, y: H * 0.8 }; o.fillsW = W * 0.27;
      o.tray = { x: W * 0.8, y: H * 0.72 }; o.trayW = W * 0.36;
    }
    return o;
  }
  function trayPos(o, i) {
    var th = o.trayW * 302 / 480, P = [[-0.27, -0.08], [0, -0.12], [0.27, -0.08], [-0.14, 0.14], [0.14, 0.14]][i];
    return { x: o.tray.x + P[0] * o.trayW, y: o.tray.y + P[1] * th, w: o.trayW * 0.27 };
  }
  function steamPos(o, i) {
    var sh = o.steamW * 377 / 420, P = [[-0.22, -0.2], [0, -0.24], [0.22, -0.2], [-0.11, -0.04], [0.11, -0.04]][i];
    return { x: o.steam.x + P[0] * o.steamW, y: o.steam.y + P[1] * sh, w: o.steamW * 0.26 };
  }
  function near(x, y, p, r) { return (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y) < r * r; }
  function tapSong(x, y) {
    if (H_.phase === 'ready') { var og = songGeom(); if (near(x, y, og.steam, Math.max(50, og.steamW * 0.7))) steam(); return; }   // 찜기를 눌러도 찜
    if (H_.phase !== 'make' || !H_.cur) return;
    var o = songGeom(), st = SONG_STEPS[H_.cur.step];
    if (st.id === 'fill') {   // 소 그릇의 칸을 눌러 고름
      var fh = o.fillsW * 360 / 396;
      for (var i = 0; i < FILL.length; i++) {
        var fs = FILL_SPOT[FILL[i].n], p = { x: o.fills.x + (fs[0] - 0.5) * o.fillsW, y: o.fills.y + (fs[1] - 0.5) * fh };
        if (near(x, y, p, Math.max(30, o.fillsW * 0.22))) return pickFill(FILL[i]);
      }
      return;
    }
    var target = st.id === 'tear' ? o.bowl : o.work, rr = Math.max(48, (st.id === 'tear' ? o.bowlW : o.workW) * 0.75);
    if (!near(x, y, target, rr)) return;
    H_.cur.taps += 1; H_.cur.pop = 0;
    if (st.id === 'tear') H_.cur.fly = 0;
    if (window.SFX) SFX.tap();
    if (H_.cur.taps < st.n) return;
    H_.cur.step += 1; H_.cur.taps = 0;
    if (H_.cur.step >= SONG_STEPS.length) {
      H_.songs.push({ ci: H_.cur.ci, fill: H_.cur.fill, land: 0 });
      if (window.SFX) SFX.correct();
      K.score('🥟 ' + H_.songs.length + '/' + SONG_N);
      K.bar(H_.songs.length / SONG_N);
      K.say(H_.songs.length < SONG_N ? '송편 하나 완성!' : '다 빚었다!', 'jump');
      if (H_.songs.length >= SONG_N) {
        H_.cur = null;
        H_.phase = 'ready';
        K.label('🍃 솔잎 깐 찜기에 넣고 쪄요!');
        K.ctrl([{ text: '🍃 찜기에 넣고 찌기', big: true, go: true, fn: steam }]);
        return;
      }
      return newSong();
    }
    songStep();
  }
  function steam() {
    H_.phase = 'steam'; H_.t = 0;
    K.ctrl([]);
    K.label('♨️ 칙칙… 솔잎 향기 나게 송편을 쪄요');
    K.say('솔잎 냄새 좋다!', 'jump');
    if (window.SFX) SFX.pop();
  }
  function stepSong(dt) {
    if (H_.cur) { H_.cur.pop += dt; H_.cur.fly += dt; }
    H_.songs.forEach(function (s) { s.land += dt; });
    if (H_.phase === 'steam' && H_.t > 4.2) {
      H_.phase = 'moon'; H_.t = 0;
      UI.saveBest('daniland.best.holiday.song', 1, 1);
      if (window.SFX) SFX.finish();
      K.say('보름달아, 소원을 들어줘!', 'cheer');
      var t = '맛있는 송편 완성! 추석 밤에는 둥근 보름달이 떠요. 보름달을 보며 소원을 빌어요.';
      K.label('🌕 ' + t);
      K.speak(t, function () { K.finish(1, 1, '송편 ' + SONG_N + '개를 빚었어요! 소원도 빌었어요.'); });
    }
  }
  // 송편 한 개 — stage 1 덩어리 · 2 공 · 3 오목(소가 있으면 얹음) · 4 반달
  function songpyeon(x, y, w, ci, stage, fill, sy, rot) {
    put('dough-' + DOUGH_KEY[ci] + '-' + stage + '.png', x, y, w * (stage === 4 ? 1.1 : 1), sy, rot);
    if (stage === 3 && fill) put('fill-' + FILL_KEY[fill.n] + '.png', x, y - w * 0.08 * (sy || 1), w * 0.5, sy);
  }
  function hand(x, y, c) { K.emoji('👆', x, y + Math.sin(c * 6) * 5, 34); }
  function steamWisps(x, y, w, c, a) {
    ctx.save(); ctx.lineCap = 'round';
    for (var i = 0; i < 4; i++) {
      var ph = (c * 0.5 + i / 4) % 1, sx = x + (i - 1.5) * w * 0.18;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 * (1 - ph) * a) + ')'; ctx.lineWidth = w * 0.05 * (1 + ph);
      ctx.beginPath(); ctx.moveTo(sx, y - ph * w * 0.6);
      ctx.bezierCurveTo(sx + w * 0.08, y - w * 0.15 - ph * w * 0.6, sx - w * 0.08, y - w * 0.3 - ph * w * 0.6, sx + w * 0.03, y - w * 0.45 - ph * w * 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawSong() {
    var o = songGeom(), g = o.g, W = g.W, H = g.H, c = K.clock();
    var night = H_.phase === 'moon' ? K.clamp(H_.t / 1.5, 0, 1) : 0;
    ctx.fillStyle = '#f6e2c2'; ctx.fillRect(0, 0, W, H);
    o.bf.draw('bg-day.jpg');
    if (night > 0) {
      var nf = bgFit(W, H, W < H * 1.2 ? 0.45 : 0.5, 0.1);   // 보름달이 잘리지 않게 위쪽을 맞춤
      nf.draw('bg-night.jpg', night);
      // 보름달이 살짝 숨 쉬듯 빛남
      var mp = nf.P(0.56, 0.13), mr = nf.k * 0.09 * (1 + Math.sin(c * 2) * 0.04);
      var gl = ctx.createRadialGradient(mp.x, mp.y, mr * 0.6, mp.x, mp.y, mr * 1.8);
      gl.addColorStop(0, 'rgba(255,240,170,' + (0.35 * night) + ')'); gl.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(mp.x, mp.y, mr * 1.8, 0, K.TWO_PI); ctx.fill();
      // 마당에 놓인 송편 쟁반
      var tw = Math.min(nf.k * 0.22, W * 0.4), tp = { x: Math.max(W * 0.6, g.dx + g.dh * 0.3 + tw * 0.55), y: H - tw * 0.4 };
      put('tray.png', tp.x, tp.y, tw);
      for (var mi = 0; mi < H_.songs.length; mi++) {
        var P = [[-0.27, -0.08], [0, -0.12], [0.27, -0.08], [-0.14, 0.14], [0.14, 0.14]][mi];
        songpyeon(tp.x + P[0] * tw, tp.y + P[1] * tw * 0.63, tw * 0.27, H_.songs[mi].ci, 4);
      }
      K.dani(g.dx, g.foot, g.dh, 1, { wear: 'hanbok', hold: { e: '🙏', hand: 'r', size: 150, rot: -0.3 } });
      return;
    }
    // 찜기 (뒤) — 찌는 동안 뚜껑이 내려와 덮이고 김이 남
    var steaming = H_.phase === 'steam', st = H_.t;
    put('steamer.png', o.steam.x, o.steam.y, o.steamW);
    if (H_.phase === 'ready') { put('pine.png', o.steam.x + o.steamW * 0.45, o.steam.y - o.steamW * 0.35 + Math.sin(c * 3) * 4, o.steamW * 0.45, 1, -0.3); hand(o.steam.x, o.steam.y - o.steamW * 0.55, c); }
    // 쟁반과 다 빚은 송편 — 찌기 시작하면 하나씩 폴짝 찜기로
    put('tray.png', o.tray.x, o.tray.y, o.trayW);
    H_.songs.forEach(function (s, i) {
      var a = trayPos(o, i), land = K.clamp(s.land / 0.35, 0, 1);
      if (!steaming) { songpyeon(a.x, a.y - (1 - land) * 30, a.w, s.ci, 4, null, 0.9 + land * 0.1); return; }
      var k = K.clamp((st - i * 0.18) / 0.45, 0, 1), b = steamPos(o, i);
      songpyeon(K.lerp(a.x, b.x, k), K.lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * o.k * 0.08, K.lerp(a.w, b.w, k), s.ci, 4);
    });
    if (steaming) {
      var lk = K.clamp((st - 1.3) / 0.4, 0, 1);
      if (lk > 0) put('steamer-lid.png', o.steam.x, o.steam.y - o.steamW * 0.08 - (1 - lk) * o.k * 0.12, o.steamW * 1.02);
      if (st > 1.6) steamWisps(o.steam.x, o.steam.y - o.steamW * 0.3, o.steamW, c, K.clamp((st - 1.6) / 0.5, 0, 1));
    }
    // 반죽 그릇 · 소 그릇
    var cur = H_.cur, stp = cur ? SONG_STEPS[cur.step] : null;
    var bowlSq = stp && stp.id === 'tear' && cur.pop < 0.2 ? 1 - Math.sin(cur.pop / 0.2 * Math.PI) * 0.08 : 1;
    put('dough-bowl.png', o.bowl.x, o.bowl.y, o.bowlW, bowlSq);
    put('fill-bowls.png', o.fills.x, o.fills.y, o.fillsW);
    // 빚는 중인 송편
    if (cur) {
      var stage = { tear: 0, roll: 1, press: 2, fill: 3, pinch: 3 }[stp.id];
      if (stp.id === 'roll' && cur.taps > 0) stage = 2;
      if (stp.id === 'pinch' && cur.taps > 0) stage = 4;
      var squish = cur.pop < 0.22 ? 1 - Math.sin(cur.pop / 0.22 * Math.PI) * 0.18 : 1;
      var rot = stp.id === 'roll' && cur.pop < 0.4 ? Math.sin(cur.pop / 0.4 * Math.PI * 2) * 0.25 : 0;
      if (stage > 0) {
        var fly = K.clamp(cur.fly / 0.35, 0, 1);   // 그릇에서 떼어 낸 덩어리가 날아옴
        var px = K.lerp(o.bowl.x, o.work.x, fly), py = K.lerp(o.bowl.y, o.work.y, fly) - Math.sin(fly * Math.PI) * o.k * 0.06;
        ctx.fillStyle = 'rgba(80,40,10,0.18)'; ctx.beginPath(); ctx.ellipse(o.work.x, o.work.y + o.workW * 0.32, o.workW * 0.45, o.workW * 0.1, 0, 0, K.TWO_PI); ctx.fill();
        songpyeon(px, py, o.workW, cur.ci, stage, cur.fill, squish, rot);
      }
      if (stp.id === 'tear') hand(o.bowl.x + o.bowlW * 0.25, o.bowl.y + o.bowlW * 0.2, c);
      else if (stp.id === 'fill') hand(o.fills.x + o.fillsW * 0.35, o.fills.y + o.fillsW * 0.3, c);
      else hand(o.work.x + o.workW * 0.45, o.work.y + o.workW * 0.35, c);
      if (stp.n > 1) K.tag(cur.taps + '/' + stp.n, o.work.x, o.work.y + o.workW * 0.62, { size: 13 });
    }
    K.dani(g.dx, g.foot, g.dh, 1, { wear: 'hanbok' });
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
      else { K.blob(p.x + off, p.y - 4, 17, 17, '#ffffff'); elderFace(p.x + off, p.y - 3, 11, 'gm'); }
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
    if (W >= H * 0.9) elder(W - 52, H - 6, 96, 'gm', {});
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
