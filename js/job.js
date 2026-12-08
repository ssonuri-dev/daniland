/* =========================================================================
 * 다니랜드 - 다니의 직업 체험 (job.html) — 사회
 *
 * 2026-12-08 사용자가 고른 사회 카드 넷 중 하나. 다니(js/dani.js)가 그 일의 옷을 입고 직접 일을 해 봅니다.
 * 소방관·경찰관·요리사 옷(`wear`)과 의사 가운(`costume: 'doctor'`)은 dani.js 가 양갈래 다니 그림(costume-dani-<옷>.png)으로 그립니다.
 * 뼈대는 js/playkit.js.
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
  var PATIENTS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🐷', '🦊', '🐨'];
  var SICK = [
    { id: 'fever', say: '열이 나요. 몸이 뜨거워요.', tool: '🌡️ 체온계', why: '체온계로 열이 얼마나 나는지 재요. 37.5도가 넘으면 열이 나는 거예요.' },
    { id: 'cough', say: '콜록콜록, 기침이 나요.', tool: '🩺 청진기', why: '청진기로 가슴 속 숨소리를 들어 봐요.' },
    { id: 'scrape', say: '넘어져서 무릎이 까졌어요.', tool: '🩹 반창고', why: '상처를 깨끗이 닦고 반창고를 붙여요.' },
    { id: 'ear', say: '귀가 아파요.', tool: '🔦 귀 보는 불빛', why: '작은 불빛으로 귀 속을 비춰 봐요.' },
    { id: 'shot', say: '예방주사 맞으러 왔어요.', tool: '💉 주사', why: '예방주사를 맞으면 병에 잘 걸리지 않아요. 따끔하지만 금방 괜찮아요.' }
  ];
  var TOOLS = ['🌡️ 체온계', '🩺 청진기', '🩹 반창고', '🔦 귀 보는 불빛', '💉 주사'];

  var RECIPES = [
    { id: 'gimbap', name: '김밥', e: '🥢', by: '👦', steps: ['김', '🍚 밥', '🥕 당근', '🥚 달걀', '🥒 오이', '🌀 돌돌 말기'] },
    { id: 'sandwich', name: '샌드위치', e: '🥪', by: '👩', steps: ['🍞 빵', '🥬 상추', '🍅 토마토', '🧀 치즈', '🍞 빵 덮기'] },
    { id: 'pizza', name: '피자', e: '🍕', by: '👴', steps: ['⚪ 반죽', '🍅 토마토소스', '🧀 치즈', '🍄 버섯', '🔥 오븐에 굽기'] }
  ];
  var WRONG_FOOD = ['🍫 초콜릿', '🍦 아이스크림', '🐟 생선', '🍬 사탕'];

  var HATS = [{ c: '#e8455c', n: '빨간' }, { c: '#3f8fe0', n: '파란' }, { c: '#ffd43b', n: '노란' }, { c: null, n: '' }];
  var HOLDS = [{ e: '🎈', n: '풍선' }, { e: '🧸', n: '곰 인형' }, { e: '🍦', n: '아이스크림' }, { e: '⚽', n: '공' }];
  var SHIRTS = [{ c: '#7ccf5a', n: '초록' }, { c: '#b46ad8', n: '보라' }, { c: '#ff9f43', n: '주황' }, { c: '#ffffff', n: '하얀' }];
  var FACES = ['👦', '👧', '🧒'];

  var QUIZ = [
    { e: '🚒', q: '불을 끄고 사람을 구하는 사람은?', a: ['🧑‍🚒 소방관', '🧑‍🍳 요리사', '🧑‍🌾 농부'], why: '소방관은 불을 끄고, 다친 사람을 구해 병원에 데려가요. 119로 전화하면 달려와요.' },
    { e: '🏥', q: '아픈 사람을 치료하는 사람은?', a: ['🧑‍⚕️ 의사', '👮 경찰관', '🧑‍✈️ 조종사'], why: '의사는 아픈 곳을 살펴보고 낫게 도와줘요.' },
    { e: '🦷', q: '이가 아플 때 가는 곳은?', a: ['🦷 치과', '🍞 빵집', '📮 우체국'], why: '이를 치료하는 의사를 치과 의사라고 해요.' },
    { e: '🐕', q: '아픈 강아지를 치료하는 사람은?', a: ['🩺 수의사', '🧑‍🍳 요리사', '🧑‍🚀 우주인'], why: '동물을 치료하는 의사를 수의사라고 해요.' },
    { e: '✉️', q: '편지와 소포를 배달하는 사람은?', a: ['📮 집배원', '🧑‍🚒 소방관', '🧑‍🎨 화가'], why: '집배원(우체부)은 편지와 소포를 집집마다 가져다줘요.' },
    { e: '✈️', q: '비행기를 운전하는 사람은?', a: ['🧑‍✈️ 조종사', '🚌 버스 기사', '🧑‍🌾 농부'], why: '비행기를 모는 사람을 조종사라고 해요.' },
    { e: '🚓', q: '길 잃은 아이를 돕고 우리를 지키는 사람은?', a: ['👮 경찰관', '🧑‍🍳 요리사', '🧑‍🔬 과학자'], why: '경찰관은 위험한 사람을 막고 길 잃은 사람을 도와줘요. 112로 전화해요.' },
    { e: '🍞', q: '빵과 케이크를 만드는 사람은?', a: ['🧑‍🍳 제빵사', '🧑‍✈️ 조종사', '👮 경찰관'], why: '빵을 굽는 사람을 제빵사라고 해요.' },
    { e: '🌾', q: '쌀과 채소를 기르는 사람은?', a: ['🧑‍🌾 농부', '🧑‍🚒 소방관', '🧑‍🏫 선생님'], why: '농부는 논과 밭에서 쌀·채소·과일을 길러요.' },
    { e: '🏫', q: '유치원과 학교에서 가르쳐 주는 사람은?', a: ['🧑‍🏫 선생님', '🧑‍🍳 요리사', '🧑‍🚒 소방관'], why: '선생님은 우리에게 여러 가지를 가르쳐 줘요.' },
    { e: '🚌', q: '버스를 운전하는 사람은?', a: ['🚌 버스 기사', '🧑‍✈️ 조종사', '🧑‍⚕️ 의사'], why: '버스 기사님은 많은 사람을 안전하게 태워 줘요.' },
    { e: '🔬', q: '실험하며 새로운 것을 알아내는 사람은?', a: ['🧑‍🔬 과학자', '🧑‍🌾 농부', '📮 집배원'], why: '과학자는 실험하고 관찰해서 새로운 것을 알아내요.' }
  ];

  var J = { job: null, fires: [], out: 0, spray: null, spawnT: 0, pat: null, patList: [], pIdx: 0, phase: '', t: 0, firstTry: true,
            rec: null, recList: [], rIdx: 0, stack: [], kids: [], target: null, kIdx: 0, found: null, puffs: [] };

  var K = Kit.create({
    bestKey: 'daniland.best.job', actKey: 'daniland.jobAct', backFile: 'job.html', title: '👷 다니의 직업 체험',
    sample: '소방관은 불을 끄고 사람을 구해요.',
    praise: ['일 잘하는 다니!', '최고예요!', '척척박사!'],
    acts: [
      { id: 'fire', name: '소방관', icon: '🚒', desc: '창문에 난 불을 눌러 물을 뿌려요 — 불 열 개를 꺼요', best: 'done' },
      { id: 'doctor', name: '의사', icon: '🩺', desc: '아픈 동물 친구에게 알맞은 도구를 골라요', best: 'stars' },
      { id: 'chef', name: '요리사', icon: '🍳', desc: '주문받은 음식을 차례대로 만들어요', best: 'stars' },
      { id: 'police', name: '경찰관', icon: '👮', desc: '길 잃은 아이를 설명만 듣고 찾아요', best: 'stars' },
      { id: 'quiz', name: '퀴즈', icon: '❓', desc: '열 문제 — 맞히면 ⭐', best: 'stars' }
    ],
    quiz: QUIZ, quizBg: ['#eef6ff', '#dbeaff'],
    start: start, step: step, draw: draw, tap: tap
  });
  var ctx = K.ctx;
  Dani.preload('doctor');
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
    var W = K.W(), H = K.H(), dh = K.clamp(H * 0.62, 100, 280);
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
  function fireGeom() {
    var g = geom(), W = g.W, H = g.H;
    var bx = Math.max(g.left + 30, W * 0.42), bw = W - bx - 14, top = H * 0.1, bh = H - top - 10;
    var cols = 3, rows = 3, cw = bw / cols, rh = (bh - 30) / rows;
    var wins = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) wins.push({ x: bx + (c + 0.5) * cw, y: top + 20 + (r + 0.5) * rh, w: cw * 0.6, h: rh * 0.62 });
    return { g: g, bx: bx, bw: bw, top: top, bh: bh, wins: wins };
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
    var fg = fireGeom(), g = fg.g, W = g.W, H = g.H, c = K.clock();
    var sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#ffd9b3'); sky.addColorStop(1, '#fff2e0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#cfc8bd'; ctx.fillRect(0, H * 0.82, W, H * 0.18);
    ctx.fillStyle = '#d98c6a'; K.rr(fg.bx, fg.top, fg.bw, fg.bh, 8); ctx.fill();
    ctx.fillStyle = '#b86f50'; ctx.fillRect(fg.bx - 6, fg.top - 8, fg.bw + 12, 14);
    fg.wins.forEach(function (w, i) {
      var f = J.fires.filter(function (z) { return z.w === i; })[0];
      ctx.fillStyle = f ? '#ffcf70' : '#bfe3ff'; K.rr(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h, 6); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
      if (f) {
        var s = Math.min(w.w, w.h) * (0.5 + 0.15 * f.hp) * (1 + 0.06 * Math.sin(c * 10 + i));
        K.emoji('🔥', w.x, w.y - s * 0.08, s);
        for (var k = 0; k < 2; k++) { var ph = (c * 0.6 + k / 2 + i) % 1; K.blob(w.x + Math.sin(ph * 6) * 8, w.y - w.h / 2 - ph * 40, 12 + ph * 12, 9 + ph * 8, 'rgba(90,80,80,' + (0.5 * (1 - ph)) + ')'); }
      }
    });
    J.puffs = J.puffs.filter(function (p) { p.t += 1 / 60; return p.t < 1; });
    J.puffs.forEach(function (p) { K.blob(p.x, p.y - p.t * 40, 20 + p.t * 20, 14 + p.t * 12, 'rgba(255,255,255,' + (0.8 * (1 - p.t)) + ')'); });
    K.emoji('🚒', Math.max(g.left * 0.9, fg.bx - 70), H - 40, 80);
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
  function drawDoctor() {
    var g = geom(), W = g.W, H = g.H, c = K.clock();
    ctx.fillStyle = '#eaf6f2'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d4ece4'; ctx.fillRect(0, H * 0.78, W, H * 0.22);
    K.tag('🏥 다니 병원', W / 2, 16, { size: 14 });
    ctx.fillStyle = '#ffffff'; K.rr(W * 0.48, H * 0.62, W * 0.46, H * 0.16, 10); ctx.fill();     // 진료 침대
    if (J.pat) {
      var inK = J.phase === 'in' ? K.clamp(J.t / 0.6, 0, 1) : 1;
      var px = K.lerp(W + 60, W * 0.7, inK), py = H * 0.5, s = K.clamp(H * 0.32, 70, 160);
      var happy = J.phase === 'heal';
      K.emoji(J.pat.e, px, py + (happy ? -Math.abs(Math.sin(c * 6)) * 12 : 0), s);
      var sid = J.pat.sick.id;
      if (!happy) {
        if (sid === 'fever') { K.blob(px - s * 0.2, py + s * 0.05, s * 0.1, s * 0.06, 'rgba(255,60,60,0.5)'); K.blob(px + s * 0.2, py + s * 0.05, s * 0.1, s * 0.06, 'rgba(255,60,60,0.5)'); K.emoji('🥵', px + s * 0.5, py - s * 0.45, s * 0.3); }
        if (sid === 'cough') K.emoji('💨', px - s * 0.55, py + Math.sin(c * 8) * 4, s * 0.3);
        if (sid === 'scrape') K.emoji('🩸', px + s * 0.1, py + s * 0.5, s * 0.2);
        if (sid === 'ear') K.emoji('👂', px + s * 0.55, py - s * 0.2, s * 0.25);
        if (sid === 'shot') K.emoji('📋', px + s * 0.55, py - s * 0.2, s * 0.25);
        if (J.phase === 'in') Dani.bubble(ctx, px - s * 0.3, py - s * 0.7, J.pat.sick.say, -1, 1, W);
      } else {
        var tk = K.clamp(J.t / 0.6, 0, 1), hp = Dani.hand(g.dx, g.foot, g.dh, 'r', false, 'doctor');
        K.emoji(J.pat.sick.tool.split(' ')[0], K.lerp(hp.x, px, tk), K.lerp(hp.y, py, tk), s * 0.35);
        if (tk >= 1) for (var h = 0; h < 3; h++) { var ph = (c * 0.7 + h / 3) % 1; K.emoji('💖', px + (h - 1) * s * 0.35, py - s * 0.5 - ph * 40, 18 + ph * 8); }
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
  function drawChef() {
    var g = geom(), W = g.W, H = g.H, c = K.clock();
    ctx.fillStyle = '#fff4e6'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#e9d6bd'; ctx.fillRect(0, H * 0.66, W, H * 0.34);
    if (!J.rec) return;
    K.emoji(J.rec.by, W - 50, H * 0.3, 70);
    Dani.bubble(ctx, W - 80, H * 0.3 - 50, J.rec.name + ' 주세요!', -1, 1, W);
    // 도마 위 쌓기
    var bx = Math.max(g.left + 20, W * 0.32), bw = Math.min(W * 0.4, 320), by = H * 0.74;
    ctx.fillStyle = '#c98f5b'; K.rr(bx, by, bw, 18, 8); ctx.fill();
    var cx = bx + bw / 2, lay = 0;
    if (J.phase === 'done') {
      var bob = Math.abs(Math.sin(c * 4)) * 8;
      if (J.rec.id === 'gimbap') {
        // 김밥은 그림 글자가 없어서 썬 모양을 그립니다 — 김 · 밥 · 당근 · 달걀 · 오이
        for (var sl = 0; sl < 5; sl++) {
          var gap = Math.min(46, bw / 5), gx = cx + (sl - 2) * gap, gy = by - 30 - (sl === 2 ? bob : 0);
          K.blob(gx, gy, 21, 21, '#1f2a22'); K.blob(gx, gy, 17, 17, '#ffffff');
          K.blob(gx - 5, gy - 4, 4, 4, '#ff8c2a'); K.blob(gx + 5, gy - 3, 5, 3, '#ffd43b'); K.blob(gx, gy + 6, 4, 4, '#4caf50');
        }
      } else K.emoji(J.rec.e, cx, by - 50 - bob, 110);
      for (var h = 0; h < 3; h++) { var ph = (c * 0.6 + h / 3) % 1; K.emoji('✨', cx + (h - 1) * 50, by - 110 - ph * 30, 22); }
    } else {
      J.stack.forEach(function (st, i) {
        var y = by - 10 - lay;
        var kind = J.rec.id;
        if (st === '김') { ctx.fillStyle = '#1f3a2a'; ctx.fillRect(cx - bw * 0.4, y - 6, bw * 0.8, 10); lay += 8; return; }
        if (st.indexOf('밥') >= 0) { ctx.fillStyle = '#ffffff'; K.rr(cx - bw * 0.36, y - 12, bw * 0.72, 14, 6); ctx.fill(); lay += 12; return; }
        if (kind === 'pizza' && i === 0) { K.blob(cx, y - 4, bw * 0.4, 12, '#f2d8a0'); lay += 10; return; }
        if (st.indexOf('소스') >= 0) { K.blob(cx, y + 4, bw * 0.36, 9, '#d9372b'); lay += 2; return; }
        var em = st.split(' ')[0];
        if (st.indexOf('말기') >= 0 || st.indexOf('굽기') >= 0) return;
        var n = kind === 'pizza' ? 4 : 3;
        for (var k = 0; k < n; k++) K.emoji(em, cx - bw * 0.27 + k * bw * 0.54 / (n - 1), y - 10, 30);
        lay += 16;
      });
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
    for (var i = 0; i < 8; i++) kids.push({ face: FACES[i % 3], hat: HATS[Math.floor(Math.random() * 4)], hold: HOLDS[Math.floor(Math.random() * 4)], shirt: SHIRTS[Math.floor(Math.random() * 4)], ph: Math.random() * 6 });
    var t = kids[Math.floor(Math.random() * 8)];
    if (!t.hat.c) t.hat = HATS[0];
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
  function drawKid(k, x, y, s, glow) {
    if (glow) K.blob(x, y - s * 0.45, s * 0.45, s * 0.55, 'rgba(255,230,120,0.6)');
    ctx.fillStyle = k.shirt.c; K.rr(x - s * 0.2, y - s * 0.55, s * 0.4, s * 0.42, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#5a6a8a'; ctx.fillRect(x - s * 0.16, y - s * 0.14, s * 0.12, s * 0.14); ctx.fillRect(x + s * 0.04, y - s * 0.14, s * 0.12, s * 0.14);
    K.emoji(k.face, x, y - s * 0.72, s * 0.34);
    if (k.hat.c) { ctx.fillStyle = k.hat.c; ctx.beginPath(); ctx.arc(x, y - s * 0.8, s * 0.17, Math.PI, 0); ctx.fill(); ctx.fillRect(x - s * 0.22, y - s * 0.81, s * 0.44, s * 0.05); }
    K.emoji(k.hold.e, x + s * 0.3, y - s * 0.4, s * 0.25);
  }
  function drawPolice() {
    var g = policeGeom(), W = g.W, H = g.H, c = K.clock();
    ctx.fillStyle = '#e4f6d8'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c4e6a8'; ctx.fillRect(0, H * 0.5, W, H * 0.5);
    K.tag('🌳 놀이공원', W / 2, 16, { size: 14 });
    if (J.kids.length) {
      J.kids.forEach(function (k, i) {
        var p = kidPos(i);
        if (J.phase === 'found' && i === J.found) return;
        drawKid(k, p.x, p.y, p.s, false);
      });
      if (J.phase === 'found') {
        var f = kidPos(J.found), tk = K.clamp(J.t / 1, 0, 1);
        var mx = g.dx + g.dh * 0.35;
        drawKid(J.target, K.lerp(f.x, mx + 30, tk), K.lerp(f.y, g.foot, tk), f.s, true);
        K.emoji('👩', mx + 80, g.foot - 50, 90);
        if (tk >= 1) K.emoji('💖', mx + 55, g.foot - 120 - Math.abs(Math.sin(c * 4)) * 10, 30);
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
