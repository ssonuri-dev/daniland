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
      a: ['멈춰서 기다려요', '얼른 뛰어 건너요'], why: '빨간불에는 차가 지나가요. 초록불이 될 때까지 멈춰서 기다려요.', act: 'wait', line: '기다릴게!' },
    { id: 'green', place: 'road', q: '초록불이 켜졌어요. 어떻게 건널까요?',
      a: ['왼쪽 오른쪽 살피고 손 들고 건너요', '휴대폰을 보며 건너요', '눈 감고 뛰어요'], why: '초록불이어도 차가 멈췄는지 왼쪽 오른쪽을 살펴요. 손을 들면 운전하는 사람이 나를 잘 봐요.', act: 'cross', line: '왼쪽, 오른쪽, 출발!' },
    { id: 'blink', place: 'road', q: '초록불이 깜빡깜빡해요. 어떻게 할까요?',
      a: ['다음 초록불을 기다려요', '빨리 뛰어서 건너요'], why: '깜빡이는 초록불은 곧 빨간불이 된다는 뜻이에요. 건너기 시작하지 말고 다음 초록불을 기다려요.', act: 'wait', line: '다음에 건널래' },
    { id: 'ball', place: 'road', q: '공이 찻길로 데굴데굴 굴러갔어요. 어떻게 할까요?',
      a: ['어른에게 꺼내 달라고 말해요', '공을 쫓아 찻길로 뛰어가요'], why: '공을 쫓다 보면 차를 못 봐요. 찻길로 들어가지 말고 어른에게 도와 달라고 해요.', act: 'adult', line: '엄마, 공 좀 꺼내 주세요!' },
    { id: 'stranger', place: 'park', q: '모르는 사람이 "사탕 줄게, 같이 가자" 해요. 어떻게 할까요?',
      a: ['"싫어요!" 하고 엄마에게 가서 말해요', '사탕 받고 따라가요'], why: '모르는 사람은 따라가지 않아요. 큰 소리로 "싫어요!" 하고 아는 어른에게 바로 말해요.', act: 'run', line: '싫어요!' },
    { id: 'car', place: 'car', q: '자동차를 탔어요. 무엇을 먼저 할까요?',
      a: ['카시트에 앉아 안전띠를 매요', '창문 밖으로 손을 내밀어요', '의자 위에서 콩콩 뛰어요'], why: '차가 갑자기 멈추면 몸이 앞으로 튀어 나가요. 카시트에 앉아 안전띠를 꼭 매요.', act: 'belt', line: '찰칵! 안전띠 맸어' },
    { id: 'bike', place: 'park', q: '자전거를 타려고 해요. 무엇을 써야 할까요?',
      a: ['헬멧을 써요', '모자만 써요', '선글라스만 써요'], why: '넘어지면 머리를 다칠 수 있어요. 자전거·킥보드를 탈 땐 헬멧을 꼭 써요.', act: 'helmet', line: '헬멧 쓰고 출발!' },
    { id: 'fire', place: 'fire', q: '불이 났어요! 연기가 나요. 어떻게 할까요?',
      a: ['젖은 수건으로 입을 막고 낮게 비상구로 나가요', '엘리베이터를 타요', '침대 밑에 숨어요'], why: '연기는 위로 올라가서 낮게 가야 숨쉬기 쉬워요. 엘리베이터는 멈출 수 있으니 계단으로, 숨지 말고 밖으로 나가요.', act: 'crawl', line: '낮게, 낮게!' },
    { id: 'quake', place: 'room', q: '집 안에서 땅이 흔들려요! 어떻게 할까요?',
      a: ['튼튼한 탁자 밑에 들어가 머리를 지켜요', '창문 옆에 서 있어요', '밖으로 막 뛰어나가요'], why: '흔들릴 때는 물건이 떨어지니 탁자 밑에서 머리를 지켜요. 흔들림이 멈추면 계단으로 넓은 곳에 나가요.', act: 'table', line: '머리 보호!' },
    { id: 'lost', place: 'mart', q: '마트에서 엄마를 잃어버렸어요. 어떻게 할까요?',
      a: ['가게 직원에게 도와 달라고 말해요', '혼자 집에 걸어가요', '모르는 사람 차를 타요'], why: '혼자 밖으로 나가지 말고, 그 자리에 있거나 가게 직원에게 도와 달라고 해요. 엄마 이름과 전화번호를 외워 두면 좋아요.', act: 'staff', line: '도와주세요!' },
    { id: 'call', place: 'room', q: '불이 나거나 누가 많이 다치면 몇 번에 전화할까요?',
      a: ['119', '112', '1004'], why: '불이 나거나 아픈 사람이 있으면 119, 위험한 사람이 있으면 경찰 112예요.', act: 'phone', line: '119죠!' }
  ];
  var ROUNDS = 8;

  var QUIZ = [
    { e: '🚦', art: 'art/study/traffic-light.webp', q: '신호등이 빨간불이면 어떻게 할까요?', a: ['멈춰서 기다려요', '뛰어 건너요', '눈 감고 건너요'], why: '빨간불에는 멈추고, 초록불이 되면 좌우를 살피고 건너요.' },
    { e: '🚒', art: 'art/study/fire-truck.webp', q: '불이 나면 몇 번에 전화할까요?', a: ['119', '112', '114'], why: '불이 나거나 아픈 사람이 있으면 119에 전화해요.' },
    { e: '🚓', art: 'art/study/police-car.webp', q: '위험한 사람을 보면 몇 번에 전화할까요?', a: ['112', '119', '1004'], why: '경찰은 112예요. 불·구급은 119.' },
    { e: '🔥', art: 'art/study/fire.webp', q: '옷에 불이 붙으면 어떻게 할까요?', a: ['멈추고, 눕고, 굴러요', '막 뛰어다녀요', '입으로 후 불어요'], why: '뛰면 불이 더 커져요. 멈추고, 엎드려 눕고, 데굴데굴 굴러서 꺼요.' },
    { e: '🛗', art: 'art/study/elevator.webp', q: '불이 났을 때 엘리베이터를 탈까요?', a: ['아니요, 계단으로 가요', '네, 빨리 타요'], why: '불이 나면 엘리베이터가 멈출 수 있어요. 계단으로 낮게 나가요.' },
    { e: '🚌', art: 'art/study/bus.webp', q: '버스에서 내린 뒤 길을 건널 때는?', a: ['버스가 떠난 뒤 살피고 건너요', '버스 앞으로 바로 뛰어가요'], why: '버스에 가려서 차가 나를 못 봐요. 버스가 떠난 뒤 좌우를 살피고 건너요.' },
    { e: '🔌', art: 'art/study/outlet.webp', q: '젖은 손으로 콘센트를 만져도 될까요?', a: ['안 돼요, 전기가 통해요', '괜찮아요'], why: '물은 전기를 잘 통하게 해요. 젖은 손으로 전기 제품을 만지면 위험해요.' },
    { e: '💊', art: 'art/study/medicine.webp', q: '사탕처럼 생긴 약을 봤어요. 어떻게 할까요?', a: ['어른이 줄 때만 먹어요', '맛있어 보이니 먹어요'], why: '약은 사탕이 아니에요. 어른이 주는 약만, 정해진 만큼 먹어요.' },
    { e: '⛈️', art: 'art/study/storm.webp', q: '천둥 번개가 치면 어디로 갈까요?', a: ['건물 안으로 들어가요', '큰 나무 밑에 서요', '넓은 운동장 가운데 서요'], why: '번개는 높은 나무에 잘 떨어져요. 얼른 건물 안으로 들어가요.' },
    { e: '🏊', art: 'art/study/swim-ring.webp', q: '수영장에서 지킬 것은?', a: ['준비운동하고 어른과 함께 들어가요', '미끄러운 바닥에서 뛰어요', '혼자 깊은 물에 들어가요'], why: '준비운동을 하고, 어른이 보는 곳에서 놀아요. 물가는 미끄러워서 뛰지 않아요.' },
    { e: '🦺', art: 'art/study/safety-vest.webp', q: '밤에 길을 걸을 때 어떤 옷이 좋을까요?', a: ['밝은 옷이나 반짝이는 띠', '까만 옷', '아무거나 똑같아요'], why: '밝은 옷과 반짝이는 띠는 어두워도 운전하는 사람 눈에 잘 띄어요.' },
    { e: '🛗', art: 'art/study/elevator.webp', q: '엘리베이터 문이 닫힐 때 손을 넣어도 될까요?', a: ['안 돼요, 끼일 수 있어요', '괜찮아요'], why: '문에 손이나 옷이 끼일 수 있어요. 닫히는 문에는 손을 넣지 않아요.' }
  ];

  var sc = { list: [], idx: 0, item: null, phase: 'walk', t: 0, firstTry: true, walkFrom: 0 };

  var K = Kit.create({
    bestKey: 'daniland.best.safety', actKey: 'daniland.safetyAct', backFile: 'safety.html', title: '🛡️ 다니의 안전 대장',
    sample: '빨간불에는 멈춰서 기다려요.',
    praise: ['안전 대장!', '최고예요!', '척척박사!'],
    acts: [
      { id: 'go', name: '할머니 댁 가는 길', art: 'art/mode/safety-go.webp', icon: '🛡️', desc: '길에서 안전하게 해요', best: 'stars' },
      { id: 'quiz', name: '퀴즈', art: 'art/english/quiz.webp', icon: '❓', desc: '열 문제를 풀어요', best: 'stars' }
    ],
    quiz: QUIZ, quizBg: ['#eef9ff', '#d6efff'], quizScene: { wide: 'art/quiz/safety-wide.webp', tall: 'art/quiz/safety-tall.webp', ground: { wide: 0.613, tall: 0.503 } }   /* ground: 그림의 땅 안쪽 끝(높이 비율) — 그림을 바꾸면 다시 재기 */,
    start: startGo, step: step, draw: draw
  });
  var ctx = K.ctx;
  K.people(['grandma-wave', 'mom', 'mom-reach', 'stranger', 'staff', 'staff-reach']);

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
    sc.phase = 'walk'; sc.t = 0; sc.cover = 0;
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

  // 걷는 시간 — 마트로 갈 때는 가게 앞에 도착해 문으로 들어가는 장면이 붙습니다
  var FRONT_AT = 1.3, FRONT_END = 3.9;
  function walkDur() { return sc.item && sc.item.place === 'mart' ? FRONT_END : 1.6; }

  function step(dt) {
    sc.t += dt;
    if (sc.phase === 'walk' && sc.t > walkDur()) {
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

  /* ---------- 그림 ----------
   * 2026-12-08 사용자: '가는 길이 너무 못생겼어, 마트도 허접' — 이모지를 늘어놓던 배경을 캔버스 그림으로 다시 그렸습니다
   * (사진 대신 그림으로 — 사용자가 고름. 다니 그림과 한 그림체가 되고, 걸을 때 배경이 겹겹이 흐름).
   * 길: 먼 아파트 · 가게 줄 · 가로수와 가로등 · 보도블록이 서로 다른 빠르기로 흐릅니다(먼 것일수록 느리게).
   * 횡단보도: 멀리 사라지는 찻길(원근)이고 차는 위에서 비스듬히 본 모습 — 다가오는 차는 왼쪽 길, 멀어지는 차는 오른쪽 길(오른쪽 통행).
   * 사람(엄마·할머니·모르는 사람·마트 직원)은 사용자가 그려 준 그림입니다(`people/`, `K.person`) — 손 내미는 장면은 같은 사람의 둘째 그림(`-reach`)으로 바꿉니다.
   */

  function geom() {
    var W = K.W(), H = K.H();
    var dh = K.clamp(H * 0.6, 100, 300);
    return { W: W, H: H, dh: dh, foot: H - 10, dx: K.clamp(W * 0.2, dh * 0.3 + 6, W * 0.3) };
  }

  // 맞힌 뒤 움직임 (0~1)
  function actK() { return sc.phase === 'act' ? K.clamp(sc.t / 2.2, 0, 1) : 0; }
  // 0 ~ span 사이를 도는 자리 (음수에도)
  function wrap(v, span) { return ((v % span) + span) % span; }

  function draw() {
    var g = geom(), W = g.W, H = g.H, it = sc.item, c = K.clock();
    var ground = H * 0.72;
    if (sc.phase === 'walk' || !it) {
      var home = sc.phase === 'home' || (!it && sc.phase !== 'intro');
      var scroll = sc.phase === 'walk' ? (sc.walkFrom + sc.t) * 160 : 0;
      if (home) {
        if (drawBg('grandma', W, H)) K.person('grandma-wave', Math.min(Math.max(W * 0.46, g.dx + g.dh * 0.72), W - g.dh * 0.3), g.foot, g.dh * 1.22);
        else { street(W, H, ground, scroll, false, true); grandmaHouse(W, H, ground, g); }
      } else if (!drawStrip(it && it.place === 'park' ? 'walkpark' : 'street', W, H, scroll)) street(W, H, ground, scroll, it && it.place === 'park', false);
      // 걷는 길에서는 가게 문(그림 키의 약 22%)에 견줘 너무 크지 않게(2026-12-14 사용자: 원근을 무시함)
      var wdh = home ? g.dh : Math.min(g.dh, H * 0.44);
      K.dani(home ? g.dx : Math.max(g.dx * 0.8, wdh * 0.3 + 6), g.foot - (home ? 0 : H * 0.03), wdh, 1, { walk: sc.phase === 'walk' ? c : 0 });
      if (sc.phase === 'walk' && it) K.tag('🚶 다니가 가는 중…', W / 2, 18, { size: 13 });
      if (sc.phase === 'walk' && it && it.place === 'mart' && sc.t > FRONT_AT) martFront(g, sc.t - FRONT_AT, c);
      return;
    }
    drawScene(g, it, ground);
  }

  /* ----- 마트 앞 (사용자가 그려 준 그림 safety/mart-front.jpg, 1536×1024 가로) -----
     화면을 덮어 그리고(넘치는 세로는 아래쪽을 더 남김), 다니는 앞쪽 보도에서 열린 자동문(DOOR — 그림 비율)으로
     걸어 들어가며 작아지고 사라집니다. 그림을 바꾸면 DOOR 를 다시 재세요. */
  var MART_FRONT = new Image(); MART_FRONT.src = 'safety/mart-front.jpg';
  var DOOR = { u: 0.505, v: 0.728, h: 0.34 };   // 문 가운데 · 문턱 높이 · 문 높이
  function martFront(g, t, c) {
    var im = MART_FRONT, W = g.W, H = g.H;
    if (!im.complete || !im.naturalWidth) return;
    var iw = im.naturalWidth, ih = im.naturalHeight;
    var k0 = Math.max(W / iw, H / ih), r = { w: iw * k0, h: ih * k0 };
    r.x = K.clamp(W / 2 - r.w * DOOR.u, W - r.w, 0); r.y = (H - r.h) * 0.6;   // 문이 가운데 오게
    ctx.save();
    ctx.globalAlpha = K.clamp(t / 0.4, 0, 1);
    ctx.drawImage(im, r.x, r.y, r.w, r.h);
    // 다니 — 앞쪽 보도(크게)에서 문턱(작게)으로
    var k = K.clamp((t - 0.5) / 1.8, 0, 1), e = k * k * (3 - 2 * k);
    var doorX = r.x + r.w * DOOR.u, doorY = r.y + r.h * DOOR.v;
    var x0 = Math.max(g.dx, doorX - W * 0.32), y0 = H - 6;
    var dh1 = r.h * DOOR.h * 0.6, dh0 = Math.max(dh1 * 1.6, Math.min(g.dh, H * 0.5));
    var fade = 1 - K.clamp((t - 2.1) / 0.45, 0, 1);
    ctx.restore();
    if (fade > 0) K.dani(K.lerp(x0, doorX, e), K.lerp(y0, doorY, e), K.lerp(dh0, dh1, e), 1, { walk: k < 1 ? c : 0, alpha: fade * K.clamp(t / 0.4, 0, 1) });
  }

  /* ----- 그림 (Codex 2026-12-14 — 사용자: 가는 길을 예쁘게) -----
     배경은 장면마다 가로(-wide)·세로(-tall) 두 장(safety/bg-<이름>-*.webp)을 화면에 꽉 차게(바닥을 화면 아래에 맞춤) 깔고,
     걸어가는 길은 옆으로 이어지는 띠 그림(safety/strip-*.webp)을 흘립니다. 소품(차·신호등·자전거·헬멧·카시트·탁자·휴대폰·카트·공·
     젖은 수건·손)도 그림이고, 신호등 불빛·차의 움직임·불꽃·연기·흔들림은 그 위에 코드로 그립니다.
     그림을 아직 못 받았으면 아래의 예전 캔버스 그림으로 그립니다. 횡단보도의 찻길 자리(ROAD)는 그림에서 잰 비율이라 그림을 바꾸면 다시 재세요. */
  var IMG = {};
  function pic(src) {
    var im = IMG[src];
    if (!im) { im = IMG[src] = new Image(); im.src = src; }
    return im.complete && im.naturalWidth ? im : null;
  }
  function isTall() { return K.W() < K.H() * 0.9; }
  function bgPic(name) {
    var a = 'safety/bg-' + name + '-' + (isTall() ? 'tall' : 'wide') + '.webp';
    return pic(a);
  }
  // 그림을 화면에 꽉 차게 — 바닥이 화면 아래에 오게(넘치는 위쪽 하늘·천장을 자름), 가로는 가운데
  function coverRect(im, W, H) {
    var k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    return { x: (W - w) / 2, y: H - h, w: w, h: h };
  }
  // 세로 화면에서 그림의 한 줄(v)이 겹쳐 뜨는 단추 줄 위(targetY)에 오게 — 조금 키우고 위로 올림(아래는 단추 밑이라 잘려도 됨).
  // 횡단보도가 그림 아래쪽이라 폰에서 건너는 다니가 단추 뒤에 숨었습니다. 남는 아래는 그림 맨 아래 줄을 늘여 채움.
  function drawBgLift(name, W, H, v, targetY) {
    var im = bgPic(name);
    if (!im) return null;
    var r = coverRect(im, W, H), at = r.y + r.h * v;
    if (at > targetY) {
      var h = Math.min(Math.max(r.h, (H - targetY) / (1 - v) * 0.55), r.h * 1.5);
      var w = h * im.naturalWidth / im.naturalHeight, y = Math.min(Math.max(targetY - h * v, H - h - h * (1 - v) * 0.6), 0);
      r = { x: (W - w) / 2, y: y, w: w, h: h };
    }
    ctx.drawImage(im, r.x, r.y, r.w, r.h);
    if (r.y + r.h < H) ctx.drawImage(im, 0, im.naturalHeight - 2, im.naturalWidth, 2, r.x, r.y + r.h - 1, r.w, H - r.y - r.h + 1);
    return r;
  }
  function drawBg(name, W, H) {
    var im = bgPic(name);
    if (!im) return null;
    var r = coverRect(im, W, H);
    ctx.drawImage(im, r.x, r.y, r.w, r.h);
    return r;
  }
  // 띠 그림을 옆으로 흘림 (scroll 은 화면 픽셀)
  function drawStrip(name, W, H, scroll) {
    var im = pic('safety/strip-' + name + '.webp');
    if (!im) return false;
    var k = Math.max(H / im.naturalHeight, W / im.naturalWidth * 0.5), w = im.naturalWidth * k, h = im.naturalHeight * k;
    var x0 = -wrap(scroll, w);
    for (var x = x0; x < W; x += w) ctx.drawImage(im, Math.floor(x), H - h, Math.ceil(w) + 1, h);
    return true;
  }
  // 소품 그림 — (x, 바닥 y) 에 높이 h 로 (가운데 맞춤). 그림이 없으면 false
  function prop(name, x, base, h, opt) {
    var im = pic('safety/' + name + '.webp');
    if (!im) return false;
    var w = h * im.naturalWidth / im.naturalHeight;
    opt = opt || {};
    ctx.save(); ctx.translate(x, base);
    if (opt.rot) ctx.rotate(opt.rot);
    if (opt.flip) ctx.scale(-1, 1);
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
    return true;
  }
  // 다니 손에 든 것을 그림으로 (Dani.draw 의 hold.draw — 손 자리가 (0, 20), 단위는 다니 그림 픽셀)
  function holdPic(name, size) {
    return function (c) {
      var im = pic('safety/' + name + '.webp');
      if (!im) return;
      var w = size, h = size * im.naturalHeight / im.naturalWidth;
      c.drawImage(im, -w / 2, -h / 2, w, h);
    };
  }
  ['crossing', 'park', 'car', 'fire', 'room', 'mart', 'grandma'].forEach(function (n) { pic('safety/bg-' + n + '-wide.webp'); pic('safety/bg-' + n + '-tall.webp'); });
  ['strip-street', 'strip-walkpark', 'car-front', 'car-back', 'taxi-front', 'signal', 'lamp-red', 'lamp-green', 'bicycle', 'helmet', 'carseat',
    'towel', 'table', 'hand', 'phone', 'ball', 'cart', 'books', 'fire-truck', 'helmet-front', 'smoke1', 'smoke2', 'smoke3', 'smoke4', 'smoke5'].forEach(function (n) { pic('safety/' + n + '.webp'); });

  // 횡단보도 그림의 찻길 (그림 비율): 소실점 vu·vv, 맨 아래의 찻길 왼쪽·오른쪽 끝 u0·u1, 횡단보도 줄의 위·아래 cw0·cw1
  var ROAD = {
    wide: { vu: 0.555, vv: 0.45, u0: 0.33, u1: 0.79, cw0: 0.75, cw1: 0.84 },
    tall: { vu: 0.555, vv: 0.385, u0: 0.335, u1: 0.78, cw0: 0.71, cw1: 0.81 }
  };
  var CAR_SEAT = { wide: { u: 0.5, v: 0.68, h: 0.44 }, tall: { u: 0.55, v: 0.64, h: 0.33 } };   // 차 안 그림의 카시트 자리(뒷좌석 위)
  function roadFromPic(r, tall) {
    var d = ROAD[tall ? 'tall' : 'wide'];
    var vx = r.x + r.w * d.vu, vy = r.y + r.h * d.vv, yb = r.y + r.h;
    var b0 = r.x + r.w * d.u0, b1 = r.x + r.w * d.u1, hz = vy + r.h * 0.015;
    return {
      hz: hz, vy: vy,
      X: function (u, y) { return vx + (b0 + u * (b1 - b0) - vx) * (y - vy) / (yb - vy); },
      Y: function (z) { return vy + (yb - vy) / z; },
      zFar: (yb - vy) / (hz - vy),
      lane: b1 - b0,
      cross: { y0: r.y + r.h * d.cw0, y1: r.y + r.h * d.cw1 }
    };
  }
  // 지나가는 차 (빨간불일 때만) — 다가오는 차는 왼쪽 길(앞모습), 멀어지는 차는 오른쪽 길(뒷모습)
  var CAR_PICS = ['car-front', 'car-back', 'taxi-front', 'car-back'];
  function carsOnRoad(R, c, W, H) {
    var cars = [];
    for (var n = 0; n < 4; n++) {
      var lane = n % 2, ph = (c * 0.22 + n * 0.25 + (lane ? 0.11 : 0)) % 1;
      var z = lane ? K.lerp(0.62, R.zFar, ph * ph) : K.lerp(R.zFar, 0.62, Math.sqrt(ph));
      cars.push({ z: z, lane: lane, name: lane ? 'car-back' : (n === 2 ? 'taxi-front' : 'car-front') });
    }
    cars.sort(function (a, b) { return b.z - a.z; });
    ctx.save(); ctx.beginPath(); ctx.rect(0, R.hz, W, H - R.hz); ctx.clip();
    cars.forEach(function (o) {
      var y = R.Y(o.z), w = R.lane * 0.4 / o.z, im = pic('safety/' + o.name + '.webp');
      if (!im) return;
      var h = w * im.naturalHeight / im.naturalWidth;
      ctx.drawImage(im, R.X(o.lane ? 0.74 : 0.26, y) - w / 2, y - h * 0.92, w, h);
    });
    ctx.restore();
  }
  // 신호등 그림 + 불빛 (위 칸 빨강 · 아래 칸 초록, 깜빡이면 초록이 꺼졌다 켜졌다)
  var LAMP = { x: 0.646, top: 0.212, bot: 0.555, size: 0.47 };   // 신호등 그림 안 등 칸 자리(그림 비율)
  function signalPic(x, base, h, color, blink) {
    var im = pic('safety/signal.webp');
    if (!im) return false;
    var w = h * im.naturalWidth / im.naturalHeight, x0 = x - w / 2, y0 = base - h;
    ctx.drawImage(im, x0, y0, w, h);
    var on = !blink || Math.sin(K.clock() * 12) > 0, ls = w * LAMP.size;
    var lamp = color === 'red' ? 'lamp-red' : (on ? 'lamp-green' : null), ly = color === 'red' ? LAMP.top : LAMP.bot;
    var li = lamp && pic('safety/' + lamp + '.webp');
    if (li) {
      ctx.save(); ctx.shadowColor = color === 'red' ? 'rgba(255,60,40,0.8)' : 'rgba(60,230,110,0.8)'; ctx.shadowBlur = ls * 0.35;
      ctx.drawImage(li, x0 + w * LAMP.x - ls / 2, y0 + h * ly - ls / 2, ls, ls);
      ctx.restore();
    }
    return true;
  }

  /* ----- 그리기 조각 ----- */

  function fillGrad(x0, y0, x1, y1, stops) {
    var gr = ctx.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(i / (stops.length - 1), stops[i]);
    return gr;
  }
  function sky(W, y1, scroll) {
    ctx.fillStyle = fillGrad(0, 0, 0, y1, ['#8fd0ff', '#cdeeff', '#eef9ff']); ctx.fillRect(0, 0, W, y1);
    // 해
    K.blob(W * 0.86, y1 * 0.22, y1 * 0.16, y1 * 0.16, 'rgba(255,236,150,0.45)');
    K.blob(W * 0.86, y1 * 0.22, y1 * 0.09, y1 * 0.09, '#ffe27a');
    for (var i = 0; i < 4; i++) {
      var cx = wrap(i * 300 + 80 - (scroll || 0) * 0.08, W + 260) - 130, cy = y1 * (0.16 + (i % 2) * 0.14);
      K.blob(cx, cy, 46, 15, 'rgba(255,255,255,0.92)');
      K.blob(cx + 24, cy - 9, 28, 15, 'rgba(255,255,255,0.92)');
      K.blob(cx - 22, cy - 4, 20, 11, 'rgba(255,255,255,0.92)');
    }
  }
  // 먼 아파트 (조금씩만 흐름)
  var APT_COLORS = ['#efe6dc', '#e3ebf2', '#f2e9e0', '#e8e4f0'];
  function apartments(W, base, h, scroll) {
    var P = 150;
    for (var i = 0; i < Math.ceil(W / P) + 2; i++) {
      var idx = Math.floor((scroll * 0.25) / P) + i;
      var x = i * P - wrap(scroll * 0.25, P) - 40, ah = h * (0.7 + K.rnd(idx, 1) * 0.3), aw = P * 0.72;
      ctx.fillStyle = APT_COLORS[((idx % 4) + 4) % 4]; ctx.fillRect(x, base - ah, aw, ah);
      ctx.fillStyle = '#c8c2bb'; ctx.fillRect(x - 2, base - ah - 4, aw + 4, 5);
      ctx.fillStyle = 'rgba(120,150,180,0.35)';
      for (var fy = base - ah + 12; fy < base - 6; fy += 11) for (var fx = x + 7; fx < x + aw - 8; fx += 14) ctx.fillRect(fx, fy, 8, 5);
      ctx.fillStyle = '#9a8f86'; ctx.font = '700 9px "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((101 + (((idx % 9) + 9) % 9)) + '동', x + aw / 2, base - ah + 6);
    }
  }
  // 가게 줄
  var SHOPS = [
    { name: '빵집', e: '🥐', wall: '#f6e2c4', aw: ['#e8553f', '#ffffff'] },
    { name: '꽃집', e: '🌷', wall: '#e9f3e1', aw: ['#4fae6b', '#ffffff'] },
    { name: '약국', e: '💊', wall: '#e6eef8', aw: ['#3d7bd8', '#ffffff'] },
    { name: '문구점', e: '✏️', wall: '#fbe9ef', aw: ['#f08ab0', '#ffffff'] },
    { name: '과일 가게', e: '🍎', wall: '#fff2d6', aw: ['#f2a23a', '#ffffff'] },
    { name: '미용실', e: '💇', wall: '#efe7f7', aw: ['#9a6fd0', '#ffffff'] }
  ];
  function shops(W, base, h, scroll) {
    var P = Math.max(170, h * 1.15), sx = scroll * 0.55;
    for (var i = -1; i < Math.ceil(W / P) + 1; i++) {
      var idx = Math.floor(sx / P) + i, s = SHOPS[((idx % SHOPS.length) + SHOPS.length) % SHOPS.length];
      var x = i * P - wrap(sx, P), w = P - 8, top = base - h;
      // 건물 (2층)
      ctx.fillStyle = s.wall; ctx.fillRect(x, top, w, h);
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, top, w, 5);
      for (var k = 0; k < 3; k++) {   // 2층 창문
        var wx = x + w * (0.1 + k * 0.3), wy = top + h * 0.1, ww = w * 0.2, wh = h * 0.22;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        ctx.fillStyle = '#a9d4f2'; ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(wx + ww * 0.15, wy + 2, ww * 0.12, wh - 4);
      }
      // 간판
      var sy = top + h * 0.4, sh = h * 0.14;
      ctx.fillStyle = '#ffffff'; K.rr(x + w * 0.08, sy, w * 0.84, sh, 4); ctx.fill();
      ctx.strokeStyle = s.aw[0]; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#3a2f3a'; ctx.font = '700 ' + Math.round(sh * 0.62) + 'px "Jua", "Nanum Gothic", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s.name, x + w * 0.56, sy + sh / 2 + 1);
      K.emoji(s.e, x + w * 0.2, sy + sh / 2, sh * 0.7);
      // 가게 유리창 · 문
      var gy = sy + sh + h * 0.12;
      ctx.fillStyle = '#bfe0f5'; ctx.fillRect(x + w * 0.06, gy, w * 0.56, base - gy);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.moveTo(x + w * 0.12, base); ctx.lineTo(x + w * 0.26, gy); ctx.lineTo(x + w * 0.34, gy); ctx.lineTo(x + w * 0.2, base); ctx.fill();
      ctx.fillStyle = '#7a5a43'; ctx.fillRect(x + w * 0.68, gy, w * 0.24, base - gy);
      ctx.fillStyle = '#bfe0f5'; ctx.fillRect(x + w * 0.72, gy + 5, w * 0.16, (base - gy) * 0.45);
      K.blob(x + w * 0.73, gy + (base - gy) * 0.62, 2.5, 2.5, '#e6c35a');
      // 차양 (줄무늬 + 물결 끝)
      var ay = sy + sh + 3, ah = h * 0.1, n = 8, sw = w * 0.92 / n;
      for (var a = 0; a < n; a++) {
        ctx.fillStyle = s.aw[a % 2];
        ctx.beginPath(); ctx.moveTo(x + w * 0.04 + a * sw, ay); ctx.lineTo(x + w * 0.04 + (a + 1) * sw, ay);
        ctx.lineTo(x + w * 0.04 + (a + 1) * sw, ay + ah); ctx.arc(x + w * 0.04 + (a + 0.5) * sw, ay + ah, sw / 2, 0, Math.PI); ctx.fill();
      }
    }
  }
  function tree(x, base, s, kind) {
    ctx.fillStyle = '#8a5a35'; ctx.fillRect(x - s * 0.05, base - s * 0.5, s * 0.1, s * 0.5);
    if (kind === 'persimmon') {
      K.blob(x, base - s * 0.72, s * 0.36, s * 0.28, '#5c9e4a');
      K.blob(x - s * 0.2, base - s * 0.6, s * 0.22, s * 0.18, '#68ab52');
      K.blob(x + s * 0.2, base - s * 0.62, s * 0.22, s * 0.18, '#68ab52');
      for (var i = 0; i < 7; i++) K.blob(x + (K.rnd(i, 3) - 0.5) * s * 0.55, base - s * (0.55 + K.rnd(i, 4) * 0.35), s * 0.045, s * 0.045, '#ff8a1f');
      return;
    }
    K.blob(x, base - s * 0.7, s * 0.3, s * 0.32, '#4f9a45');
    K.blob(x - s * 0.17, base - s * 0.58, s * 0.2, s * 0.18, '#5aa64e');
    K.blob(x + s * 0.18, base - s * 0.6, s * 0.2, s * 0.19, '#5aa64e');
    K.blob(x - s * 0.07, base - s * 0.82, s * 0.15, s * 0.12, '#7cc26a');
    // 나무 둘레 철망 덮개
    ctx.fillStyle = '#5b5b5b'; ctx.fillRect(x - s * 0.16, base - 2, s * 0.32, 4);
  }
  function lamp(x, base, h) {
    ctx.fillStyle = '#4b5563'; ctx.fillRect(x - 2.5, base - h, 5, h);
    ctx.fillRect(x - 2.5, base - h, h * 0.18, 4);
    ctx.fillStyle = '#374151'; K.rr(x + h * 0.12, base - h - 2, h * 0.12, 8, 3); ctx.fill();
    K.blob(x + h * 0.18, base - h + 8, h * 0.04, 3, '#fff3b0');
    ctx.fillStyle = '#4b5563'; ctx.fillRect(x - 5, base - 6, 10, 6);
  }
  // 보도블록 (걷는 쪽으로 흐름)
  function sidewalk(W, H, y0, scroll) {
    ctx.fillStyle = '#d9cdbd'; ctx.fillRect(0, y0, W, H - y0);
    var rows = 4, rh = (H - y0) / rows, bw = 44;
    ctx.strokeStyle = 'rgba(150,130,110,0.45)'; ctx.lineWidth = 1;
    for (var r = 0; r < rows; r++) {
      var y = y0 + r * rh;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      var off = wrap(scroll + (r % 2) * bw / 2, bw);
      for (var x = -off; x < W + bw; x += bw) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rh); ctx.stroke(); }
    }
    // 노란 점자 블록 한 줄
    ctx.fillStyle = '#f3c843'; ctx.fillRect(0, y0 + rh * 1.15, W, rh * 0.5);
    ctx.fillStyle = 'rgba(180,140,20,0.5)';
    for (var xx = -wrap(scroll, 14); xx < W; xx += 14) ctx.fillRect(xx, y0 + rh * 1.3, 8, 2);
    // 앞쪽 연석
    ctx.fillStyle = '#b9b2a8'; ctx.fillRect(0, H - 6, W, 6);
  }
  function grass(W, H, y0, scroll) {
    ctx.fillStyle = fillGrad(0, y0, 0, H, ['#8fd06c', '#74bb55']); ctx.fillRect(0, y0, W, H - y0);
    ctx.strokeStyle = 'rgba(60,120,40,0.5)'; ctx.lineWidth = 1.5;
    for (var i = 0; i < 40; i++) {
      var gx = wrap(i * 53 - scroll, W + 40) - 20, gy = y0 + 8 + K.rnd(i, 7) * (H - y0 - 14);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 7); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 7); ctx.stroke();
    }
    // 흙길
    ctx.fillStyle = '#e8d3a8'; ctx.fillRect(0, H - (H - y0) * 0.42, W, (H - y0) * 0.42);
    ctx.fillStyle = 'rgba(170,140,90,0.35)';
    for (var p = 0; p < 18; p++) K.blob(wrap(p * 71 - scroll, W + 20) - 10, H - (H - y0) * (0.08 + K.rnd(p, 9) * 0.3), 3, 2, 'rgba(170,140,90,0.45)');
  }
  function flowers(x, base, s) {
    var cols = ['#ff7aa8', '#ffd447', '#ffffff', '#ff9a52'];
    for (var i = 0; i < 5; i++) {
      var fx = x + (i - 2) * s * 0.3, fy = base - s * (0.25 + K.rnd(i, 2) * 0.2);
      ctx.strokeStyle = '#4f9a45'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, base); ctx.lineTo(fx, fy); ctx.stroke();
      K.blob(fx, fy, s * 0.09, s * 0.09, cols[i % 4]); K.blob(fx, fy, s * 0.035, s * 0.035, '#f6a623');
    }
  }

  // 다니가 걸어가는 길 (park 이면 공원 길)
  function street(W, H, ground, scroll, park, home) {
    sky(W, ground, scroll);
    if (park) {
      apartments(W, ground - H * 0.05, H * 0.36, scroll);
      ctx.fillStyle = '#a7d98a'; ctx.beginPath(); ctx.moveTo(0, ground);
      for (var hx = 0; hx <= W; hx += 20) ctx.lineTo(hx, ground - H * 0.07 - Math.sin((hx + scroll * 0.4) / 90) * H * 0.03);
      ctx.lineTo(W, ground); ctx.fill();
      grass(W, H, ground, scroll);
      for (var t = 0; t < 5; t++) {
        var tx = wrap(t * 230 + 60 - scroll * 0.8, W + 240) - 120;
        tree(tx, ground + 6, Math.min(H * 0.5, W * 0.4), 'round');
        if (t % 2) flowers(tx + 70, ground + 18, H * 0.12);
      }
      return;
    }
    if (home) {   // 할머니 동네 — 가게 대신 낮은 언덕과 먼 아파트
      apartments(W, ground - H * 0.08, H * 0.3, scroll);
      ctx.fillStyle = '#a7d98a'; ctx.beginPath(); ctx.moveTo(0, ground);
      for (var hx2 = 0; hx2 <= W; hx2 += 20) ctx.lineTo(hx2, ground - H * 0.1 - Math.sin(hx2 / 110) * H * 0.04);
      ctx.lineTo(W, ground); ctx.fill();
      sidewalk(W, H, ground, scroll);
      tree(W * 0.1, ground + 4, Math.min(H * 0.5, W * 0.4));
      return;
    }
    apartments(W, ground - H * 0.3, H * 0.28, scroll);
    shops(W, ground, H * 0.42, scroll);
    sidewalk(W, H, ground, scroll);
    for (var j = 0; j < 6; j++) {
      var x = wrap(j * 200 + 100 - scroll, W + 240) - 120;
      if (j % 2) lamp(x, ground + 4, Math.min(H * 0.5, W * 0.42)); else tree(x, ground + 4, Math.min(H * 0.48, W * 0.4));
    }
  }

  function grandmaHouse(W, H, ground, g) {
    var x0 = W * 0.48, x1 = W * 0.98, base = ground + 6, hh = Math.min(H * 0.36, W * 0.3);
    ctx.fillStyle = '#c9b18a'; ctx.fillRect(x0 - 10, ground - H * 0.07, x1 - x0 + 20, H * 0.07 + 6);   // 돌담
    ctx.strokeStyle = 'rgba(120,95,60,0.4)'; ctx.lineWidth = 1;
    for (var sx = x0 - 10; sx < x1 + 10; sx += 18) ctx.strokeRect(sx, ground - H * 0.07, 18, H * 0.035);
    tree(x1 - (x1 - x0) * 0.06, base - H * 0.02, Math.min(H * 0.6, W * 0.45), 'persimmon');
    // 한옥처럼: 흰 벽 + 나무 기둥 + 휘어진 기와지붕
    var wx = x0 + (x1 - x0) * 0.12, ww = (x1 - x0) * 0.66, top = base - hh;
    ctx.fillStyle = '#fbf6ec'; ctx.fillRect(wx, top + hh * 0.25, ww, hh * 0.75);
    ctx.fillStyle = '#8a5a35';
    for (var p = 0; p <= 3; p++) ctx.fillRect(wx + ww * p / 3 - 4, top + hh * 0.25, 8, hh * 0.75);
    ctx.fillRect(wx, top + hh * 0.25, ww, 7);
    // 문 (창살)
    ctx.fillStyle = '#f3e3c3'; ctx.fillRect(wx + ww * 0.4, top + hh * 0.42, ww * 0.2, hh * 0.58);
    ctx.strokeStyle = '#8a5a35'; ctx.lineWidth = 1.5;
    for (var gx = 1; gx < 4; gx++) { ctx.beginPath(); ctx.moveTo(wx + ww * (0.4 + gx * 0.05), top + hh * 0.42); ctx.lineTo(wx + ww * (0.4 + gx * 0.05), base); ctx.stroke(); }
    for (var gy = 1; gy < 6; gy++) { ctx.beginPath(); ctx.moveTo(wx + ww * 0.4, top + hh * (0.42 + gy * 0.1)); ctx.lineTo(wx + ww * 0.6, top + hh * (0.42 + gy * 0.1)); ctx.stroke(); }
    ctx.strokeRect(wx + ww * 0.4, top + hh * 0.42, ww * 0.2, hh * 0.58);
    // 기와지붕
    ctx.fillStyle = '#4f5d6e';
    ctx.beginPath();
    ctx.moveTo(wx - ww * 0.16, top + hh * 0.18);
    ctx.quadraticCurveTo(wx + ww * 0.1, top + hh * 0.3, wx + ww * 0.2, top);
    ctx.lineTo(wx + ww * 0.8, top);
    ctx.quadraticCurveTo(wx + ww * 0.9, top + hh * 0.3, wx + ww * 1.16, top + hh * 0.18);
    ctx.quadraticCurveTo(wx + ww * 0.9, top + hh * 0.36, wx + ww * 0.5, top + hh * 0.3);
    ctx.quadraticCurveTo(wx + ww * 0.1, top + hh * 0.36, wx - ww * 0.16, top + hh * 0.18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5;
    for (var r = 1; r < 9; r++) { var rx = wx + ww * (0.1 + r * 0.09); ctx.beginPath(); ctx.moveTo(rx, top + 4); ctx.lineTo(rx - ww * 0.02, top + hh * 0.28); ctx.stroke(); }
    ctx.fillStyle = '#3b4655'; ctx.fillRect(wx + ww * 0.18, top - 5, ww * 0.64, 7);
    // 할머니
    K.person('grandma-wave', Math.min(Math.max(W * 0.46, g.dx + g.dh * 0.72), W - g.dh * 0.3), g.foot, g.dh * 1.22);
  }

  /* ----- 횡단보도 (원근 찻길) ----- */

  function roadGeo(W, H) {
    var hz = H * 0.42, b0 = W * 0.36, b1 = W * 0.74, vx = (b0 + b1) / 2, vy = hz - (H - hz) * 0.12;
    return {
      hz: hz, vy: vy,
      X: function (u, y) { return vx + (b0 + u * (b1 - b0) - vx) * (y - vy) / (H - vy); },
      Y: function (z) { return vy + (H - vy) / z; },      // z = 1 이 화면 맨 아래, 클수록 멀다
      zFar: (H - vy) / (hz - vy),
      lane: b1 - b0
    };
  }
  function quad(R, u0, u1, z0, z1, fill) {
    var y0 = R.Y(z0), y1 = R.Y(z1);
    ctx.fillStyle = fill; ctx.beginPath();
    ctx.moveTo(R.X(u0, y0), y0); ctx.lineTo(R.X(u1, y0), y0); ctx.lineTo(R.X(u1, y1), y1); ctx.lineTo(R.X(u0, y1), y1); ctx.fill();
  }
  function drawCrossing(W, H, R, c, light) {
    sky(W, R.hz + 2, 0);
    apartments(W, R.hz + 2, H * 0.26, 0);
    // 땅(보도) · 찻길
    ctx.fillStyle = fillGrad(0, R.hz, 0, H, ['#cfc5b6', '#ddd2c2']); ctx.fillRect(0, R.hz, W, H - R.hz);
    ctx.strokeStyle = 'rgba(140,120,100,0.35)'; ctx.lineWidth = 1;
    [1.15, 1.35, 1.6, 2, 2.6, 3.5, 5, 7].forEach(function (z) {
      var y = R.Y(z); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(R.X(-0.04, y), y); ctx.moveTo(R.X(1.04, y), y); ctx.lineTo(W, y); ctx.stroke();
    });
    [-0.5, -1.1, -1.9, 1.5, 2.1, 2.9].forEach(function (u) {
      ctx.beginPath(); ctx.moveTo(R.X(u, R.hz), R.hz); ctx.lineTo(R.X(u, H), H); ctx.stroke();
    });
    quad(R, -0.045, 1.045, 0.9, R.zFar, '#b4ada3');          // 연석
    quad(R, 0, 1, 0.9, R.zFar, '#55585f');                    // 찻길
    quad(R, 0.488, 0.496, 1.5, R.zFar, '#f2c230');            // 노란 중앙선 두 줄
    quad(R, 0.504, 0.512, 1.5, R.zFar, '#f2c230');
    quad(R, 0.02, 0.5, 1.42, 1.5, '#f4f4f4');                 // 정지선 (다가오는 쪽)
    for (var s = 0; s < 8; s++) {                             // 횡단보도 — 줄은 차가 가는 쪽으로 놓입니다
      var u0 = 0.035 + s * 0.123; quad(R, u0, u0 + 0.075, 1.0, 1.32, '#f4f4f4');
    }
    // 가로수 (먼 것부터)
    [7, 4.5, 3, 2.1].forEach(function (z) {
      var y = R.Y(z), s = H * 1.05 / z;
      tree(R.X(-0.55, y), y, s); tree(R.X(1.55, y), y, s);
    });
    // 지나가는 차 (빨간불일 때만)
    if (light === 'red') {
      var cars = [];
      for (var n = 0; n < 4; n++) {
        var lane = n % 2, ph = (c * 0.22 + n * 0.25 + (lane ? 0.11 : 0)) % 1;
        // 다가오는 차는 멀리서 가까이(z 줄어듦), 멀어지는 차는 그 반대 — 먼 곳에서는 1/z 라서 저절로 느려 보입니다
        var z = lane ? K.lerp(0.62, R.zFar, ph * ph) : K.lerp(R.zFar, 0.62, Math.sqrt(ph));
        cars.push({ z: z, lane: lane, cl: CARS[n] });
      }
      cars.sort(function (a, b) { return b.z - a.z; });
      ctx.save(); ctx.beginPath(); ctx.rect(0, R.hz, W, H - R.hz); ctx.clip();
      cars.forEach(function (o) {
        var y = R.Y(o.z);
        drawCar(R.X(o.lane ? 0.75 : 0.25, y), y, R.lane * 0.3 / o.z, o.lane ? -1 : 1, o.cl, 0.62);
      });
      ctx.restore();
    }
  }

  function signal(x, base, s, color, blink) {
    ctx.fillStyle = '#5d6470'; ctx.fillRect(x - 3, base - s * 3.2, 6, s * 3.2);
    var top = base - s * 3.3;
    ctx.fillStyle = '#2a2d33'; K.rr(x - s * 0.5, top, s, s * 1.9, 6); ctx.fill();
    var on = !blink || Math.sin(K.clock() * 12) > 0;
    // 위 칸: 빨간 서 있는 사람, 아래 칸: 초록 걷는 사람
    ctx.fillStyle = '#16181c'; ctx.fillRect(x - s * 0.4, top + s * 0.1, s * 0.8, s * 0.8); ctx.fillRect(x - s * 0.4, top + s * 1.0, s * 0.8, s * 0.8);
    pedIcon(x, top + s * 0.5, s * 0.7, color === 'red' ? '#ff4a3a' : '#4a2222', false);
    pedIcon(x, top + s * 1.4, s * 0.7, color === 'green' && on ? '#3fe07a' : '#1f3a26', true);
  }
  function pedIcon(x, y, s, col, walking) {
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
    K.blob(x, y - s * 0.34, s * 0.1, s * 0.1, col);
    ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.2); ctx.lineTo(x, y + s * 0.08); ctx.stroke();
    ctx.lineWidth = s * 0.1;
    ctx.beginPath();
    if (walking) {
      ctx.moveTo(x, y + s * 0.06); ctx.lineTo(x - s * 0.18, y + s * 0.38); ctx.moveTo(x, y + s * 0.06); ctx.lineTo(x + s * 0.18, y + s * 0.38);
      ctx.moveTo(x, y - s * 0.16); ctx.lineTo(x - s * 0.18, y + s * 0.04); ctx.moveTo(x, y - s * 0.16); ctx.lineTo(x + s * 0.16, y - s * 0.02);
    } else {
      ctx.moveTo(x - s * 0.05, y + s * 0.06); ctx.lineTo(x - s * 0.06, y + s * 0.38); ctx.moveTo(x + s * 0.05, y + s * 0.06); ctx.lineTo(x + s * 0.06, y + s * 0.38);
      ctx.moveTo(x - s * 0.07, y - s * 0.16); ctx.lineTo(x - s * 0.12, y + s * 0.08); ctx.moveTo(x + s * 0.07, y - s * 0.16); ctx.lineTo(x + s * 0.12, y + s * 0.08);
    }
    ctx.stroke();
  }

  // 길을 달리는 차 (위에서 비스듬히 본 모습) — 이모지 🚗 는 옆모습이라 찻길을 옆으로 미끄러지는 것처럼 보였습니다
  var CARS = [
    { body: '#e8453c', roof: '#f26b62', kind: 'sedan' },
    { body: '#f4f4f2', roof: '#ffffff', kind: 'suv' },
    { body: '#f29a2e', roof: '#f7b65c', kind: 'taxi' },
    { body: '#3d6fc4', roof: '#5a8ad8', kind: 'suv' }
  ];
  // (x, y) 가운데, w 차 폭, dir 1 이면 앞이 아래, -1 이면 앞이 위, squash 는 세로 줄임(비스듬히 보는 만큼)
  function drawCar(x, y, w, dir, cl, squash) {
    var L = w * (cl.kind === 'suv' ? 2.15 : 2.05);
    ctx.save(); ctx.translate(x, y); ctx.scale(1, squash || 1); if (dir < 0) ctx.rotate(Math.PI);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; K.rr(-w / 2 + 3, -L / 2 + 5, w, L, w * 0.3); ctx.fill();
    ctx.fillStyle = '#1e1e22';
    [-0.3, 0.3].forEach(function (p) {
      K.rr(-w * 0.56, L * p - L * 0.085, w * 0.14, L * 0.17, 3); ctx.fill();
      K.rr(w * 0.42, L * p - L * 0.085, w * 0.14, L * 0.17, 3); ctx.fill();
    });
    ctx.fillStyle = cl.body; K.rr(-w / 2, -L / 2, w, L, w * 0.3); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    K.blob(-w * 0.54, L * 0.17, w * 0.08, w * 0.05, cl.body);
    K.blob(w * 0.54, L * 0.17, w * 0.08, w * 0.05, cl.body);
    var gTop = cl.kind === 'suv' ? -L * 0.4 : -L * 0.3, gBot = L * 0.26;
    ctx.fillStyle = '#2d3d52';
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, gTop); ctx.lineTo(w * 0.36, gTop);
    ctx.lineTo(w * 0.42, gTop + L * 0.08); ctx.lineTo(w * 0.42, gBot - L * 0.1);
    ctx.lineTo(w * 0.38, gBot); ctx.lineTo(-w * 0.38, gBot);
    ctx.lineTo(-w * 0.42, gBot - L * 0.1); ctx.lineTo(-w * 0.42, gTop + L * 0.08);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = Math.max(1.5, w * 0.04);
    ctx.beginPath(); ctx.moveTo(-w * 0.2, gBot - L * 0.03); ctx.lineTo(w * 0.05, gBot - L * 0.1); ctx.stroke();
    var rTop = cl.kind === 'suv' ? -L * 0.33 : -L * 0.17, rBot = L * 0.1;
    ctx.fillStyle = cl.roof; K.rr(-w * 0.35, rTop, w * 0.7, rBot - rTop, w * 0.1); ctx.fill();
    if (cl.kind === 'suv') {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-w * 0.3, rTop + L * 0.03, w * 0.05, rBot - rTop - L * 0.06);
      ctx.fillRect(w * 0.25, rTop + L * 0.03, w * 0.05, rBot - rTop - L * 0.06);
    }
    if (cl.kind === 'taxi') {
      ctx.fillStyle = '#ffffff'; K.rr(-w * 0.2, -L * 0.07, w * 0.4, L * 0.1, 3); ctx.fill();
      ctx.fillStyle = '#2b5fb0'; ctx.fillRect(-w * 0.14, -L * 0.035, w * 0.28, L * 0.03);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-w * 0.2, gBot + L * 0.04); ctx.lineTo(-w * 0.16, L * 0.46);
    ctx.moveTo(w * 0.2, gBot + L * 0.04); ctx.lineTo(w * 0.16, L * 0.46); ctx.stroke();
    K.blob(-w * 0.32, L * 0.47, w * 0.1, L * 0.022, '#fff7c2');
    K.blob(w * 0.32, L * 0.47, w * 0.1, L * 0.022, '#fff7c2');
    K.blob(-w * 0.32, -L * 0.475, w * 0.1, L * 0.02, '#d8202a');
    K.blob(w * 0.32, -L * 0.475, w * 0.1, L * 0.02, '#d8202a');
    ctx.restore();
  }

  /* ----- 공원 · 차 안 · 불난 복도 · 거실 · 마트 ----- */

  function parkBack(W, H, ground) {
    sky(W, ground, 0);
    apartments(W, ground - H * 0.06, H * 0.34, 0);
    ctx.fillStyle = '#a7d98a'; ctx.beginPath(); ctx.moveTo(0, ground);
    for (var hx = 0; hx <= W; hx += 20) ctx.lineTo(hx, ground - H * 0.08 - Math.sin(hx / 90) * H * 0.03);
    ctx.lineTo(W, ground); ctx.fill();
    grass(W, H, ground, 0);
    // 미끄럼틀
    var sx = W * 0.9, sb = ground + 8, sh = H * 0.34;
    ctx.fillStyle = '#e04f5f'; ctx.fillRect(sx - 4, sb - sh, 6, sh); ctx.fillRect(sx + sh * 0.3, sb - sh, 6, sh);
    ctx.strokeStyle = '#e04f5f'; ctx.lineWidth = 3;
    for (var r = 1; r < 5; r++) { ctx.beginPath(); ctx.moveTo(sx, sb - sh * r / 5); ctx.lineTo(sx + sh * 0.3, sb - sh * r / 5); ctx.stroke(); }
    ctx.fillStyle = '#ffc93c'; ctx.fillRect(sx - 6, sb - sh - 6, sh * 0.3 + 18, 8);
    ctx.fillStyle = '#4aa3df'; ctx.beginPath(); ctx.moveTo(sx, sb - sh); ctx.quadraticCurveTo(sx - sh * 0.4, sb - sh * 0.7, sx - sh * 0.75, sb);
    ctx.lineTo(sx - sh * 0.62, sb); ctx.quadraticCurveTo(sx - sh * 0.3, sb - sh * 0.6, sx + 10, sb - sh * 0.86); ctx.fill();
    // 벤치
    var bx = W * 0.4, by = ground + 14;
    ctx.fillStyle = '#9a6b3f'; ctx.fillRect(bx, by - 30, 90, 7); ctx.fillRect(bx, by - 44, 90, 6); ctx.fillRect(bx, by - 18, 90, 6);
    ctx.fillStyle = '#4b5563'; ctx.fillRect(bx + 6, by - 44, 5, 44); ctx.fillRect(bx + 79, by - 44, 5, 44);
    flowers(W * 0.68, ground + 16, H * 0.12);
  }
  function bicycle(x, base, s) {
    var r = s * 0.2, wx0 = x - s * 0.33, wx1 = x + s * 0.33, wy = base - r;
    ctx.lineCap = 'round';
    [wx0, wx1].forEach(function (wx) {
      ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.arc(wx, wy, r, 0, K.TWO_PI); ctx.stroke();
      ctx.strokeStyle = '#c9ccd2'; ctx.lineWidth = 1;
      for (var a = 0; a < 6; a++) { ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(a) * r, wy + Math.sin(a) * r); ctx.stroke(); }
    });
    var px = x - s * 0.02, seatX = x - s * 0.12, seatY = base - s * 0.62, barX = x + s * 0.22, barY = base - s * 0.68;
    ctx.strokeStyle = '#ff6f9c'; ctx.lineWidth = s * 0.045;
    ctx.beginPath(); ctx.moveTo(wx0, wy); ctx.lineTo(px, wy); ctx.lineTo(seatX, seatY); ctx.lineTo(wx0, wy);
    ctx.moveTo(px, wy); ctx.lineTo(barX - s * 0.04, barY + s * 0.12); ctx.lineTo(seatX + s * 0.02, seatY + s * 0.08);
    ctx.moveTo(barX - s * 0.04, barY + s * 0.12); ctx.lineTo(wx1, wy); ctx.stroke();
    ctx.strokeStyle = '#4b5563'; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.moveTo(barX - s * 0.04, barY + s * 0.12); ctx.lineTo(barX, barY); ctx.lineTo(barX - s * 0.07, barY - s * 0.02); ctx.stroke();
    ctx.fillStyle = '#3a2f3a'; K.rr(seatX - s * 0.07, seatY - s * 0.03, s * 0.14, s * 0.04, 4); ctx.fill();
    // 앞 바구니
    ctx.fillStyle = '#e8c27a'; K.rr(barX + s * 0.01, barY + s * 0.02, s * 0.14, s * 0.1, 3); ctx.fill();
    ctx.strokeStyle = '#b88c43'; ctx.lineWidth = 1; ctx.strokeRect(barX + s * 0.01, barY + s * 0.02, s * 0.14, s * 0.1);
    K.blob(px, wy, s * 0.03, s * 0.03, '#4b5563');
  }
  function helmetOn(dx, foot, dh, held) {
    var hy = foot - dh * 0.86 - K.lift() * dh * 0.16, hr = dh * 0.17;
    // 앞에서 본 헬멧(safety/helmet-front.webp — 껍데기만)을 머리에 씌우고 턱끈은 얼굴 옆을 따라 턱 밑으로 그립니다.
    // 자리는 다니 그림 단위(600×1000, 머리끝 110 · 발끝 980): 헬멧 꼭대기 45, 너비 340 — 그림을 바꾸면 다시 맞추기
    var hf = pic('safety/helmet-front.webp');
    if (hf) {
      var u = dh / 870, lift = K.lift() * dh * 0.16, hw = 340 * u, hh2 = hw * hf.naturalHeight / hf.naturalWidth;
      var top = foot - 935 * u - lift, bot = top + hh2;
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      [-1, 1].forEach(function (s) {
        [['#283c5a', hw * 0.038], ['#5a96d7', hw * 0.024]].forEach(function (st) {
          ctx.strokeStyle = st[0]; ctx.lineWidth = st[1];
          ctx.beginPath(); ctx.moveTo(dx + s * hw * 0.33, bot - hw * 0.06);
          ctx.quadraticCurveTo(dx + s * hw * 0.29, bot + hw * 0.2, dx + s * hw * 0.03, bot + hw * 0.38);
          ctx.stroke();
        });
      });
      ctx.fillStyle = '#7887aa'; ctx.strokeStyle = '#283c5a'; ctx.lineWidth = hw * 0.01;
      K.rr(dx - hw * 0.06, bot + hw * 0.35, hw * 0.12, hw * 0.07, hw * 0.015); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.drawImage(hf, dx - hw / 2, top, hw, hh2);
      return;
    }
    if (prop('helmet', dx, hy + dh * 0.04, dh * 0.27)) return;
    ctx.fillStyle = '#3fa0e0'; ctx.beginPath(); ctx.arc(dx, hy, hr, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(dx - hr * 0.1, hy - hr * 0.95, hr * 0.2, hr * 0.9);
    ctx.fillStyle = '#2b7bb8'; ctx.fillRect(dx - hr * 1.05, hy - 2, hr * 2.1, hr * 0.18);
  }

  function carInside(W, H, c, g) {
    // 천장 · 문 안쪽
    ctx.fillStyle = fillGrad(0, 0, 0, H, ['#bfb7ad', '#d9d1c5', '#cbc2b5']); ctx.fillRect(0, 0, W, H);
    // 옆 창 — 밖이 흐름
    var wx = W * 0.36, wy = H * 0.1, ww = W * 0.6, wh = H * 0.42;
    ctx.save(); K.rr(wx, wy, ww, wh, 28); ctx.clip();
    sky(W, wy + wh, 0);
    var s = c * 220;
    for (var i = 0; i < 6; i++) {
      var bx = wx + wrap(i * 170 - s * 0.5, ww + 200) - 100;
      ctx.fillStyle = APT_COLORS[i % 4]; ctx.fillRect(bx, wy + wh * 0.35, 90, wh * 0.65);
      ctx.fillStyle = 'rgba(120,150,180,0.35)';
      for (var fy = wy + wh * 0.42; fy < wy + wh - 6; fy += 12) for (var fx = bx + 8; fx < bx + 82; fx += 16) ctx.fillRect(fx, fy, 9, 6);
    }
    for (var t = 0; t < 5; t++) tree(wx + wrap(t * 150 - s, ww + 160) - 80, wy + wh + 4, wh * 0.75);
    ctx.restore();
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 10; K.rr(wx, wy, ww, wh, 28); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx + ww * 0.12, wy + wh * 0.85); ctx.lineTo(wx + ww * 0.24, wy + wh * 0.15); ctx.stroke();
    // 문 판 · 손잡이 · 팔걸이 · 스피커
    ctx.fillStyle = '#a99f92'; K.rr(wx - 10, wy + wh + 14, ww + 20, H - wy - wh - 6, 18); ctx.fill();
    ctx.fillStyle = '#8c8276'; K.rr(wx + ww * 0.1, wy + wh + 30, ww * 0.5, H * 0.06, 10); ctx.fill();
    ctx.fillStyle = '#d7dbe0'; K.rr(wx + ww * 0.66, wy + wh + 32, ww * 0.12, H * 0.04, 6); ctx.fill();
    K.blob(wx + ww * 0.82, H * 0.86, H * 0.07, H * 0.07, '#6f675d');
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (var d = 0; d < 9; d++) K.blob(wx + ww * 0.82 + Math.cos(d) * H * 0.035, H * 0.86 + Math.sin(d) * H * 0.035, 2, 2, 'rgba(0,0,0,0.35)');
    // 카시트 (다니 뒤)
    var dx = g.dx, dh = g.dh, foot = g.foot;
    ctx.fillStyle = '#4a4f5a'; K.rr(dx - dh * 0.38, foot - dh * 0.28, dh * 0.76, dh * 0.3, 16); ctx.fill();   // 앉는 곳
    ctx.fillStyle = '#ff7a8a'; K.rr(dx - dh * 0.34, foot - dh * 1.08, dh * 0.68, dh * 0.86, dh * 0.2); ctx.fill();   // 등받이
    ctx.fillStyle = '#e85d70'; K.rr(dx - dh * 0.42, foot - dh * 0.88, dh * 0.14, dh * 0.5, 12); ctx.fill();          // 옆 날개
    K.rr(dx + dh * 0.28, foot - dh * 0.88, dh * 0.14, dh * 0.5, 12); ctx.fill();
    ctx.fillStyle = '#ff9aa7'; K.rr(dx - dh * 0.26, foot - dh * 1.15, dh * 0.52, dh * 0.24, dh * 0.1); ctx.fill();    // 머리 받침
  }

  function flame(x, base, s, t) {
    var tip = base - s * (1.3 + Math.sin(t * 9) * 0.15), sway = Math.sin(t * 7) * s * 0.15;
    ctx.fillStyle = fillGrad(0, base, 0, tip, ['#ff5a1f', '#ff9a2a', '#ffd34a']);
    ctx.beginPath(); ctx.moveTo(x - s * 0.5, base);
    ctx.quadraticCurveTo(x - s * 0.6, base - s * 0.6, x + sway, tip);
    ctx.quadraticCurveTo(x + s * 0.6, base - s * 0.6, x + s * 0.5, base); ctx.fill();
    ctx.fillStyle = '#fff1a0'; ctx.beginPath(); ctx.moveTo(x - s * 0.22, base);
    ctx.quadraticCurveTo(x - s * 0.25, base - s * 0.35, x + sway * 0.6, base - s * 0.7);
    ctx.quadraticCurveTo(x + s * 0.25, base - s * 0.35, x + s * 0.22, base); ctx.fill();
  }
  // 불난 복도 그림 위 — 열린 문(FIRE_DOOR, 그림 비율)에서 불꽃 · 천장에 모이는 연기
  var FIRE_DOOR = { wide: { u: 0.37, v: 0.745, w: 0.12 }, tall: { u: 0.36, v: 0.68, w: 0.14 } };
  function fireOnPic(r, W, H, c) {
    var d = FIRE_DOOR[isTall() ? 'tall' : 'wide'], fx = r.x + r.w * d.u, fb = r.y + r.h * d.v, dw = r.w * d.w;
    ctx.fillStyle = 'rgba(255,120,40,' + (0.18 + Math.sin(c * 10) * 0.08) + ')'; K.blob(fx, fb - dw * 0.8, dw * 0.9, dw * 1.1, ctx.fillStyle);
    for (var f = 0; f < 3; f++) flame(fx + (f - 1) * dw * 0.3, fb, dw * 0.36, c + f * 1.7);
    ctx.fillStyle = fillGrad(0, 0, 0, H * 0.45, ['rgba(50,45,45,0.7)', 'rgba(60,55,55,0)']); ctx.fillRect(0, 0, W, H * 0.45);
    // 연기 구름 그림(safety/smoke1~5, Codex)이 문 위에서 피어올라 천장에 닿고 양옆으로 퍼지며 커지고 옅어짐
    var top = fb - dw * 1.85, ceil = Math.max(r.y + r.h * 0.04, 0) + dw * 0.3, N = 16;
    for (var sm = 0; sm < N; sm++) {
      var ph = (c * 0.08 + sm / N) % 1, side = sm % 2 ? 1 : -1;
      var rise = K.clamp(ph / 0.3, 0, 1), spread = K.clamp((ph - 0.3) / 0.7, 0, 1), ez = 1 - (1 - rise) * (1 - rise);
      var im = pic('safety/smoke' + (1 + sm % 5) + '.webp');
      if (!im) { K.blob(fx + side * spread * W * 0.5, K.lerp(top, ceil, ez), 60, 24, 'rgba(55,50,50,' + (0.45 * (1 - spread)) + ')'); continue; }
      var sx = fx + side * (dw * 0.12 * rise + spread * W * 0.55) + Math.sin(c * 0.9 + sm) * dw * 0.08;
      var sy = K.lerp(top, ceil, ez) + Math.sin(c * 0.7 + sm * 1.3) * dw * 0.05;
      var sw = dw * (0.6 + 0.3 * rise + 1.1 * spread), shh = sw * im.naturalHeight / im.naturalWidth;
      ctx.save(); ctx.globalAlpha = Math.min(1, ph / 0.06) * (1 - spread * 0.8) * 0.9;
      ctx.translate(sx, sy); if (side < 0) ctx.scale(-1, 1);
      ctx.drawImage(im, -sw / 2, -shh / 2, sw, shh);
      ctx.restore();
    }
  }
  function fireHall(W, H, ground, c) {
    // 아파트 복도 — 벽 · 바닥 타일
    ctx.fillStyle = fillGrad(0, 0, 0, ground, ['#b8aa9a', '#d8ccbc']); ctx.fillRect(0, 0, W, ground);
    ctx.fillStyle = '#9b8c7c'; ctx.fillRect(0, ground - 10, W, 10);
    ctx.fillStyle = fillGrad(0, ground, 0, H, ['#a39484', '#8a7b6c']); ctx.fillRect(0, ground, W, H - ground);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1;
    for (var tx = 0; tx < W; tx += 60) { ctx.beginPath(); ctx.moveTo(tx, ground); ctx.lineTo(tx - 30, H); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, (ground + H) / 2); ctx.lineTo(W, (ground + H) / 2); ctx.stroke();
    // 불이 난 집 문 (열린 문에서 불)
    var fx = W * 0.44, dw = W * 0.12, dhh = ground * 0.62;
    ctx.fillStyle = '#3a2a22'; ctx.fillRect(fx - dw / 2, ground - dhh, dw, dhh);
    ctx.fillStyle = 'rgba(255,120,40,' + (0.5 + Math.sin(c * 10) * 0.15) + ')'; ctx.fillRect(fx - dw / 2 + 4, ground - dhh + 4, dw - 8, dhh - 4);
    ctx.fillStyle = '#6e5545'; ctx.fillRect(fx - dw / 2 - 8, ground - dhh, 8, dhh);
    for (var f = 0; f < 3; f++) flame(fx + (f - 1) * dw * 0.32, ground - 2, dw * 0.38, c + f * 1.7);
    // 엘리베이터 (불나면 안 타요)
    var ex = W * 0.64, ew = W * 0.13, eh = ground * 0.6;
    ctx.fillStyle = '#8d939b'; ctx.fillRect(ex - ew / 2 - 6, ground - eh - 6, ew + 12, eh + 6);
    ctx.fillStyle = fillGrad(ex - ew / 2, 0, ex + ew / 2, 0, ['#c9ced5', '#eef1f4', '#c9ced5']); ctx.fillRect(ex - ew / 2, ground - eh, ew, eh);
    ctx.fillStyle = '#7d838b'; ctx.fillRect(ex - 1, ground - eh, 2, eh);
    ctx.fillStyle = '#ffffff'; K.rr(ex - ew * 0.42, ground - eh - ground * 0.14, ew * 0.84, ground * 0.1, 4); ctx.fill();
    ctx.fillStyle = '#d8202a'; ctx.font = '700 ' + Math.round(Math.min(ground * 0.055, ew * 0.16)) + 'px "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('불나면 ✕', ex, ground - eh - ground * 0.09);
    // 소화기
    var qx = W * 0.54;
    ctx.fillStyle = '#d8202a'; K.rr(qx - 8, ground - 46, 16, 42, 6); ctx.fill();
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(qx - 4, ground - 54, 8, 9);
    // 비상구 문 + 초록 표지
    var xx = W * 0.88, xw = W * 0.12, xh = ground * 0.64;
    ctx.fillStyle = '#7a8a7d'; ctx.fillRect(xx - xw / 2 - 5, ground - xh - 5, xw + 10, xh + 5);
    ctx.fillStyle = '#a8b8a6'; ctx.fillRect(xx - xw / 2, ground - xh, xw, xh);
    K.blob(xx + xw * 0.32, ground - xh * 0.48, 4, 4, '#4b5563');
    ctx.fillStyle = '#2fae5a'; K.rr(xx - xw * 0.7, ground - xh - ground * 0.17, xw * 1.4, ground * 0.12, 4); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '700 ' + Math.round(Math.min(ground * 0.06, xw * 0.24)) + 'px "Nanum Gothic", sans-serif';
    ctx.fillText('비상구', xx + xw * 0.15, ground - xh - ground * 0.11);
    K.emoji('🏃', xx - xw * 0.42, ground - xh - ground * 0.11, Math.min(ground * 0.08, xw * 0.3));
    // 천장에 모이는 연기
    ctx.fillStyle = fillGrad(0, 0, 0, ground * 0.6, ['rgba(50,45,45,0.75)', 'rgba(60,55,55,0)']); ctx.fillRect(0, 0, W, ground * 0.6);
    for (var sm = 0; sm < 10; sm++) {
      var ph = (c * 0.25 + sm / 10) % 1;
      K.blob(fx + (sm - 4) * W * 0.09 + ph * 30, ground * (0.18 - ph * 0.08), 60, 24, 'rgba(55,50,50,' + (0.45 * (1 - ph)) + ')');
    }
  }

  function livingRoom(W, H, ground, shake, c, quake) {
    ctx.fillStyle = fillGrad(0, 0, 0, ground, ['#fdf1dc', '#f7e4c6']); ctx.fillRect(0, 0, W, ground);
    ctx.fillStyle = 'rgba(230,190,140,0.25)';
    for (var sx = 0; sx < W; sx += 36) ctx.fillRect(sx, 0, 14, ground);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, ground - 12, W, 12);
    // 마루
    ctx.fillStyle = '#d6a873'; ctx.fillRect(0, ground, W, H - ground);
    ctx.strokeStyle = 'rgba(120,80,40,0.3)'; ctx.lineWidth = 1;
    var rows = 4, rh = (H - ground) / rows;
    for (var r = 0; r < rows; r++) {
      ctx.beginPath(); ctx.moveTo(0, ground + r * rh); ctx.lineTo(W, ground + r * rh); ctx.stroke();
      for (var bx = (r % 2) * 70; bx < W; bx += 140) { ctx.beginPath(); ctx.moveTo(bx, ground + r * rh); ctx.lineTo(bx, ground + (r + 1) * rh); ctx.stroke(); }
    }
    // 깔개
    K.blob(W * 0.55, ground + (H - ground) * 0.55, W * 0.26, (H - ground) * 0.3, '#f4b6c2');
    K.blob(W * 0.55, ground + (H - ground) * 0.55, W * 0.2, (H - ground) * 0.21, '#f8cdd6');
    // 창문 + 커튼
    var wx = W * 0.7, wy = H * 0.1, ww = W * 0.2, wh = H * 0.32;
    ctx.fillStyle = '#bfe3ff'; ctx.fillRect(wx, wy, ww, wh);
    K.blob(wx + ww * 0.3, wy + wh * 0.3, ww * 0.14, wh * 0.06, '#ffffff');
    tree(wx + ww * 0.75, wy + wh + 6, wh * 0.7);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.strokeRect(wx, wy, ww, wh);
    ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
    ctx.fillStyle = '#f08ab0';
    var sway = quake ? Math.sin(c * 14) * 6 : 0;
    ctx.beginPath(); ctx.moveTo(wx - 18, wy - 8); ctx.lineTo(wx + 12, wy - 8); ctx.quadraticCurveTo(wx + 4 + sway, wy + wh * 0.6, wx + 10 + sway, wy + wh + 10); ctx.lineTo(wx - 18 + sway, wy + wh + 10); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx + ww + 18, wy - 8); ctx.lineTo(wx + ww - 12, wy - 8); ctx.quadraticCurveTo(wx + ww - 4 + sway, wy + wh * 0.6, wx + ww - 10 + sway, wy + wh + 10); ctx.lineTo(wx + ww + 18 + sway, wy + wh + 10); ctx.fill();
    ctx.fillStyle = '#b07a4a'; ctx.fillRect(wx - 24, wy - 12, ww + 48, 6);
    // 액자 (흔들리면 기울어짐)
    ctx.save(); ctx.translate(W * 0.5, H * 0.1); ctx.rotate(quake ? Math.sin(c * 11) * 0.18 : 0);
    ctx.strokeStyle = '#7a5a43'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-H * 0.06, H * 0.05); ctx.moveTo(0, 0); ctx.lineTo(H * 0.06, H * 0.05); ctx.stroke();
    ctx.fillStyle = '#c7955f'; ctx.fillRect(-H * 0.09, H * 0.05, H * 0.18, H * 0.14);
    ctx.fillStyle = '#bde6ff'; ctx.fillRect(-H * 0.075, H * 0.062, H * 0.15, H * 0.116);
    ctx.fillStyle = '#7cc26a'; ctx.beginPath(); ctx.moveTo(-H * 0.075, H * 0.178); ctx.lineTo(-H * 0.02, H * 0.11); ctx.lineTo(H * 0.03, H * 0.15); ctx.lineTo(H * 0.075, H * 0.12); ctx.lineTo(H * 0.075, H * 0.178); ctx.fill();
    K.blob(H * 0.045, H * 0.085, H * 0.012, H * 0.012, '#ffd447');
    ctx.restore();
    // 천장 등 (흔들림)
    var la = quake ? Math.sin(c * 9) * 0.25 : 0;
    ctx.save(); ctx.translate(W * 0.28, 0); ctx.rotate(la);
    ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, H * 0.12); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.moveTo(-H * 0.07, H * 0.2); ctx.lineTo(-H * 0.035, H * 0.12); ctx.lineTo(H * 0.035, H * 0.12); ctx.lineTo(H * 0.07, H * 0.2); ctx.fill();
    ctx.restore();
    // 화분
    var px = W * 0.95;
    ctx.fillStyle = '#c96d4a'; ctx.beginPath(); ctx.moveTo(px - 16, ground - 30); ctx.lineTo(px + 16, ground - 30); ctx.lineTo(px + 11, ground + 4); ctx.lineTo(px - 11, ground + 4); ctx.fill();
    K.blob(px - 8, ground - 46, 10, 18, '#4f9a45'); K.blob(px + 8, ground - 50, 10, 20, '#5aa64e'); K.blob(px, ground - 60, 9, 18, '#6db85e');
  }
  function phone(x, y, h, c, acted) {
    var w = h * 0.52;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; K.rr(-w / 2 + 6, -h / 2 + 8, w, h, w * 0.16); ctx.fill();
    ctx.fillStyle = '#2b2f3a'; K.rr(-w / 2, -h / 2, w, h, w * 0.16); ctx.fill();
    ctx.fillStyle = '#f7f9fc'; K.rr(-w / 2 + 6, -h / 2 + 14, w - 12, h - 28, w * 0.08); ctx.fill();
    ctx.fillStyle = '#2b2f3a'; ctx.font = '700 ' + Math.round(h * 0.11) + 'px "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(acted ? '119' : '', 0, -h * 0.3);
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    ctx.font = '700 ' + Math.round(h * 0.06) + 'px "Nanum Gothic", sans-serif';
    for (var i = 0; i < 12; i++) {
      var kx = (i % 3 - 1) * w * 0.27, ky = -h * 0.14 + Math.floor(i / 3) * h * 0.1;
      var hot = acted && (keys[i] === '1' || keys[i] === '9');
      K.blob(kx, ky, h * 0.04, h * 0.04, hot ? '#ffe08a' : '#e6eaf0');
      ctx.fillStyle = '#2b2f3a'; ctx.fillText(keys[i], kx, ky + 1);
    }
    K.blob(0, h * 0.32, h * 0.05, h * 0.05, acted ? '#3fbf6a' : '#9fd9b0');
    K.emoji('📞', 0, h * 0.32, h * 0.055);
    ctx.restore();
  }
  function fireTruck(x, base, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; K.blob(x, base, s * 0.55, s * 0.06, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = '#e0322c'; K.rr(x - s * 0.5, base - s * 0.42, s * 0.75, s * 0.34, 6); ctx.fill();
    K.rr(x + s * 0.22, base - s * 0.36, s * 0.28, s * 0.28, 8); ctx.fill();
    ctx.fillStyle = '#bfe3ff'; K.rr(x + s * 0.3, base - s * 0.32, s * 0.15, s * 0.12, 4); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - s * 0.5, base - s * 0.24, s * 0.72, s * 0.04);
    ctx.strokeStyle = '#c9ccd2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - s * 0.46, base - s * 0.48); ctx.lineTo(x + s * 0.16, base - s * 0.48); ctx.stroke();
    for (var r = 0; r < 6; r++) { ctx.beginPath(); ctx.moveTo(x - s * 0.42 + r * s * 0.1, base - s * 0.48); ctx.lineTo(x - s * 0.42 + r * s * 0.1, base - s * 0.43); ctx.stroke(); }
    K.blob(x + s * 0.3, base - s * 0.4, s * 0.04, s * 0.03, Math.sin(K.clock() * 14) > 0 ? '#3d7bd8' : '#ff4a3a');
    [x - s * 0.32, x + s * 0.3].forEach(function (wx) { K.blob(wx, base - s * 0.08, s * 0.08, s * 0.08, '#2a2a30'); K.blob(wx, base - s * 0.08, s * 0.035, s * 0.035, '#c9ccd2'); });
  }

  // 마트 진열대 하나: kind 'fruit' 는 이모지 과일 바구니, 나머지는 상자·병·캔을 그립니다
  var GOODS = {
    fruit: ['🍎', '🍊', '🍌', '🍇', '🍓', '🥕'],
    drink: [['#ffffff', '#3d7bd8'], ['#ffffff', '#f08ab0'], ['#fff3c4', '#f2a23a'], ['#e3f5e3', '#4fae6b']],
    snack: [['#ffcf3f', '#e8453c'], ['#7cc6ff', '#2b5fb0'], ['#ff9ab8', '#b8336a'], ['#b7e08a', '#4f9a45'], ['#ffb066', '#b85c12']]
  };
  function shelf(x, top, w, base, kind, label) {
    ctx.fillStyle = '#e9edf3'; ctx.fillRect(x, top, w, base - top);
    ctx.fillStyle = '#d3d9e2'; ctx.fillRect(x, top, 6, base - top); ctx.fillRect(x + w - 6, top, 6, base - top);
    var n = 4, rh = (base - top) / n;
    for (var r = 0; r < n; r++) {
      var y = top + (r + 1) * rh;
      ctx.fillStyle = '#c3cad5'; ctx.fillRect(x, y - 6, w, 6);
      ctx.fillStyle = '#ffd447'; ctx.fillRect(x + w * 0.1, y - 5, w * 0.14, 4);   // 가격표
      var cols = Math.max(3, Math.floor((w - 12) / 22)), cw = (w - 12) / cols;
      for (var i = 0; i < cols; i++) {
        var gx = x + 6 + i * cw + cw / 2, gb = y - 6;
        if (kind === 'fruit') { K.emoji(GOODS.fruit[(r * 2 + i) % 6], gx, gb - rh * 0.28, Math.min(cw * 0.9, rh * 0.55)); continue; }
        if (kind === 'drink') {
          var d = GOODS.drink[(r + i) % 4], bh = rh * (r % 2 ? 0.7 : 0.55), bw = cw * 0.62;
          ctx.fillStyle = d[0]; K.rr(gx - bw / 2, gb - bh, bw, bh, 3); ctx.fill();
          ctx.fillStyle = d[1]; ctx.fillRect(gx - bw / 2, gb - bh * 0.6, bw, bh * 0.3);
          ctx.fillStyle = d[1]; ctx.beginPath(); ctx.moveTo(gx - bw / 2, gb - bh); ctx.lineTo(gx, gb - bh - bw * 0.4); ctx.lineTo(gx + bw / 2, gb - bh); ctx.fill();
          continue;
        }
        var sn = GOODS.snack[(r * 3 + i) % 5], sh = rh * 0.62, sw = cw * 0.8;
        ctx.fillStyle = sn[0]; K.rr(gx - sw / 2, gb - sh, sw, sh, 2); ctx.fill();
        ctx.fillStyle = sn[1]; ctx.fillRect(gx - sw / 2, gb - sh * 0.75, sw, sh * 0.22);
        K.blob(gx, gb - sh * 0.3, sw * 0.18, sw * 0.18, 'rgba(255,255,255,0.7)');
      }
    }
    // 매달린 칸 이름
    ctx.strokeStyle = '#9aa3b0'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + w * 0.3, 0); ctx.lineTo(x + w * 0.3, top - 34); ctx.moveTo(x + w * 0.7, 0); ctx.lineTo(x + w * 0.7, top - 34); ctx.stroke();
    ctx.fillStyle = '#ff7a59'; K.rr(x + w * 0.12, top - 36, w * 0.76, 26, 8); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '700 14px "Jua", "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, top - 22);
  }
  function cart(x, base, s) {
    ctx.strokeStyle = '#9aa3b0'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    var bx0 = x - s * 0.45, bx1 = x + s * 0.4, by0 = base - s * 0.78, by1 = base - s * 0.36;
    ctx.fillStyle = 'rgba(200,210,225,0.35)';
    ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1 - s * 0.08, by1); ctx.lineTo(bx0 + s * 0.1, by1); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (var i = 1; i < 6; i++) { var t = i / 6; ctx.beginPath(); ctx.moveTo(K.lerp(bx0, bx0 + s * 0.1, 0) + (bx1 - bx0) * t, by0); ctx.lineTo(bx0 + s * 0.1 + (bx1 - s * 0.08 - bx0 - s * 0.1) * t, by1); ctx.stroke(); }
    for (var j = 1; j < 3; j++) { var yy = K.lerp(by0, by1, j / 3); ctx.beginPath(); ctx.moveTo(K.lerp(bx0, bx0 + s * 0.1, j / 3), yy); ctx.lineTo(K.lerp(bx1, bx1 - s * 0.08, j / 3), yy); ctx.stroke(); }
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx0 - s * 0.12, by0 - s * 0.14); ctx.stroke();
    ctx.strokeStyle = '#e8453c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx0 - s * 0.16, by0 - s * 0.14); ctx.lineTo(bx0 - s * 0.04, by0 - s * 0.14); ctx.stroke();
    ctx.strokeStyle = '#9aa3b0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx0 + s * 0.1, by1); ctx.lineTo(bx0 + s * 0.06, base - s * 0.08); ctx.lineTo(bx1 - s * 0.12, base - s * 0.08); ctx.lineTo(bx1 - s * 0.08, by1); ctx.stroke();
    [bx0 + s * 0.08, bx1 - s * 0.14].forEach(function (wx) { K.blob(wx, base - s * 0.04, s * 0.05, s * 0.05, '#3a3f4a'); });
    K.emoji('🥖', x - s * 0.1, by0 - s * 0.02, s * 0.28); K.emoji('🍎', x + s * 0.16, by0 + s * 0.04, s * 0.2);
  }
  function martBack(W, H, ground) {
    ctx.fillStyle = fillGrad(0, 0, 0, ground, ['#fbfaf6', '#f1eee6']); ctx.fillRect(0, 0, W, ground);
    // 천장 등
    for (var lx = W * 0.08; lx < W; lx += W * 0.22) { ctx.fillStyle = '#ffffff'; K.rr(lx, 6, W * 0.14, 8, 4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,230,0.35)'; ctx.beginPath(); ctx.moveTo(lx, 14); ctx.lineTo(lx + W * 0.14, 14); ctx.lineTo(lx + W * 0.18, 60); ctx.lineTo(lx - W * 0.04, 60); ctx.fill(); }
    // 반짝이는 바닥 타일
    ctx.fillStyle = fillGrad(0, ground, 0, H, ['#dfe4ea', '#eef1f5']); ctx.fillRect(0, ground, W, H - ground);
    ctx.strokeStyle = 'rgba(150,160,175,0.35)'; ctx.lineWidth = 1;
    for (var tx = -W; tx < W * 2; tx += 70) { ctx.beginPath(); ctx.moveTo(W / 2 + (tx - W / 2) * 0.5, ground); ctx.lineTo(tx, H); ctx.stroke(); }
    for (var ty = 0; ty < 4; ty++) { var y = ground + (H - ground) * (ty * ty + 1) / 17; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    var top = H * 0.2, sw = W * 0.17;
    shelf(W * 0.36, top, sw, ground, 'fruit', '과일·채소');
    shelf(W * 0.36 + sw + W * 0.035, top, sw, ground, 'drink', '우유·음료');
    shelf(W * 0.36 + (sw + W * 0.035) * 2, top, sw, ground, 'snack', '과자');
    // 진열대 바닥 그림자 · 반사
    ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(W * 0.36, ground, (sw + W * 0.035) * 3, 8);
  }

  function drawScene(g, it, ground) {
    var W = g.W, H = g.H, c = K.clock(), k = actK(), acted = sc.phase === 'act';
    var dx = g.dx, dh = g.dh, foot = g.foot, extra = {}, late = null;
    if (it.place === 'road') {
      var light = it.id === 'red' ? 'red' : (it.id === 'blink' ? (acted && k > 0.4 ? 'red' : 'green') : (it.id === 'ball' ? 'red' : 'green'));
      var blinking = it.id === 'blink' && !(acted && k > 0.4);
      var cv = K.el.ctrl && K.el.ctrl.classList.contains('over-stage') ? K.el.ctrl.offsetHeight + 12 : 0;
      sc.cover = Math.max(sc.cover || 0, cv);   // 물음일 때(단추가 가장 많을 때) 높이로 고정 — 단추가 바뀌어도 그림이 안 움직이게
      var rb = isTall() && sc.cover ? drawBgLift('crossing', W, H, ROAD.tall.cw1, H - sc.cover - 30) : drawBg('crossing', W, H), R, persp = null;
      if (rb) {
        R = roadFromPic(rb, isTall());
        // 원근 — 사람 키는 그 자리 찻길 폭에 비례(2026-12-14 사용자: 찻길에 비해 다니·엄마가 너무 큼).
        // 다니는 횡단보도 앞 왼쪽 보도에 서고, 건널 때는 횡단보도 위로 올라가 그 깊이의 크기로 건넙니다.
        var yc = (R.cross.y0 + R.cross.y1) / 2, fy = Math.min(H - 10, isTall() && sc.cover ? R.cross.y1 + 10 : R.cross.y1 + (H - R.cross.y1) * 0.45);   // 폰은 단추 줄이 아래를 덮어 횡단보도 바로 앞
        var sizeAt = function (y) { return K.clamp((R.X(1, y) - R.X(0, y)) * (isTall() ? 0.62 : 0.5), 70, g.dh); };
        persp = { yc: yc, fy: fy, sizeAt: sizeAt };
        foot = fy; dh = sizeAt(fy); dx = Math.min(g.dx, R.X(0, fy) - dh * 0.32);
        if (light === 'red') carsOnRoad(R, c, W, H);
        var sh2 = K.clamp(Math.min(H * 0.42, W * 0.4), 100, 230), sb = R.cross.y1 + (H - R.cross.y1) * 0.15;
        var sx2 = Math.min(Math.max(R.X(1.25, sb), R.X(1, sb) + sh2 * 0.2), W - sh2 * 0.32);   // 찻길 오른쪽 보도 — 찻길을 가리지 않게
        late = function () { if (!signalPic(sx2, sb, sh2, light, blinking)) signal(sx2, sb, K.clamp(H * 0.1, 24, 48), light, blinking); };
      } else {
        R = roadGeo(W, H);
        drawCrossing(W, H, R, c, light);
        var sy = R.Y(1.12);
        signal(R.X(1.32, sy), sy, K.clamp(H * 0.1, 24, 48), light, blinking);
      }
      if (late) { late(); late = null; }   // 신호등은 사람들보다 먼저(건너는 다니의 말풍선을 가리지 않게)
      if (it.id === 'ball') {
        var by = foot - 14, bx = R.X(0.12, by) + (acted ? -k * 20 : Math.sin(c * 3) * 6);
        if (!prop('ball', bx, by, dh * 0.17, { rot: acted ? -k * 2 : Math.sin(c * 3) * 0.3 })) K.emoji('⚽', bx, by - 10, dh * 0.18);
        if (acted) K.person(k > 0.7 ? 'mom-reach' : 'mom', K.lerp(-dh * 0.4, Math.max(dx + dh * 0.3, bx - dh * 0.32), K.clamp(k * 1.4, 0, 1)), foot, dh * 1.3, { walk: k < 0.7 ? c : 0 });
      }
      if (acted && it.act === 'cross' && persp) {
        // 보도 → 횡단보도 왼쪽 끝(앞으로 들어가며 작아짐) → 횡단보도를 따라 건너편까지
        var q = K.clamp((k - 0.25) / 0.75, 0, 1), q1 = K.clamp(q / 0.25, 0, 1), q2 = K.clamp((q - 0.25) / 0.75, 0, 1);
        var cx0 = R.X(-0.12, persp.yc), cx1 = R.X(1.18, persp.yc);
        foot = K.lerp(persp.fy, persp.yc, q1); dh = persp.sizeAt(foot);
        dx = q < 0.25 ? K.lerp(dx, cx0, q1) : K.lerp(cx0, cx1, q2);
        extra.walk = k > 0.25 && k < 1 ? c : 0; extra.hold = { e: '✋', hand: 'r', size: 150, rot: -0.3, draw: holdPic('hand', 150) }; if (k < 0.25) extra.tilt = Math.sin(c * 6) * 0.12;
      } else if (acted && it.act === 'cross') { dx = K.lerp(g.dx, W * 0.86, K.clamp((k - 0.25) / 0.75, 0, 1)); extra.walk = k > 0.25 && k < 1 ? c : 0; extra.hold = { e: '✋', hand: 'r', size: 150, rot: -0.3, draw: holdPic('hand', 150) }; if (k < 0.25) extra.tilt = Math.sin(c * 6) * 0.12; }
      if (acted && it.act === 'wait') extra.hold = { e: '✋', hand: 'r', size: 150, draw: holdPic('hand', 150) };
    } else if (it.place === 'park') {
      if (!drawBg('park', W, H)) parkBack(W, H, ground);
      if (it.id === 'stranger') {
        var away = acted ? k : 0;
        K.person('stranger', Math.min(W * 0.66, W - dh * 0.4) + away * 50, foot, dh * 1.3);
        if (acted) { K.person('mom', K.lerp(-dh * 0.4, W * 0.1, k), foot, dh * 1.3, { walk: k < 1 ? c : 0 }); dx = K.lerp(g.dx, W * 0.26, k); extra.flip = true; extra.walk = k < 1 ? c : 0; }
      } else {
        if (!prop('bicycle', Math.min(W * 0.6, W - dh * 0.45), foot, dh * 0.62)) bicycle(W * 0.58, foot, dh * 0.9);
        if (acted) { K.dani(dx, foot, dh, 1, extra); helmetOn(dx, foot, dh); return; }
        prop('helmet', Math.min(W * 0.6, W - dh * 0.45) + dh * 0.22, foot - dh * 0.5, dh * 0.2);   // 자전거 바구니 옆 헬멧
      }
    } else if (it.place === 'car') {
      var rc = drawBg('car', W, H), sit = pic('dress/dani-sit.webp');
      if (rc && pic('safety/carseat.webp')) {
        // 카시트는 뒷좌석 위(CAR_SEAT, 그림 비율). 맞히면 다니가 그 안에 앉고(앉은 그림 dress/dani-sit.webp) 안전띠를 맵니다
        var cs = CAR_SEAT[isTall() ? 'tall' : 'wide'], sH = Math.min(rc.h * cs.h, H * 0.62), sX = Math.min(Math.max(rc.x + rc.w * cs.u, dx + dh * 0.3 + sH * 0.45), W - sH * 0.47), sB = Math.min(rc.y + rc.h * cs.v, H * 0.8);
        prop('carseat', sX, sB, sH);
        if (acted && sit) {
          var kh = sH * 0.8, kw = kh * sit.naturalWidth / sit.naturalHeight, kb = sB - sH * 0.1, hop = (1 - K.clamp(k * 2, 0, 1)) * sH * 0.15;
          ctx.drawImage(sit, sX - kw / 2, kb - kh - hop, kw, kh);
          if (k > 0.5) {   // 안전띠 (왼쪽 어깨에서 오른쪽 허리로 · 허리띠 · 버클)
            var bw = kh * 0.06; ctx.lineCap = 'round'; ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = bw;
            ctx.beginPath(); ctx.moveTo(sX - kw * 0.3, kb - kh * 0.66); ctx.lineTo(sX + kw * 0.22, kb - kh * 0.36); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(sX - kw * 0.42, kb - kh * 0.33); ctx.lineTo(sX + kw * 0.42, kb - kh * 0.33); ctx.stroke();
            ctx.fillStyle = '#c9ccd2'; K.rr(sX - kh * 0.07, kb - kh * 0.37, kh * 0.14, kh * 0.08, 4); ctx.fill();
            ctx.fillStyle = '#d8202a'; ctx.fillRect(sX - kh * 0.025, kb - kh * 0.355, kh * 0.05, kh * 0.04);
          }
          K.dani(sX, kb - hop, kh * 1.05, 1, { alpha: 0 });   // 말풍선만 (앉은 다니 머리 위)
          return;
        }
      } else if (!rc) carInside(W, H, c, g);
      if (acted) {
        K.dani(dx, foot, dh, 1, {});
        // 안전띠 (어깨에서 허리로)
        ctx.strokeStyle = '#333'; ctx.lineWidth = dh * 0.05;
        ctx.beginPath(); ctx.moveTo(dx + dh * 0.16, foot - dh * 0.66); ctx.lineTo(dx - dh * 0.14, foot - dh * 0.38); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(dx - dh * 0.18, foot - dh * 0.4); ctx.lineTo(dx + dh * 0.18, foot - dh * 0.4); ctx.stroke();
        ctx.fillStyle = '#c9ccd2'; K.rr(dx - dh * 0.04, foot - dh * 0.44, dh * 0.14, dh * 0.08, 4); ctx.fill();
        ctx.fillStyle = '#d8202a'; ctx.fillRect(dx + dh * 0.01, foot - dh * 0.42, dh * 0.05, dh * 0.04);
        return;
      }
    } else if (it.place === 'fire') {
      var rf = drawBg('fire', W, H);
      if (rf) fireOnPic(rf, W, H, c); else fireHall(W, H, ground, c);
      if (acted) { dh = g.dh * 0.68; dx = K.lerp(g.dx, W * 0.86, k); extra.walk = k < 1 ? c : 0; extra.tilt = 0.25; extra.hold = { e: '🧣', hand: 'r', size: 180, rot: -0.6, draw: holdPic('towel', 190) }; }
    } else if (it.place === 'room') {
      var quake = it.id === 'quake';
      var shake = quake && !(acted && k > 0.6) ? Math.sin(c * 40) * 4 : 0;
      ctx.save(); ctx.translate(shake, 0);
      if (!drawBg('room', W, H)) livingRoom(W, H, ground, shake, c, quake && !(acted && k > 0.6));
      if (quake) {
        var tx = W * 0.55, tw = Math.max(dh * 0.95, W * 0.22), th = dh * 0.55;
        if (acted) { dx = K.lerp(g.dx, tx, K.clamp(k * 1.6, 0, 1)); dh = g.dh * K.lerp(1, pic('safety/table.webp') ? 0.4 : 0.48, K.clamp(k * 1.6, 0, 1)); extra.hold = { e: '🙌', hand: 'r', size: 140, rot: -0.8, draw: holdPic('hand', 140) }; }
        K.dani(dx, foot, dh, 1, extra);
        if (prop('table', tx, foot + 2, g.dh * 0.8)) { prop('books', tx + g.dh * 0.32, foot - g.dh * 0.62, g.dh * 0.22); ctx.restore(); return; }   // 탁자 그림은 위에서 비스듬히 본 모습이라 크게(다니가 다리 사이로 보이게)
        // 튼튼한 나무 탁자 (다니 앞에 그려야 밑에 들어간 것처럼 보임)
        ctx.fillStyle = '#9a6435'; K.rr(tx - tw / 2 - 6, foot - th - 4, tw + 12, g.dh * 0.07 + 6, 4); ctx.fill();
        ctx.fillStyle = '#b97a43'; ctx.fillRect(tx - tw / 2 - 6, foot - th - 4, tw + 12, 5);
        ctx.fillStyle = '#7d4f28'; ctx.fillRect(tx - tw / 2 + 6, foot - th, 12, th); ctx.fillRect(tx + tw / 2 - 18, foot - th, 12, th);
        K.emoji('📚', tx + tw * 0.25, foot - th - 16, 26);
        ctx.restore();
        return;
      }
      phone(W * 0.58, H * 0.45, H * 0.6, c, acted);
      if (acted) { var ftx = K.lerp(W + 60, W * 0.84, k), ftb = ground + (H - ground) * 0.6, fts = Math.min(W * 0.2, H * 0.5); if (!prop('fire-truck', ftx, ftb, fts * 0.55)) fireTruck(ftx, ftb, fts); }
      ctx.restore();
    } else if (it.place === 'mart') {
      if (!drawBg('mart', W, H)) martBack(W, H, ground);
      if (!prop('cart', W * 0.3 + dh * 0.1, foot, dh * 0.5)) cart(W * 0.3, foot, dh * 0.62);
      if (acted) { var stx = Math.min(W * 0.8, W - dh * 0.36); K.person(k > 0.8 ? 'staff-reach' : 'staff', stx, foot, dh * 1.3); dx = K.lerp(g.dx, Math.max(g.dx, stx - dh * 0.5), k); extra.walk = k < 1 ? c : 0; }
    }
    if (late) late();
    K.dani(dx, foot, dh, 1, extra);
  }
})();
