/* =========================================================================
 * 다니랜드 - 다니의 명절 (holiday.html) — 사회
 *
 * 2026-12-08 사용자가 고른 사회 카드 넷 중 하나. 다니(js/dani.js)가 한복을 입고 설날·추석을 지냅니다. 뼈대는 js/playkit.js.
 *
 * 놀이
 *   seol  : 🎍 설날 아침 — 한복 입기 → 세배 → 새해 인사 → 세뱃돈과 덕담 → 떡국(한 살 더!) 다섯 걸음, 걸음마다 셋 중 하나 ⭐
 *   song  : 🌕 송편 빚기 — 반죽 떼기 · 동글동글 · 꾹 · 소 넣기(깨·콩·밤) · 오므리기를 눌러서, 다섯 개 빚어 찌면 보름달이 떠요 (해냄 🏆)
 *           그림은 song/ 폴더(사용자가 그려 줌) — 아래 '송편 빚기' 머리 주석
 *   yut   : 🎲 윷놀이 — 할머니와 말 두 개씩, 두 개가 먼저 다 돌아오면(났다) 이김. 윷가락은 하나하나 평평한 쪽(배)이 0.6 으로 엎어지고
 *           배 개수로 도·개·걸·윷·모(모는 배가 0). 윷·모는 한 번 더, 상대 말을 잡으면 상대는 집으로 가고 한 번 더 (이기면 🏆)
 *           진짜 판처럼 자리 29개와 지름길: 모서리(o5·o10)나 가운데(C)에 멈췄다가 출발하면 대각선으로 꺾음(가운데에서는 참먹이 쪽).
 *           내 말끼리 같은 자리면 업혀서 같이 감. 고를 말이 둘 이상이면 다니는 말을 눌러 고름(갈 길을 점선으로 보여 줌), 할머니는 grandmaPick.
 *           (2026-12-08 사용자가 '지름길 + 말 두 개씩' 을 고름 — 처음엔 바깥 길만 썼음. 빽도는 없음)
 *           그림은 yut/ (사용자가 그려 줌 — 방·판·윷가락·말·결과 동물)
 *   quiz  : 열 문제
 * 사실: 설날은 음력 1월 1일, 추석은 음력 8월 15일. 떡국을 먹으면 한 살 더 먹는다고 해요. 세배 뒤 어른은 덕담과 세뱃돈.
 * 기록: daniland.best.holiday.<놀이> · daniland.best.holiday(카드의 ⭐ = 퀴즈)
 * ========================================================================= */

(function () {
  var SEOL = [
    { q: '설날 아침이에요! 무엇을 입을까요?', a: ['색동 한복', '수영복', '망토'], why: '설날에는 고운 한복을 입어요. 소매가 알록달록한 줄무늬인 것을 색동이라고 해요.', act: 'wear', line: '한복 예쁘지?' },
    { q: '할머니 할아버지께 무엇을 할까요?', a: ['세배 (큰절)', '춤추기', '숨바꼭질'], why: '새해 첫날 어른께 큰절로 인사하는 것을 세배라고 해요.', act: 'bow', line: '꾸벅!' },
    { q: '세배하면서 무슨 말을 할까요?', a: ['새해 복 많이 받으세요', '생일 축하해요', '안녕히 주무세요'], why: '"새해 복 많이 받으세요!" 하고 인사해요.', act: 'say', line: '새해 복 많이 받으세요!' },
    { q: '세배를 받은 할머니가 무엇을 주실까요?', a: ['세뱃돈과 좋은 말씀', '크리스마스 선물', '사탕 바구니'], why: '어른들은 세뱃돈과 함께 "건강하게 자라라" 같은 좋은 말씀을 해 주세요. 이 말을 덕담이라고 해요.', act: 'money', line: '고맙습니다!' },
    { q: '설날에 먹는 음식은 무엇일까요?', a: ['떡국', '수박', '아이스크림'], why: '설날에는 떡국을 먹어요. 떡국을 먹으면 나이를 한 살 더 먹는다고 해요!', act: 'eat', line: '한 살 더!' }
  ];

  var FILL = [{ n: '깨', c: '#5a4a3a' }, { n: '콩', c: '#c8a46a' }, { n: '밤', c: '#e8c78a' }];
  var DOUGH = ['#fbf7ee', '#f8c8d4', '#a8c98a'];
  var SONG_N = 5;

  var YUT = [{ n: '모', e: '🐴', k: 5, img: 'res-mo' }, { n: '도', e: '🐷', k: 1, img: 'res-do' }, { n: '개', e: '🐶', k: 2, img: 'res-gae' },
             { n: '걸', e: '🐑', k: 3, img: 'res-geol' }, { n: '윷', e: '🐮', k: 4, img: 'res-yut' }];   // 배 개수 0~4 · 그림은 yut/<img>.webp
  var P_FLAT = 0.6, TRACK = 20;

  var QUIZ = [
    { e: '🍲', art: 'art/mode/seol.webp', q: '설날에 먹는 음식은?', a: ['떡국', '수박', '피자'], why: '설날에는 떡국을 먹어요. 한 살 더 먹는다고 해요.' },
    { e: '🌕', art: 'art/study/full-moon.webp', q: '추석에 빚어 먹는 떡은?', a: ['송편', '케이크', '도넛'], why: '추석에는 반달 모양 송편을 빚어 솔잎을 깔고 쪄 먹어요.' },
    { e: '🌕', art: 'art/study/full-moon.webp', q: '추석 밤하늘에 뜨는 달은?', a: ['둥근 보름달', '가는 초승달', '안 보이는 달'], why: '추석은 음력 8월 15일이라 둥근 보름달이 떠요. 달을 보며 소원을 빌어요.' },
    { e: '🙇', art: 'dress/dani-hanbok-bow.png', q: '설날 아침 어른께 하는 큰절을 뭐라고 할까요?', a: ['세배', '하이파이브', '악수'], why: '새해 첫날 어른께 큰절로 인사하는 것이 세배예요.' },
    { e: '👛', art: 'art/study/lucky-pouch.webp', q: '세배를 하면 어른이 주시는 돈은?', a: ['세뱃돈', '용돈 카드', '동전 놀이'], why: '세배를 받은 어른은 세뱃돈과 좋은 말씀(덕담)을 주세요.' },
    { e: '📅', art: 'art/study/calendar.webp', q: '설날은 언제일까요?', a: ['음력 1월 1일', '12월 25일', '10월 31일'], why: '설날은 음력으로 한 해가 시작되는 첫날이에요.' },
    { e: '🌾', art: 'art/study/rice-plant.webp', q: '추석은 어떤 때일까요?', a: ['가을, 곡식과 과일을 거둘 때', '한겨울', '봄꽃 필 때'], why: '추석은 가을에 햇곡식과 햇과일을 거두어 감사하는 날이에요.' },
    { e: '💃', art: 'art/study/ganggangsullae.webp', q: '추석 밤 손에 손 잡고 둥글게 돌며 노래하는 놀이는?', a: ['강강술래', '볼링', '농구'], why: '보름달 아래서 손을 잡고 둥글게 돌며 노래하는 놀이가 강강술래예요.' },
    { e: '🪁', art: 'art/study/kite.webp', q: '설날에 하늘 높이 날리며 노는 것은?', a: ['연', '풍선 비행기', '로켓'], why: '설날 무렵 바람을 타고 연을 날리며 놀아요.' },
    { e: '🎲', art: 'art/mode/yut.webp', q: '윷놀이에서 "모"가 나오면?', a: ['다섯 칸 가고 한 번 더', '한 칸만 가요', '쉬어요'], why: '모는 다섯 칸! 윷과 모가 나오면 한 번 더 던져요.' },
    { e: '✨', art: 'art/study/hanbok.webp', q: '우리나라 전통 옷의 이름은?', a: ['한복', '티셔츠', '패딩'], why: '우리나라 전통 옷은 한복이에요. 명절이나 잔칫날에 입어요.' },
    { e: '🎲', art: 'art/mode/yut.webp', q: '윷놀이에서 "도"는 무슨 동물일까요?', a: ['돼지', '말', '소'], why: '도는 돼지, 개는 개, 걸은 양, 윷은 소, 모는 말이에요.' }
  ];

  var H_ = { act: null, i: 0, phase: '', t: 0, firstTry: true, hanbok: false, age: 0,
             songs: [], cur: null, moon: 0,
             pcs: [['H', 'H'], ['H', 'H']], turn: 0, sticks: null, throwT: 0, msg: '', won: null, moving: null, choose: null };

  var K = Kit.create({
    bestKey: 'daniland.best.holiday', actKey: 'daniland.holidayAct', backFile: 'holiday.html', title: '🎍 다니의 명절',
    sample: '새해 복 많이 받으세요!',
    praise: ['복 많이 받아요!', '최고예요!', '척척박사!'],
    acts: [
      { id: 'seol', name: '설날 아침', art: 'art/mode/seol.webp', icon: '🎍', desc: '세배하고 떡국을 먹어요', best: 'stars' },
      { id: 'song', name: '송편 빚기', art: 'art/mode/songpyeon.webp', icon: '🌕', desc: '송편을 빚어요', best: 'done' },
      { id: 'yut', name: '윷놀이', art: 'art/mode/yut.webp', icon: '🎲', desc: '할머니와 윷놀이해요', best: 'done' },
      { id: 'quiz', name: '퀴즈', art: 'art/english/quiz.webp', icon: '❓', desc: '열 문제를 풀어요', best: 'stars' }
    ],
    quiz: QUIZ, quizBg: ['#fff1f1', '#ffe0e0'], quizScene: { wide: 'art/quiz/holiday-wide.webp', tall: 'art/quiz/holiday-tall.webp' },
    start: start, step: step, draw: draw, tap: tap
  });
  var ctx = K.ctx;
  Dani.preload(null, 'hanbok');
  Dani.preloadPose('hanbok-kneel'); Dani.preloadPose('hanbok-bow');
  K.people(['grandma-sit', 'grandma-give', 'grandpa-sit']);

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

  // 방석에 앉은 할머니·할아버지 — 사용자가 그려 준 그림(people/). s = 앉은 키(머리끝 ~ 방석 바닥은 s × 1.08)
  // o: nod(0~1 끄덕 — 그림을 살짝 눌렀다 폄) · give(0~1, 할머니가 세뱃돈 봉투를 내미는 그림으로)
  function elder(x, base, s, who, o) {
    o = o || {};
    var name = who === 'gm' ? ((o.give || 0) > 0.3 ? 'grandma-give' : 'grandma-sit') : 'grandpa-sit';
    K.person(name, x, base, s * 1.08, { nod: o.nod || 0 });
  }
  // 윷판 위 할머니 말 — 할머니 얼굴을 동그랗게
  var GM_FACE = new Image(); GM_FACE.src = 'people/grandma-face.png';
  function elderFace(x, y, r) {
    K.blob(x, y, r + 2, r + 2, '#ffffff');
    if (!GM_FACE.complete || !GM_FACE.naturalWidth) return;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, K.TWO_PI); ctx.clip();
    ctx.drawImage(GM_FACE, x - r, y - r, r * 2, r * 2); ctx.restore();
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
  // 설날 아침 그림 — 한옥 방(seol/bg-wide·tall.webp, Codex 2026-12-14 — 사용자: 윷놀이 방을 쓰니 구림 → 새로) · 떡국(art/mode/seol.webp)·복주머니·별은 있던 그림.
  // 두 분은 그림 속 방석(SEOL_BG — 그림 비율: 방석 가운데 u · 방석 앞끝 v · 방석 너비 cw)에 앉습니다. 그림을 바꾸면 다시 재세요.
  var SEOL_BG = { wide: { gm: 0.56, gp: 0.835, v: 0.75, cw: 0.26 }, tall: { gm: 0.54, gp: 0.835, v: 0.625, cw: 0.28 } };
  var SEOL_IMG = {};
  function simg(src) { if (!SEOL_IMG[src]) { var im = new Image(); im.src = src; SEOL_IMG[src] = im; } var m = SEOL_IMG[src]; return m.complete && m.naturalWidth ? m : null; }
  ['art/mode/seol.webp', 'art/study/lucky-pouch.webp', 'art/study/star.webp', 'seol/bg-wide.webp', 'seol/bg-tall.webp'].forEach(simg);
  function seolRoom(W, H) {
    var tall = W < H * 0.9, room = simg('seol/bg-' + (tall ? 'tall' : 'wide') + '.webp');
    if (!room) return null;
    var rk = Math.max(W / room.naturalWidth, H / room.naturalHeight), rw = room.naturalWidth * rk, rh = room.naturalHeight * rk, rx = (W - rw) / 2, ry = H - rh;
    ctx.drawImage(room, rx, ry, rw, rh);
    var d = SEOL_BG[tall ? 'tall' : 'wide'];
    return { gmx: rx + rw * d.gm, gpx: rx + rw * d.gp, base: ry + rh * d.v, es: rw * d.cw };
  }
  // 그림 한 장을 (x, 바닥 y) 에 너비 w 로 — 그림이 없으면 false
  function seolPic(src, x, base, w, a) {
    var im = simg(src); if (!im) return false;
    var h = w * im.naturalHeight / im.naturalWidth;
    if (a != null) ctx.globalAlpha = a;
    ctx.drawImage(im, x - w / 2, base - h, w, h);
    ctx.globalAlpha = 1;
    return true;
  }
  function drawSeol() {
    var g = geom(), W = g.W, H = g.H, c = K.clock();
    var room = seolRoom(W, H);
    if (!room) drawRoom(W, H);
    else {   // 겹쳐 뜨는 단추 줄 위로 올려 세움 — 방바닥이 넓어 떠 보이지 않음(폰에서 두 분이 단추 뒤에 가렸음)
      var cb = K.el.ctrl, cover = cb && !cb.hidden && cb.children.length && cb.classList.contains('over-stage') ? cb.offsetHeight + 12 : 0;
      g.foot = Math.max(H * 0.72, H - 8 - cover * (W < H * 0.9 ? 0.85 : 0.5));
    }
    var s = SEOL[H_.i] || {}, acting = H_.phase === 'act', k = K.clamp(H_.t / 1.2, 0, 1);
    // 할머니(다니 쪽) · 할아버지 — 병풍 앞 방석에 나란히
    // 세로(폰)는 다니를 줄이고 두 분을 키워 키를 맞춥니다 — 그냥 두면 다니만 크고 두 분이 발밑에 작게 겹쳤습니다
    var tall = W < H * 0.9, ddh = tall ? Math.min(g.dh, W * 0.55) : g.dh;
    var es = tall ? W * 0.3 : Math.min(g.dh * 0.95, W * 0.26), base = g.foot - 4;
    var gpx = Math.min(W * 0.84, W - es * 0.55), gmx = gpx - es * 0.98;
    if (room) { gpx = room.gpx; gmx = room.gmx; base = room.base; es = room.es; }   // 그림 속 방석 위
    var nod = acting && (s.act === 'bow' || s.act === 'say') ? Math.abs(Math.sin(H_.t * 5)) * (H_.t < 1.6 ? 1 : 0) : 0;
    elder(gpx, base, es, 'gp', { nod: nod });
    elder(gmx, base, es, 'gm', { nod: nod, give: acting && s.act === 'money' ? K.clamp(H_.t / 0.8, 0, 1) * (H_.t < 2.4 ? 1 : 0) : 0 });
    var o = {}, dh = ddh * (1 + H_.age * 0.06), dx = tall ? ddh * 0.3 + 8 : g.dx + (H_.i >= 1 ? W * 0.12 : 0);
    if (H_.hanbok) o.wear = 'hanbok';
    if (acting && s.act === 'wear' && k < 0.6) for (var sp = 0; sp < 6; sp++) { var spx = dx + Math.cos(sp + c * 3) * dh * 0.3, spy = g.foot - dh * 0.5 + Math.sin(sp * 2 + c * 3) * dh * 0.35, spw = 18 + 8 * Math.abs(Math.sin(c * 6 + sp)); if (!seolPic('art/study/star.webp', spx, spy + spw / 2, spw, 1 - k / 0.6 * 0.5)) K.emoji('✨', spx, spy, 22); }
    // 세배: 무릎 꿇고 앉아(0.35초) → 모은 손 위로 이마를 숙여 큰절(0.6~1.9초 머무름) → 일어나 다시 섭니다
    var bowAng = null;
    if (acting && s.act === 'bow') {
      var bt = H_.t;
      if (bt < 0.35) dh *= 1 - bt / 0.35 * 0.12;
      else if (bt < 2.6) { var be = bt < 0.6 ? 0 : (bt < 1.1 ? (bt - 0.6) / 0.5 : (bt < 1.9 ? 1 : (bt < 2.3 ? 1 - (bt - 1.9) / 0.4 : 0))); bowAng = be; }
    }
    if (acting && s.act === 'money' && H_.t > 2.0) o.hold = { e: '👛', hand: 'r', size: 150, draw: function (cx) { var im = simg('art/study/lucky-pouch.webp'); if (im) cx.drawImage(im, -85, -95, 170, 170 * im.naturalHeight / im.naturalWidth); } };
    if (bowAng != null) { dx = Math.max(dx, dh * 0.36 + 6); Dani.kneel(ctx, dx, g.foot, dh, { wear: 'hanbok', bow: bowAng }); K.dani(dx, g.foot, dh * 0.62, 1, { alpha: 0 }); }
    else K.dani(dx, g.foot, dh, 1, o);
    if (acting && s.act === 'eat') {
      var bx = dx + dh * (tall ? 0.36 : 0.42), bs = dh * (tall ? 0.45 : 0.6);
      if (!seolPic('art/mode/seol.webp', bx, g.foot, bs * 0.75)) tteokguk(bx, g.foot, bs);
      else for (var st = 0; st < 3; st++) {   // 김
        var ph = (c * 0.6 + st / 3) % 1, sx0 = bx - bs * 0.06 + (st - 1) * bs * 0.08, sy0 = g.foot - bs * 0.5 - ph * bs * 0.3;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - ph)) + ')'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.quadraticCurveTo(sx0 + 7, sy0 - bs * 0.06, sx0, sy0 - bs * 0.12); ctx.stroke();
      }
      if (k > 0.5) K.tag('한 살 더!', dx, g.foot - dh - 40, { size: 16, bg: '#fff3bf' });
    }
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
  // 판의 자리 29개 — 바깥 o0~o19(o0 = 오른쪽 아래 참먹이, 시계 반대로), 대각선 A(오른쪽 위 o5 → 가운데 C → 왼쪽 아래 o15)·B(왼쪽 위 o10 → C → 참먹이).
  // H = 아직 판에 안 나온 말, F = 다 돌아 난 말. 자리 좌표는 판 안의 비율(u 오른쪽, v 아래로)
  var DIAG = { A1: [5 / 6, 1 / 6], A2: [4 / 6, 2 / 6], A3: [2 / 6, 4 / 6], A4: [1 / 6, 5 / 6],
               B1: [1 / 6, 1 / 6], B2: [2 / 6, 2 / 6], B3: [4 / 6, 4 / 6], B4: [5 / 6, 5 / 6], C: [0.5, 0.5] };
  var NODES = [];
  for (var oi = 0; oi < TRACK; oi++) NODES.push('o' + oi);
  Object.keys(DIAG).forEach(function (k) { NODES.push(k); });
  function nodeUV(n) {
    if (DIAG[n]) return DIAG[n];
    var i = +n.slice(1), side = Math.floor(i / 5), k = (i % 5) / 5;
    return [[1, 1 - k], [1 - k, 0], [0, k], [k, 1]][side];
  }
  // 윷놀이 그림 (사용자가 그려 줌, yut/ — 2026-12-08 WebP). 판 그림 안의 네모(바깥 칸 줄)가 차지하는 비율
  var YIMG = {};
  function yimg(n) { if (!YIMG[n]) { var im = new Image(); im.src = 'yut/' + n + '.webp'; YIMG[n] = im; } return YIMG[n]; }
  ['board', 'stick-flat', 'stick-round', 'piece-red', 'piece-blue', 'res-mo', 'res-do', 'res-gae', 'res-geol', 'res-yut'].forEach(yimg);
  function yok(im) { return im.complete && im.naturalWidth; }
  var BOARD_IN = { x0: 0.128, x1: 0.881, y0: 0.133, y1: 0.872 };
  function bigNode(n) { return n === 'C' || n === 'o0' || n === 'o5' || n === 'o10' || n === 'o15'; }
  // 한 칸 앞 — 움직임을 모서리(o5·o10)나 가운데(C)에서 시작하면 지름길로 꺾음. 가운데를 지나가기만 하면 곧장 감
  function nextNode(n, prev, first) {
    if (n === 'H') return 'o1';
    if (n.charAt(0) === 'o') {
      var i = +n.slice(1);
      if (first && i === 5) return 'A1';
      if (first && i === 10) return 'B1';
      return i + 1 >= TRACK ? 'F' : 'o' + (i + 1);
    }
    if (n === 'C') return (!first && prev === 'A2') ? 'A3' : 'B3';
    return { A1: 'A2', A2: 'C', A3: 'A4', A4: 'o15', B1: 'B2', B2: 'C', B3: 'B4', B4: 'F' }[n];
  }
  function route(n, k) {
    var out = [], prev = null, cur = n;
    for (var j = 0; j < k; j++) { var nx = nextNode(cur, prev, j === 0); out.push(nx); if (nx === 'F') break; prev = cur; cur = nx; }
    return out;
  }
  function distLeft(n) { return n === 'F' ? 0 : route(n, 40).length; }
  function piecesAt(who, n) { var o = []; H_.pcs[who].forEach(function (m, i) { if (m === n) o.push(i); }); return o; }
  // 이번 결과로 고를 수 있는 것 — 같은 자리의 말은 함께(업기), 집에 있는 말은 하나씩
  function choicesFor(who, k) {
    var seen = {}, out = [];
    H_.pcs[who].forEach(function (n, i) {
      if (n === 'F' || seen[n]) return;
      seen[n] = 1;
      var idxs = n === 'H' ? [i] : piecesAt(who, n), path = route(n, k);
      out.push({ from: n, idxs: idxs, path: path, to: path[path.length - 1] });
    });
    return out;
  }
  // 할머니가 고르는 법 — 잡기 > 나기 > 지름길 자리 > 업기 > 많이 줄이기 (가끔은 봐줌)
  function grandmaPick(ch) {
    if (Math.random() < 0.35) return ch[Math.floor(Math.random() * ch.length)];   // 셋에 하나는 아무거나 — 다섯 살이 이길 수 있게
    var best = ch[0], bs = -1e9;
    ch.forEach(function (c) {
      var sc = distLeft(c.from) - distLeft(c.to);
      if (c.to !== 'F' && piecesAt(0, c.to).length) sc += 100;
      if (c.to === 'F') sc += 60;
      if (c.to === 'o5' || c.to === 'o10' || c.to === 'C') sc += 25;
      if (c.to !== 'F' && piecesAt(1, c.to).length) sc += 12;
      if (c.from === 'H') sc += 3;
      if (sc > bs) { bs = sc; best = c; }
    });
    return best;
  }

  function startYut() {
    H_.pcs = [['H', 'H'], ['H', 'H']]; H_.turn = 0; H_.sticks = null; H_.msg = ''; H_.won = null; H_.moving = null; H_.choose = null;
    K.score('🎲');
    K.say('할머니, 윷놀이해요!', 'jump');
    var t = '할머니와 윷놀이를 해요. 말은 두 개씩이에요. 윷을 던져서 나온 만큼 가고, 말 두 개가 먼저 다 돌아오면 이겨요. 모서리나 가운데에 멈추면 지름길로 갈 수 있어요!';
    K.label('🎲 다니 차례 — 윷을 던져요');
    K.speak(t);
    yutCtrl();
  }
  function yutCtrl() {
    if (H_.won != null) return K.ctrl([]);
    var busy = H_.turn !== 0 || !!H_.moving || !!H_.choose || (H_.sticks && H_.throwT < 1.4);
    K.ctrl([{ text: H_.turn === 0 ? '🥢 윷 던지기' : '👵 할머니 차례…', big: true, go: H_.turn === 0 && !busy, off: busy, fn: function () { if (H_.turn === 0) throwYut(); } }]);
  }
  function throwYut() {
    if (H_.moving || H_.choose || (H_.sticks && H_.throwT < 1.4) || H_.won != null) return;
    var flats = 0, st = [];
    for (var i = 0; i < 4; i++) { var f = Math.random() < P_FLAT; st.push(f); if (f) flats++; }
    H_.sticks = st; H_.throwT = 0; H_.res = YUT[flats];
    if (window.SFX) SFX.tap();
    yutCtrl();
  }
  function afterThrow() {
    var r = H_.res, who = H_.turn;
    H_.pendingAgain = r.k >= 4;
    H_.msg = r.e + ' ' + r.n + '! ' + r.k + '칸' + (H_.pendingAgain ? ' · 한 번 더!' : '');
    K.say(who === 0 ? r.n + '다!' : '할머니는 ' + r.n + '!', who === 0 && r.k >= 4 ? 'cheer' : (who === 0 ? 'jump' : null));
    if (window.SFX) SFX.pop();
    var ch = choicesFor(who, r.k);
    if (who === 1) return setTimeout(function () { if (K.state.playing && H_.act === 'yut') moveGroup(1, grandmaPick(ch)); }, 500);
    if (ch.length === 1) return setTimeout(function () { if (K.state.playing && H_.act === 'yut') moveGroup(0, ch[0]); }, 400);
    H_.choose = ch;
    K.label('👆 ' + r.n + '(' + r.k + '칸) — 어느 말을 움직일까요? 말을 눌러요');
    K.speak('어느 말을 움직일까요? 말을 눌러요.');
    yutCtrl();
  }
  function moveGroup(who, c) {
    H_.choose = null;
    H_.moving = { who: who, idxs: c.idxs, path: [c.from].concat(c.path), t: 0 };
    yutCtrl();
  }
  function tapYut(x, y) {
    if (!H_.choose || H_.turn !== 0) return;
    var g = yutGeom(), r = tokenR(g.b);
    for (var i = 0; i < H_.choose.length; i++) {
      var c = H_.choose[i], p = pieceXY(0, c.idxs[0], c.from, g), d = c.to === 'F' ? finishXY(0, 0, g) : nodeXY(c.to, g.b);
      if (Math.hypot(x - p.x, y - p.y) < r * 1.7 || Math.hypot(x - d.x, y - d.y) < r * 1.5) {
        if (window.SFX) SFX.tap();
        moveGroup(0, c);
        return;
      }
    }
  }
  function afterMove() {
    var mv = H_.moving, who = mv.who, other = 1 - who, to = mv.path[mv.path.length - 1];
    mv.idxs.forEach(function (i) { H_.pcs[who][i] = to; });
    H_.moving = null;
    var again = H_.pendingAgain, name = who === 0 ? '다니' : '할머니';
    H_.msg = '';
    if (H_.pcs[who].every(function (n) { return n === 'F'; })) {
      H_.won = who;
      K.ctrl([]);
      if (who === 0) { UI.saveBest('daniland.best.holiday.yut', 1, 1); UI.confettiAt(K.el.stage); K.say('내가 이겼다!', 'cheer'); }
      else K.say('할머니 최고!', 'jump');
      var t = who === 0 ? '다니 말 두 개가 먼저 다 돌아왔어요! 이겼어요!' : '할머니 말이 먼저 다 돌아왔어요. 한 판 더 해요!';
      K.label('🏁 ' + t);
      K.speak(t, function () { K.finish(who === 0 ? 1 : 0, 1, who === 0 ? '할머니를 이겼어요! 윷놀이 대장!' : '아깝다! 다음엔 이길 수 있어요.'); });
      return;
    }
    if (to === 'F') {
      H_.msg = name + ' 말이 났어요! (' + mv.idxs.length + '개)';
      K.say(who === 0 ? '났다!' : '할머니 말이 났네!', who === 0 ? 'cheer' : null);
    } else {
      var caught = piecesAt(other, to);
      if (caught.length) {   // 잡기 — 상대 말은 집으로, 한 번 더
        caught.forEach(function (i) { H_.pcs[other][i] = 'H'; });
        again = true;
        H_.msg = (who === 0 ? '할머니 말을 잡았다! ' : '할머니가 다니 말을 잡았다! ') + '한 번 더!';
        K.say(who === 0 ? '잡았다!' : '앗, 잡혔다!', who === 0 ? 'cheer' : 'shake');
        if (window.SFX) SFX.correct();
      } else if (piecesAt(who, to).length > 1) {
        H_.msg = name + ' 말을 업었어요! 같이 가요';
        if (who === 0) K.say('업었다!', 'jump');
      } else if (to === 'o5' || to === 'o10' || to === 'C') {
        H_.msg = '지름길 자리! 다음엔 가운데로 질러가요';
        if (who === 0) K.say('지름길이다!', 'jump');
      }
    }
    H_.sticks = null;
    if (!again) H_.turn = other;
    K.label(H_.turn === 0 ? '🎲 다니 차례 — 윷을 던져요' : '👵 할머니 차례');
    yutCtrl();
    if (H_.turn === 1) setTimeout(function () { if (H_.turn === 1 && H_.won == null && K.state.playing && H_.act === 'yut') throwYut(); }, 900);
  }
  var STEP_T = 0.28;
  function stepYut(dt) {
    if (H_.sticks) {
      var was = H_.throwT;
      H_.throwT += dt;
      if (was < 1.2 && H_.throwT >= 1.2) afterThrow();
      if (was < 1.4 && H_.throwT >= 1.4 && !H_.moving) yutCtrl();
    }
    if (H_.moving) { H_.moving.t += dt; if (H_.moving.t >= (H_.moving.path.length - 1) * STEP_T + 0.2) afterMove(); }
  }
  // 세로(폰)는 윷판이 위에 크게, 다니는 아래 왼쪽에 작게, 윷가락은 아래 오른쪽에
  function yutGeom() {
    var g = geom(), W = g.W, H = g.H, tall = W < H * 0.9;
    if (tall) {
      var s = Math.min(W - 86, H * 0.5);
      g.b = { x: (W - s) / 2 - 8, y: 44, s: s };
      g.dh = K.clamp(H - (44 + s + 56), 80, 220); g.dx = g.dh * 0.3 + 8;
      g.st = { x: g.dh * 0.6 + 20, y: 44 + s + 56, w: W - g.dh * 0.6 - 30, h: H - (44 + s + 56) };
    } else {
      var s2 = Math.min(H - 96, (W - g.left) * 0.6);
      g.b = { x: g.left + 24, y: 40, s: s2 };
      g.st = { x: g.left + s2 + 100, y: 0, w: W - (g.left + s2 + 100) - 14, h: H };
    }
    return g;
  }
  function tokenR(b) { return K.clamp(b.s * 0.045, 14, 26); }
  function nodeXY(n, b) { var uv = nodeUV(n); return { x: b.x + uv[0] * b.s, y: b.y + uv[1] * b.s }; }
  // 집(아직 안 나온 말)은 참먹이 오른쪽 위로 줄지어, 난 말은 판 아래 오른쪽에
  function homeXY(who, i, g) {
    var b = g.b, r = tokenR(b), x = b.x + b.s + Math.min(r * 2.4, g.W - (b.x + b.s) - r - 2);
    return { x: x, y: b.y + b.s - r * 1.2 - (who * 2 + i) * r * 2.3 };
  }
  function finishXY(who, i, g) {
    var b = g.b, r = tokenR(b);
    return { x: b.x + b.s - r * 1.2 - (who * 2 + i) * r * 2.3, y: b.y + b.s + r * 2.1 };
  }
  function pieceXY(who, i, n, g) {
    if (n === 'H') return homeXY(who, i, g);
    if (n === 'F') return finishXY(who, i, g);
    return nodeXY(n, g.b);
  }
  function drawToken(who, x, y, r, count, glow) {
    if (glow) { var gp = 0.5 + 0.5 * Math.sin(K.clock() * 6); ctx.strokeStyle = 'rgba(255,170,40,' + (0.5 + gp * 0.5) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r * (1.35 + gp * 0.15), 0, K.TWO_PI); ctx.stroke(); }
    var pc = yimg(who === 0 ? 'piece-red' : 'piece-blue'), pr = r * 1.25;
    K.blob(x, y + r * 0.2, pr * 0.95, pr * 0.9, 'rgba(60,30,10,0.25)');
    if (yok(pc)) ctx.drawImage(pc, x - pr, y - pr, pr * 2, pr * 2);
    else K.blob(x, y, pr, pr, who === 0 ? '#e8455c' : '#3f7fd0');
    if (who === 0) Dani.head(ctx, x, y, r * 1.55, '#fbeee0'); else elderFace(x, y, r * 0.72);
    if (count > 1) K.tag('×' + count, x + r * 1.1, y - r * 1.05, { size: 11, bg: '#fff3bf' });
  }
  function drawYut() {
    var g = yutGeom(), W = g.W, H = g.H, c = K.clock(), b = g.b, s = b.s, r = tokenR(b);
    // 방은 설날 아침과 같은 그림(seol/bg-*.webp, 2026-12-14 사용자: 윷놀이 방도 설날 방으로) — 못 받았으면 예전 방(yut/room)
    ctx.fillStyle = '#fbeedd'; ctx.fillRect(0, 0, W, H);
    var room;
    if (seolRoom(W, H)) { /* 설날 방을 화면에 꽉 차게 그림 */ }
    else if (yok(room = yimg('room'))) { var rk = Math.max(W / room.naturalWidth, H / room.naturalHeight), rw = room.naturalWidth * rk, rh = room.naturalHeight * rk;
      ctx.drawImage(room, (W - rw) / 2, (H - rh) * 0.7, rw, rh); }
    // 판 — 그림 안의 네모가 b 에 꼭 맞게 (자리 29개는 그림에 있음)
    var bd = yimg('board');
    if (yok(bd)) {
      var bw = s / (BOARD_IN.x1 - BOARD_IN.x0), bh = s / (BOARD_IN.y1 - BOARD_IN.y0);
      ctx.save(); ctx.shadowColor = 'rgba(70,40,15,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
      ctx.drawImage(bd, b.x - BOARD_IN.x0 * bw, b.y - BOARD_IN.y0 * bh, bw, bh); ctx.restore();
    } else {
      ctx.fillStyle = '#f2d39f'; K.rr(b.x - 22, b.y - 22, s + 44, s + 44, 16); ctx.fill();
      ctx.strokeStyle = '#a0703a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + s, b.y + s); ctx.moveTo(b.x + s, b.y); ctx.lineTo(b.x, b.y + s); ctx.stroke();
      ctx.strokeRect(b.x, b.y, s, s);
    }
    // 고르는 중이면 갈 길을 점선으로
    if (H_.choose) H_.choose.forEach(function (ch) {
      var pts = [ch.from].concat(ch.path).map(function (n, j) { return n === 'H' ? homeXY(0, ch.idxs[0], g) : (n === 'F' ? finishXY(0, 0, g) : nodeXY(n, b)); });
      ctx.save(); ctx.setLineDash([6, 6]); ctx.lineDashOffset = -c * 20; ctx.strokeStyle = 'rgba(232,69,92,0.8)'; ctx.lineWidth = 4;
      ctx.beginPath(); pts.forEach(function (p, j) { if (j) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.stroke(); ctx.restore();
    });
    if (!yok(bd)) NODES.forEach(function (n) {   // 판 그림을 못 받았을 때만
      var p = nodeXY(n, b), big = bigNode(n), rr = big ? r * 0.95 : r * 0.62;
      K.blob(p.x, p.y, rr, rr, big ? '#c0392b' : '#8a5a2a');
    });
    var st = nodeXY('o0', b);
    K.tag('출발·도착', st.x, st.y + r * 1.9 + 8, { size: 11 });
    // 고르는 중 — 도착할 자리 표시
    if (H_.choose) H_.choose.forEach(function (ch) {
      var d = ch.to === 'F' ? finishXY(0, 0, g) : nodeXY(ch.to, b), pl = 0.5 + 0.5 * Math.sin(c * 5);
      ctx.strokeStyle = 'rgba(232,69,92,' + (0.5 + pl * 0.5) + ')'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(d.x, d.y, r * 1.3, 0, K.TWO_PI); ctx.stroke(); ctx.setLineDash([]);
      if (ch.to === 'F') K.tag('났다!', d.x, d.y - r * 1.9, { size: 11, bg: '#fff3bf' });
    });
    // 말
    var mv = H_.moving;
    [1, 0].forEach(function (who) {
      var drawn = {};
      H_.pcs[who].forEach(function (n, i) {
        if (mv && mv.who === who && mv.idxs.indexOf(i) >= 0) return;
        var key = n === 'H' || n === 'F' ? n + i : n;
        if (drawn[key]) return; drawn[key] = 1;
        var p = pieceXY(who, i, n, g), cnt = n === 'H' || n === 'F' ? 1 : piecesAt(who, n).length;
        var glow = who === 0 && H_.choose && H_.choose.some(function (ch) { return ch.from === n && (n !== 'H' || ch.idxs[0] === i); });
        if (n === 'F') { ctx.save(); ctx.globalAlpha = 0.85; drawToken(who, p.x, p.y, r * 0.8, 1, false); ctx.restore(); K.tag('✓', p.x + r * 0.7, p.y - r * 0.7, { size: 10, bg: '#d3f9d8' }); }
        else drawToken(who, p.x, p.y, r, cnt, glow);
      });
    });
    if (mv) {   // 움직이는 말 — 한 칸씩 폴짝
      var steps = mv.path.length - 1, f = K.clamp(mv.t / STEP_T, 0, steps), fi = Math.min(steps - 1, Math.floor(f)), fr = f - fi;
      var xy = function (n) { return n === 'H' ? homeXY(mv.who, mv.idxs[0], g) : (n === 'F' ? finishXY(mv.who, mv.idxs[0], g) : nodeXY(n, b)); };
      var a = xy(mv.path[fi]), bb = xy(mv.path[fi + 1]);
      drawToken(mv.who, K.lerp(a.x, bb.x, fr), K.lerp(a.y, bb.y, fr) - Math.sin(fr * Math.PI) * r * 1.2, r * 1.1, mv.idxs.length, false);
    }
    // 윷가락
    var sx = g.st.x, sw = g.st.w, sy = g.st.y, sh = g.st.h, stl = Math.min(110, sh * 0.38, sw * 0.9);
    if (H_.sticks && sw > 60) {
      var flying = H_.throwT < 1.2;
      for (var k = 0; k < 4; k++) {
        var x = sx + sw * (0.15 + k * 0.23), y = sy + sh * 0.35 + (flying ? -Math.sin(H_.throwT / 1.2 * Math.PI) * 60 : 0);
        ctx.save(); ctx.translate(x, y); ctx.rotate(flying ? H_.throwT * 9 + k : (k - 1.5) * 0.08);
        var flat = flying ? Math.sin(H_.throwT * 20 + k) > 0 : H_.sticks[k];
        var si = yimg(flat ? 'stick-flat' : 'stick-round');
        if (yok(si)) { var sww = stl * si.naturalWidth / si.naturalHeight; ctx.drawImage(si, -sww / 2, -stl / 2, sww, stl); }
        else { ctx.fillStyle = flat ? '#f6e2b8' : '#a0703a'; K.rr(-9, -stl / 2, 18, stl, 9); ctx.fill(); }
        ctx.restore();
      }
      if (!flying) {
        var ri = yimg(H_.res.img), rs = Math.min(110, sh * 0.26, sw * 0.5), pop = K.clamp((H_.throwT - 1.2) / 0.2, 0, 1);
        if (yok(ri)) { var rsw = rs * (0.6 + 0.4 * pop), rsh = rsw * ri.naturalHeight / ri.naturalWidth; ctx.drawImage(ri, sx + sw / 2 - rsw / 2, sy + sh * 0.66 - rsh / 2, rsw, rsh); }
        else K.emoji(H_.res.e, sx + sw / 2, sy + sh * 0.62, Math.min(50, sh * 0.25));
        K.tag(H_.res.n + ' — ' + H_.res.k + '칸', sx + sw / 2, sy + sh * 0.66 + rs * 0.55 + 14, { size: 16, bg: '#fff3bf' });
      }
    }
    if (H_.msg) K.tag(H_.msg, b.x + s / 2, 14, { size: 13 });
    if (W >= H * 0.9) elder(W - 52, H - 6, 96, 'gm', {});
    K.dani(g.dx, g.foot, g.dh, 1, { wear: 'hanbok' });
  }

  /* ===== 흐름 ===== */
  function step(dt) {
    H_.t += dt;
    if (H_.act === 'song') stepSong(dt);
    else if (H_.act === 'yut') stepYut(dt);
  }
  function tap(x, y) { if (H_.act === 'song') tapSong(x, y); else if (H_.act === 'yut') tapYut(x, y); }
  function draw() {
    var W = K.W(), H = K.H();
    if (!H_.act) { ctx.fillStyle = '#fbeedd'; ctx.fillRect(0, 0, W, H); return; }
    if (H_.act === 'seol') drawSeol();
    else if (H_.act === 'song') drawSong();
    else drawYut();
  }
})();
