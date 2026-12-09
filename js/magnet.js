/* =========================================================================
 * 다니랜드 - 자석 (magnet.html)
 *
 * 놀이 3가지 (시작 화면에서 고릅니다)
 *   stick : 붙을까?   - 물건이 자석에 붙을지 먼저 맞혀 보고 자석을 내려 봅니다 (열 문제, ⭐)
 *   poles : 두 자석   - 오른쪽 자석을 끌어 다가가게 하면 붙거나 밀려납니다. 돌리면 극이 바뀌어요 (점수 없음)
 *   field : 철가루    - 자석 둘레에 철가루를 뿌리면 힘이 지나가는 길이 보입니다. 나침반을 끌어 볼 수 있어요 (점수 없음)
 *
 * 붙을까의 물건은 **진짜로 붙는지가 분명한 것만** 넣었습니다. 열쇠(놋쇠도 철도 있음)·숟가락(스테인리스는
 * 종류에 따라 갈림)·돌(자철석) 은 정답이 둘이라 뺐습니다. '금속인데 안 붙는 것'(동전·음료수 캔·금반지)을 일부러
 * 넣은 것이 핵심이니 빼지 마세요 — 우리나라 동전은 넷 다 철이 없습니다(구리·니켈·아연·알루미늄).
 *
 * 철가루와 나침반은 극 하나를 점 하나(N 은 +, S 는 -)로 본 계산이라(`field()`) 자석 밖의 모양이 진짜와 같습니다.
 * 극의 색은 학교 교과서처럼 N 빨강 · S 파랑입니다.
 *
 * 기록 키는 daniland.best.magnet(카드의 ⭐)·daniland.best.magnet.stick, 마지막 놀이는 daniland.magnetAct.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var ROUNDS = 10;
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '꼬마 과학자!'];

  var BEST_KEY = 'daniland.best.magnet';
  var ACT_KEY = 'daniland.magnetAct';

  var ACTS = [
    { id: 'stick', name: '붙을까?', art: 'sci/magnet/horseshoe.webp', desc: '자석에 붙을까 안 붙을까? 먼저 맞혀 보고 자석을 대 봐요' },
    { id: 'poles', name: '두 자석', art: 'sci/magnet/bar.webp', desc: '오른쪽 자석을 끌어서 다가가게 해 봐요. 돌리면 어떻게 될까요?' },
    { id: 'field', name: '철가루',  art: 'sci/magnet/compass.webp', desc: '자석 둘레에 철가루를 뿌리면 보이지 않던 힘의 길이 보여요' }
  ];

  var N_RED = '#e8534f', S_BLUE = '#3d7fd9';

  /* stick: 붙는가 · draw: 이모지가 없어 캔버스로 그리는 것 · why: 맞혀 본 뒤 읽어 주는 말 */
  var ITEMS = [
    { e: '📎', n: '클립', stick: true, why: '클립은 철로 만들어서 자석에 붙어요.' },
    { e: '🧷', n: '옷핀', stick: true, why: '옷핀은 철로 만들어서 자석에 붙어요.' },
    { e: '🔩', n: '쇠 나사', stick: true, why: '쇠는 철이에요. 그래서 나사가 자석에 착 붙어요.' },
    { draw: 'nail', n: '못', stick: true, why: '못은 철로 만들어서 자석에 붙어요.' },
    { e: '🥫', n: '통조림 캔', stick: true, why: '통조림 캔은 얇은 철판으로 만들어서 붙어요. 음료수 캔과 견줘 봐요!' },
    { draw: 'cap', n: '병뚜껑', stick: true, why: '유리병의 톱니 병뚜껑은 얇은 철판이라 자석에 붙어요.' },
    { draw: 'soda', n: '음료수 캔', stick: false, why: '콜라·사이다 캔은 알루미늄이라 안 붙어요. 금속이라고 다 붙는 건 아니에요!' },
    { e: '🪙', n: '동전', stick: false, why: '우리나라 동전은 구리·니켈·알루미늄으로 만들어서 안 붙어요. 철이 없거든요.' },
    { e: '💍', n: '금반지', stick: false, why: '금은 반짝이는 금속이지만 자석에 안 붙어요.' },
    { e: '✏️', n: '연필', stick: false, why: '연필은 나무와 흑연이라 자석에 안 붙어요.' },
    { e: '🧽', n: '스펀지', stick: false, why: '스펀지에는 철이 없어서 안 붙어요.' },
    { e: '🔮', n: '유리구슬', stick: false, why: '유리는 자석에 안 붙어요.' },
    { e: '🧸', n: '곰 인형', stick: false, why: '천과 솜에는 철이 없어서 안 붙어요.' },
    { e: '🪵', n: '나무토막', stick: false, why: '나무는 자석에 안 붙어요.' },
    { e: '📄', n: '종이', stick: false, why: '종이는 자석에 안 붙어요.' }
  ];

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

  /* ---------- 상태 ---------- */

  var state = {
    act: UI.loadValue(ACT_KEY) || 'stick',
    playing: false,
    deck: [],
    round: 0,
    stars: 0,
    locked: false,
    guess: null,
    prompt: ''
  };

  if (!findAct(state.act)) state.act = 'stick';

  function findAct(id) {
    for (var i = 0; i < ACTS.length; i++) if (ACTS[i].id === id) return ACTS[i];
    return null;
  }

  /* ---------- 캔버스 크기 ---------- */

  var W = 0, H = 0, S = 80, dpr = 1;
  var pageEl = document.querySelector('.sci-page');

  function fit() {
    if (pageEl) pageEl.style.height = (document.documentElement.clientHeight || window.innerHeight) + 'px';
    var w = el.stage.clientWidth, h = el.stage.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var changed = (w !== W || h !== H);
    W = w; H = h;
    el.canvas.width = Math.round(w * dpr);
    el.canvas.height = Math.round(h * dpr);
    el.canvas.style.width = w + 'px';
    el.canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = Math.max(44, Math.min(110, w / 6, h / 4.2));
    if (changed) relayout();
  }

  function relayout() {
    if (state.act === 'stick') placeStick();
    else if (state.act === 'poles') placePoles();
    else placeField(true);
  }

  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  /* ---------- 그림 (사용자가 그려 줌, sci/magnet/ — 2026-12-08 WebP) ----------
     책상 배경(책상 윗면은 그림 높이의 DESK_V) · 말굽자석·막대자석(왼쪽 S 파랑·오른쪽 N 빨강) · 나침반 몸통과 바늘 · 물건 열다섯.
     N·S 글자는 그림 위에 얹습니다. 그림이 아직 안 왔으면 예전 캔버스 그림으로. */
  var IMG = {};
  function img(n) { if (!IMG[n]) { var im = new Image(); im.src = 'sci/magnet/' + n + '.webp'; IMG[n] = im; } return IMG[n]; }
  function ok(im) { return im && im.complete && im.naturalWidth; }
  var NAME_IMG = { '클립': 'clip', '옷핀': 'pin', '쇠 나사': 'screw', '못': 'nail', '통조림 캔': 'tincan', '병뚜껑': 'cap', '음료수 캔': 'soda',
                   '동전': 'coin', '금반지': 'ring', '연필': 'pencil', '스펀지': 'sponge', '유리구슬': 'marble', '곰 인형': 'bear', '나무토막': 'wood', '종이': 'paper' };
  ['desk', 'horseshoe', 'bar', 'compass', 'needle'].forEach(img);
  Object.keys(NAME_IMG).forEach(function (k) { img(NAME_IMG[k]); });
  var DESK_V = 0.707;
  function deskRect() {
    var im = img('desk'), iw = im.naturalWidth || 1536, ih = im.naturalHeight || 1024, k = Math.max(W / iw, H / ih);
    var w = iw * k, h = ih * k;
    return { x: (W - w) / 2, y: Math.min(0, Math.max(H - h, H * 0.86 - DESK_V * h)), w: w, h: h };
  }
  function deskTop() { var r = deskRect(); return r.y + DESK_V * r.h; }
  function poleLabel(t, x, y, size) {
    ctx.font = 'bold ' + Math.round(size) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2, size * 0.18); ctx.strokeStyle = 'rgba(60,40,30,0.55)'; ctx.strokeText(t, x, y);
    ctx.fillStyle = '#fff'; ctx.fillText(t, x, y);
  }

  /* ---------- 자석 그리기 ---------- */

  // 막대자석 — 가운데 (x, y), 길이 len, 굵기 th. left 는 왼쪽 끝의 극('N'/'S')
  function drawBar(x, y, len, th, left, squash) {
    var bp = img('bar');
    if (ok(bp)) {   // 그림은 왼쪽 S · 오른쪽 N — 왼쪽이 N 이면 좌우로 뒤집음
      var bh = len * bp.naturalHeight / bp.naturalWidth;
      ctx.save(); ctx.translate(x, y);
      ctx.scale((squash != null ? squash : 1) * (left === 'N' ? -1 : 1), 1);
      ctx.drawImage(bp, -len / 2, -bh / 2, len, bh);
      ctx.restore();
      var sq = squash != null ? Math.abs(squash) : 1;
      if (sq > 0.4) { poleLabel(left, x - len * 0.3 * sq, y + 1, bh * 0.5); poleLabel(left === 'N' ? 'S' : 'N', x + len * 0.3 * sq, y + 1, bh * 0.5); }
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    if (squash != null) ctx.scale(squash, 1);
    var half = len / 2;
    var right = (left === 'N') ? 'S' : 'N';
    ctx.fillStyle = 'rgba(40,40,60,0.15)';
    roundRect(-half + 3, -th / 2 + 5, len, th, th * 0.18);
    ctx.fill();
    ctx.fillStyle = (left === 'N') ? N_RED : S_BLUE;
    roundRect(-half, -th / 2, half, th, th * 0.18, 'left');
    ctx.fill();
    ctx.fillStyle = (right === 'N') ? N_RED : S_BLUE;
    roundRect(0, -th / 2, half, th, th * 0.18, 'right');
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-half + th * 0.15, -th / 2 + th * 0.12, len - th * 0.3, th * 0.14);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(th * 0.56) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var sx = (squash != null && squash < 0) ? -1 : 1;
    ctx.save(); ctx.translate(-half * 0.6, 0); ctx.scale(sx, 1); ctx.fillText(left, 0, 1); ctx.restore();
    ctx.save(); ctx.translate(half * 0.6, 0); ctx.scale(sx, 1); ctx.fillText(right, 0, 1); ctx.restore();
    ctx.restore();
  }

  function roundRect(x, y, w, h, r, side) {
    var rl = (side === 'right') ? 0 : r, rr = (side === 'left') ? 0 : r;
    ctx.beginPath();
    ctx.moveTo(x + rl, y);
    ctx.lineTo(x + w - rr, y);
    if (rr) ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    if (rr) ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rl, y + h);
    if (rl) ctx.quadraticCurveTo(x, y + h, x, y + h - rl);
    ctx.lineTo(x, y + rl);
    if (rl) ctx.quadraticCurveTo(x, y, x + rl, y);
    ctx.closePath();
  }

  // 말굽자석 — 가운데 위쪽이 (x, y), 다리 끝이 아래. 왼쪽 다리 끝 N, 오른쪽 S
  function drawHorseshoe(x, y, w, h) {
    var hp = img('horseshoe');
    if (ok(hp)) {   // 그림의 다리 끝: 왼쪽 빨강(N) · 오른쪽 파랑(S)
      var hw = Math.min(w * 1.05, h * hp.naturalWidth / hp.naturalHeight), hh = hw * hp.naturalHeight / hp.naturalWidth;
      ctx.drawImage(hp, x - hw / 2, y + h - hh, hw, hh);
      poleLabel('N', x - hw * 0.3, y + h - hh * 0.12, hw * 0.16);
      poleLabel('S', x + hw * 0.3, y + h - hh * 0.12, hw * 0.16);
      return;
    }
    var th = w * 0.3;
    var r = (w - th) / 2;
    var legTop = y + r + th / 2;
    var legBot = y + h;
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineWidth = th;
    ctx.strokeStyle = 'rgba(40,40,60,0.12)';
    ctx.beginPath();
    ctx.moveTo(x - r + 4, legBot + 4);
    ctx.lineTo(x - r + 4, legTop + 4);
    ctx.arc(x + 4, legTop + 4, r, Math.PI, 0);
    ctx.lineTo(x + r + 4, legBot + 4);
    ctx.stroke();

    ctx.strokeStyle = '#d64a46';
    ctx.beginPath();
    ctx.moveTo(x - r, legBot - th * 0.9);
    ctx.lineTo(x - r, legTop);
    ctx.arc(x, legTop, r, Math.PI, 0);
    ctx.lineTo(x + r, legBot - th * 0.9);
    ctx.stroke();
    // 다리 끝 — N 빨강 · S 파랑 (끝은 금속빛 띠로 나눔)
    ctx.fillStyle = '#c9d0d8';
    ctx.fillRect(x - r - th / 2, legBot - th * 0.95, th, th * 0.12);
    ctx.fillRect(x + r - th / 2, legBot - th * 0.95, th, th * 0.12);
    ctx.fillStyle = N_RED;
    ctx.fillRect(x - r - th / 2, legBot - th * 0.83, th, th * 0.83);
    ctx.fillStyle = S_BLUE;
    ctx.fillRect(x + r - th / 2, legBot - th * 0.83, th, th * 0.83);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold ' + Math.round(th * 0.55) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', x - r, legBot - th * 0.4);
    ctx.fillText('S', x + r, legBot - th * 0.4);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = th * 0.14;
    ctx.beginPath();
    ctx.arc(x, legTop, r + th * 0.22, Math.PI * 1.15, Math.PI * 1.6);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- 🤔 붙을까? ---------- */

  var mag = { y: 0, vy: 0, phase: 'idle', t: 0 };    // 말굽자석 (위아래로만 움직임)
  var obj = null;                                     // 책상 위 물건
  var zings = [];

  function magW() { return S * 1.35; }
  function magH() { return S * 1.45; }
  function tableY() { return deskTop(); }
  function objSize() { return S * 1.05; }
  function magHome() { return Math.max(8, H * 0.08); }

  function placeStick() {
    if (mag.phase === 'idle') mag.y = magHome();
    if (obj && !obj.stuck) obj.y = tableY() - objSize() / 2;
  }

  function startStick() {
    var yes = UI.shuffle(ITEMS.filter(function (i) { return i.stick; }));
    var no = UI.shuffle(ITEMS.filter(function (i) { return !i.stick; }));
    // 금속인데 안 붙는 것을 한 판에 적어도 둘은 넣습니다 — 이 놀이의 핵심이라서요
    var metal = no.filter(function (i) { return i.n === '음료수 캔' || i.n === '동전' || i.n === '금반지'; });
    var rest = no.filter(function (i) { return metal.indexOf(i) < 0; });
    no = metal.slice(0, 2).concat(UI.shuffle(metal.slice(2).concat(rest)));
    state.deck = UI.shuffle(yes.slice(0, ROUNDS / 2).concat(no.slice(0, ROUNDS / 2)));
    state.round = 0;
    state.stars = 0;
    nextStick();
  }

  function nextStick() {
    if (state.round >= state.deck.length) return finish();
    state.locked = false;
    var o = state.deck[state.round];
    obj = { o: o, y: tableY() - objSize() / 2, vy: 0, stuck: false };
    mag.phase = 'idle';
    mag.y = magHome();
    hideSay();
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    buildCtrl([
      { text: '🧲 붙는다', big: true, fn: function (b) { pickStick(true, b); } },
      { text: '🙅 안 붙는다', big: true, fn: function (b) { pickStick(false, b); } }
    ]);
    var ask = josa(o.n, '은', '는') + ' 자석에 붙을까요?';
    setLabel((o.e || '') + ' ' + ask + ' (' + (state.round + 1) + '/' + state.deck.length + ')');
    state.prompt = ask;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function pickStick(yes, btn) {
    if (state.locked) return;
    state.locked = true;
    state.guess = yes;
    if (window.SFX) SFX.tap();
    if (window.TTS) TTS.cancel();
    btn.classList.add('picked');
    Array.prototype.forEach.call(el.ctrl.children, function (b) { b.disabled = (b !== btn); });
    mag.phase = 'down';
    mag.t = 0;
  }

  function stepStick(dt) {
    if (!obj) return;
    var mh = magH();
    var objTop = obj.y - objSize() * 0.42;
    var magBot = mag.y + mh;
    if (mag.phase === 'down') {
      mag.y += S * 2.4 * dt;
      // 붙는 물건은 가까워지면 톡 튀어 올라 자석에 붙습니다
      if (obj.o.stick && !obj.stuck && objTop - magBot < S * 0.55) {
        obj.stuck = true;
        obj.vy = -S * 9;
        zingAt(W / 2, (objTop + magBot) / 2);
      }
      if (obj.stuck || objTop - magBot < 2) {
        if (!obj.stuck) mag.y = objTop - 2 - mh;
        mag.phase = 'touch';
        mag.t = 0;
      }
    } else if (mag.phase === 'touch') {
      mag.t += dt;
      if (mag.t > 0.7) { mag.phase = 'up'; mag.t = 0; }
    } else if (mag.phase === 'up') {
      mag.y -= S * 2 * dt;
      if (mag.y <= magHome()) {
        mag.y = magHome();
        mag.phase = 'done';
        stickResult();
      }
    }
    if (obj.stuck) {
      var target = mag.y + mh + objSize() * (obj.o.draw === 'nail' ? 0.2 : 0.36);
      if (obj.vy < 0) {
        obj.y += obj.vy * dt;
        if (obj.y <= target) {
          obj.y = target; obj.vy = 0;
          if (window.SFX) SFX.thud();
        }
      } else obj.y = target;
    }
  }

  function zingAt(x, y) {
    for (var i = 0; i < 6; i++) zings.push({ x: x, y: y, a: i / 6 * Math.PI * 2, life: 0.5 });
  }

  function stickResult() {
    var o = obj.o;
    var right = (o.stick === state.guess);
    if (right) {
      state.stars += 1;
      if (window.SFX) SFX.correct();
      UI.confettiAt(el.stage);
    }
    updateScore();
    state.round += 1;
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    showSay((right ? '⭕ ' : '') + (o.stick ? '🧲 착! 붙었어요' : '🙅 안 붙어요'));
    var text = (right ? '맞았어요! ' : '') + o.why;
    setLabel(text);
    state.prompt = text;
    el.speakBtn.hidden = true;
    speak((o.stick ? '착 붙었어요! ' : '안 붙어요. ') + text, function () { setTimeout(nextStick, 800); });
  }

  function drawStick() {
    // 책상
    var ty = tableY();
    if (!ok(img('desk'))) { ctx.fillStyle = '#e7d3b4'; ctx.fillRect(0, ty, W, H - ty); }
    // 자석 줄
    ctx.strokeStyle = 'rgba(90,80,70,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, mag.y);
    ctx.stroke();
    drawHorseshoe(W / 2, mag.y, magW(), magH());
    if (obj) {
      if (!obj.stuck) {
        ctx.fillStyle = 'rgba(80,60,40,0.18)';
        ctx.beginPath();
        ctx.ellipse(W / 2, ty + 2, objSize() * 0.4, objSize() * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawThing(obj.o, W / 2, obj.y, objSize());
      if (!state.locked) {
        ctx.fillStyle = 'rgba(64,50,58,0.85)';
        ctx.font = 'bold ' + Math.round(Math.max(14, S * 0.22)) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(obj.o.n, W / 2, ty + 10);
      }
    }
    zings.forEach(function (z) {
      ctx.strokeStyle = 'rgba(255,200,60,' + (z.life * 2).toFixed(2) + ')';
      ctx.lineWidth = 3;
      var r0 = S * 0.25 + (0.5 - z.life) * S, r1 = r0 + S * 0.18;
      ctx.beginPath();
      ctx.moveTo(z.x + Math.cos(z.a) * r0, z.y + Math.sin(z.a) * r0);
      ctx.lineTo(z.x + Math.cos(z.a) * r1, z.y + Math.sin(z.a) * r1);
      ctx.stroke();
    });
  }

  // 물건 하나 — 이모지이거나, 이모지가 없는 것(못·병뚜껑·음료수 캔)은 직접 그립니다
  function drawThing(o, x, y, size) {
    var tp = img(NAME_IMG[o.n]);
    if (ok(tp)) {
      var k = Math.min(size * 0.85 / tp.naturalWidth, size * 0.85 / tp.naturalHeight), tw = tp.naturalWidth * k, th2 = tp.naturalHeight * k;
      ctx.drawImage(tp, x - tw / 2, y - th2 / 2, tw, th2);
      return;
    }
    if (o.draw === 'nail') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.5);
      var len = size * 0.85, th = size * 0.07;
      var g = ctx.createLinearGradient(0, -th, 0, th);
      g.addColorStop(0, '#e9edf2'); g.addColorStop(1, '#8b939d');
      ctx.fillStyle = g;
      ctx.fillRect(-len / 2, -th / 2, len * 0.88, th);
      ctx.beginPath();
      ctx.moveTo(len * 0.38, -th / 2);
      ctx.lineTo(len / 2, 0);
      ctx.lineTo(len * 0.38, th / 2);
      ctx.fill();
      ctx.fillRect(-len / 2 - th * 0.4, -th * 1.6, th * 0.8, th * 3.2);
      ctx.restore();
      return;
    }
    if (o.draw === 'cap') {
      var r = size * 0.3;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#b8bec6';
      ctx.beginPath();
      for (var i = 0; i < 42; i++) {
        var a = i / 42 * Math.PI * 2, rr = (i % 2) ? r : r * 1.1;
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8b43a';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.25, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    if (o.draw === 'soda') {
      var cw = size * 0.42, ch = size * 0.78;
      ctx.save();
      ctx.translate(x, y);
      var sg = ctx.createLinearGradient(-cw / 2, 0, cw / 2, 0);
      sg.addColorStop(0, '#c0392b'); sg.addColorStop(0.35, '#f26b5b'); sg.addColorStop(1, '#a93226');
      ctx.fillStyle = sg;
      ctx.fillRect(-cw / 2, -ch / 2 + ch * 0.08, cw, ch * 0.84);
      ctx.fillStyle = '#c9ced4';
      ctx.fillRect(-cw / 2 * 0.85, -ch / 2, cw * 0.85, ch * 0.08);
      ctx.fillRect(-cw / 2 * 0.85, ch / 2 - ch * 0.08, cw * 0.85, ch * 0.08);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = size * 0.04;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.35, ch * 0.12);
      ctx.bezierCurveTo(-cw * 0.1, -ch * 0.12, cw * 0.1, ch * 0.18, cw * 0.35, -ch * 0.08);
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.font = Math.round(size * 0.82) + 'px ' + EMOJI_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.e, x, y);
  }

  /* ---------- 🧲 두 자석 ---------- */

  var pole = {
    len: 0, th: 0, xL: 0, y: 0,
    xR: 0, vx: 0,
    rightLeft: 'S',          // 오른쪽 자석의 왼쪽 끝 극 (왼쪽 자석의 N 과 마주 봄)
    dragging: false,
    flip: 0,                 // 돌리는 중 (0~1)
    stuck: false,
    pushedOff: false,
    seen: { pull: false, push: false }
  };

  function placePoles() {
    pole.len = Math.min(W * 0.3, S * 3.4);
    pole.th = Math.max(34, Math.min(S * 0.75, pole.len * 0.26));
    pole.xL = W * 0.06 + pole.len / 2;
    pole.y = Math.min(H * 0.62, deskTop() - pole.th * 0.45);   // 막대자석이 책상 위에 놓이게
    if (!pole.xR || pole.xR > W - pole.len / 2 - 6) pole.xR = W - W * 0.06 - pole.len / 2;
    if (pole.stuck) pole.xR = pole.xL + pole.len;
    // 힘이 닿는 거리 — 처음 놓인 자리에서는 서로 끌리지 않아야 아이가 직접 다가가게 할 수 있습니다
    pole.reach = Math.min(S * 3.2, ((W - W * 0.06 - pole.len) - (pole.xL + pole.len / 2) - pole.len / 2) * 0.7);
  }

  function gapOf() { return (pole.xR - pole.len / 2) - (pole.xL + pole.len / 2); }
  function attracts() { return pole.rightLeft === 'S'; }   // 왼쪽 자석의 오른쪽 끝은 늘 N

  function startPoles() {
    pole.rightLeft = 'S';
    pole.xR = 0;
    pole.vx = 0;
    pole.stuck = false;
    pole.seen = { pull: false, push: false };
    placePoles();
    buildCtrl([
      { text: '👉 밀어 보기', go: true, fn: nudge },
      { text: '🔄 돌리기', fn: flipRight }
    ]);
    el.bar.style.width = '0%';
    var s = '오른쪽 자석을 손가락으로 끌어서 왼쪽 자석에 가까이 가져가 봐요.';
    setLabel('🧲 ' + s);
    state.prompt = s;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    hideSay();
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function nudge() {
    if (pole.flip) return;
    if (window.SFX) SFX.tap();
    if (pole.stuck) { pole.stuck = false; pole.xR = pole.xL + pole.len + pole.reach + 4; }
    // 마찰(2.6/초)로 멈추기 전에 힘이 닿는 거리 안쪽 깊이까지 들어갈 만큼만 밉니다
    pole.vx = -(2.6 * Math.max(0, gapOf() - pole.reach * 0.4) + S);
    pole.pushedOff = false;
  }

  function flipRight() {
    if (pole.flip) return;
    if (window.SFX) SFX.tap();
    // 붙어 있으면 먼저 떼어 놓고 돌립니다
    if (pole.stuck || gapOf() < pole.reach) pole.xR = pole.xL + pole.len + pole.reach + 4;
    pole.stuck = false;
    pole.vx = 0;
    pole.flip = 0.001;
    hideSay();
  }

  function stepPoles(dt) {
    if (pole.flip) {
      pole.flip += dt * 1.8;
      if (pole.flip >= 0.5 && !pole.flipped) {
        pole.flipped = true;
        pole.rightLeft = (pole.rightLeft === 'S') ? 'N' : 'S';
      }
      if (pole.flip >= 1) { pole.flip = 0; pole.flipped = false; }
      return;
    }
    if (pole.dragging || pole.stuck) return;
    var g = Math.max(0, gapOf());
    // 두 극 사이의 힘 — 가까울수록 훨씬 셉니다 (거리 제곱에 반비례, 0 근처는 무르게)
    var g0 = S * 0.35;
    var f = S * S * S * 3.2 / ((g + g0) * (g + g0));
    var a = attracts() ? -f : f;
    if (g > pole.reach) a = 0;                      // 멀면 거의 힘이 없어요
    pole.vx += a * dt;
    pole.vx *= Math.exp(-2.6 * dt);                 // 책상과의 마찰
    pole.xR += pole.vx * dt;
    var maxX = W - pole.len / 2 - 4;
    if (pole.xR > maxX) { pole.xR = maxX; pole.vx = 0; }
    if (gapOf() <= 0) {
      pole.xR = pole.xL + pole.len;
      if (attracts()) {
        pole.stuck = true;
        pole.vx = 0;
        if (window.SFX) SFX.thud();
        sparkGap();
        poleResult(true);
      } else {
        pole.vx = Math.abs(pole.vx) * 0.5 + S;      // 같은 극은 맞닿기 전에 튕겨 나갑니다
      }
    }
    // 같은 극 — 다가가던 자석이 맞닿기 전에 되밀려 나가기 시작하면
    if (!attracts() && !pole.pushedOff && pole.vx > S * 0.5 && g < S * 2) {
      pole.pushedOff = true;
      if (window.SFX) SFX.twang();
      poleResult(false);
    }
  }

  function sparkGap() {
    zingAt(pole.xL + pole.len / 2, pole.y);
  }

  function poleResult(pull) {
    var t;
    if (pull) {
      pole.seen.pull = true;
      t = '착! N극과 S극, 다른 극끼리는 서로 끌어당겨요.';
      showSay('🧲 착! 다른 극은 당겨요');
    } else {
      pole.seen.push = true;
      t = '휙! N극과 N극, 같은 극끼리는 서로 밀어내요.';
      showSay('💨 휙! 같은 극은 밀어내요');
    }
    if (pole.seen.pull && pole.seen.push) {
      t += ' 이제 둘 다 봤어요. 다른 극은 당기고, 같은 극은 밀어내요!';
      el.bar.style.width = '100%';
    } else {
      t += ' 이번엔 🔄 돌려서 해 봐요.';
      el.bar.style.width = '50%';
    }
    setLabel(t);
    state.prompt = t;
    speak(t);
  }

  function drawPoles() {
    if (!ok(img('desk'))) { ctx.fillStyle = '#e7d3b4'; ctx.fillRect(0, pole.y + pole.th / 2 + 4, W, H); }
    drawBar(pole.xL, pole.y, pole.len, pole.th, 'S');
    var squash = pole.flip ? Math.cos(pole.flip * Math.PI * 2 * 0.5) : null;
    if (squash != null && Math.abs(squash) < 0.03) squash = 0.03;
    // 돌리는 동안 가운데를 축으로 한 바퀴 반을 돕니다 — 반을 지나면 극이 바뀐 그림
    drawBar(pole.xR, pole.y, pole.len, pole.th, pole.rightLeft, squash == null ? null : Math.abs(squash));
    // 손잡이 표시
    if (!pole.stuck && !pole.flip) {
      ctx.fillStyle = 'rgba(64,50,58,0.6)';
      ctx.font = 'bold ' + Math.round(Math.max(13, S * 0.2)) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('👆 끌어요', pole.xR, pole.y + pole.th / 2 + 14);
    }
    // 서로 미는 중이면 사이에 바람 줄
    var g = gapOf();
    if (!attracts() && g < S * 1.5 && !pole.flip) {
      ctx.strokeStyle = 'rgba(120,140,170,' + (0.6 * (1 - g / (S * 1.5))).toFixed(2) + ')';
      ctx.lineWidth = 3;
      var gx = pole.xL + pole.len / 2 + g / 2;
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(gx - g / 2, pole.y + i * pole.th * 0.3, Math.max(6, g * 0.4), -0.6, 0.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(gx + g / 2, pole.y + i * pole.th * 0.3, Math.max(6, g * 0.4), Math.PI - 0.6, Math.PI + 0.6);
        ctx.stroke();
      }
    }
  }

  /* ---------- ✨ 철가루 ---------- */

  var FIELD_SETS = [
    { id: 'one', name: '🧲 자석 하나' },
    { id: 'ns',  name: '🧲🧲 N과 S 마주' },
    { id: 'nn',  name: '🧲🧲 N과 N 마주' }
  ];

  var fld = { set: 'one', bars: [], poles: [], filings: [], compass: null, dragging: false };

  // 자석 놓기 — 극마다 점 하나(N +1, S -1)를 막대 끝에서 조금 안쪽에 둡니다
  function placeField(keep) {
    var bars = [];
    var cy = H * 0.52;
    if (fld.set === 'one') {
      var len = Math.min(W * 0.42, S * 3.6);
      bars.push({ x: W / 2, y: cy, len: len, th: Math.max(28, len * 0.2), left: 'S' });
    } else {
      var len2 = Math.min(W * 0.3, S * 2.8);
      var gap = Math.max(S * 1.1, W * 0.12);
      bars.push({ x: W / 2 - gap / 2 - len2 / 2, y: cy, len: len2, th: Math.max(26, len2 * 0.22), left: 'S' });
      bars.push({ x: W / 2 + gap / 2 + len2 / 2, y: cy, len: len2, th: Math.max(26, len2 * 0.22), left: fld.set === 'ns' ? 'S' : 'N' });
    }
    fld.bars = bars;
    fld.poles = [];
    bars.forEach(function (b) {
      var inset = b.len * 0.42;
      fld.poles.push({ x: b.x - inset, y: b.y, q: b.left === 'N' ? 1 : -1 });
      fld.poles.push({ x: b.x + inset, y: b.y, q: b.left === 'N' ? -1 : 1 });
    });
    if (!fld.compass) fld.compass = { x: W * 0.5, y: H * 0.16, a: -Math.PI / 2, va: 0 };
    fld.compass.x = Math.max(S * 0.5, Math.min(W - S * 0.5, fld.compass.x));
    fld.compass.y = Math.max(S * 0.5, Math.min(H - S * 0.5, fld.compass.y));
    if (keep) {
      // 화면 크기가 바뀌면 철가루를 지우고(자리가 어긋나니) 같은 양을 다시 뿌립니다
      var n = fld.filings.length;
      fld.filings = [];
      if (n) sprinkle(n, true);
    } else {
      fld.filings.forEach(function (f) { f.target = filingAngle(f.x, f.y); f.str = strengthAt(f.x, f.y); });
      fld.filings = fld.filings.filter(function (f) { return !insideBar(f.x, f.y); });
    }
  }

  function field(x, y) {
    var bx = 0, by = 0;
    fld.poles.forEach(function (p) {
      var dx = x - p.x, dy = y - p.y;
      var r2 = dx * dx + dy * dy + 4;
      var r3 = r2 * Math.sqrt(r2);
      bx += p.q * dx / r3;
      by += p.q * dy / r3;
    });
    return { x: bx, y: by };
  }

  function strengthAt(x, y) {
    var b = field(x, y);
    var ref = fld.bars[0].len;
    return Math.sqrt(b.x * b.x + b.y * b.y) * ref * ref;
  }

  function filingAngle(x, y) {
    var b = field(x, y);
    return Math.atan2(b.y, b.x);
  }

  function insideBar(x, y) {
    for (var i = 0; i < fld.bars.length; i++) {
      var b = fld.bars[i];
      if (Math.abs(x - b.x) < b.len / 2 + 5 && Math.abs(y - b.y) < b.th / 2 + 5) return true;
    }
    return false;
  }

  function sprinkle(n, instant) {
    var made = 0, guard = 0;
    while (made < n && guard++ < n * 6) {
      var x, y;
      if (Math.random() < 0.22) {
        // 극 둘레에 더 많이 모입니다 — 극에서 힘이 가장 세서 철가루가 끌려가 붙어요
        var p = fld.poles[Math.floor(Math.random() * fld.poles.length)];
        var bar = fld.bars[Math.floor(fld.poles.indexOf(p) / 2)];
        var side = (p.x < bar.x) ? -1 : 1;
        var ang = (side < 0 ? Math.PI : 0) + (Math.random() - 0.5) * 2.4;
        var rr = bar.len * 0.08 + Math.random() * bar.len * 0.18;
        x = bar.x + side * bar.len / 2 + Math.cos(ang) * rr;
        y = bar.y + Math.sin(ang) * rr * 0.9;
      } else {
        x = Math.random() * W;
        y = Math.random() * H;
      }
      if (x < 4 || y < 4 || x > W - 4 || y > H - 4 || insideBar(x, y)) continue;
      var target = filingAngle(x, y);
      fld.filings.push({ x: x, y: y, a: instant ? target : Math.random() * Math.PI, target: target,
                         str: strengthAt(x, y), age: instant ? 1 : -Math.random() * 0.6 });
      made++;
    }
  }

  function startField() {
    fld.set = 'one';
    fld.filings = [];
    fld.compass = null;
    placeField(false);
    buildFieldCtrl();
    el.bar.style.width = '0%';
    var s = '✨ 철가루 뿌리기를 눌러 봐요. 나침반도 끌어서 자석 둘레를 돌아 봐요.';
    setLabel(s);
    state.prompt = '철가루 뿌리기를 눌러 봐요. 나침반도 끌어서 자석 둘레를 돌아 봐요.';
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    hideSay();
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  var fieldTold = false;

  function buildFieldCtrl() {
    var list = [{ text: '✨ 철가루 뿌리기', go: true, fn: function () {
      sprinkle(Math.round(W * H / 1400));
      if (window.SFX) SFX.tap();
      el.bar.style.width = Math.min(100, Math.round(fld.filings.length / (W * H / 450) * 100)) + '%';
      explainField();
    } }];
    FIELD_SETS.forEach(function (s) {
      list.push({ text: s.name, on: fld.set === s.id, fn: function () {
        if (fld.set === s.id) return;
        fld.set = s.id;
        fieldTold = false;
        placeField(false);
        buildFieldCtrl();
        if (window.SFX) SFX.tap();
        hideSay();
        explainField();
      } });
    });
    list.push({ text: '🧹 치우기', fn: function () { fld.filings = []; fieldTold = false; el.bar.style.width = '0%'; hideSay(); } });
    buildCtrl(list);
  }

  // 철가루가 넉넉히 깔리면 지금 놓인 자석에 맞는 말을 한 번 해 줍니다
  function explainField() {
    if (!fieldTold && fld.filings.length > W * H / 700) {
      fieldTold = true;
      var t = fld.set === 'one'
        ? '철가루가 줄을 지어요. 자석의 힘이 지나가는 길이에요. 힘이 가장 센 양 끝, 극에 가장 많이 모여요.'
        : (fld.set === 'ns'
          ? '다른 극끼리 마주 보면 힘의 길이 두 자석 사이를 이어요. 그래서 서로 당겨요.'
          : '같은 극끼리 마주 보면 힘의 길이 서로 부딪혀 옆으로 비켜 가요. 그래서 서로 밀어내요.');
      showSay('✨ 힘이 지나가는 길');
      setLabel(t);
      state.prompt = t;
      speak(t);
    } else if (!fieldTold) {
      var s = '✨ 철가루를 뿌려 봐요.';
      setLabel(s);
      state.prompt = '철가루를 뿌려 봐요.';
    }
  }

  function stepField(dt) {
    fld.filings.forEach(function (f) {
      if (f.age < 1) {
        f.age += dt * 2.2;
        if (f.age > 0 && f.str > 0.25) {
          // 힘이 센 곳일수록 빨리 줄을 섭니다 (철가루는 방향이 앞뒤로 같으니 π 를 주기로 봅니다)
          var d = f.target - f.a;
          d = ((d + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2;
          f.a += d * Math.min(1, dt * 10 * Math.min(1, f.str));
        }
      } else if (f.str > 0.25) {
        var d2 = f.target - f.a;
        d2 = ((d2 + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2;
        f.a += d2 * Math.min(1, dt * 6);
      }
    });
    // 나침반 — 바늘이 힘의 방향으로 흔들리다 멈춥니다
    var c = fld.compass;
    if (c) {
      var t = filingAngle(c.x, c.y);
      var d3 = t - c.a;
      d3 = Math.atan2(Math.sin(d3), Math.cos(d3));
      c.va += d3 * 40 * dt;
      c.va *= Math.exp(-4 * dt);
      c.a += c.va * dt;
    }
  }

  function drawField() {
    if (!ok(img('desk'))) { ctx.fillStyle = '#fbf8f1'; ctx.fillRect(0, 0, W, H); }
    // 철가루
    ctx.lineCap = 'round';
    fld.filings.forEach(function (f) {
      if (f.age < 0) return;
      var len = 4 + Math.min(1, f.str) * 6;
      var a = Math.min(1, f.age + 0.2) * (0.45 + Math.min(1, f.str) * 0.5);
      ctx.strokeStyle = 'rgba(55,55,62,' + a.toFixed(2) + ')';
      ctx.lineWidth = 1.6;
      var dx = Math.cos(f.a) * len / 2, dy = Math.sin(f.a) * len / 2;
      ctx.beginPath();
      ctx.moveTo(f.x - dx, f.y - dy);
      ctx.lineTo(f.x + dx, f.y + dy);
      ctx.stroke();
    });
    fld.bars.forEach(function (b) { drawBar(b.x, b.y, b.len, b.th, b.left); });
    drawCompass(fld.compass);
  }

  function compassR() { return Math.max(30, S * 0.42); }

  function drawCompass(c) {
    if (!c) return;
    var r = compassR(), cb = img('compass'), nd = img('needle');
    if (ok(cb) && ok(nd)) {   // 몸통 그림의 눈금판 가운데는 (0.5, 0.578), 바깥 테두리 반지름은 너비의 0.498
      var cw = r * 1.15 / 0.498, chh = cw * cb.naturalHeight / cb.naturalWidth;
      ctx.drawImage(cb, c.x - cw / 2, c.y - chh * 0.578, cw, chh);
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a + Math.PI / 2);   // 바늘 그림은 빨강(N)이 위 — c.a 는 N 이 가리키는 쪽
      var nh = r * 1.7, nw = nh * nd.naturalWidth / nd.naturalHeight;
      ctx.drawImage(nd, -nw / 2, -nh / 2, nw, nh);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.fillStyle = 'rgba(40,40,60,0.15)';
    ctx.beginPath(); ctx.arc(3, 4, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#8c7a68';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.rotate(c.a);
    ctx.fillStyle = N_RED;          // 바늘의 N 쪽 — 힘이 가는 쪽(자석의 S 극 쪽)을 가리킵니다
    ctx.beginPath(); ctx.moveTo(r * 0.82, 0); ctx.lineTo(0, -r * 0.16); ctx.lineTo(0, r * 0.16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c3cad3';
    ctx.beginPath(); ctx.moveTo(-r * 0.82, 0); ctx.lineTo(0, -r * 0.16); ctx.lineTo(0, r * 0.16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5b4b3d';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ---------- 끌기 (두 자석의 오른쪽 자석 · 철가루의 나침반) ---------- */

  function pointAt(e) {
    var r = el.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  var dragOff = 0, lastDragX = 0, lastDragT = 0;

  el.canvas.addEventListener('pointerdown', function (e) {
    if (!state.playing) return;
    var p = pointAt(e);
    if (state.act === 'poles' && !pole.flip) {
      if (Math.abs(p.x - pole.xR) < pole.len / 2 + 10 && Math.abs(p.y - pole.y) < pole.th / 2 + S * 0.5) {
        pole.dragging = true;
        pole.stuck = false;
        pole.pushedOff = false;
        pole.vx = 0;
        dragOff = p.x - pole.xR;
        lastDragX = p.x; lastDragT = performance.now();
        el.canvas.setPointerCapture(e.pointerId);
        hideSay();
      }
    } else if (state.act === 'field' && fld.compass) {
      var c = fld.compass;
      if (Math.hypot(p.x - c.x, p.y - c.y) < compassR() + 14) {
        fld.dragging = true;
        dragOff = 0;
        el.canvas.setPointerCapture(e.pointerId);
      }
    }
  });

  el.canvas.addEventListener('pointermove', function (e) {
    var p = pointAt(e);
    if (pole.dragging) {
      var x = p.x - dragOff;
      var minX = pole.xL + pole.len, maxX = W - pole.len / 2 - 4;
      pole.xR = Math.max(minX, Math.min(maxX, x));
      var now = performance.now();
      if (now > lastDragT) pole.vx = (p.x - lastDragX) / ((now - lastDragT) / 1000) * 0.5;
      lastDragX = p.x; lastDragT = now;
    } else if (fld.dragging) {
      var c = fld.compass;
      c.x = Math.max(compassR(), Math.min(W - compassR(), p.x));
      c.y = Math.max(compassR(), Math.min(H - compassR(), p.y));
    }
  });

  function endDrag() {
    if (pole.dragging) {
      pole.dragging = false;
      pole.vx = Math.max(-S * 6, Math.min(S * 6, pole.vx));
    }
    fld.dragging = false;
  }
  el.canvas.addEventListener('pointerup', endDrag);
  el.canvas.addEventListener('pointercancel', endDrag);

  /* ---------- 그리기 · 흐름 ---------- */

  var clock = 0, last = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;
    if (state.playing) {
      if (state.act === 'stick') stepStick(dt);
      else if (state.act === 'poles') stepPoles(dt);
      else stepField(dt);
    }
    zings.forEach(function (z) { z.life -= dt; });
    zings = zings.filter(function (z) { return z.life > 0; });
    draw();
  }

  function draw() {
    if (!W) return;
    var dk = img('desk');
    if (ok(dk)) { var dr = deskRect(); ctx.drawImage(dk, dr.x, dr.y, dr.w, dr.h); }
    else { ctx.fillStyle = '#eef5fc'; ctx.fillRect(0, 0, W, H); }
    if (state.act === 'stick') drawStick();
    else if (state.act === 'poles') drawPoles();
    else drawField();
    if (state.act === 'poles') zings.forEach(function (z) {
      ctx.strokeStyle = 'rgba(255,200,60,' + (z.life * 2).toFixed(2) + ')';
      ctx.lineWidth = 3;
      var r0 = S * 0.25 + (0.5 - z.life) * S, r1 = r0 + S * 0.18;
      ctx.beginPath();
      ctx.moveTo(z.x + Math.cos(z.a) * r0, z.y + Math.sin(z.a) * r0);
      ctx.lineTo(z.x + Math.cos(z.a) * r1, z.y + Math.sin(z.a) * r1);
      ctx.stroke();
    });
  }

  function startGame() {
    state.playing = true;
    state.stars = 0;
    zings = [];
    el.bar.style.width = '0%';
    el.speakBtn.hidden = true;
    hideSay();
    fit();
    updateScore();
    if (state.act === 'stick') return startStick();
    if (state.act === 'poles') return startPoles();
    startField();
  }

  function finish() {
    state.playing = false;
    var total = state.deck.length;
    el.bar.style.width = '100%';
    UI.saveBest(BEST_KEY + '.' + state.act, state.stars, total);
    UI.saveBest(BEST_KEY, state.stars, total);
    UI.scienceStars(el.endStars, state.stars, total);
    el.endTitle.textContent = (state.stars === total)
      ? PRAISE[Math.floor(Math.random() * PRAISE.length)]
      : '잘했어요!';
    el.endText.textContent = total + '개 중에 ' + state.stars + '개를 맞혔어요!';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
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

  function showSay(text) { el.say.textContent = text; el.say.hidden = false; }
  function hideSay() { el.say.hidden = true; }
  function setLabel(text) { el.label.textContent = text; }

  function updateScore() {
    if (state.act === 'stick') el.score.textContent = '⭐ ' + state.stars;
    else el.score.textContent = '🧲';
  }

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + ((a.id === state.act) ? ' on' : '');
      var best = (a.id === 'stick') ? UI.readBest(BEST_KEY + '.stick') : null;
      b.innerHTML = '<img class="mode-art" src="' + a.art + '" alt="">' +
                    '<span class="mn">' + a.name + '</span>' +
                    '<span class="mb">' + (best ? ('⭐ ' + best.stars + '/' + best.total) : '') + '</span>';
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

  buildModeRow();

  el.startBtn.addEventListener('click', function () {
    if (window.TTS) TTS.unlock();
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    startGame();
  });

  el.againBtn.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    startGame();
  });

  el.speakBtn.addEventListener('click', function () { speak(state.prompt); });

  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '자석 놀이예요.'; } });
  });

  var back = Catalog.backHref('magnet.html');
  bindGo(el.backBtn, back);
  bindGo(el.startHome, back);
  bindGo(el.endModes, back);
  bindGo(el.endHome, 'index.html');

  function bindGo(btn, href) {
    btn.addEventListener('click', function () {
      if (window.TTS) TTS.cancel();
      window.location.href = href;
    });
  }

  /* ---------- 소리 ---------- */

  function josa(word, a, b) {
    var ch = word.charCodeAt(word.length - 1);
    if (ch < 0xAC00 || ch > 0xD7A3) return word + b;
    return word + (((ch - 0xAC00) % 28) ? a : b);
  }

  var speakSeq = 0;

  function speak(text, then) {
    var seq = ++speakSeq;
    var called = false;
    function once() {
      if (called) return;
      called = true;
      if (seq !== speakSeq) return;
      el.speakBtn.classList.remove('speaking');
      if (then) then();
    }
    if (!text || !window.TTS || !TTS.supported) {
      setTimeout(once, Math.min(12000, 900 + (text || '').length * 90));
      return;
    }
    el.speakBtn.classList.add('speaking');
    TTS.speak(text, LANG, { onend: once, wait: !!then });
    setTimeout(once, TTS.holdMs ? TTS.holdMs(text, 1000 + text.length * 200) : 1000 + text.length * 200);
  }

  /* ---------- 시작 ---------- */

  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(el.stage);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  fit();
  // 시작 화면 뒤에 보이는 그림 — 말굽자석과 클립
  obj = { o: ITEMS[0], y: tableY() - objSize() / 2, vy: 0, stuck: false };
  updateScore();
  setLabel('🧲 붙을까? 안 붙을까?');
  requestAnimationFrame(frame);
})();
