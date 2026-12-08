/* =========================================================================
 * 다니랜드 - 다니의 안전 대장 (safety.html) — 사회
 *
 * 2026-12-08 사용자가 사회 과목을 만들며 고른 카드 넷 중 하나 ('재밌게, 다니 캐릭터 넣으면 베스트').
 * 다니(js/dani.js)가 할머니 댁까지 걸어가며 길에서 만나는 일(`SCENES`)마다 멈추고, 아이가 알맞은 행동을 고르면
 * 다니가 그대로 해 보입니다(좌우 보고 건너기 · 탁자 밑으로 · 젖은 수건으로 입 막고 낮게 · …). 틀리면 다니가 도리도리하고
 * 까닭을 말해 주며 다시 고르게 합니다(별은 첫 번에 맞혔을 때만). 뼈대는 js/playkit.js.
 *
 * 놀이: go (안전하게 가기 — 여덟 곳, daniland.best.safety.go) · quiz (열 문제, daniland.best.safety.quiz · 카드의 ⭐)
 * 사실: 불·구급 119 · 경찰 112. 불이 나면 엘리베이터를 타지 않고, 숨지 말고 낮은 자세로 밖으로. 지진은 탁자 밑에서 머리 보호.
 *       초록불이 깜빡이면 다음 신호를 기다립니다. 옷에 불이 붙으면 멈추고·눕고·구르기.
 * ========================================================================= */

(function () {
  // 첫 보기가 정답. act 는 맞혔을 때 다니가 하는 것 (drawScene · actProgress 가 읽음)
  var SCENES = [
    { id: 'red', place: 'road', q: '횡단보도 신호등이 빨간불이에요. 어떻게 할까요?',
      a: ['✋ 멈춰서 기다려요', '🏃 얼른 뛰어 건너요'], why: '빨간불에는 차가 지나가요. 초록불이 될 때까지 멈춰서 기다려요.', act: 'wait', line: '기다릴게!' },
    { id: 'green', place: 'road', q: '초록불이 켜졌어요. 어떻게 건널까요?',
      a: ['👀 왼쪽 오른쪽 살피고 손 들고 건너요', '📱 휴대폰을 보며 건너요', '🏃 눈 감고 뛰어요'], why: '초록불이어도 차가 멈췄는지 왼쪽 오른쪽을 살펴요. 손을 들면 운전하는 사람이 나를 잘 봐요.', act: 'cross', line: '왼쪽, 오른쪽, 출발!' },
    { id: 'blink', place: 'road', q: '초록불이 깜빡깜빡해요. 어떻게 할까요?',
      a: ['⏳ 다음 초록불을 기다려요', '🏃 빨리 뛰어서 건너요'], why: '깜빡이는 초록불은 곧 빨간불이 된다는 뜻이에요. 건너기 시작하지 말고 다음 초록불을 기다려요.', act: 'wait', line: '다음에 건널래' },
    { id: 'ball', place: 'road', q: '공이 찻길로 데굴데굴 굴러갔어요. 어떻게 할까요?',
      a: ['🙋 어른에게 꺼내 달라고 말해요', '⚽ 공을 쫓아 찻길로 뛰어가요'], why: '공을 쫓다 보면 차를 못 봐요. 찻길로 들어가지 말고 어른에게 도와 달라고 해요.', act: 'adult', line: '엄마, 공 좀 꺼내 주세요!' },
    { id: 'stranger', place: 'park', q: '모르는 사람이 "사탕 줄게, 같이 가자" 해요. 어떻게 할까요?',
      a: ['🙅 "싫어요!" 하고 엄마에게 가서 말해요', '🍭 사탕 받고 따라가요'], why: '모르는 사람은 따라가지 않아요. 큰 소리로 "싫어요!" 하고 아는 어른에게 바로 말해요.', act: 'run', line: '싫어요!' },
    { id: 'car', place: 'car', q: '자동차를 탔어요. 무엇을 먼저 할까요?',
      a: ['🔒 카시트에 앉아 안전띠를 매요', '🪟 창문 밖으로 손을 내밀어요', '🦘 의자 위에서 콩콩 뛰어요'], why: '차가 갑자기 멈추면 몸이 앞으로 튀어 나가요. 카시트에 앉아 안전띠를 꼭 매요.', act: 'belt', line: '찰칵! 안전띠 맸어' },
    { id: 'bike', place: 'park', q: '자전거를 타려고 해요. 무엇을 써야 할까요?',
      a: ['⛑️ 헬멧을 써요', '🧢 모자만 써요', '🕶️ 선글라스만 써요'], why: '넘어지면 머리를 다칠 수 있어요. 자전거·킥보드를 탈 땐 헬멧을 꼭 써요.', act: 'helmet', line: '헬멧 쓰고 출발!' },
    { id: 'fire', place: 'fire', q: '불이 났어요! 연기가 나요. 어떻게 할까요?',
      a: ['🧣 젖은 수건으로 입을 막고 낮게 비상구로 나가요', '🛗 엘리베이터를 타요', '🛏️ 침대 밑에 숨어요'], why: '연기는 위로 올라가서 낮게 가야 숨쉬기 쉬워요. 엘리베이터는 멈출 수 있으니 계단으로, 숨지 말고 밖으로 나가요.', act: 'crawl', line: '낮게, 낮게!' },
    { id: 'quake', place: 'room', q: '집 안에서 땅이 흔들려요! 어떻게 할까요?',
      a: ['🪑 튼튼한 탁자 밑에 들어가 머리를 지켜요', '🪟 창문 옆에 서 있어요', '🏃 밖으로 막 뛰어나가요'], why: '흔들릴 때는 물건이 떨어지니 탁자 밑에서 머리를 지켜요. 흔들림이 멈추면 계단으로 넓은 곳에 나가요.', act: 'table', line: '머리 보호!' },
    { id: 'lost', place: 'mart', q: '마트에서 엄마를 잃어버렸어요. 어떻게 할까요?',
      a: ['🧑‍💼 가게 직원에게 도와 달라고 말해요', '🚶 혼자 집에 걸어가요', '🚗 모르는 사람 차를 타요'], why: '혼자 밖으로 나가지 말고, 그 자리에 있거나 가게 직원에게 도와 달라고 해요. 엄마 이름과 전화번호를 외워 두면 좋아요.', act: 'staff', line: '도와주세요!' },
    { id: 'call', place: 'room', q: '불이 나거나 누가 많이 다치면 몇 번에 전화할까요?',
      a: ['☎️ 119', '☎️ 112', '☎️ 1004'], why: '불이 나거나 아픈 사람이 있으면 119, 위험한 사람이 있으면 경찰 112예요.', act: 'phone', line: '119죠!' }
  ];
  var ROUNDS = 8;

  var QUIZ = [
    { e: '🚦', q: '신호등이 빨간불이면 어떻게 할까요?', a: ['✋ 멈춰서 기다려요', '🏃 뛰어 건너요', '🙈 눈 감고 건너요'], why: '빨간불에는 멈추고, 초록불이 되면 좌우를 살피고 건너요.' },
    { e: '🚒', q: '불이 나면 몇 번에 전화할까요?', a: ['119', '112', '114'], why: '불이 나거나 아픈 사람이 있으면 119에 전화해요.' },
    { e: '🚓', q: '위험한 사람을 보면 몇 번에 전화할까요?', a: ['112', '119', '1004'], why: '경찰은 112예요. 불·구급은 119.' },
    { e: '🔥', q: '옷에 불이 붙으면 어떻게 할까요?', a: ['🛑 멈추고, 눕고, 굴러요', '🏃 막 뛰어다녀요', '🌬️ 입으로 후 불어요'], why: '뛰면 불이 더 커져요. 멈추고, 엎드려 눕고, 데굴데굴 굴러서 꺼요.' },
    { e: '🛗', q: '불이 났을 때 엘리베이터를 탈까요?', a: ['🚫 아니요, 계단으로 가요', '🛗 네, 빨리 타요'], why: '불이 나면 엘리베이터가 멈출 수 있어요. 계단으로 낮게 나가요.' },
    { e: '🚌', q: '버스에서 내린 뒤 길을 건널 때는?', a: ['⏳ 버스가 떠난 뒤 살피고 건너요', '🏃 버스 앞으로 바로 뛰어가요'], why: '버스에 가려서 차가 나를 못 봐요. 버스가 떠난 뒤 좌우를 살피고 건너요.' },
    { e: '🔌', q: '젖은 손으로 콘센트를 만져도 될까요?', a: ['🚫 안 돼요, 전기가 통해요', '👌 괜찮아요'], why: '물은 전기를 잘 통하게 해요. 젖은 손으로 전기 제품을 만지면 위험해요.' },
    { e: '💊', q: '사탕처럼 생긴 약을 봤어요. 어떻게 할까요?', a: ['🙋 어른이 줄 때만 먹어요', '😋 맛있어 보이니 먹어요'], why: '약은 사탕이 아니에요. 어른이 주는 약만, 정해진 만큼 먹어요.' },
    { e: '⛈️', q: '천둥 번개가 치면 어디로 갈까요?', a: ['🏠 건물 안으로 들어가요', '🌳 큰 나무 밑에 서요', '⛳ 넓은 운동장 가운데 서요'], why: '번개는 높은 나무에 잘 떨어져요. 얼른 건물 안으로 들어가요.' },
    { e: '🏊', q: '수영장에서 지킬 것은?', a: ['🤸 준비운동하고 어른과 함께 들어가요', '🏃 미끄러운 바닥에서 뛰어요', '🤿 혼자 깊은 물에 들어가요'], why: '준비운동을 하고, 어른이 보는 곳에서 놀아요. 물가는 미끄러워서 뛰지 않아요.' },
    { e: '🦺', q: '밤에 길을 걸을 때 어떤 옷이 좋을까요?', a: ['✨ 밝은 옷이나 반짝이는 띠', '⬛ 까만 옷', '🫥 아무거나 똑같아요'], why: '밝은 옷과 반짝이는 띠는 어두워도 운전하는 사람 눈에 잘 띄어요.' },
    { e: '🛗', q: '엘리베이터 문이 닫힐 때 손을 넣어도 될까요?', a: ['🚫 안 돼요, 끼일 수 있어요', '👌 괜찮아요'], why: '문에 손이나 옷이 끼일 수 있어요. 닫히는 문에는 손을 넣지 않아요.' }
  ];

  var sc = { list: [], idx: 0, item: null, phase: 'walk', t: 0, firstTry: true, walkFrom: 0 };

  var K = Kit.create({
    bestKey: 'daniland.best.safety', actKey: 'daniland.safetyAct', backFile: 'safety.html', title: '🛡️ 다니의 안전 대장',
    sample: '빨간불에는 멈춰서 기다려요.',
    praise: ['안전 대장!', '최고예요!', '척척박사!'],
    acts: [
      { id: 'go', name: '할머니 댁 가는 길', icon: '🛡️', desc: '다니와 할머니 댁까지 — 길에서 만나는 일마다 안전하게!', best: 'stars' },
      { id: 'quiz', name: '퀴즈', icon: '❓', desc: '열 문제 — 맞히면 ⭐', best: 'stars' }
    ],
    quiz: QUIZ, quizBg: ['#eef9ff', '#d6efff'],
    start: startGo, step: step, draw: draw
  });
  var ctx = K.ctx;

  function startGo() {
    var list = UI.shuffle(SCENES.slice()).slice(0, ROUNDS);
    sc.list = list; sc.idx = -1;
    K.state.stars = 0;
    K.score('⭐ 0');
    K.ctrl([]);
    var t = '다니가 할머니 댁에 가요. 가는 길에 여러 일이 생겨요. 다니가 안전하게 갈 수 있게 도와줘요!';
    K.label('🏡 할머니 댁까지 안전하게!');
    K.say('할머니 댁에 가자!', 'jump');
    sc.item = null; sc.phase = 'intro';
    K.speak(t, nextScene);
  }

  function nextScene() {
    sc.idx += 1;
    sc.phase = 'walk'; sc.t = 0;
    K.ctrl([]);
    K.bar(sc.idx / sc.list.length);
    if (sc.idx >= sc.list.length) { sc.item = null; return; }
    sc.item = sc.list[sc.idx];
    sc.firstTry = true;
  }

  function ask() {
    sc.phase = 'ask'; sc.t = 0;
    var it = sc.item, right = it.a[0];
    K.ctrl(UI.shuffle(it.a.slice()).map(function (t) { return { text: t, big: true, fn: function (b) { pick(t === right, t, b); } }; }));
    K.label(it.q + ' (' + (sc.idx + 1) + '/' + sc.list.length + ')');
    K.say(it.id === 'fire' ? '앗, 연기!' : (it.id === 'quake' ? '흔들흔들!' : '어떡하지?'), it.id === 'quake' ? 'shake' : null);
    K.speak(it.q);
  }

  function pick(ok, text, btn) {
    if (sc.phase !== 'ask') return;
    if (window.TTS) TTS.cancel();
    var it = sc.item;
    if (!ok) {
      sc.firstTry = false;
      btn.disabled = true;
      if (window.SFX) SFX.wrong();
      K.say('위험해요!', 'shake');
      var w = '그건 위험해요. ' + it.why;
      K.label('⚠️ ' + w);
      K.speak(w);
      return;
    }
    Array.prototype.forEach.call(K.el.ctrl.children, function (b) { b.disabled = true; });
    btn.classList.add('picked');
    if (sc.firstTry) { K.state.stars += 1; UI.confettiAt(K.el.stage); }
    if (window.SFX) SFX.correct();
    K.score('⭐ ' + K.state.stars);
    sc.phase = 'act'; sc.t = 0;
    K.say(it.line, 'jump');
    var t = (sc.firstTry ? '맞았어요! ' : '') + it.why;
    K.label('✅ ' + t);
    K.speak(t, function () {
      K.ctrl([{ text: sc.idx + 1 >= sc.list.length ? '할머니 댁으로 ▶' : '계속 가기 ▶', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); nextScene(); } }]);
    });
  }

  function step(dt) {
    sc.t += dt;
    if (sc.phase === 'walk' && sc.t > 1.6) {
      if (sc.item) ask();
      else if (sc.phase !== 'home') {
        sc.phase = 'home'; sc.t = 0;
        K.say('할머니, 안녕하세요!', 'cheer');
        if (window.SFX) SFX.finish();
        var n = sc.list.length;
        var t = '할머니 댁에 안전하게 도착했어요! 다니는 안전 대장!';
        K.label('🏡 ' + t);
        K.speak(t, function () { K.finish(K.state.stars, n, n + '곳 중에 ' + K.state.stars + '곳에서 한 번에 안전하게 했어요!', 'daniland.best.safety.go'); });
      }
    }
  }

  /* ---------- 그림 ---------- */

  function geom() {
    var W = K.W(), H = K.H();
    var dh = K.clamp(H * 0.6, 100, 300);
    return { W: W, H: H, dh: dh, foot: H - 10, dx: K.clamp(W * 0.2, dh * 0.3 + 6, W * 0.3) };
  }

  // 맞힌 뒤 움직임 (0~1)
  function actK() { return sc.phase === 'act' ? K.clamp(sc.t / 2.2, 0, 1) : 0; }

  function draw() {
    var g = geom(), W = g.W, H = g.H, it = sc.item, c = K.clock();
    var place = sc.phase === 'home' || (!it && sc.phase !== 'intro') ? 'home' : (it ? it.place : 'road');
    var scroll = sc.phase === 'walk' ? sc.t * 160 : 0;
    // 하늘 · 땅
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    var col = { road: ['#cfeeff', '#eaf8ff'], park: ['#cfeeff', '#eaf8ff'], car: ['#ffe9cf', '#fff6ea'], fire: ['#6b5a5a', '#a08f8f'],
                room: ['#fff3e0', '#ffe8c8'], mart: ['#f3f6ff', '#e6ecff'], home: ['#ffd9b3', '#ffeedd'] }[place];
    bg.addColorStop(0, col[0]); bg.addColorStop(1, col[1]);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    var ground = H * 0.72;
    if (place === 'road' || place === 'park' || place === 'home') {
      // 구름 · 나무 (걸을 때 뒤로 흐름)
      for (var i = 0; i < 4; i++) {
        var cx = ((i * 300 + 80 - scroll * 0.3) % (W + 200) + W + 200) % (W + 200) - 100;
        K.blob(cx, H * 0.14 + i % 2 * 20, 46, 16, 'rgba(255,255,255,0.9)');
        K.blob(cx + 26, H * 0.12 + i % 2 * 20, 30, 14, 'rgba(255,255,255,0.9)');
      }
      ctx.fillStyle = place === 'park' ? '#9fd67a' : '#cfc8bd'; ctx.fillRect(0, ground, W, H - ground);
      for (var t = 0; t < 6; t++) {
        var tx = ((t * 190 + 40 - scroll) % (W + 160) + W + 160) % (W + 160) - 80;
        K.emoji(t % 3 === 0 ? '🌳' : (t % 3 === 1 ? '🏠' : '🌲'), tx, ground - 30, 60);
      }
    }
    if (sc.phase === 'walk' || !it) {
      if (place === 'home') { K.emoji('🏡', W * 0.7, ground - 60, 130); K.emoji('👵', W * 0.62, g.foot - 40, 70); }
      var wk = sc.phase === 'walk' ? c : 0;
      K.dani(g.dx, g.foot, g.dh, 1, { walk: wk });
      if (sc.phase === 'walk' && it) K.tag('🚶 다니가 가는 중…', W / 2, 18, { size: 13 });
      return;
    }
    drawScene(g, it, ground);
  }

  function signal(x, y, s, color, blink) {
    ctx.fillStyle = '#555'; ctx.fillRect(x - 3, y, 6, s * 2.2);
    ctx.fillStyle = '#2a2a2a'; K.rr(x - s * 0.5, y - s * 1.1, s, s * 1.6, 6); ctx.fill();
    var on = !blink || Math.sin(K.clock() * 12) > 0;
    K.blob(x, y - s * 0.75, s * 0.32, s * 0.32, color === 'red' ? '#ff4a3a' : '#552222');
    K.blob(x, y - s * 0.05, s * 0.32, s * 0.32, color === 'green' && on ? '#3fe07a' : '#224422');
    K.emoji(color === 'red' ? '🧍' : '🚶', x, color === 'red' ? y - s * 0.75 : y - s * 0.05, s * 0.4);
  }

  // 길을 달리는 차 (위에서 본 모습) — 이모지 🚗 는 옆모습이라 세로 찻길에서 옆으로 미끄러지는 것처럼 보였습니다
  var CARS = [
    { body: '#e8453c', roof: '#f26b62', kind: 'sedan' },
    { body: '#f4f4f2', roof: '#ffffff', kind: 'suv' },
    { body: '#f29a2e', roof: '#f7b65c', kind: 'taxi' },
    { body: '#3d6fc4', roof: '#5a8ad8', kind: 'suv' }
  ];
  // (x, y) 가운데, w 차 폭, dir 1 이면 앞이 아래, -1 이면 앞이 위
  function drawCar(x, y, w, dir, cl) {
    var L = w * (cl.kind === 'suv' ? 2.15 : 2.05);
    ctx.save(); ctx.translate(x, y); if (dir < 0) ctx.rotate(Math.PI);
    // 그림자
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; K.rr(-w / 2 + 3, -L / 2 + 5, w, L, w * 0.3); ctx.fill();
    // 바퀴 (차체 옆으로 살짝 나옴)
    ctx.fillStyle = '#1e1e22';
    [-0.3, 0.3].forEach(function (p) {
      K.rr(-w * 0.56, L * p - L * 0.085, w * 0.14, L * 0.17, 3); ctx.fill();
      K.rr(w * 0.42, L * p - L * 0.085, w * 0.14, L * 0.17, 3); ctx.fill();
    });
    // 차체
    ctx.fillStyle = cl.body; K.rr(-w / 2, -L / 2, w, L, w * 0.3); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    // 사이드미러
    K.blob(-w * 0.54, L * 0.17, w * 0.08, w * 0.05, cl.body);
    K.blob(w * 0.54, L * 0.17, w * 0.08, w * 0.05, cl.body);
    // 유리 (앞 유리·옆 유리·뒤 유리가 한 덩어리) — 그 위에 지붕을 얹으면 앞뒤 유리만 남아 보입니다
    var gTop = cl.kind === 'suv' ? -L * 0.4 : -L * 0.3, gBot = L * 0.26;
    ctx.fillStyle = '#2d3d52';
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, gTop); ctx.lineTo(w * 0.36, gTop);
    ctx.lineTo(w * 0.42, gTop + L * 0.08); ctx.lineTo(w * 0.42, gBot - L * 0.1);
    ctx.lineTo(w * 0.38, gBot); ctx.lineTo(-w * 0.38, gBot);
    ctx.lineTo(-w * 0.42, gBot - L * 0.1); ctx.lineTo(-w * 0.42, gTop + L * 0.08);
    ctx.closePath(); ctx.fill();
    // 앞 유리 반짝임
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = Math.max(1.5, w * 0.04);
    ctx.beginPath(); ctx.moveTo(-w * 0.2, gBot - L * 0.03); ctx.lineTo(w * 0.05, gBot - L * 0.1); ctx.stroke();
    // 지붕
    var rTop = cl.kind === 'suv' ? -L * 0.33 : -L * 0.17, rBot = L * 0.1;
    ctx.fillStyle = cl.roof; K.rr(-w * 0.35, rTop, w * 0.7, rBot - rTop, w * 0.1); ctx.fill();
    if (cl.kind === 'suv') {   // 지붕 짐받이
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-w * 0.3, rTop + L * 0.03, w * 0.05, rBot - rTop - L * 0.06);
      ctx.fillRect(w * 0.25, rTop + L * 0.03, w * 0.05, rBot - rTop - L * 0.06);
    }
    if (cl.kind === 'taxi') {   // 지붕 위 택시 표시등
      ctx.fillStyle = '#ffffff'; K.rr(-w * 0.2, -L * 0.07, w * 0.4, L * 0.1, 3); ctx.fill();
      ctx.fillStyle = '#2b5fb0'; ctx.fillRect(-w * 0.14, -L * 0.035, w * 0.28, L * 0.03);
    }
    // 보닛 선
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-w * 0.2, gBot + L * 0.04); ctx.lineTo(-w * 0.16, L * 0.46);
    ctx.moveTo(w * 0.2, gBot + L * 0.04); ctx.lineTo(w * 0.16, L * 0.46); ctx.stroke();
    // 앞 전조등 · 뒤 브레이크등
    K.blob(-w * 0.32, L * 0.47, w * 0.1, L * 0.022, '#fff7c2');
    K.blob(w * 0.32, L * 0.47, w * 0.1, L * 0.022, '#fff7c2');
    K.blob(-w * 0.32, -L * 0.475, w * 0.1, L * 0.02, '#d8202a');
    K.blob(w * 0.32, -L * 0.475, w * 0.1, L * 0.02, '#d8202a');
    ctx.restore();
  }

  function drawScene(g, it, ground) {
    var W = g.W, H = g.H, c = K.clock(), k = actK(), acted = sc.phase === 'act';
    var dx = g.dx, dh = g.dh, foot = g.foot, extra = {};
    if (it.place === 'road') {
      // 찻길 (세로) · 횡단보도 · 건너편 보도
      var rx0 = W * 0.36, rx1 = W * 0.74;
      ctx.fillStyle = '#5b5b63'; ctx.fillRect(rx0, 0, rx1 - rx0, H);
      ctx.fillStyle = '#ffffff';
      for (var s = 0; s < 6; s++) ctx.fillRect(rx0 + 8, ground + 8 + s * (H - ground) / 6, rx1 - rx0 - 16, (H - ground) / 12);
      ctx.fillStyle = '#ffd43b'; for (var m = 0; m < H; m += 40) ctx.fillRect((rx0 + rx1) / 2 - 2, m, 4, 22);
      var light = it.id === 'red' ? 'red' : (it.id === 'blink' ? (acted && k > 0.4 ? 'red' : 'green') : (it.id === 'ball' ? 'red' : 'green'));
      signal(rx1 + 40, ground - 70, 46, light, it.id === 'blink' && !(acted && k > 0.4));
      // 지나가는 차 (빨간불일 때)
      if (light === 'red') {
        // 위에서 내려다본 차 — 우리나라는 오른쪽 통행이라 왼쪽 길은 아래로, 오른쪽 길은 위로 달립니다
        var cw = K.clamp((rx1 - rx0) * 0.26, 30, H * 0.14);
        for (var n = 0; n < 4; n++) {
          var lane = n % 2, cl = CARS[n], span = H + cw * 6;
          var pos = ((c * (lane ? 190 : 240) + Math.floor(n / 2) * span / 2) % span) - cw * 3;
          drawCar(rx0 + (rx1 - rx0) * (lane ? 0.75 : 0.25), lane ? H - pos : pos, cw, lane ? -1 : 1, cl);
        }
      }
      if (it.id === 'ball') {
        var bx = acted ? rx0 + 30 : rx0 + 30 + Math.sin(c * 3) * 6;
        K.emoji('⚽', bx, foot - 30, 40);
        if (acted) { K.emoji('👩', rx0 - 40 + k * 60, foot - 60, 80); }
      }
      if (acted && it.act === 'cross') { dx = K.lerp(g.dx, W * 0.86, K.clamp((k - 0.25) / 0.75, 0, 1)); extra.walk = k > 0.25 && k < 1 ? c : 0; extra.hold = { e: '✋', hand: 'r', size: 150, rot: -0.3 }; if (k < 0.25) extra.tilt = Math.sin(c * 6) * 0.12; }
      if (acted && it.act === 'wait') extra.hold = { e: '✋', hand: 'r', size: 150 };
    } else if (it.place === 'park') {
      K.emoji('🌳', W * 0.85, ground - 50, 110);
      if (it.id === 'stranger') {
        var away = acted ? k : 0;
        K.emoji('🧔', W * 0.62 + away * 40, foot - 70, 120);
        K.emoji('🍭', W * 0.55 + away * 40, foot - 90, 46);
        if (acted) { K.emoji('👩', W * 0.12, foot - 60, 90); dx = K.lerp(g.dx, W * 0.24, k); extra.flip = true; extra.walk = k < 1 ? c : 0; }
      } else {
        K.emoji('🚲', W * 0.55, foot - 50, 120);
        if (acted) {
          // 헬멧 — 머리 위에 반원
          var hy = foot - dh * 0.86 - K.lift() * dh * 0.16, hr = dh * 0.17;
          ctx.fillStyle = '#3fa0e0'; ctx.beginPath(); ctx.arc(dx, hy, hr, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#2b7bb8'; ctx.fillRect(dx - hr * 1.05, hy - 2, hr * 2.1, hr * 0.18);
        }
      }
    } else if (it.place === 'car') {
      ctx.fillStyle = '#6b88b8'; K.rr(W * 0.08, H * 0.18, W * 0.84, H * 0.9, 40); ctx.fill();
      ctx.fillStyle = '#bfe3ff'; K.rr(W * 0.48, H * 0.26, W * 0.38, H * 0.3, 16); ctx.fill();
      K.emoji('🌳', W * 0.6 + ((c * 120) % (W * 0.3)), H * 0.42, 40);
      ctx.fillStyle = '#ff8a5b'; K.rr(g.dx - dh * 0.32, foot - dh * 0.75, dh * 0.64, dh * 0.75, 18); ctx.fill();   // 카시트
      if (acted) {
        // 안전띠 (어깨에서 허리로)
        K.dani(dx, foot, dh, 1, {});
        ctx.strokeStyle = '#333'; ctx.lineWidth = dh * 0.05;
        ctx.beginPath(); ctx.moveTo(dx + dh * 0.16, foot - dh * 0.66); ctx.lineTo(dx - dh * 0.14, foot - dh * 0.38); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(dx - dh * 0.18, foot - dh * 0.4); ctx.lineTo(dx + dh * 0.18, foot - dh * 0.4); ctx.stroke();
        K.emoji('🔒', dx + dh * 0.05, foot - dh * 0.4, dh * 0.12);
        return;
      }
    } else if (it.place === 'fire') {
      ctx.fillStyle = '#5a4d4d'; ctx.fillRect(0, ground, W, H - ground);
      ctx.fillStyle = '#3fbf6a'; K.rr(W * 0.8, H * 0.08, W * 0.16, H * 0.1, 6); ctx.fill();
      K.emoji('🏃', W * 0.84, H * 0.13, H * 0.07); K.emoji('🚪', W * 0.88, ground - 50, 100);
      for (var f = 0; f < 3; f++) K.emoji('🔥', W * (0.5 + f * 0.08), ground - 20 - Math.abs(Math.sin(c * 6 + f)) * 10, 50);
      for (var sm = 0; sm < 8; sm++) { var ph = (c * 0.3 + sm / 8) % 1; K.blob(W * (0.3 + sm * 0.08), H * 0.2 - ph * 20, 50, 22, 'rgba(60,55,55,' + (0.5 * (1 - ph)) + ')'); }
      if (acted) { dh = g.dh * 0.68; dx = K.lerp(g.dx, W * 0.82, k); extra.walk = k < 1 ? c : 0; extra.tilt = 0.25; extra.hold = { e: '🧣', hand: 'r', size: 180, rot: -0.6 }; }
    } else if (it.place === 'room') {
      var shake = it.id === 'quake' && !(acted && k > 0.6) ? Math.sin(c * 40) * 4 : 0;
      ctx.save(); ctx.translate(shake, 0);
      ctx.fillStyle = '#d9b48a'; ctx.fillRect(0, ground, W, H - ground);
      ctx.fillStyle = '#bfe3ff'; K.rr(W * 0.7, H * 0.12, W * 0.2, H * 0.3, 8); ctx.fill();
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 6; ctx.strokeRect(W * 0.7, H * 0.12, W * 0.2, H * 0.3);
      if (it.id === 'quake') {
        K.emoji('🖼️', W * 0.5, H * 0.2 + Math.abs(shake) * 2, 50);
        // 탁자
        var tx = W * 0.55, tw = Math.max(dh * 0.9, W * 0.22), th = dh * 0.55;
        if (acted) { dx = K.lerp(g.dx, tx, K.clamp(k * 1.6, 0, 1)); dh = g.dh * K.lerp(1, 0.48, K.clamp(k * 1.6, 0, 1)); extra.hold = { e: '🙌', hand: 'r', size: 140, rot: -0.8 }; }
        K.dani(dx, foot, dh, 1, extra);
        ctx.fillStyle = '#8a5a2a'; ctx.fillRect(tx - tw / 2, foot - th, tw, dh * 0.08 + 10);
        ctx.fillRect(tx - tw / 2 + 6, foot - th, 12, th); ctx.fillRect(tx + tw / 2 - 18, foot - th, 12, th);
        ctx.restore();
        return;
      }
      K.emoji('📱', W * 0.56, H * 0.5, H * 0.3);
      if (acted) { K.tag('☎️ 119', W * 0.56, H * 0.5, { size: 22 }); K.emoji('🚒', W * 0.82, ground + 40, 70); }
      ctx.restore();
    } else if (it.place === 'mart') {
      for (var sh = 0; sh < 3; sh++) {
        var sx = W * (0.38 + sh * 0.2);
        ctx.fillStyle = '#e8c79a'; ctx.fillRect(sx, H * 0.15, W * 0.15, ground - H * 0.15);
        for (var r2 = 0; r2 < 3; r2++) K.emoji(['🍎', '🥛', '🍞', '🧃', '🥕', '🧀', '🍌', '🥚', '🍪'][sh * 3 + r2], sx + W * 0.075, H * 0.25 + r2 * (ground - H * 0.25) / 3, 30);
      }
      ctx.fillStyle = '#d0d4e0'; ctx.fillRect(0, ground, W, H - ground);
      K.emoji('🛒', W * 0.3, foot - 40, 70);
      if (acted) { K.emoji('🧑‍💼', W * 0.78, foot - 70, 120); dx = K.lerp(g.dx, W * 0.62, k); extra.walk = k < 1 ? c : 0; }
    }
    K.dani(dx, foot, dh, 1, extra);
  }
})();
