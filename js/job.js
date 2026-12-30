/* =========================================================================
 * 다니랜드 - 다니의 직업 체험 (job.html) — 사회
 *
 * 2026-12-08 사용자가 고른 사회 카드 넷 중 하나. 다니(js/dani.js)가 그 일의 옷을 입고 직접 일을 해 봅니다.
 * 소방관·경찰관·요리사 옷(`wear`)과 의사 가운(`costume: 'doctor'`)은 dani.js 가 양갈래 다니 그림(costume-dani-<옷>.webp)으로 그립니다.
 * 뼈대는 js/playkit.js.
 * 그림은 전부 사용자가 그려 준 것(2026-12-08, WebP): 배경·불꽃·연기·소방차·동물 환자(아픈/웃는)·의사 도구·음식 단계·손에 든 것은 job/,
 * 길 잃은 아이(셋 × 모자 넷)·할아버지 손님은 people/ (엄마는 안전 대장 것을 같이 씀). 아이 옷 색은 그림마다 정해져 있어 설명은 모자·든 것만 씁니다.
 *
 * 놀이
 *   fire   : 🚒 소방관 — 건물 창문에 난 불을 눌러 물을 뿌려 끕니다(불마다 세 번). 열 개를 끄면 끝 (해냄 🏆)
 *   doctor : 🩺 의사 — 동물 환자 다섯을 먼저 살펴보고(진찰) 고칩니다(치료). 도구를 골라 몸의 알맞은 곳에 끌어다 댐, 다 나으면 칭찬 스티커 ⭐
 *   chef   : 🍳 요리사 — 주문받은 김밥·샌드위치·피자를 차례대로 재료를 얹어 만듭니다. 세 그릇 ⭐ (틀린 재료나 순서면 다시)
 *   police : 👮 경찰관 — 길 잃은 아이를 설명(모자 색·든 것·옷 색)만 듣고 찾아 엄마에게 데려다줍니다. 다섯 번 ⭐
 *   quiz   : 열 문제
 * 기록: daniland.best.job.<놀이> · daniland.best.job(카드의 ⭐ = 퀴즈)
 * ========================================================================= */

(function () {
  var PATIENTS = ['dog', 'cat', 'rabbit', 'bear', 'panda', 'pig', 'fox', 'koala'];   // 그림 job/<이름>-sick.webp · -happy.webp
  var RECIPES = [
    { id: 'gimbap', name: '김밥', e: '🥢', by: 'kid-boy-none.webp', steps: ['김', '🍚 밥', '🥕 당근', '🥚 달걀', '🥒 오이', '🌀 돌돌 말기'] },
    { id: 'sandwich', name: '샌드위치', e: '🥪', by: 'mom', steps: ['🍞 빵', '🥬 상추', '🍅 토마토', '🧀 치즈', '🍞 빵 덮기'] },
    { id: 'pizza', name: '피자', e: '🍕', by: 'grandpa.webp', steps: ['⚪ 반죽', '🍅 토마토소스', '🧀 치즈', '🍄 버섯', '🔥 오븐에 굽기'] }
  ];
  var WRONG_FOOD = ['🍫 초콜릿', '🍦 아이스크림', '🐟 생선', '🍬 사탕'];

  // 아이 그림은 people/kid-<아이>-<모자>.webp (아이 셋 × 모자 넷), 손에 든 것은 job/hold-<것>.webp
  var HATS = [{ k: 'red', n: '빨간' }, { k: 'blue', n: '파란' }, { k: 'yellow', n: '노란' }, { k: 'none', n: '' }];
  var HOLDS = [{ k: 'balloon', n: '풍선' }, { k: 'bear', n: '곰 인형' }, { k: 'icecream', n: '아이스크림' }, { k: 'ball', n: '공' }];
  var FACES = ['boy', 'girl', 'kid'];

  var QUIZ = [
    { e: '🚒', art: 'art/study/fire-truck.webp', q: '불을 끄고 사람을 구하는 사람은?', a: ['소방관', '요리사', '농부'], why: '소방관은 불을 끄고, 다친 사람을 구해 병원에 데려가요. 119로 전화하면 달려와요.' },
    { e: '🏥', art: 'art/study/hospital.webp', q: '아픈 사람을 치료하는 사람은?', a: ['의사', '경찰관', '조종사'], why: '의사는 아픈 곳을 살펴보고 낫게 도와줘요.' },
    { e: '🦷', art: 'art/study/tooth.webp', q: '이가 아플 때 가는 곳은?', a: ['치과', '빵집', '우체국'], why: '이를 치료하는 의사를 치과 의사라고 해요.' },
    { e: '🐕', art: 'job/dog-sick.webp', q: '아픈 강아지를 치료하는 사람은?', a: ['수의사', '요리사', '우주인'], why: '동물을 치료하는 의사를 수의사라고 해요.' },
    { e: '✉️', art: 'art/study/letter.webp', q: '편지와 소포를 배달하는 사람은?', a: ['집배원', '소방관', '화가'], why: '집배원(우체부)은 편지와 소포를 집집마다 가져다줘요.' },
    { e: '✈️', art: 'art/study/plane.webp', q: '비행기를 운전하는 사람은?', a: ['조종사', '버스 기사', '농부'], why: '비행기를 모는 사람을 조종사라고 해요.' },
    { e: '🚓', art: 'art/study/police-car.webp', q: '길 잃은 아이를 돕고 우리를 지키는 사람은?', a: ['경찰관', '요리사', '과학자'], why: '경찰관은 위험한 사람을 막고 길 잃은 사람을 도와줘요. 112로 전화해요.' },
    { e: '🍞', art: 'art/study/bread.webp', q: '빵과 케이크를 만드는 사람은?', a: ['제빵사', '조종사', '경찰관'], why: '빵을 굽는 사람을 제빵사라고 해요.' },
    { e: '🌾', art: 'art/study/rice-plant.webp', q: '쌀과 채소를 기르는 사람은?', a: ['농부', '소방관', '선생님'], why: '농부는 논과 밭에서 쌀·채소·과일을 길러요.' },
    { e: '🏫', art: 'art/study/school.webp', q: '유치원과 학교에서 가르쳐 주는 사람은?', a: ['선생님', '요리사', '소방관'], why: '선생님은 우리에게 여러 가지를 가르쳐 줘요.' },
    { e: '🚌', art: 'art/study/bus.webp', q: '버스를 운전하는 사람은?', a: ['버스 기사', '조종사', '의사'], why: '버스 기사님은 많은 사람을 안전하게 태워 줘요.' },
    { e: '🔬', art: 'art/study/microscope.webp', q: '실험하며 새로운 것을 알아내는 사람은?', a: ['과학자', '농부', '집배원'], why: '과학자는 실험하고 관찰해서 새로운 것을 알아내요.' }
  ];

  var J = { job: null, fires: [], out: 0, spray: null, spawnT: 0, pat: null, patList: [], pIdx: 0, phase: '', t: 0, firstTry: true,
            rec: null, recList: [], rIdx: 0, stack: [], kids: [], target: null, kIdx: 0, found: null, puffs: [] };

  var K = Kit.create({
    bestKey: 'daniland.best.job', actKey: 'daniland.jobAct', backFile: 'job.html', title: '👷 다니의 직업 체험',
    sample: '소방관은 불을 끄고 사람을 구해요.',
    praise: ['일 잘하는 다니!', '최고예요!', '척척박사!'],
    acts: [
      { id: 'fire', name: '소방관', art: 'art/study/fire-fighter.webp', icon: '🚒', desc: '불을 눌러서 꺼요', best: 'done' },
      { id: 'doctor', name: '의사', art: 'art/study/doctor.webp', icon: '🩺', desc: '아픈 동물을 고쳐요', best: 'stars' },
      { id: 'chef', name: '요리사', art: 'art/mode/chef.webp', icon: '🍳', desc: '음식을 만들어요', best: 'stars' },
      { id: 'police', name: '경찰관', art: 'art/study/police-officer.webp', icon: '👮', desc: '길 잃은 아이를 찾아요', best: 'stars' },
      { id: 'quiz', name: '퀴즈', art: 'art/english/quiz.webp', icon: '❓', desc: '열 문제를 풀어요', best: 'stars' }
    ],
    quiz: QUIZ, quizBg: ['#eef6ff', '#dbeaff'], quizScene: { wide: 'art/quiz/job-wide.webp', tall: 'art/quiz/job-tall.webp' },
    start: start, step: step, draw: draw, tap: tap,
    down: function (x, y) { return docDown(x, y); }, move: function (x, y) { docMove(x, y); }, up: function (x, y) { docUp(x, y); }
  });
  var ctx = K.ctx;
  Dani.preload('doctor');

  /* ----- 그림 (사용자가 그려 준 것, job/ · people/ — 2026-12-08) -----
     배경 넷(fire·clinic·kitchen·park, 1536×1024 정면)은 화면을 덮어 그리고, 그 위 자리(창문·침대·도마·손님 창구)는 그림 비율(u, v)로 적습니다.
     그림을 바꾸면 아래 비율을 다시 재세요. */
  var IMG = {};
  function img(n) { if (!IMG[n]) { var im = new Image(); im.src = 'job/' + n + '.webp'; IMG[n] = im; } return IMG[n]; }
  function ok(im) { return im.complete && im.naturalWidth; }
  ['fire', 'clinic', 'kitchen', 'park', 'flame-1', 'flame-2', 'flame-3', 'smoke', 'truck'].forEach(img);
  PATIENTS.forEach(function (a) { img(a + '-sick'); img(a + '-happy'); });
  for (var st = 1; st <= 7; st++) { img('gimbap-' + st); if (st <= 5) { img('sandwich-' + st); img('pizza-' + st); } }
  ['tool-thermo', 'tool-stetho', 'tool-bandage', 'tool-ear', 'tool-shot', 'hold-balloon', 'hold-bear', 'hold-icecream', 'hold-ball'].forEach(img);
  K.people(['mom', 'grandpa.webp']);
  FACES.forEach(function (f) { HATS.forEach(function (h) { K.people(['kid-' + f + '-' + h.k + '.webp']); }); });
  // 배경을 덮어 그릴 자리 — 그림의 (fu, fv) 가 화면의 (tx, ty) 비율에 오도록, 넘치지 않게
  function fit(name, W, H, fu, fv, tx, ty) {
    var im = img(name), iw = im.naturalWidth || 1536, ih = im.naturalHeight || 1024;
    var s = Math.max(W / iw, H / ih), w = iw * s, h = ih * s;
    return { name: name, s: s, w: w, h: h, x: K.clamp(W * tx - fu * w, W - w, 0), y: K.clamp(H * ty - fv * h, H - h, 0) };
  }
  function drawBg(r) { var im = img(r.name); if (ok(im)) ctx.drawImage(im, r.x, r.y, r.w, r.h); }
  function P(r, u, v) { return { x: r.x + u * r.w, y: r.y + v * r.h }; }
  // 그림 하나를 가운데 x, 밑동 y 에 너비 w 로 (alpha · 눌림 sy 는 고를 수 있음). 그린 높이를 돌려줌
  function put(name, x, bottom, w, alpha, sy) {
    var im = img(name); if (!ok(im)) return 0;
    var h = w * im.naturalHeight / im.naturalWidth * (sy || 1);
    if (alpha != null) { ctx.save(); ctx.globalAlpha = alpha; }
    ctx.drawImage(im, x - w / 2, bottom - h, w, h);
    if (alpha != null) ctx.restore();
    return h;
  }
  ['fire', 'police', 'chef'].forEach(function (w) { Dani.preload(null, w); });

  function start(job) {
    J.job = job; J.phase = ''; J.t = 0; J.puffs = [];
    K.state.stars = 0;
    K.ctrl([]);
    if (job === 'fire') return startFire();
    if (job === 'doctor') return startDoctor();
    if (job === 'chef') return startChef();
    startPolice();
  }

  function geom() {
    var W = K.W(), H = K.H(), dh = W < H * 0.9 ? K.clamp(H * 0.45, 90, 220) : K.clamp(H * 0.62, 100, 280);   // 세로(폰)는 다니를 줄여 환자·손님이 가려지지 않게
    return { W: W, H: H, dh: dh, dx: dh * 0.3 + 8, foot: H - 8, left: dh * 0.6 + 16 };
  }

  /* ===== 🚒 소방관 ===== */
  var FIRE_GOAL = 10;
  function startFire() {
    J.fires = []; J.out = 0; J.spray = null; J.spawnT = 0.5;
    K.score('🔥 0/' + FIRE_GOAL);
    var t = '다니는 소방관이에요! 건물 창문에 불이 났어요. 불을 눌러서 물을 뿌려 꺼요. 불마다 세 번씩!';
    K.label('🚒 불이 난 창문을 눌러요 (불 열 개)');
    K.say('불 끄러 출동!', 'jump');
    K.speak(t);
  }
  // 아파트 그림(job/fire.webp)의 창문 유리 아홉 칸 — 가운데 u·v 와 크기(그림 비율)
  var WIN_U = [0.519, 0.695, 0.871], WIN_V = [0.2515, 0.478, 0.705], WIN_W = 0.072, WIN_H = 0.111;
  function fireGeom() {
    var g = geom(), W = g.W, H = g.H, tall = W < H * 0.9, r;
    if (tall) {
      // 세로(폰): 창문 세 줄이 화면 폭을 다 쓰게 키우고, 다니는 아래 길 위에 작게
      g.dh = K.clamp(H * 0.3, 90, 190); g.dx = g.dh * 0.3 + 8;
      var im = img('fire'), iw = im.naturalWidth || 1536, ih = im.naturalHeight || 1024;
      var sc = (W - 16) / (0.48 * iw);
      r = { name: 'fire', s: sc, w: iw * sc, h: ih * sc };
      r.x = 8 - 0.45 * r.w; r.y = Math.min(0, 40 - 0.17 * r.h);
    } else r = fit('fire', W, H, 0.69, 0.48, 0.66, 0.5);
    var wins = [];
    for (var a = 0; a < 3; a++) for (var c = 0; c < 3; c++) {
      var p = P(r, WIN_U[c], WIN_V[a]);
      wins.push({ x: p.x, y: p.y, w: WIN_W * r.w, h: WIN_H * r.h });
    }
    return { g: g, r: r, tall: tall, wins: wins };
  }
  function stepFire(dt) {
    J.spawnT -= dt;
    if (J.out < FIRE_GOAL && J.spawnT <= 0 && J.fires.length < 3) {
      var free = [];
      for (var i = 0; i < 9; i++) if (!J.fires.some(function (f) { return f.w === i; })) free.push(i);
      J.fires.push({ w: free[Math.floor(Math.random() * free.length)], hp: 3, t: 0 });
      J.spawnT = 0.9 + Math.random() * 0.7;
    }
    J.fires.forEach(function (f) { f.t += dt; });
    if (J.spray) { J.spray.t += dt; if (J.spray.t > 0.35) J.spray = null; }
  }
  function tapFire(x, y) {
    var fg = fireGeom();
    for (var i = 0; i < J.fires.length; i++) {
      var f = J.fires[i], w = fg.wins[f.w];
      if (Math.abs(x - w.x) > w.w * 0.7 || Math.abs(y - w.y) > w.h * 0.7) continue;
      J.spray = { x: w.x, y: w.y, t: 0 };
      if (window.SFX) SFX.splash ? SFX.splash() : SFX.tap();
      f.hp -= 1;
      if (f.hp <= 0) {
        J.fires.splice(i, 1);
        J.puffs.push({ x: w.x, y: w.y, t: 0 });
        J.out += 1;
        K.score('🔥 ' + J.out + '/' + FIRE_GOAL);
        K.bar(J.out / FIRE_GOAL);
        if (window.SFX) SFX.pop();
        K.say(J.out % 3 === 0 ? '불 꺼졌다!' : '치익~', 'jump');
        if (J.out >= FIRE_GOAL) {
          J.fires = [];
          UI.saveBest('daniland.best.job.fire', 1, 1);
          K.say('모두 구했어요!', 'cheer');
          var t = '불을 모두 껐어요! 소방관은 불을 끄고, 다친 사람을 구하고, 119로 전화하면 달려와요.';
          K.label('🏆 ' + t);
          K.speak(t, function () { K.finish(1, 1, '불 ' + FIRE_GOAL + '개를 모두 껐어요! 고마워요, 소방관 다니!'); });
        }
      }
      return;
    }
  }
  function drawFire() {
    var fg = fireGeom(), g = fg.g, W = g.W, H = g.H, c = K.clock(), r = fg.r;
    // 그림이 화면보다 작은 곳(폰의 위·아래)은 그림 가장자리 색(하늘·길)으로 이어 칠함
    ctx.fillStyle = '#86d2fd'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#a6949d'; ctx.fillRect(0, r.y + r.h - 2, W, H);
    drawBg(r);
    fg.wins.forEach(function (w, i) {
      var f = J.fires.filter(function (z) { return z.w === i; })[0];
      if (!f) return;
      ctx.fillStyle = 'rgba(255,150,50,0.45)'; K.rr(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h, 4); ctx.fill();   // 불빛이 비치는 유리
      // 연기 — 창문 위로 피어오름
      for (var k = 0; k < 2; k++) {
        var ph = (c * 0.5 + k / 2 + i * 0.37) % 1;
        put('smoke', w.x + Math.sin(ph * 5 + i) * w.w * 0.15, w.y - w.h * 0.45 - ph * w.h * 1.1, w.w * (0.55 + ph * 0.6), 0.75 * (1 - ph));
      }
      // 불꽃 — 남은 힘(hp 3·2·1)만큼 큰 그림, 일렁임
      var fh = w.h * (0.62 + 0.16 * f.hp) * (1 + 0.06 * Math.sin(c * 10 + i));
      var fl = img('flame-' + K.clamp(f.hp, 1, 3));
      if (ok(fl)) put('flame-' + K.clamp(f.hp, 1, 3), w.x, w.y + w.h * 0.48, fh * fl.naturalWidth / fl.naturalHeight, null, 1 + 0.04 * Math.sin(c * 13 + i));
    });
    J.puffs = J.puffs.filter(function (p) { p.t += 1 / 60; return p.t < 1; });
    J.puffs.forEach(function (p) { put('smoke', p.x, p.y + 20 - p.t * 50, 60 + p.t * 50, 0.7 * (1 - p.t)); });   // 꺼진 뒤 피어오르는 김
    // 소방차 — 다니와 아파트 사이 길 위 (자리가 있을 때만)
    if (!fg.tall) {
      var L = g.dx + g.dh * 0.32, R = r.x + 0.45 * r.w, gap = R - L;
      if (gap > 110) put('truck', (L + R) / 2, Math.min(H - 6, r.y + 0.975 * r.h), Math.min(gap * 0.92, H * 0.42));
    }
    var hp = Dani.hand(g.dx, g.foot, g.dh, 'r', false);
    if (J.spray) {
      ctx.strokeStyle = 'rgba(80,170,255,0.85)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hp.x, hp.y); ctx.quadraticCurveTo((hp.x + J.spray.x) / 2, Math.min(hp.y, J.spray.y) - 60, J.spray.x, J.spray.y); ctx.stroke();
      for (var d = 0; d < 6; d++) K.blob(J.spray.x + (Math.random() - 0.5) * 40, J.spray.y + (Math.random() - 0.5) * 30, 4, 4, 'rgba(120,200,255,0.9)');
    }
    K.dani(g.dx, g.foot, g.dh, 1, { wear: 'fire', hold: { e: '🧯', hand: 'r', size: 170, rot: -0.3 } });
  }

  /* ===== 🩺 의사 (2026-12-20 다시 만듦 — 사용자: '너무 단순함 · 청진기·체온계가 환자를 가림') =====
     환자마다 두 걸음: 먼저 살펴보고(진찰) 그다음 고칩니다(치료). 걸음마다 도구 셋 중 하나를 고르고, 그 도구를 끌어서 몸의 알맞은 곳에 댑니다
     (그 자리를 톡 눌러도 됨 · 다른 곳에 놓으면 제자리가 반짝). 도구는 그 자리에 작게 머물러 얼굴을 가리지 않습니다.
     진찰하면 결과가 보입니다 — 체온계 숫자가 올라가고, 청진기로 쿵쿵 심장·쌕쌕 숨소리(WebAudio), 불빛으로 본 귀 속은 돋보기 동그라미.
     다 나으면 칭찬 스티커를 붙여 주고, 다섯 친구를 다 고치면 나은 친구들이 줄지어 인사합니다.
     ⭐ 는 두 걸음 모두 도구를 한 번에 고른 환자 수. 도구 그림은 job/tool-*.webp, 스티커는 job/sticker-*.webp */
  // tip: 그림에서 몸에 닿는 끝(너비·높이 비율) · flip: 좌우 뒤집기 · rot: 기울이기 — 도구 몸통이 얼굴 쪽(위)이 아니라 다니 쪽(왼쪽)으로 눕게
  var DTOOL = {
    thermo:    { n: '체온계',        tip: [0.05, 0.95], flip: true, rot: -0.8 },
    stetho:    { n: '청진기',        tip: [0.75, 0.65], rot: -0.6 },
    ear:       { n: '귀 보는 불빛',   tip: [0.08, 0.18], flip: true },
    disinfect: { n: '소독약',        tip: [0.92, 0.08] },
    patch:     { n: '열 내림 패치',   tip: [0.5, 0.5], size: 0.24 },
    syrup:     { n: '기침약',        tip: [0.6, 0.88], rot: -0.9, size: 0.26 },
    eardrop:   { n: '귀약',          tip: [0.07, 0.95], flip: true },
    bandage:   { n: '반창고',        tip: [0.5, 0.5], size: 0.2 },
    shot:      { n: '주사',          tip: [0.12, 0.95], flip: true, rot: -0.8 }
  };
  var CASES = [
    { id: 'fever', say: '열이 나요. 몸이 뜨거워요.', steps: [
      { tool: 'thermo', spot: 'pit', put: '체온계를 겨드랑이에 대요.', show: 'temp', temp: 38.5, found: '38.5도! 37.5도가 넘으면 열이 나는 거예요.' },
      { tool: 'patch', spot: 'brow', put: '열 내림 패치를 이마에 붙여요.', found: '이마가 시원해졌어요.' }] },
    { id: 'cough', say: '콜록콜록, 기침이 나요.', steps: [
      { tool: 'stetho', spot: 'chest', put: '청진기를 가슴에 대요.', show: 'sound', found: '쿵쿵 심장 소리, 쌕쌕 숨소리가 들려요.' },
      { tool: 'syrup', spot: 'mouth', put: '기침약을 먹여 줘요.', found: '꿀꺽! 이제 기침이 멎을 거예요.' }] },
    { id: 'ear', say: '귀가 아파요.', steps: [
      { tool: 'ear', spot: 'ear', put: '불빛으로 귀 속을 비춰요.', show: 'zoom', found: '귀 속이 빨갛게 부었어요.' },
      { tool: 'eardrop', spot: 'ear', put: '귀약을 똑똑 넣어 줘요.', found: '이제 귀가 덜 아플 거예요.' }] },
    { id: 'scrape', say: '넘어져서 무릎이 까졌어요.', steps: [
      { tool: 'disinfect', spot: 'knee', put: '소독약으로 상처를 닦아요.', show: 'clean', found: '깨끗해졌어요. 나쁜 균이 못 들어가요.' },
      { tool: 'bandage', spot: 'knee', put: '반창고를 붙여요.', found: '상처를 덮었어요.' }] },
    { id: 'shot', say: '예방주사 맞으러 왔어요.', steps: [
      { tool: 'thermo', spot: 'pit', put: '체온계를 겨드랑이에 대요.', show: 'temp', temp: 36.5, found: '36.5도, 열이 없어요. 주사를 맞아도 돼요.' },
      { tool: 'shot', spot: 'arm', put: '주사를 팔에 놓아요.', found: '따끔! 예방주사를 맞으면 병에 잘 안 걸려요.' }] }
  ];
  // 환자 그림 위 자리 (그림 너비·높이 비율, 2026-12-20 그림 위에 칸을 그려 잼) — 그림을 바꾸면 다시 재세요. 화면 왼쪽(다니 쪽)의 귀·팔·다리
  var SPOTS = {
    dog:    { brow: [0.42, 0.26], mouth: [0.41, 0.52], ear: [0.08, 0.33], chest: [0.42, 0.68], pit: [0.27, 0.68], arm: [0.56, 0.74], knee: [0.22, 0.85] },
    cat:    { brow: [0.47, 0.28], mouth: [0.47, 0.53], ear: [0.15, 0.14], chest: [0.47, 0.70], pit: [0.30, 0.72], arm: [0.60, 0.75], knee: [0.15, 0.87] },
    rabbit: { brow: [0.40, 0.33], mouth: [0.37, 0.59], ear: [0.18, 0.10], chest: [0.40, 0.73], pit: [0.25, 0.73], arm: [0.55, 0.76], knee: [0.15, 0.87] },
    bear:   { brow: [0.40, 0.26], mouth: [0.37, 0.53], ear: [0.08, 0.08], chest: [0.40, 0.70], pit: [0.22, 0.72], arm: [0.60, 0.74], knee: [0.13, 0.85] },
    panda:  { brow: [0.40, 0.25], mouth: [0.38, 0.55], ear: [0.08, 0.08], chest: [0.40, 0.70], pit: [0.25, 0.72], arm: [0.58, 0.74], knee: [0.15, 0.87] },
    pig:    { brow: [0.43, 0.25], mouth: [0.42, 0.55], ear: [0.10, 0.14], chest: [0.43, 0.70], pit: [0.28, 0.72], arm: [0.60, 0.74], knee: [0.18, 0.87] },
    fox:    { brow: [0.38, 0.26], mouth: [0.35, 0.53], ear: [0.10, 0.10], chest: [0.38, 0.70], pit: [0.20, 0.74], arm: [0.52, 0.76], knee: [0.17, 0.87] },
    koala:  { brow: [0.40, 0.25], mouth: [0.40, 0.55], ear: [0.08, 0.20], chest: [0.40, 0.70], pit: [0.22, 0.72], arm: [0.58, 0.76], knee: [0.18, 0.87] }
  };
  var STICKERS = ['sticker-star', 'sticker-heart', 'sticker-smile'];
  Object.keys(DTOOL).forEach(function (k) { img('tool-' + k); });
  STICKERS.forEach(img);
  var PATS = CASES.length;

  // 심장 소리·숨소리 — 짧게 만들어 냄 (소리 파일 없음)
  var AC = null;
  function ac() {
    if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  function heartbeat(n) {
    var a = ac(); if (!a) return;
    for (var i = 0; i < n * 2; i++) {
      var t = a.currentTime + 0.05 + Math.floor(i / 2) * 0.8 + (i % 2) * 0.24;
      var o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.14);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(i % 2 ? 0.5 : 0.8, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.2);
    }
  }
  function wheeze(n) {
    var a = ac(); if (!a) return;
    var len = Math.floor(a.sampleRate * 0.9), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    for (var k = 0; k < n; k++) {
      var t = a.currentTime + 0.05 + k * 1.1, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(2100, t + 0.8); f.Q.value = 9;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35, t + 0.3); g.gain.linearRampToValueAtTime(0.0001, t + 0.85);
      src.connect(f); f.connect(g); g.connect(a.destination); src.start(t); src.stop(t + 0.9);
    }
  }

  var D = { si: 0, tool: null, seq: 0, done: [], miss: 0, hint: 0, show: null, showT: 0, parade: false, healT: 0 };
  function startDoctor() {
    var animals = UI.shuffle(PATIENTS.slice());
    J.patList = UI.shuffle(CASES.slice()).map(function (c, i) { return { e: animals[i], sick: c, sticker: STICKERS[i % STICKERS.length] }; });
    J.pIdx = -1; D.parade = false;
    K.score('⭐ 0');
    K.say('어디가 아파서 왔어요?', 'jump');
    nextPatient();
  }
  function nextPatient() {
    J.pIdx += 1;
    K.bar(J.pIdx / PATS);
    D.seq += 1;
    if (J.pIdx >= PATS) return startParade();
    J.pat = J.patList[J.pIdx]; J.phase = 'in'; J.t = 0; J.firstTry = true;
    D.si = 0; D.done = []; D.tool = null; D.show = null;
    K.speak(J.pat.sick.say, function () { if (J.phase === 'in') askTool(); });
    K.label(J.pat.sick.say);
    setTimeout(function () { if (J.phase === 'in' && J.t > 0.8) askTool(); }, 2600);
  }
  // 도구 고르기 — 이 걸음의 도구 + 다른 환자의 도구 둘 (같은 환자의 다른 걸음 도구는 빼서 헷갈리지 않게)
  function askTool() {
    if (J.phase !== 'in' && J.phase !== 'next') return;
    J.phase = 'pick';
    var stp = J.pat.sick.steps[D.si], mine = J.pat.sick.steps.map(function (s) { return s.tool; });
    var others = UI.shuffle(Object.keys(DTOOL).filter(function (k) { return mine.indexOf(k) < 0; })).slice(0, 2);
    var opts = UI.shuffle([stp.tool].concat(others));
    var bs = K.ctrl(opts.map(function (k) { return { text: DTOOL[k].n, big: true, fn: function (b) { pickTool(k, b); } }; }));
    Array.prototype.forEach.call(bs, function (b, i) {
      var im = document.createElement('img');
      im.src = 'job/tool-' + opts[i] + '.webp'; im.alt = '';
      im.style.cssText = 'height:34px;width:auto;vertical-align:middle;margin-right:6px';
      b.insertBefore(im, b.firstChild);
    });
    var q = D.si === 0 ? '무엇으로 살펴볼까요?' : '무엇으로 고쳐 줄까요?';
    K.label(q);
    K.speak(q);
  }
  function pickTool(k, btn) {
    if (J.phase !== 'pick') return;
    if (window.TTS) TTS.cancel();
    var stp = J.pat.sick.steps[D.si];
    if (k !== stp.tool) { J.firstTry = false; btn.disabled = true; if (window.SFX) SFX.wrong(); K.say('이건 아니야', 'shake'); return; }
    if (window.SFX) SFX.correct();
    K.ctrl([]);
    var g = geom(), hp = Dani.hand(g.dx, g.foot, g.dh, 'r', false, 'doctor');
    D.tool = { k: k, x: hp.x + 30, y: hp.y - 20, hx: hp.x + 30, hy: hp.y - 20, drag: false, fly: null, at: false };
    D.miss = 0; D.hint = 0;
    J.phase = 'drag';
    K.label(stp.put.replace(/\.$/, '') + ' — 끌어서 대 봐요');
    K.speak(stp.put);
  }
  // 환자 그림 칸과 몸 위 자리 (화면 좌표)
  function patBox() {
    var g = geom(), r = fit('clinic', g.W, g.H, BED.u, 0.6, 0.66, 0.55), seat = P(r, BED.u, BED.v);
    var s = Math.min(0.36 * r.h, g.H * 0.5), happy = J.phase === 'heal' || J.phase === 'healed';
    var inK = J.phase === 'in' ? K.clamp(J.t / 0.8, 0, 1) : 1;
    var hop = inK < 1 ? Math.abs(Math.sin(J.t * 12)) * s * 0.06 : (happy ? Math.abs(Math.sin(K.clock() * 6)) * s * 0.08 : 0);
    var im = img(J.pat.e + (happy ? '-happy' : '-sick')), ar = ok(im) ? im.naturalWidth / im.naturalHeight : 0.85;
    var px = K.lerp(g.W + s * 0.6, seat.x, inK), w = s * ar;
    return { r: r, seat: seat, s: s, x: px - w / 2, y: seat.y - hop - s, w: w, h: s, cx: px, bottom: seat.y - hop, happy: happy };
  }
  function spotXY(b, name) { var u = SPOTS[J.pat.e][name]; return { x: b.x + u[0] * b.w, y: b.y + u[1] * b.h }; }
  function toolSize(b, k) { return b.s * (DTOOL[k].size || 0.3); }
  function nearTool(x, y) {
    var t = D.tool; if (!t) return false;
    var b = patBox(), sz = toolSize(b, t.k) * 1.3;
    return Math.abs(x - t.x) < Math.max(44, sz * 0.7) && Math.abs(y - t.y) < Math.max(44, sz * 0.7);
  }
  function docDown(x, y) {
    if (J.job !== 'doctor' || J.phase !== 'drag' || !D.tool || D.tool.fly) return false;
    var b = patBox(), sp = spotXY(b, J.pat.sick.steps[D.si].spot);
    if (Math.hypot(x - sp.x, y - sp.y) < Math.max(40, b.s * 0.13)) { flyTo(sp.x, sp.y, true); return false; }   // 그 자리를 톡 — 도구가 날아감
    if (!nearTool(x, y)) return false;
    D.tool.drag = true; D.tool.ox = D.tool.x - x; D.tool.oy = D.tool.y - y;
    if (window.SFX) SFX.tap();
    return true;
  }
  function docMove(x, y) {
    if (J.job !== 'doctor' || !D.tool || !D.tool.drag) return;
    D.tool.x = x + D.tool.ox; D.tool.y = y + D.tool.oy;
  }
  function docUp(x, y) {
    if (J.job !== 'doctor' || !D.tool || !D.tool.drag) return;
    D.tool.drag = false;
    var b = patBox(), sp = spotXY(b, J.pat.sick.steps[D.si].spot), tip = toolTip(b, D.tool);
    if (Math.hypot(tip.x - sp.x, tip.y - sp.y) < Math.max(48, b.s * 0.16) || Math.hypot(D.tool.x - sp.x, D.tool.y - sp.y) < Math.max(48, b.s * 0.16)) return flyTo(sp.x, sp.y, true);
    // 다른 곳 — 벌주지 않고 제자리를 반짝여 알려 줌, 도구는 다니 손으로
    if (Math.hypot(D.tool.x - D.tool.hx, D.tool.y - D.tool.hy) > 40) {
      D.miss += 1; D.hint = K.clock();
      K.say('여기가 아니야', 'shake');
    }
    D.tool.fly = { x0: D.tool.x, y0: D.tool.y, x1: D.tool.hx, y1: D.tool.hy, t: 0, land: false };
  }
  // 도구 그림에서 몸에 닿는 끝 — 끌 때 손가락은 도구 가운데, 닿는 것은 끝
  function toolTip(b, t) {
    var d = DTOOL[t.k], im = img('tool-' + t.k), sz = toolSize(b, t.k) * (t.at ? 1 : 1.3);
    if (!ok(im)) return { x: t.x, y: t.y };
    var k = sz / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    var o = tipOff(d, w, h);
    return { x: t.x + o.x, y: t.y + o.y };
  }
  // 그림 가운데에서 끝까지 (기울인 것 포함)
  function tipOff(d, w, h) {
    var u = d.flip ? 1 - d.tip[0] : d.tip[0], ox = (u - 0.5) * w, oy = (d.tip[1] - 0.5) * h, a = d.rot || 0;
    return { x: ox * Math.cos(a) - oy * Math.sin(a), y: ox * Math.sin(a) + oy * Math.cos(a) };
  }
  function flyTo(x, y, land) {
    var t = D.tool, b = patBox(), d = DTOOL[t.k], im = img('tool-' + t.k), sz = toolSize(b, t.k);
    var cx = x, cy = y;
    if (ok(im)) {                 // 끝이 그 자리에 오도록 그림 가운데를 옮김
      var k = sz / Math.max(im.naturalWidth, im.naturalHeight), o = tipOff(d, im.naturalWidth * k, im.naturalHeight * k);
      cx = x - o.x; cy = y - o.y;
    }
    t.fly = { x0: t.x, y0: t.y, x1: cx, y1: cy, t: 0, land: land };
  }
  function stepDoctor(dt) {
    var t = D.tool;
    if (t && t.fly) {
      t.fly.t = Math.min(1, t.fly.t + dt / 0.35);
      var e = 1 - Math.pow(1 - t.fly.t, 3);
      t.x = K.lerp(t.fly.x0, t.fly.x1, e); t.y = K.lerp(t.fly.y0, t.fly.y1, e);
      if (t.fly.t >= 1) { var land = t.fly.land; t.fly = null; if (land) applyTool(); }
    }
  }
  // 도구가 자리에 닿음 — 진찰이면 결과를 보여 주고, 치료면 그 걸음을 마침
  function applyTool() {
    var stp = J.pat.sick.steps[D.si], seq = D.seq;
    D.tool.at = true; J.phase = 'show'; D.show = stp.show || null; D.showT = K.clock();
    var wait = 300;
    if (stp.show === 'sound') { heartbeat(3); setTimeout(function () { if (seq === D.seq) wheeze(2); }, 2500); wait = 1400; }
    else if (stp.show === 'temp') wait = 1700;
    else if (stp.show === 'zoom' || stp.show === 'clean') wait = 800;
    if (window.SFX && !stp.show) SFX.pop();
    K.label(stp.found);
    setTimeout(function () {
      if (seq !== D.seq) return;
      K.speak(stp.found, function () { if (seq === D.seq) stepDone(); });
    }, wait);
  }
  function stepDone() {
    if (J.phase !== 'show') return;
    var stp = J.pat.sick.steps[D.si];
    D.done.push({ tool: D.tool.k, spot: stp.spot, stay: stp.tool === 'patch' || stp.tool === 'bandage' });
    D.tool = null; D.show = null;
    D.si += 1;
    if (D.si < J.pat.sick.steps.length) { J.phase = 'next'; return askTool(); }
    heal();
  }
  function heal() {
    J.phase = 'heal'; D.healT = K.clock();
    if (J.firstTry) { K.state.stars += 1; UI.confettiAt(K.el.stage); }
    if (window.SFX) SFX.correct();
    K.score('⭐ ' + K.state.stars);
    K.say('다 나았어! 칭찬 스티커!', 'cheer');
    K.label('다 나았어요!');
    var seq = D.seq;
    K.speak('다 나았어요! 칭찬 스티커를 붙여 줘요.', function () {
      if (seq !== D.seq) return;
      K.ctrl([{ text: J.pIdx + 1 >= PATS ? '진료 끝' : '다음 친구', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); nextPatient(); } }]);
    });
  }
  // 다 고친 뒤 — 나은 친구들이 줄지어 인사
  function startParade() {
    J.phase = 'parade'; D.parade = true; J.t = 0; J.pat = null;
    K.ctrl([]);
    K.say('모두 다 나았어!', 'cheer');
    K.label('고마워요, 다니 선생님!');
    var seq = D.seq;
    K.speak('고마워요, 다니 선생님!', function () {
      setTimeout(function () {
        if (seq !== D.seq) return;
        K.finish(K.state.stars, PATS, '친구 ' + PATS + '명 중에 ' + K.state.stars + '명을 한 번에 도와줬어요!', 'daniland.best.job.doctor');
      }, 1500);
    });
  }

  // 진찰실 그림(job/clinic.webp)의 침대 — 환자가 앉는 자리(가운데 u · 시트 윗면 v)
  var BED = { u: 0.70, v: 0.635 };
  function drawTool(t, b) {
    var im = img('tool-' + t.k); if (!ok(im)) return;
    var sz = toolSize(b, t.k) * (t.at ? 1 : 1.3), k = sz / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    var bob = !t.at && !t.drag && !t.fly ? Math.sin(K.clock() * 4) * 4 : 0;
    ctx.save(); ctx.translate(t.x, t.y + bob);
    if (DTOOL[t.k].rot) ctx.rotate(DTOOL[t.k].rot);
    if (DTOOL[t.k].flip) ctx.scale(-1, 1);
    if (t.drag) { ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6; }
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function drawGlow(x, y, r, col, a) {
    var gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, K.TWO_PI); ctx.fill();
  }
  function drawSickSigns(b, c) {
    var id = J.pat.sick.id, s = b.s;
    if (id === 'fever' && D.show !== 'temp') {  // 머리 위로 피어오르는 열 김
      ctx.strokeStyle = 'rgba(255,120,60,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (var i = 0; i < 3; i++) {
        var ph = (c * 0.8 + i / 3) % 1, hx = b.cx + (i - 1) * s * 0.18, hy = b.y - ph * s * 0.25;
        ctx.globalAlpha = 1 - ph; ctx.beginPath();
        for (var q = 0; q <= 10; q++) { var yy = hy - q * 3; ctx[q ? 'lineTo' : 'moveTo'](hx + Math.sin(q * 0.9 + c * 5) * 5, yy); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (id === 'cough' && J.pat.sick.steps.length > D.done.length) {   // 콜록 — 입에서 나오는 작은 김
      var m = spotXY(b, 'mouth'), ph2 = (c * 0.9) % 1;
      ctx.strokeStyle = 'rgba(150,170,190,' + (0.8 * (1 - ph2)) + ')'; ctx.lineWidth = 2.5;
      for (var j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(m.x - s * (0.08 + ph2 * 0.25), m.y + (j - 1) * s * 0.05, s * (0.03 + ph2 * 0.03), 0, K.TWO_PI); ctx.stroke(); }
    } else if (id === 'ear' && D.done.length < 2) {
      var e = spotXY(b, 'ear'); drawGlow(e.x, e.y, s * 0.12, 'rgba(255,60,60,A)', 0.35 + 0.2 * Math.sin(c * 5));
    }
    if (id === 'scrape') {                      // 까진 무릎 — 닦으면 연해지고, 반창고면 덮임
      var kn = spotXY(b, 'knee'), cleaned = D.done.length >= 1 || (D.show === 'clean');
      ctx.strokeStyle = cleaned ? 'rgba(200,110,90,0.6)' : 'rgba(220,40,40,0.9)'; ctx.lineWidth = Math.max(2, s * 0.012); ctx.lineCap = 'round';
      for (var k2 = 0; k2 < 3; k2++) { ctx.beginPath(); ctx.moveTo(kn.x - s * 0.04, kn.y - s * 0.03 + k2 * s * 0.025); ctx.lineTo(kn.x + s * 0.04, kn.y - s * 0.045 + k2 * s * 0.025); ctx.stroke(); }
    }
  }
  function drawShow(b, c) {
    var stp = J.pat.sick.steps[D.si], s = b.s, k = K.clamp((c - D.showT) / 1.4, 0, 1);
    if (D.show === 'temp') {                    // 체온계 숫자 — 환자 왼쪽(다니 쪽) 옆
      var v = (36 + (stp.temp - 36) * k).toFixed(1), hot = stp.temp >= 37.5 && k >= 1;
      var bw = Math.max(96, s * 0.42), bh = Math.max(40, s * 0.16), tx = b.cx, ty = Math.max(bh / 2 + 6, b.y - bh * 0.2);   // 머리 위 — 옆에 두면 다니에 가림
      ctx.fillStyle = '#fff'; ctx.strokeStyle = hot ? '#ff6b6b' : '#5cb85c'; ctx.lineWidth = 3;
      K.rr(tx - bw / 2, ty - bh / 2, bw, bh, bh * 0.3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hot ? '#e03131' : '#2b8a3e'; ctx.font = 'bold ' + Math.round(bh * 0.6) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(v + '도', tx, ty + 1);
    } else if (D.show === 'sound') {            // 쿵쿵 · 쌕쌕
      var ch = spotXY(b, 'chest'), beat = (c - D.showT) % 0.8;
      if (c - D.showT < 2.4) { var p = beat < 0.1 || (beat > 0.24 && beat < 0.34); drawGlow(ch.x, ch.y, s * (p ? 0.16 : 0.1), 'rgba(255,80,110,A)', 0.5); K.tag('쿵쿵', b.x - s * 0.12, ch.y - s * 0.25, { size: Math.round(Math.max(16, s * 0.08)) }); }
      else K.tag('쌕쌕', b.x - s * 0.12, ch.y - s * 0.25, { size: Math.round(Math.max(16, s * 0.08)) });
    } else if (D.show === 'zoom') {             // 돋보기 동그라미 — 귀 속이 빨갛게
      var e = spotXY(b, 'ear'), R = Math.max(48, s * 0.22), zx = b.x - R * 1.5, zy = b.y + R * 0.9, z = 3 * k + 1, im = img(J.pat.e + '-sick');
      ctx.strokeStyle = 'rgba(120,100,80,0.6)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(zx, zy); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.beginPath(); ctx.arc(zx, zy, R, 0, K.TWO_PI); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
      if (ok(im)) { var sc = b.w / im.naturalWidth * z; ctx.drawImage(im, zx - (e.x - b.x) / b.w * im.naturalWidth * sc, zy - (e.y - b.y) / b.h * im.naturalHeight * sc, im.naturalWidth * sc, im.naturalHeight * sc); }
      drawGlow(zx, zy, R * 0.55 * k, 'rgba(230,30,30,A)', 0.6);
      ctx.restore();
      ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(zx, zy, R, 0, K.TWO_PI); ctx.stroke();
    } else if (D.show === 'clean') {
      var kn = spotXY(b, 'knee'); drawGlow(kn.x, kn.y, s * 0.08, 'rgba(255,255,255,A)', 0.8 * (1 - k));
    }
    if (stp.tool === 'eardrop' && J.phase === 'show') {   // 똑똑 — 떨어지는 귀약
      var ed = spotXY(b, 'ear'), dp = ((c - D.showT) * 1.5) % 1;
      ctx.fillStyle = 'rgba(120,190,255,0.9)'; ctx.beginPath(); ctx.arc(ed.x, ed.y - s * 0.08 + dp * s * 0.08, Math.max(3, s * 0.015), 0, K.TWO_PI); ctx.fill();
    }
  }
  function drawStayed(b) {                      // 붙인 패치·반창고는 그 자리에 남음
    D.done.forEach(function (d) {
      if (!d.stay) return;
      var sp = spotXY(b, d.spot), im = img('tool-' + d.tool); if (!ok(im)) return;
      var sz = toolSize(b, d.tool), k = sz / Math.max(im.naturalWidth, im.naturalHeight);
      ctx.drawImage(im, sp.x - im.naturalWidth * k / 2, sp.y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
    });
  }
  function drawSticker(name, x, y, size) {
    var im = img(name); if (!ok(im)) return;
    var k = size / Math.max(im.naturalWidth, im.naturalHeight);
    ctx.drawImage(im, x - im.naturalWidth * k / 2, y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
  }
  function drawParade(g, r, c) {
    var list = J.patList, n = list.length, left = g.W < g.H * 0.9 ? g.W * 0.08 : g.dh * 0.55 + 20, right = g.W - 10;
    var cw = (right - left) / n, s = Math.min(cw * 1.15, g.H * 0.36), floor = g.W < g.H * 0.9 ? g.H * 0.55 : g.H * 0.86;
    list.forEach(function (p, i) {
      var inK = K.clamp((J.t - i * 0.25) / 0.6, 0, 1); if (inK <= 0) return;
      var im = img(p.e + '-happy'); if (!ok(im)) return;
      var w = s * im.naturalWidth / im.naturalHeight, x = K.lerp(g.W + w, left + cw * (i + 0.5), inK);
      var hop = Math.abs(Math.sin(c * 5 + i * 0.9)) * s * 0.07;
      ctx.drawImage(im, x - w / 2, floor - hop - s, w, s);
      var ch = SPOTS[p.e].chest;
      drawSticker(p.sticker, x - w / 2 + ch[0] * w, floor - hop - s + ch[1] * s, s * 0.2);
    });
    if (J.t > 0.6 + n * 0.25) Dani.bubble(ctx, left + (right - left) / 2, floor - s - 20, '고마워요, 다니 선생님!', -1, 1, g.W);
  }
  function drawDoctor() {
    var g = geom(), W = g.W, H = g.H, c = K.clock();
    var r = fit('clinic', W, H, BED.u, 0.6, 0.66, 0.55);
    drawBg(r);
    if (J.phase === 'parade') { drawParade(g, r, c); K.dani(g.dx, g.foot, g.dh, 1, { costume: 'doctor' }); return; }
    if (J.pat) {
      var b = patBox(), name = J.pat.e + (b.happy ? '-happy' : '-sick');
      put(name, b.cx, b.bottom, b.w);
      if (!b.happy) drawSickSigns(b, c);
      drawStayed(b);
      if (D.hint && c - D.hint < 3 && J.phase === 'drag') {   // 놓친 뒤 — 제자리가 반짝
        var sp = spotXY(b, J.pat.sick.steps[D.si].spot), pr = (c - D.hint) % 0.8 / 0.8;
        ctx.strokeStyle = 'rgba(255,200,40,' + (1 - pr) + ')'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, b.s * (0.06 + pr * 0.1), 0, K.TWO_PI); ctx.stroke();
        drawGlow(sp.x, sp.y, b.s * 0.1, 'rgba(255,230,80,A)', 0.5);
      }
      if (b.happy) {                            // 칭찬 스티커가 다니 손에서 가슴으로
        var hp = Dani.hand(g.dx, g.foot, g.dh, 'r', false, 'doctor'), ch = spotXY(b, 'chest'), sk = K.clamp((c - D.healT) / 0.6, 0, 1), e2 = 1 - Math.pow(1 - sk, 3);
        drawSticker(J.pat.sticker, K.lerp(hp.x, ch.x, e2), K.lerp(hp.y, ch.y, e2) - Math.sin(sk * Math.PI) * 40, b.s * (0.3 - 0.1 * e2));
      }
      if (J.phase === 'in' && J.t >= 0.8 || J.phase === 'pick' && D.si === 0) Dani.bubble(ctx, b.cx - b.s * 0.3, b.y - 10, J.pat.sick.say, -1, 1, W);
    }
    K.dani(g.dx, g.foot, g.dh, 1, { costume: 'doctor' });
    if (J.pat && J.phase === 'show') drawShow(patBox(), c);   // 진찰 결과는 다니보다 위에
    if (J.pat && D.tool) drawTool(D.tool, patBox());
  }

  /* ===== 🍳 요리사 ===== */
  function startChef() {
    J.recList = UI.shuffle(RECIPES.slice()); J.rIdx = -1;
    K.score('⭐ 0');
    K.say('어서 오세요!', 'jump');
    nextDish();
  }
  function nextDish() {
    J.rIdx += 1;
    K.bar(J.rIdx / J.recList.length);
    if (J.rIdx >= J.recList.length) return K.finish(K.state.stars, J.recList.length, '음식 ' + J.recList.length + '가지 중에 ' + K.state.stars + '가지를 한 번에 만들었어요!', 'daniland.best.job.chef');
    J.rec = J.recList[J.rIdx]; J.stack = []; J.phase = 'cook'; J.t = 0; J.firstTry = true;
    var opts = J.rec.steps.slice().concat(UI.shuffle(WRONG_FOOD.slice()).slice(0, 2));
    var bs = K.ctrl(UI.shuffle(opts).map(function (t) { return { text: t, big: true, cls: 'food', fn: function (b) { addFood(t, b); } }; }));
    Array.prototype.forEach.call(bs, function (b) {   // 그림 글자와 낱말을 따로 — 폰에서는 위아래로 놓아 단추를 작게(주방을 덮었음)
      var t = b.textContent, i = t.indexOf(' '), e = i > 0 && /[^\uAC00-\uD7A3]/.test(t.charAt(0)) ? t.slice(0, i) : '';
      b.textContent = '';
      if (e) { var se = document.createElement('span'); se.className = 'fe'; se.textContent = e; b.appendChild(se); }
      var sw = document.createElement('span'); sw.className = 'fw'; sw.textContent = e ? t.slice(i + 1) : t; b.appendChild(sw);
    });
    var t = J.rec.name + ' 주세요! 순서 쪽지를 보고 차례대로 눌러요.';
    K.label('🧾 ' + J.rec.e + ' ' + J.rec.name + ' — 차례: ' + J.rec.steps.map(function (s) { return s.split(' ').slice(-1)[0]; }).join(' → '));
    K.speak(t);
  }
  function addFood(t, btn) {
    if (J.phase !== 'cook') return;
    var need = J.rec.steps[J.stack.length];
    if (t !== need) {
      J.firstTry = false;
      if (window.SFX) SFX.wrong();
      K.say(J.rec.steps.indexOf(t) < 0 ? '그건 안 들어가!' : '순서가 달라!', 'shake');
      return;
    }
    btn.disabled = true;
    J.stack.push(t); J.t = 0;
    if (window.SFX) SFX.pop();
    if (J.stack.length === J.rec.steps.length) {
      J.phase = 'done';
      if (J.firstTry) { K.state.stars += 1; UI.confettiAt(K.el.stage); }
      if (window.SFX) SFX.correct();
      K.score('⭐ ' + K.state.stars);
      K.say(J.rec.name + ' 완성!', 'cheer');
      var s = '맛있는 ' + J.rec.name + ' 완성! 손님이 좋아해요.';
      K.label('😋 ' + s);
      K.speak(s, function () { K.ctrl([{ text: J.rIdx + 1 >= J.recList.length ? '가게 닫기 ▶' : '다음 손님 ▶', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); nextDish(); } }]); });
    } else K.say('좋아, 다음!', 'jump');
  }
  // 주방 그림(job/kitchen.webp)의 도마(가운데 · 너비)와 손님 창구(유리 안쪽)
  var BOARD = { u: 0.565, v: 0.67, w: 0.37 }, ORDER_WIN = { u0: 0.853, u1: 0.975, v0: 0.205, v1: 0.497 };
  // 도마 위 그림 — 재료를 n 개 얹은 모습 (job/<음식>-<단계>.webp). 김밥은 다 말면 잠깐 한 줄로 보였다가 썬 접시로
  function dishImg(rec, n, done, t) {
    if (!n) return null;
    if (rec.id === 'gimbap') return done ? (t < 0.9 ? 'gimbap-6' : 'gimbap-7') : 'gimbap-' + Math.min(n, 6);
    return rec.id + '-' + Math.min(n, 5);
  }
  // 순서 쪽지 — 재료 그림을 차례대로(낱말 그림 art/study, 없는 것은 도마 위 단계 그림), 넣은 것은 체크 · 다음 것은 반짝
  var STEP_PIC = {
    '김': 'job/gimbap-1', '🍚 밥': 'art/study/rice', '🥕 당근': 'art/study/carrot', '🥚 달걀': 'art/study/egg', '🥒 오이': 'art/study/cucumber', '🌀 돌돌 말기': 'job/gimbap-6',
    '🍞 빵': 'art/study/bread', '🥬 상추': 'job/sandwich-2', '🍅 토마토': 'art/study/tomato', '🧀 치즈': 'art/study/cheese', '🍞 빵 덮기': 'job/sandwich-5',
    '⚪ 반죽': 'job/pizza-1', '🍅 토마토소스': 'job/pizza-2', '🍄 버섯': 'art/study/mushroom', '🔥 오븐에 굽기': 'job/pizza-5'
  };
  var PIC = {};
  function pic(path) { if (!PIC[path]) { var im = new Image(); im.src = path + '.webp'; PIC[path] = im; } return PIC[path]; }
  Object.keys(STEP_PIC).forEach(function (k) { pic(STEP_PIC[k]); });
  function drawNote(W, H, c) {
    var steps = J.rec.steps, n = steps.length, cell = K.clamp((W - 44) / n, 40, 66), gap = cell * 0.12;
    var nw = n * cell + 24, nh = cell + 22, x = W / 2 - nw / 2, y = 10;
    ctx.save(); ctx.translate(W / 2, y + nh / 2); ctx.rotate(-0.012); ctx.translate(-W / 2, -(y + nh / 2));
    ctx.fillStyle = 'rgba(80,50,20,0.18)'; K.rr(x + 3, y + 4, nw, nh, 10); ctx.fill();
    ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = '#e3d3b8'; ctx.lineWidth = 2; K.rr(x, y, nw, nh, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,200,120,0.75)'; ctx.fillRect(W / 2 - 22, y - 6, 44, 14);   // 붙인 테이프
    steps.forEach(function (t, i) {
      var cx = x + 12 + cell * (i + 0.5), cy = y + 11 + cell / 2, sz = cell - gap * 2, im = pic(STEP_PIC[t] || '');
      var did = i < J.stack.length, now = i === J.stack.length && J.phase === 'cook';
      if (now) { var pr = (c % 1); ctx.fillStyle = 'rgba(255,214,80,' + (0.35 + 0.25 * Math.sin(c * 6)) + ')'; ctx.beginPath(); ctx.arc(cx, cy, sz * 0.58 + pr * 2, 0, K.TWO_PI); ctx.fill(); }
      if (ok(im)) {
        var k = sz / Math.max(im.naturalWidth, im.naturalHeight), b = now ? 1 + 0.06 * Math.sin(c * 6) : 1;
        if (did) ctx.globalAlpha = 0.45;
        ctx.drawImage(im, cx - im.naturalWidth * k * b / 2, cy - im.naturalHeight * k * b / 2, im.naturalWidth * k * b, im.naturalHeight * k * b);
        ctx.globalAlpha = 1;
      }
      if (did) {                                   // 넣은 것 — 초록 체크
        var r = sz * 0.22, kx = cx + sz * 0.28, ky = cy + sz * 0.26;
        ctx.fillStyle = '#4caf50'; ctx.beginPath(); ctx.arc(kx, ky, r, 0, K.TWO_PI); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, r * 0.3); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(kx - r * 0.45, ky); ctx.lineTo(kx - r * 0.1, ky + r * 0.38); ctx.lineTo(kx + r * 0.5, ky - r * 0.35); ctx.stroke();
      }
      if (i < n - 1) {                             // 차례 화살표
        var ax = x + 12 + cell * (i + 1), ah = Math.max(4, cell * 0.08);
        ctx.fillStyle = '#c9a77c'; ctx.beginPath(); ctx.moveTo(ax - ah * 0.6, cy - ah); ctx.lineTo(ax + ah * 0.7, cy); ctx.lineTo(ax - ah * 0.6, cy + ah); ctx.closePath(); ctx.fill();
      }
    });
    ctx.restore();
  }
  function drawChef() {
    var g = geom(), W = g.W, H = g.H, c = K.clock();
    var r = fit('kitchen', W, H, BOARD.u, 0.6, 0.55, 0.55);
    drawBg(r);
    if (!J.rec) return;
    // 손님 — 창구가 화면 안이면 창 너머로 얼굴과 어깨가, 아니면(폰) 오른쪽 앞에 섬
    var w0 = P(r, ORDER_WIN.u0, ORDER_WIN.v0), w1 = P(r, ORDER_WIN.u1, ORDER_WIN.v1), kid = J.rec.by.indexOf('kid') === 0;
    var flip = J.rec.by === 'mom';   // 엄마 그림만 오른쪽을 봄 — 다니 쪽(왼쪽)으로 돌려 세움
    var bx, by;
    if (w0.x >= 0 && w1.x <= W + 2) {
      var cx = (w0.x + w1.x) / 2, foot = P(r, 0, 0.98).y, head = P(r, 0, kid ? 0.29 : 0.24).y;
      ctx.save(); ctx.beginPath(); ctx.rect(w0.x, w0.y, w1.x - w0.x, w1.y - w0.y); ctx.clip();
      K.person(J.rec.by, cx, foot + Math.abs(Math.sin(c * 2)) * 3, foot - head, { flip: flip });
      ctx.restore();
      bx = w0.x - 6; by = head + (w1.y - head) * 0.25;
    } else {
      var hh = g.dh * (kid ? 0.82 : 1.05);
      K.person(J.rec.by, W - hh * 0.2, H - 8, hh, { flip: flip });
      bx = W - hh * 0.4; by = H - 8 - hh - 18;
    }
    if (J.phase === 'cook') Dani.bubble(ctx, bx, by, J.rec.name + ' 주세요!', -1, 1, W);
    // 도마 위
    var bc = P(r, BOARD.u, BOARD.v), bw = BOARD.w * r.w, done = J.phase === 'done';
    var cv = K.el.ctrl;   // 세로 화면(폰)은 재료 단추 두 줄이 도마를 덮어서 음식을 단추 줄 위로 올림
    if (W < H * 0.9 && cv && cv.offsetHeight) bc.y = Math.min(bc.y, H - cv.offsetHeight - 4 - bw * 0.12);   // put 의 y 는 그림 아래 끝
    var nm = dishImg(J.rec, J.stack.length, done, J.t);
    if (nm) {
      var pop = J.t < 0.25 ? 1 + 0.15 * (1 - J.t / 0.25) : 1, bob = done ? Math.abs(Math.sin(c * 4)) * 8 : 0;
      var iw = bw * (J.rec.id === 'gimbap' && !done ? 0.44 : 0.42) * pop;
      put(nm, bc.x, bc.y + bw * 0.12 - bob, iw);
      if (done) for (var h = 0; h < 3; h++) { var ph = (c * 0.6 + h / 3) % 1; K.emoji('✨', bc.x + (h - 1) * bw * 0.25, bc.y - bw * 0.3 - ph * 30, 22); }
    }
    K.dani(g.dx, g.foot, g.dh, 1, { wear: 'chef', hold: { e: '🥄', hand: 'r', size: 160, rot: -0.4 } });
    drawNote(W, H, c);
  }

  /* ===== 👮 경찰관 ===== */
  var ROUNDS_P = 5;
  function startPolice() { J.kIdx = -1; K.score('⭐ 0'); K.say('도와줄게!', 'jump'); nextLost(); }
  function nextLost() {
    J.kIdx += 1;
    K.bar(J.kIdx / ROUNDS_P);
    if (J.kIdx >= ROUNDS_P) return K.finish(K.state.stars, ROUNDS_P, ROUNDS_P + '명 중에 ' + K.state.stars + '명을 한 번에 찾아 줬어요!', 'daniland.best.job.police');
    J.phase = 'find'; J.t = 0; J.firstTry = true; J.found = null;
    // 설명에 쓸 것: 앞의 두 판은 한 가지, 뒤로 갈수록 두 가지 (두 가지가 다 맞는 아이는 한 명뿐)
    var two = J.kIdx >= 2;
    var kids = [];
    for (var i = 0; i < 8; i++) kids.push({ face: FACES[i % 3], hat: HATS[Math.floor(Math.random() * 4)], hold: HOLDS[Math.floor(Math.random() * 4)], ph: Math.random() * 6 });
    var t = kids[Math.floor(Math.random() * 8)];
    if (t.hat.k === 'none') t.hat = HATS[0];
    function match(k) { return k.hat === t.hat && (!two || k.hold === t.hold); }
    kids.forEach(function (k) { if (k !== t) while (match(k)) { k.hat = HATS[Math.floor(Math.random() * 4)]; k.hold = HOLDS[Math.floor(Math.random() * 4)]; } });
    J.kids = UI.shuffle(kids); J.target = t;
    var desc = two ? t.hat.n + ' 모자를 쓰고 ' + K.josa(t.hold.n, '을', '를') + ' 든 아이' : t.hat.n + ' 모자를 쓴 아이';
    J.desc = desc;
    var s = '엄마가 아이를 잃어버렸대요. ' + desc + '예요. 찾아서 눌러 줘요!';
    K.label('👩 "' + desc + '를 찾아요!" (' + (J.kIdx + 1) + '/' + ROUNDS_P + ')');
    K.speak(s);
  }
  // 세로(폰)는 아이들이 위에 가로로 다 차고 다니가 아래에 작게 섭니다
  function policeGeom() {
    var g = geom(), tall = g.W < g.H * 0.9;
    if (tall) { g.dh = K.clamp(g.H * 0.36, 90, 200); g.dx = g.dh * 0.3 + 8; }
    g.kx0 = tall ? 10 : g.left + 10;
    g.kbot = tall ? g.H - g.dh - 10 : g.H - 10;
    return g;
  }
  function kidPos(i) {
    var g = policeGeom(), W = g.W;
    var x0 = g.kx0, cols = 4, cw = (W - x0 - 10) / cols, rh = (g.kbot - 50) / 2;
    var c = K.clock(), k = J.kids[i];
    return { x: x0 + (i % cols + 0.5) * cw + Math.sin(c * 0.6 + k.ph) * cw * 0.12, y: 50 + (Math.floor(i / cols) + 0.85) * rh, s: Math.min(cw * 0.9, rh * 0.85) };
  }
  function tapPolice(x, y) {
    if (J.phase !== 'find') return;
    for (var i = 0; i < J.kids.length; i++) {
      var p = kidPos(i);
      if (Math.abs(x - p.x) > p.s * 0.35 || y > p.y + 4 || y < p.y - p.s) continue;
      var k = J.kids[i];
      if (k !== J.target) { J.firstTry = false; if (window.SFX) SFX.wrong(); K.say('이 아이가 아니야', 'shake'); return; }
      J.phase = 'found'; J.t = 0; J.found = i;
      if (J.firstTry) { K.state.stars += 1; UI.confettiAt(K.el.stage); }
      if (window.SFX) SFX.correct();
      K.score('⭐ ' + K.state.stars);
      K.say('찾았다!', 'cheer');
      var s = '찾았어요! 엄마를 만났어요. 경찰관은 길 잃은 사람을 도와줘요. 위험할 땐 112!';
      K.label('✅ ' + s);
      K.speak(s, function () { K.ctrl([{ text: J.kIdx + 1 >= ROUNDS_P ? '순찰 끝 ▶' : '다음 아이 ▶', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); nextLost(); } }]); });
      return;
    }
  }
  // 아이 그림 + 손에 든 것 (아이 그림의 손은 발끝에서 키의 42% 위, 몸 가운데서 키의 24% 오른쪽)
  function drawKid(k, x, y, s, walk) {
    var h = s * 0.92;
    K.person('kid-' + k.face + '-' + k.hat.k + '.webp', x, y, h, { walk: walk });
    var hx = x + h * 0.24, hy = y - h * 0.42, hn = 'hold-' + k.hold.k, im = img(hn);
    if (!ok(im)) return;
    if (k.hold.k === 'balloon') put(hn, hx, hy + h * 0.02, h * 0.2);          // 풍선은 줄 끝이 손에
    else { var w = h * 0.2; put(hn, hx, hy + w * im.naturalHeight / im.naturalWidth * 0.55, w); }
  }
  function drawPolice() {
    var g = policeGeom(), W = g.W, H = g.H, c = K.clock();
    drawBg(fit('park', W, H, 0.62, 0.5, 0.6, 0.5));
    if (J.kids.length) {
      J.kids.forEach(function (k, i) {
        var p = kidPos(i);
        if (J.phase === 'found' && i === J.found) return;
        drawKid(k, p.x, p.y, p.s);
      });
      if (J.phase === 'found') {
        var f = kidPos(J.found), tk = K.clamp(J.t / 1, 0, 1);
        var mx = g.dx + g.dh * 0.35;
        K.person('mom', mx + g.dh * 0.75, g.foot, g.dh * 1.25, { flip: true });   // 엄마 그림은 오른쪽을 봐서 뒤집어 아이 쪽으로
        drawKid(J.target, K.lerp(f.x, mx + g.dh * 0.3, tk), K.lerp(f.y, g.foot, tk), K.lerp(f.s, g.dh, tk), tk < 1 ? c : 0);
        if (tk >= 1) K.emoji('💖', mx + g.dh * 0.5, g.foot - g.dh * 1.1 - Math.abs(Math.sin(c * 4)) * 10, 30);
      }
    }
    K.dani(g.dx, g.foot, g.dh, 1, { wear: 'police', hold: { e: '🔦', hand: 'r', size: 150, rot: -0.5 } });
  }

  /* ===== 흐름 ===== */
  function step(dt) {
    J.t += dt;
    if (J.job === 'fire') stepFire(dt);
    else if (J.job === 'doctor') stepDoctor(dt);
  }
  function tap(x, y) {
    if (J.job === 'fire') tapFire(x, y);
    else if (J.job === 'police') tapPolice(x, y);
  }
  function draw() {
    var W = K.W(), H = K.H();
    if (!J.job) { ctx.fillStyle = '#eef6ff'; ctx.fillRect(0, 0, W, H); return; }
    if (J.job === 'fire') drawFire();
    else if (J.job === 'doctor') drawDoctor();
    else if (J.job === 'chef') drawChef();
    else drawPolice();
  }
})();
