/* =========================================================================
 * 다니랜드 - 다니의 직업 체험 (job.html) — 사회
 *
 * 2026-12-08 사용자가 고른 사회 카드 넷 중 하나. 다니(js/dani.js)가 그 일의 옷을 입고 직접 일을 해 봅니다.
 * 소방관·경찰관·요리사 옷(`wear`)과 의사 가운(`costume: 'doctor'`)은 dani.js 가 양갈래 다니 그림(costume-dani-<옷>.png)으로 그립니다.
 * 뼈대는 js/playkit.js.
 * 그림은 전부 사용자가 그려 준 것(2026-12-08, WebP): 배경·불꽃·연기·소방차·동물 환자(아픈/웃는)·의사 도구·음식 단계·손에 든 것은 job/,
 * 길 잃은 아이(셋 × 모자 넷)·할아버지 손님은 people/ (엄마는 안전 대장 것을 같이 씀). 아이 옷 색은 그림마다 정해져 있어 설명은 모자·든 것만 씁니다.
 *
 * 놀이
 *   fire   : 🚒 소방관 — 건물 창문에 난 불을 눌러 물을 뿌려 끕니다(불마다 세 번). 열 개를 끄면 끝 (해냄 🏆)
 *   doctor : 🩺 의사 — 동물 환자의 아픈 곳을 듣고 알맞은 도구를 고릅니다(체온계·청진기·반창고·귀 보는 불빛·주사). 여섯 환자 ⭐
 *   chef   : 🍳 요리사 — 주문받은 김밥·샌드위치·피자를 차례대로 재료를 얹어 만듭니다. 세 그릇 ⭐ (틀린 재료나 순서면 다시)
 *   police : 👮 경찰관 — 길 잃은 아이를 설명(모자 색·든 것·옷 색)만 듣고 찾아 엄마에게 데려다줍니다. 다섯 번 ⭐
 *   quiz   : 열 문제
 * 기록: daniland.best.job.<놀이> · daniland.best.job(카드의 ⭐ = 퀴즈)
 * ========================================================================= */

(function () {
  var PATIENTS = ['dog', 'cat', 'rabbit', 'bear', 'panda', 'pig', 'fox', 'koala'];   // 그림 job/<이름>-sick.webp · -happy.webp
  var SICK = [
    { id: 'fever', say: '열이 나요. 몸이 뜨거워요.', tool: '🌡️ 체온계', why: '체온계로 열이 얼마나 나는지 재요. 37.5도가 넘으면 열이 나는 거예요.' },
    { id: 'cough', say: '콜록콜록, 기침이 나요.', tool: '🩺 청진기', why: '청진기로 가슴 속 숨소리를 들어 봐요.' },
    { id: 'scrape', say: '넘어져서 무릎이 까졌어요.', tool: '🩹 반창고', why: '상처를 깨끗이 닦고 반창고를 붙여요.' },
    { id: 'ear', say: '귀가 아파요.', tool: '🔦 귀 보는 불빛', why: '작은 불빛으로 귀 속을 비춰 봐요.' },
    { id: 'shot', say: '예방주사 맞으러 왔어요.', tool: '💉 주사', why: '예방주사를 맞으면 병에 잘 걸리지 않아요. 따끔하지만 금방 괜찮아요.' }
  ];
  var TOOLS = ['🌡️ 체온계', '🩺 청진기', '🩹 반창고', '🔦 귀 보는 불빛', '💉 주사'];
  var TOOL_IMG = { '🌡️ 체온계': 'tool-thermo', '🩺 청진기': 'tool-stetho', '🩹 반창고': 'tool-bandage', '🔦 귀 보는 불빛': 'tool-ear', '💉 주사': 'tool-shot' };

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
    start: start, step: step, draw: draw, tap: tap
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

  /* ===== 🩺 의사 ===== */
  var PATS = 6;
  function startDoctor() {
    var animals = UI.shuffle(PATIENTS.slice());
    J.patList = [];
    for (var i = 0; i < PATS; i++) J.patList.push({ e: animals[i], sick: SICK[i % SICK.length] });
    J.patList = UI.shuffle(J.patList);
    J.pIdx = -1;
    K.score('⭐ 0');
    K.say('어디가 아파서 왔어요?', 'jump');
    nextPatient();
  }
  function nextPatient() {
    J.pIdx += 1;
    K.bar(J.pIdx / PATS);
    if (J.pIdx >= PATS) return K.finish(K.state.stars, PATS, '친구 ' + PATS + '명 중에 ' + K.state.stars + '명을 한 번에 도와줬어요!', 'daniland.best.job.doctor');
    J.pat = J.patList[J.pIdx]; J.phase = 'in'; J.t = 0; J.firstTry = true;
    var right = J.pat.sick.tool;
    var opts = [right].concat(UI.shuffle(TOOLS.filter(function (t) { return t !== right; })).slice(0, 2));
    K.ctrl(UI.shuffle(opts).map(function (t) { return { text: t, big: true, fn: function (b) { useTool(t === right, b); } }; }));
    K.label('🩺 ' + J.pat.sick.say + ' — 무엇으로 도와줄까요?');
    K.speak(J.pat.sick.say + ' 어떤 도구로 도와줄까요?');
  }
  function useTool(ok, btn) {
    if (J.phase !== 'in') return;
    if (window.TTS) TTS.cancel();
    if (!ok) { J.firstTry = false; btn.disabled = true; if (window.SFX) SFX.wrong(); K.say('이건 아니야', 'shake'); return; }
    Array.prototype.forEach.call(K.el.ctrl.children, function (b) { b.disabled = true; });
    btn.classList.add('picked');
    J.phase = 'heal'; J.t = 0;
    if (J.firstTry) { K.state.stars += 1; UI.confettiAt(K.el.stage); }
    if (window.SFX) SFX.correct();
    K.score('⭐ ' + K.state.stars);
    K.say('다 나았어!', 'cheer');
    K.label('✅ ' + J.pat.sick.why);
    K.speak(J.pat.sick.why, function () { K.ctrl([{ text: J.pIdx + 1 >= PATS ? '진료 끝 ▶' : '다음 환자 ▶', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); nextPatient(); } }]); });
  }
  // 진찰실 그림(job/clinic.webp)의 침대 — 환자가 앉는 자리(가운데 u · 시트 윗면 v)
  var BED = { u: 0.70, v: 0.635 };
  function drawDoctor() {
    var g = geom(), W = g.W, H = g.H, c = K.clock();
    var r = fit('clinic', W, H, BED.u, 0.6, 0.66, 0.55);
    drawBg(r);
    if (J.pat) {
      var seat = P(r, BED.u, BED.v), happy = J.phase === 'heal';
      var inK = J.phase === 'in' ? K.clamp(J.t / 0.8, 0, 1) : 1;
      var s = Math.min(0.36 * r.h, H * 0.5);                       // 앉은 키
      var px = K.lerp(W + s * 0.6, seat.x, inK);
      var hop = inK < 1 ? Math.abs(Math.sin(J.t * 12)) * s * 0.06 : (happy ? Math.abs(Math.sin(c * 6)) * s * 0.08 : 0);
      var im = img(J.pat.e + (happy ? '-happy' : '-sick'));
      if (ok(im)) put(J.pat.e + (happy ? '-happy' : '-sick'), px, seat.y - hop, s * im.naturalWidth / im.naturalHeight);
      var py = seat.y - s * 0.55, sid = J.pat.sick.id;
      if (!happy) {
        if (sid === 'fever') K.emoji('🥵', px + s * 0.5, py - s * 0.35, s * 0.25);
        if (sid === 'cough') K.emoji('💨', px - s * 0.55, py + Math.sin(c * 8) * 4, s * 0.25);
        if (sid === 'scrape') K.emoji('🩸', px + s * 0.12, seat.y - s * 0.12, s * 0.16);
        if (sid === 'ear') K.emoji('👂', px + s * 0.5, py - s * 0.2, s * 0.22);
        if (sid === 'shot') K.emoji('📋', px + s * 0.5, py - s * 0.1, s * 0.22);
        if (J.phase === 'in' && inK >= 1) Dani.bubble(ctx, px - s * 0.3, seat.y - s * 1.05, J.pat.sick.say, -1, 1, W);
      } else {
        var tk = K.clamp(J.t / 0.6, 0, 1), hp = Dani.hand(g.dx, g.foot, g.dh, 'r', false, 'doctor');
        var tn = TOOL_IMG[J.pat.sick.tool], ti = img(tn), th = s * 0.4;
        if (ok(ti)) put(tn, K.lerp(hp.x, px - s * 0.15, tk), K.lerp(hp.y, py, tk) + th / 2, th * ti.naturalWidth / ti.naturalHeight);
        if (tk >= 1) for (var h = 0; h < 3; h++) { var ph = (c * 0.7 + h / 3) % 1; K.emoji('💖', px + (h - 1) * s * 0.35, seat.y - s * 1.05 - ph * 40, 18 + ph * 8); }
      }
    }
    K.dani(g.dx, g.foot, g.dh, 1, { costume: 'doctor' });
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
    K.ctrl(UI.shuffle(opts).map(function (t) { return { text: t, big: true, fn: function (b) { addFood(t, b); } }; }));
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
    var nm = dishImg(J.rec, J.stack.length, done, J.t);
    if (nm) {
      var pop = J.t < 0.25 ? 1 + 0.15 * (1 - J.t / 0.25) : 1, bob = done ? Math.abs(Math.sin(c * 4)) * 8 : 0;
      var iw = bw * (J.rec.id === 'gimbap' && !done ? 0.44 : 0.42) * pop;
      put(nm, bc.x, bc.y + bw * 0.12 - bob, iw);
      if (done) for (var h = 0; h < 3; h++) { var ph = (c * 0.6 + h / 3) % 1; K.emoji('✨', bc.x + (h - 1) * bw * 0.25, bc.y - bw * 0.3 - ph * 30, 22); }
    }
    K.dani(g.dx, g.foot, g.dh, 1, { wear: 'chef', hold: { e: '🥄', hand: 'r', size: 160, rot: -0.4 } });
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
