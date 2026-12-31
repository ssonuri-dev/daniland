/* =========================================================================
 * 다니랜드 - 다니의 유치원 (놀이, 2026-12-31 다은이: 마을의 유치원에 들어가 보고 싶어 · 다니가 선생님 · 같이 동화 보기)
 *
 * 다니가 선생님입니다. 교실의 물건을 누르면 그 놀이가 시작되고, ← 를 누르면 교실로 돌아옵니다(교실에서 한 번 더 누르면 시작 화면).
 *   · 등원   — 친구가 인사하면 가방을 받아 같은 그림의 고리에 걸기
 *   · 간식   — 바구니의 간식을 친구 넷에게 똑같이 나눠 주기 (모자라면 많은 접시를 눌러 하나씩 되돌림)
 *   · 피아노 — 건반 여덟 개를 누르면 친구들이 춤춤. 노래를 고르면 다음 건반이 반짝 (다른 건반을 눌러도 소리는 남)
 *   · 낮잠   — 이불 덮어 주기 → 토닥토닥 세 번 → 새근새근. 모두 잠들면 화면을 눌러 깨움
 *   · 동화   — 영어 책장의 그림책(js/books.js)을 우리말(ko)로 읽어 줌. 책을 더하면 여기에도 저절로 늘어남
 *   · 카드   — 같은 그림 두 장 찾기(6·12·16·20장). 뒤집으면 이름을 읽어 줌. 틀려도 도로 덮일 뿐, 다른 카드를 누르면 기다리지 않고 바로 덮임
 *   · 마당   — 그네 밀어 주기(열한 번 밀면 다음 사람, 다니도 탐)와 미끄럼틀(기다리는 친구나 다니를 누르면 올라가고, 꼭대기에서 누르면 내려옴)
 * 점수 · 돈 · 시간 제한 · 순서가 없습니다 — 넣지 마세요(사용자와 정함).
 *
 * 마을에 유치원을 지으면 누를 때 '들어가기' 가 나오고(village.js 의 KIND.school.go) 놀이 목록에도 보입니다(data.js 의 town: 'school').
 * 그림은 Codex(kinder/). 사람 그림은 모두 440×512 칸, 발(식탁 뒤는 허리)이 아래 끝 가운데.
 *   k<친구 1~4>-<자세>: bag 가방 메고 인사 · stand · dance · back 방석에 앉은 뒷모습 · table 허리 위 · eat 볼이 빵빵 · awake 이불 없이 누움 · sleep 이불 덮고 잠
 *   swing1·swing2 그네(줄이 칸 가운데, 앉은 높이 SEAT) · slide 미끄럼 · climb 사다리 (t- 도 같음)
 *   낮잠 배경(nap·nap-tall)은 매트처럼 위에서 내려다본 바닥 — 벽이 넓은 plain 에 놓으면 이불과 다니가 떠 보임(2026-12-31 사용자). NAP_FLOOR 는 바닥이 시작되는 높이
 *   t-<자세>: 다니 선생님. SPOTS·KEYS·PEGS·BLANKET 은 그림에서 잰 자리라 그림을 바꾸면 다시 재세요.
 * ========================================================================= */

(function () {
  // 교실에서 누를 곳 — 그림 픽셀 [왼쪽, 위, 폭, 높이]. CROP: 세로 화면은 그림 가운데만 씀
  var SPOTS = {
    wide: { door: [14, 150, 390, 470], piano: [405, 250, 225, 350], yard: [640, 130, 400, 350], story: [950, 190, 560, 450], snack: [20, 610, 480, 340], nap: [980, 650, 556, 260], cards: [670, 510, 170, 150] },
    tall: { door: [180, 340, 225, 260], piano: [615, 350, 195, 245], story: [480, 598, 335, 318], snack: [190, 635, 290, 210], nap: [485, 935, 350, 200], yard: [410, 330, 195, 220], cards: [560, 1175, 180, 135] }
  };
  // 이름표 자리 (그림 픽셀)
  var TAGS = {
    wide: { door: [165, 130], piano: [520, 235], story: [1320, 175], snack: [250, 965], nap: [1260, 925], yard: [845, 210], cards: [757, 512] },
    tall: { door: [265, 325], piano: [710, 335], story: [650, 925], snack: [330, 865], nap: [660, 1150], yard: [505, 352], cards: [648, 1292] }
  };
  var CROP = { wide: [0, 0, 1536, 1024], tall: [165, 150, 690, 1290] };
  var NAMES = { door: '등원', snack: '간식', piano: '피아노', nap: '낮잠', story: '동화', cards: '카드', yard: '마당' };
  var BOXAT = { wide: [755, 640, 150], tall: [648, 1286, 145] };   // 카드 상자 [가운데, 바닥, 폭]
  var NAP_FLOOR = { wide: 0.313, tall: 0.217 }, SEAT = 435, RIDE = [0, 't', 1, 2, 3];
  // 미끄럼틀 그림에서 잰 자리(폭·높이 비율): r 폭÷높이, deck 꼭대기 바닥, path 앉아서 내려오는 길
  var SLIDE = { r: 0.905, deck: 0.135, path: [[0.17, 0.17], [0.3, 0.17], [0.36, 0.22], [0.435, 0.37], [0.515, 0.535], [0.6, 0.7], [0.685, 0.85], [0.77, 0.935], [0.86, 0.965], [0.93, 0.97]] };
  function words(t) { return t.split(' ').map(function (v) { return v.split(':'); }); }
  var DECKS = [
    words('cat:고양이 dog:강아지 rabbit:토끼 bear:곰 panda:판다 lion:사자 elephant:코끼리 giraffe:기린 penguin:펭귄 frog:개구리 duck:오리 pig:돼지'),
    words('apple:사과 banana:바나나 strawberry:딸기 grapes:포도 watermelon:수박 peach:복숭아 pear:배 cherry:체리 pineapple:파인애플 lemon:레몬 kiwi:키위 orange:오렌지'),
    words('car:자동차 bus:버스 train:기차 plane:비행기 ship:배 rocket:로켓 bike:자전거 helicopter:헬리콥터 fire-truck:소방차 truck:트럭 taxi:택시'),
    words('whale:고래 dolphin:돌고래 shark:상어 octopus:문어 crab:게 starfish:불가사리 seahorse:해마 turtle:거북 jellyfish:해파리 clownfish:흰동가리 shrimp:새우'),
    words('cookie:쿠키 cake:케이크 donut:도넛 ice-cream:아이스크림 pizza:피자 bread:빵 candy:사탕 juice:주스 sandwich:샌드위치 gimbap:김밥 cheese:치즈')
  ];
  var KEYS = [0.062, 0.26, 0.937, 0.83], PEGS = [[0.15, 0.74], [0.38, 0.74], [0.617, 0.74], [0.85, 0.74]], BLANKET = 0.58;
  var SIGN = ['하트', '클로버', '별', '꽃'], COLOR = ['#ff7a7a', '#5fbf8e', '#f2b01e', '#ff8fab'];
  var DOREMI = ['도', '레', '미', '파', '솔', '라', '시', '도'], FREQ = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
  var SONGS = [
    { name: '작은 별', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    { name: '비행기', notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 2, 2, 2, 1, 0, 1, 2, 2, 2, 1, 1, 2, 1, 0] },
    { name: '나비야', notes: [4, 2, 2, 3, 1, 1, 0, 1, 2, 3, 4, 4, 4] }
  ];
  // 브람스 자장가 [음, 박]
  var LULLABY = [[329.63, 0.5], [329.63, 0.5], [392, 1.5], [329.63, 0.5], [329.63, 0.5], [392, 1.5], [329.63, 0.5], [392, 0.5], [523.25, 1], [493.88, 1], [440, 1], [440, 0.6], [392, 1.6]];
  var FOODS = [['strawberry', '딸기를'], ['cookie', '쿠키를'], ['orange', '오렌지를'], ['cupcake', '컵케이크를']];
  var WOW = ['우와!', '재밌다!', '그래서요?', '두근두근!'];
  var HELLO = ['선생님, 안녕하세요!', '선생님, 저 왔어요!', '안녕하세요!', '선생님, 보고 싶었어요!'];

  function $(id) { return document.getElementById(id); }
  var canvas = $('canvas'), ctx = canvas.getContext('2d');
  var el = { stage: $('stage'), quest: $('questLabel'), start: $('startOverlay'), books: $('books'), tale: $('tale'), text: $('taleText'), songs: $('songs') };
  var IMG = {};
  function img(src) { if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; } return IMG[src]; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function art(n) { return img('kinder/' + n + '.webp'); }

  // wait: 조금 뒤에 할 일(놀이를 나가면 사라짐) · head: 머리 위 자리(그릴 때 적음 — 말풍선·누르기) · g: 놀이마다 쓰는 것
  var S = { act: 'room', on: false, t: 0, W: 0, H: 0, dpr: 1, says: [], fx: [], hop: {}, wait: [], head: {}, g: {}, pose: 'stand', poseTill: 0 };
  ['room', 'room-tall', 'plain', 'wall', 'table', 'piano', 'rack', 'plate', 'basket', 'door', 'cardbox', 'card', 'card-back', 'yard', 'yard-tall', 'nap', 'nap-tall', 'swing', 'slide'].forEach(art);
  ['stand', 'hello', 'clap', 'cheer', 'hush', 'read', 'ready', 'push', 'card', 'wow', 'swing1', 'swing2', 'slide', 'climb'].forEach(function (p) { art('t-' + p); });
  [1, 2, 3, 4].forEach(function (i) { ['stand', 'bag', 'dance', 'back', 'table', 'eat', 'awake', 'sleep', 'swing1', 'swing2', 'slide', 'climb'].forEach(function (p) { art('k' + i + '-' + p); }); art('bag' + i); });

  /* ---------- 공용 ---------- */

  function quest(t) { if (el.quest.textContent !== t) el.quest.textContent = t; }
  function sfx(n, a, b) { if (window.SFX && SFX[n]) SFX[n](a, b); }
  function voice(text, kid) { if (window.TTS && TTS.supported) TTS.speak(text, 'ko-KR', kid ? { wait: false, pitch: 1.5 } : { wait: false }); }
  function say(who, text, quiet) {   // who: 0~3 친구 · 't' 다니
    S.says = S.says.filter(function (b) { return b.who !== who; });
    S.says.push({ who: who, text: text, at: S.t });
    if (!quiet) voice(text, who !== 't');
  }
  function ask(text) { quest(text); voice(text); }
  function pose(p, sec) { S.pose = p; S.poseTill = S.t + sec; }
  function hop(k) { S.hop[k] = S.t; }
  function hopOf(k) { var d = S.t - (S.hop[k] === undefined ? -9 : S.hop[k]); return d < 0.5 ? Math.sin(d / 0.5 * Math.PI) : 0; }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function later(sec, fn) { S.wait.push({ at: S.t + sec, fn: fn }); }
  function star(x, y, n) { for (var i = 0; i < n; i++) S.fx.push({ x: x, y: y, vx: (Math.random() - 0.5) * 220, vy: -60 - Math.random() * 170, r: 9 + Math.random() * 9, t: S.t, life: 1.1, g: 260 }); }
  function allHop() { [0, 1, 2, 3].forEach(hop); }

  // 그림을 화면에 가득
  function cover(im, crop) {
    if (!ready(im)) return { x: 0, y: 0, s: 1 };
    var c = crop || [0, 0, im.naturalWidth, im.naturalHeight], s = Math.max(S.W / c[2], S.H / c[3]);
    var x = (S.W - c[2] * s) * 0.5 - c[0] * s, y = (S.H - c[3] * s) * 0.6 - c[1] * s;
    ctx.drawImage(im, x, y, im.naturalWidth * s, im.naturalHeight * s);
    return { x: x, y: y, s: s };
  }
  function shadow(x, y, w) { ctx.fillStyle = 'rgba(110,70,40,0.16)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.2, 0, 0, 7); ctx.fill(); }
  // 사람 — h: 칸 높이(서 있는 키). o: { flip, up 뜬 높이, rot, sx, sy }
  function person(name, x, y, h, o) {
    var im = art(name), w = h * 440 / 512; o = o || {};
    if (!ready(im)) return;
    ctx.save(); ctx.translate(x, y - (o.up || 0));
    if (o.rot) ctx.rotate(o.rot);
    ctx.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
    ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
  }
  function kid(i, p, x, y, h, o) {   // o.flat: 그림자 없음 · o.top: 머리끝 높이
    o = o || {}; o.up = (o.up || 0) + hopOf(i) * h * 0.09;
    if (!o.flat) shadow(x, y - h * 0.01, h * 0.15);
    if (o.sy === undefined) o.sy = 1 + 0.008 * Math.sin(S.t * 2.6 + i * 1.7);   // 숨쉬기
    person('k' + (i + 1) + '-' + p, x, y, h, o);
    S.head[i] = [x, y - h * (o.top || 0.95) - o.up, h];
  }
  function teacher(x, y, h, base) {
    var up = hopOf('t') * h * 0.08;
    shadow(x, y - h * 0.01, h * 0.15);
    person('t-' + (S.t < S.poseTill ? S.pose : base || 'stand'), x, y, h, { up: up, sy: 1 + 0.007 * Math.sin(S.t * 2.2) });
    S.head.t = [x, y - h * 0.93 - up, h];
  }
  function near(who, p) { var h = S.head[who]; return h && Math.abs(p.x - h[0]) < h[2] * 0.24 && p.y > h[1] - 6 && p.y < h[1] + h[2] * 0.95; }
  function ratio(n) { var im = art(n); return ready(im) ? im.naturalHeight / im.naturalWidth : 0.5; }
  function sprite(n, x, y, w, h) { var im = typeof n === 'string' ? art(n) : n; if (ready(im)) ctx.drawImage(im, x, y, w, h || w * im.naturalHeight / im.naturalWidth); }
  function inside(p, b) { return p.x > b[0] && p.x < b[0] + b[2] && p.y > b[1] && p.y < b[1] + b[3]; }
  function box(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function tag(text, x, y, on) {   // 이름표
    var size = S.W < 500 ? 17 : 21, w, h = size * 1.7;
    ctx.font = size + 'px Jua, sans-serif'; w = ctx.measureText(text).width + size * 1.4;
    x = Math.max(w / 2 + 4, Math.min(S.W - w / 2 - 4, x)); y = Math.max(h / 2 + 4, Math.min(S.H - h / 2 - 4, y));
    box(x - w / 2, y - h / 2, w, h, h / 2); ctx.fillStyle = on ? '#ffe3ea' : 'rgba(255,255,255,0.95)'; ctx.fill();
    ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#5a4636'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 1);
  }
  function tall() { return S.W / S.H < 0.95; }

  var ACTS = {};
  function open(act) {
    S.act = act; S.says = []; S.fx = []; S.wait = []; S.head = {}; S.hop = {}; S.poseTill = 0; S.g = {};
    if (window.TTS) TTS.cancel();
    el.books.hidden = act !== 'story'; el.tale.hidden = true; el.songs.hidden = act !== 'piano' && act !== 'cards';
    ACTS[act].start(); fit();
  }

  /* ---------- 교실 ---------- */

  ACTS.room = {
    start: function () { ask('무엇을 할까요?'); },
    draw: function () {
      var k = tall() ? 'tall' : 'wide', b = cover(art(k === 'tall' ? 'room-tall' : 'room'), CROP[k]), g = S.g, id, q, h;
      function X(v) { return b.x + v * b.s; }
      function Y(v) { return b.y + v * b.s; }
      g.box = {};
      for (id in SPOTS[k]) { q = SPOTS[k][id]; g.box[id] = [X(q[0]), Y(q[1]), q[2] * b.s, q[3] * b.s]; }
      q = BOXAT[k]; shadow(X(q[0]), Y(q[1] - 4), q[2] * b.s * 0.52); sprite('cardbox', X(q[0] - q[2] / 2), Y(q[1] - q[2] * 0.77), q[2] * b.s);
      if (k === 'wide') {
        h = 300 * b.s;
        kid(1, 'stand', X(615), Y(770), h * 0.86); kid(2, 'stand', X(905), Y(780), h * 0.86);
        kid(0, 'stand', X(580), Y(960), h); kid(3, 'stand', X(925), Y(970), h);
        teacher(X(752), Y(950), h * 1.16);
      } else {
        h = 200 * b.s;
        kid(1, 'stand', X(420), Y(1075), h * 0.95); kid(0, 'stand', X(245), Y(1085), h * 0.95); kid(2, 'stand', X(490), Y(1300), h); kid(3, 'stand', X(795), Y(1300), h);
        teacher(X(330), Y(1290), h * 1.2);
      }
      for (id in TAGS[k]) { q = TAGS[k][id]; tag(NAMES[id], X(q[0]), Y(q[1]) + Math.sin(S.t * 2.4 + q[0]) * 2.5, g.go === id); }
    },
    tap: function (p) {
      var g = S.g, id, i;
      if (g.go) return;
      if (near('t', p)) { hop('t'); pose('cheer', 1.2); return sfx('boing'); }
      for (i = 0; i < 4; i++) if (near(i, p)) { hop(i); sfx('boing'); return say(i, pick(['선생님!', '같이 놀아요!', '선생님 좋아요!', '안녕하세요!'])); }
      for (id in g.box) if (inside(p, g.box[id])) { enter(id); return; }
    }
  };
  function enter(id) { S.g.go = id; hop('t'); pose('cheer', 1); sfx('correct'); later(0.45, function () { open(id); }); }

  /* ---------- 등원 ---------- */

  // step: walk 걸어 들어옴 → hi 인사를 기다림 → wave → bag 가방 걸기 → fly
  ACTS.door = {
    start: function () { S.g = { n: 0, hung: [], step: 'walk', from: S.t, order: UI.shuffle ? UI.shuffle([0, 1, 2, 3]) : [2, 0, 3, 1] }; quest('친구를 맞아 줘요'); },
    geo: function () {
      var W = S.W, H = S.H, T = tall(), rw = Math.min(W * (T ? 0.94 : 0.56), H * (T ? 0.8 : 1)), h = Math.min(H * (T ? 0.36 : 0.5), W * 0.52);
      return { rx: T ? (W - rw) / 2 : W * 0.63 - rw / 2, ry: H * 0.05, rw: rw, rh: rw * ratio('rack'), h: h, y: H * 0.96, kx: W * (T ? 0.33 : 0.44), tx: W * (T ? 0.8 : 0.76), bag: rw * 0.17 };
    },
    peg: function (q, i) { return [q.rx + PEGS[i][0] * q.rw, q.ry + PEGS[i][1] * q.rh]; },
    step: function () {
      var g = S.g, i = g.order[g.n];
      if (g.step === 'walk' && S.t - g.from > 1.5) { g.step = 'hi'; hop(i); say(i, HELLO[g.n]); quest('친구를 눌러 인사해요'); }
    },
    draw: function () {
      var g = S.g, q = this.geo(), me = this, W = S.W, H = S.H, T = tall(), i, pg, k, f;
      cover(art('wall'));
      var dh = H * (T ? 0.42 : 0.66), dw = dh / ratio('door');
      sprite('door', T ? -dw * 0.2 : W * 0.03, H * (T ? 0.76 : 0.8) - dh, dw, dh);
      sprite('rack', q.rx, q.ry, q.rw, q.rh);
      for (i = 0; i < 4; i++) {
        pg = me.peg(q, i);
        if (g.step === 'bag' && i === g.order[g.n] && (g.miss || S.t - g.from > 6)) { ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pg[0], pg[1], q.rw * 0.06 * (1 + 0.14 * Math.sin(S.t * 6)), 0, 7); ctx.stroke(); }
        if (g.hung.indexOf(i) >= 0) sprite('bag' + (i + 1), pg[0] - q.bag / 2, pg[1] - q.bag * 0.06, q.bag);
      }
      g.hung.forEach(function (c, n) {   // 먼저 온 친구들은 뒤쪽에 나란히
        var d = ease((S.t - g['in' + c] - 0.4) / 1), x = W * (T ? 0.14 + n * 0.24 : 0.32 + n * 0.17), y = H * (T ? 0.73 : 0.76), up = d > 0 && d < 1 ? Math.abs(Math.sin(S.t * 9)) * 7 : 0;
        kid(c, g.party && S.t > g.party ? 'dance' : 'stand', q.kx + (x - q.kx) * d, q.y + (y - q.y) * d, q.h * (1 - 0.26 * d), { up: up, flip: !!g.party && Math.floor(S.t * 2 + n) % 2 === 1 });
      });
      teacher(q.tx, q.y, q.h * 1.14, g.party ? 'clap' : g.step === 'walk' || g.step === 'hi' ? 'hello' : 'stand');
      if (g.n > 3) return;
      i = g.order[g.n]; k = g.step === 'walk' ? ease((S.t - g.from) / 1.4) : 1;
      if (g.step !== 'walk' || S.t > g.from) kid(i, g.step === 'bag' || g.step === 'fly' ? 'stand' : 'bag', q.kx * k + W * 0.12 * (1 - k), q.y - H * 0.14 * (1 - k), q.h * (0.74 + 0.26 * k), { up: k < 1 ? Math.abs(Math.sin(S.t * 9)) * 8 : 0 });
      if (g.step === 'bag') {
        if (g.drag) { g.bx = g.drag.x; g.by = g.drag.y; } else { g.bx = (q.kx + q.tx) / 2; g.by = q.y - q.h * 0.4 + Math.sin(S.t * 3) * 4; }
        sprite('bag' + (i + 1), g.bx - q.bag * 0.6 + (g.miss && S.t - g.miss < 0.4 ? Math.sin(S.t * 40) * 6 : 0), g.by - q.bag * 0.68, q.bag * 1.2);
      } else if (g.step === 'fly') {
        f = ease((S.t - g.from) / 0.6); pg = me.peg(q, i);
        sprite('bag' + (i + 1), g.bx + (pg[0] - g.bx) * f - q.bag / 2, g.by + (pg[1] + q.bag * 0.5 - g.by) * f - q.bag * 0.56 - Math.sin(f * Math.PI) * 30, q.bag);
        if (f >= 1) this.done(i, pg);
      }
    },
    done: function (i, pg) {
      var g = S.g;
      g.hung.push(i); g['in' + i] = S.t; hop(i); sfx('thud'); star(pg[0], pg[1], 7);
      g.n++; g.step = 'walk'; g.from = S.t + 0.9; g.miss = 0; S.says = []; quest('친구를 맞아 줘요');
      if (g.n < 4) return;
      g.step = 'end'; quest('');
      later(1.5, function () { g.party = S.t; ask('모두 왔어요!'); pose('cheer', 2); hop('t'); sfx('finish'); star(S.W / 2, S.H * 0.45, 16); });
      later(6.5, function () { open('room'); });
    },
    hang: function (p) {   // 고리를 눌렀거나 가방을 끌어다 놓음
      var g = S.g, q = this.geo(), want = g.order[g.n], best = -1, bd = q.rw * 0.125, i, d;
      if (p.y > q.ry + q.rh + q.bag) return;
      for (i = 0; i < 4; i++) { d = Math.abs(p.x - this.peg(q, i)[0]); if (d < bd) { bd = d; best = i; } }
      if (best < 0) return;
      if (best === want) { g.step = 'fly'; g.from = S.t; return sfx('pop'); }
      g.miss = S.t; sfx('tap'); say(want, '나는 ' + SIGN[want] + '!');
    },
    tap: function (p) {
      var g = S.g, i = g.order[g.n], q = this.geo();
      if (g.step === 'hi') {
        g.step = 'wave'; pose('hello', 1.6); hop('t'); sfx('pop'); say('t', '어서 와요!');
        later(1.4, function () { g.step = 'bag'; g.from = S.t; sfx('bubble'); quest('같은 그림에 가방을 걸어요'); say(i, '나는 ' + SIGN[i] + '!'); });
      } else if (g.step === 'bag') {
        if (Math.abs(p.x - g.bx) < q.bag * 0.8 && Math.abs(p.y - g.by) < q.bag * 0.8) g.drag = { x: p.x, y: p.y };
        else this.hang(p);
      }
    },
    move: function (p) { if (S.g.drag) S.g.drag = { x: p.x, y: p.y }; },
    up: function (p) { var g = S.g; if (!g.drag) return; g.bx = p.x; g.by = p.y; g.drag = null; this.hang(p); }
  };

  /* ---------- 간식 ---------- */

  ACTS.snack = {
    start: function () {
      var each = 2 + Math.floor(Math.random() * 2), f = pick(FOODS);
      S.g = { each: each, left: each * 4, food: img('art/study/' + f[0] + '.webp'), has: [0, 0, 0, 0], fly: [] };
      ask(f[1] + ' 똑같이 나눠 줘요');
    },
    geo: function () {
      var W = S.W, H = S.H, T = tall(), tw = Math.min(W * (T ? 1.04 : 0.86), H * 1.5), top = H * (T ? 0.56 : 0.58), gap = tw * 0.235, th = Math.min(tw * ratio('table'), H * 0.3);
      return { tw: tw, th: th, top: top, gap: gap, x: function (i) { return W / 2 + (i - 1.5) * gap; }, kh: Math.min(gap * 1.42, H * 0.42), py: top + th * 0.23, pw: gap * (T ? 0.9 : 0.72), bw: Math.min(W * 0.56, H * 0.46, 330), by: H * 0.985, f: gap * (T ? 0.31 : 0.25) };
    },
    spot: function (q, i, n, many) {   // 접시 위 n 번째 자리
      var row = many < 3 ? many : 3, r = Math.floor(n / row), c = n % row, cnt = Math.min(row, many - r * row);
      return [q.x(i) + (c - (cnt - 1) / 2) * q.f * 0.8, q.py + q.f * 0.42 - r * q.f * 0.5];
    },
    pile: function (q, n) { var r = n < 5 ? 0 : n < 9 ? 1 : 2, c = n - [0, 5, 9][r], m = [5, 4, 3][r]; return [S.W / 2 + (c - (m - 1) / 2) * q.bw * 0.155, q.by - q.bw * 0.27 - r * q.bw * 0.1]; },
    draw: function () {
      var g = S.g, q = this.geo(), me = this, i, n, a, eating, ph = q.pw * ratio('plate') * 0.75;
      cover(art('plain'));
      teacher(S.W / 2, q.top + q.kh * 0.1, Math.min(q.top * 0.98, q.kh * 1.75), g.done ? 'clap' : 'stand');
      for (i = 0; i < 4; i++) {
        eating = g.eat && !g.full && g.has[0] < g.each;
        kid(i, eating ? 'eat' : 'table', q.x(i), q.top + q.th * 0.1, q.kh, { flat: true, sy: eating ? 1 - 0.018 * Math.sin(S.t * 15 + i) : undefined, sx: eating ? 1 + 0.014 * Math.sin(S.t * 15 + i) : 1 });
      }
      sprite('table', S.W / 2 - q.tw / 2, q.top, q.tw, q.th);
      for (i = 0; i < 4; i++) {
        if (!g.left && !g.done && !g.fly.length && g.has[i] > g.each) { ctx.fillStyle = 'rgba(255,120,150,' + (0.45 + 0.25 * Math.sin(S.t * 5)) + ')'; ctx.beginPath(); ctx.ellipse(q.x(i), q.py, q.pw * 0.56, ph * 0.62, 0, 0, 7); ctx.fill(); }
        sprite('plate', q.x(i) - q.pw / 2, q.py - ph / 2, q.pw, ph);
        n = g.has[i] - g.fly.filter(function (f) { return f.to === i; }).length;
        while (--n >= 0) { a = me.spot(q, i, n, g.has[i]); food(g.food, a[0], a[1], q.f); }
      }
      if (!g.done) {
        sprite('basket', S.W / 2 - q.bw / 2, q.by - q.bw * ratio('basket'), q.bw);
        for (n = 0; n < g.left; n++) { a = me.pile(q, n); food(g.food, a[0], a[1], q.bw * 0.18); }
        ctx.save(); ctx.beginPath(); ctx.rect(0, q.by - q.bw * ratio('basket') * 0.56, S.W, S.H); ctx.clip(); sprite('basket', S.W / 2 - q.bw / 2, q.by - q.bw * ratio('basket'), q.bw); ctx.restore();   // 바구니 앞쪽을 다시
      }
      g.fly.forEach(function (f) { var k = ease((S.t - f.t) / 0.42); food(g.food, f.a[0] + (f.b[0] - f.a[0]) * k, f.a[1] + (f.b[1] - f.a[1]) * k - Math.sin(k * Math.PI) * 50, q.f * 1.1); });
    },
    step: function () {
      var g = S.g, was = g.fly.length;
      g.fly = g.fly.filter(function (f) { return S.t - f.t < 0.42; });
      if (was && !g.fly.length && !g.left && !g.done) this.check();
      if (!g.eat || g.full || S.t < g.eat) return;
      if (g.has[0] > 0) { g.has = g.has.map(function (v) { return v - 1; }); g.eat = S.t + 1.5; return sfx('pop'); }   // 다 같이 한 개씩 냠냠
      g.full = true; allHop(); quest(''); say(1, '잘 먹었습니다!'); later(3.5, function () { open('room'); });
    },
    check: function () {
      var g = S.g, poor = 0;
      if (g.has.every(function (v) { return v === g.each; })) {
        g.done = true; sfx('finish'); star(S.W / 2, S.H * 0.4, 16); hop('t'); ask('똑같이 나눴어요!');
        return later(2.6, function () { g.eat = S.t + 0.3; ask('냠냠!'); });
      }
      g.has.forEach(function (v, i) { if (v < g.has[poor]) poor = i; });
      quest('많은 접시를 눌러요'); say(poor, g.has[poor] ? '나는 ' + ['', '한', '두', '세'][Math.min(3, g.has[poor])] + ' 개예요' : '나는 없어요');
    },
    tap: function (p) {
      var g = S.g, q = this.geo(), i = -1, n;
      if (g.done || p.y < q.top - q.kh) return;
      for (n = 0; n < 4; n++) if (Math.abs(p.x - q.x(n)) < q.gap / 2 && p.y < q.top + q.th * 0.75) i = n;
      if (i < 0) { if (g.left) say('t', '친구를 눌러요'); return; }
      if (!g.left) {   // 바구니가 비었음 — 많은 접시에서 하나 되돌림
        hop(i);
        if (g.has[i] <= g.each || g.fly.length) return;
        g.has[i]--; g.left++; sfx('tap'); return quest('적은 친구에게 줘요');
      }
      if (g.has[i] >= g.each + 2) { hop(i); return say(i, '나는 많아요!'); }
      g.left--; g.has[i]++; hop(i); sfx('pop');
      g.fly.push({ to: i, t: S.t, a: this.pile(q, g.left), b: this.spot(q, i, g.has[i] - 1, g.has[i]) });
    }
  };
  function food(im, x, y, w) { if (ready(im)) { var h = w * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, x - w / 2, y - h, w, h); } }

  /* ---------- 피아노 ---------- */

  ACTS.piano = {
    start: function () { S.g = { song: null, n: 0, down: {}, beat: 0, last: -9 }; ask('건반을 눌러요'); songBar(); },
    geo: function () {
      var w = Math.min(S.W * 0.99, 1150), h = Math.min(w * ratio('piano') * (tall() ? 1.7 : 1), S.H * 0.38), x = (S.W - w) / 2, y = S.H - h - 4;
      return { x: x, y: y, w: w, h: h, kx: x + KEYS[0] * w, kw: (KEYS[2] - KEYS[0]) * w / 8, ky: y + KEYS[1] * h, kh: (KEYS[3] - KEYS[1]) * h };
    },
    next: function () { var g = S.g; return g.song === null || g.rest ? -1 : SONGS[g.song].notes[g.n]; },
    draw: function () {
      var g = S.g, q = this.geo(), W = S.W, T = tall(), h = Math.min(q.y * (T ? 0.5 : 0.66), W * (T ? 0.42 : 0.3)), base = q.y - 8, nx = this.next(), on = S.t - g.last < 1.1, xs = T ? [0.14, 0.38, 0.62, 0.86] : [0.14, 0.32, 0.68, 0.86], i, x, press;
      cover(art('plain'));
      teacher(W / 2, T ? base - h * 0.72 : base, h * 1.14, on ? 'clap' : 'stand');
      for (i = 0; i < 4; i++) kid(i, on ? 'dance' : 'stand', W * xs[i], base, h, { flip: on && (g.beat + i) % 2 === 1, rot: on ? Math.sin(S.t * 8 + i) * 0.05 : 0 });
      sprite('piano', q.x, q.y, q.w, q.h);
      for (i = 0; i < 8; i++) {
        x = q.kx + q.kw * i; press = Math.max(0, 1 - (S.t - (g.down[i] === undefined ? -9 : g.down[i])) / 0.35);
        if (i === nx || press > 0) {
          ctx.globalAlpha = press > 0 ? press * 0.75 : 0.5 + 0.25 * Math.sin(S.t * 5); ctx.fillStyle = press > 0 ? '#ffb3c6' : '#ffd64a';
          box(x + q.kw * 0.06, q.ky + 2, q.kw * 0.88, q.kh * 0.95, 8); ctx.fill(); ctx.globalAlpha = 1;
        }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = Math.min(q.kw * 0.46, 32) + 'px Jua, sans-serif'; ctx.fillStyle = '#7a5b45'; ctx.fillText(DOREMI[i], x + q.kw / 2, q.ky + q.kh * 0.72 + press * 4);
        if (i === nx) { var z = Math.min(q.kw * 0.62, q.kh * 0.45); sprite(img('art/study/star.webp'), x + (q.kw - z) / 2, q.ky + q.kh * 0.06 + Math.sin(S.t * 5) * 4, z); }
      }
    },
    tap: function (p) {
      var g = S.g, q = this.geo(), i, right;
      if (p.y < q.y) { for (i = 0; i < 4; i++) if (near(i, p)) { hop(i); return sfx('boing'); } return; }
      i = Math.max(0, Math.min(7, Math.floor((p.x - q.kx) / q.kw))); right = i === this.next();
      sfx('note', FREQ[i], 0.7); g.down[i] = g.last = S.t; g.beat++; hop(g.beat % 4);
      S.fx.push({ note: true, c: COLOR[i % 4], x: q.kx + q.kw * (i + 0.5), y: q.y, vx: (Math.random() - 0.5) * 40, vy: -120, r: 30, t: S.t, life: 1.6, g: 0 });
      if (!right || ++g.n < SONGS[g.song].notes.length) return;
      g.rest = true;
      later(0.7, function () { g.last = S.t + 2; sfx('finish'); pose('cheer', 3); star(S.W / 2, S.H * 0.35, 18); allHop(); say(2, '선생님 최고!'); });
      later(4, function () { g.n = 0; g.rest = false; });
    }
  };
  function songBar() {
    bar([{ name: '마음대로' }].concat(SONGS).map(function (s, i) {
      var k = i ? i - 1 : null;
      return { name: s.name, on: S.g.song === k, go: function () { S.wait = []; S.g.song = k; S.g.n = 0; S.g.rest = false; quest(k === null ? '건반을 눌러요' : '별을 따라 눌러요'); songBar(); } };
    }));
  }
  function bar(list) {   // 아래 단추 줄 (피아노 노래 · 카드 장수)
    el.songs.innerHTML = '';
    list.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o.name; if (o.on) b.className = 'on';
      b.addEventListener('click', function () { sfx('tap'); o.go(); }); el.songs.appendChild(b);
    });
  }

  /* ---------- 낮잠 ---------- */

  // k[i]: { cover 이불 덮은 때(0 이면 아직), at 마지막 토닥, pat 토닥 수(3 이면 잠듦) }
  ACTS.nap = {
    start: function () { S.g = { k: [0, 1, 2, 3].map(function () { return { cover: 0, at: -9, pat: 0 }; }), dim: 0, at: S.W / 2, note: 0, noteAt: 0 }; ask('이불을 덮어 줘요'); },
    geo: function () {
      var W = S.W, H = S.H, T = tall(), im = art(T ? 'nap-tall' : 'nap'), iw = T ? 1024 : 1536, ih = T ? 1536 : 1024, s = Math.max(W / iw, H / ih);
      var fy = (H - ih * s) * 0.6 + ih * s * NAP_FLOOR[T ? 'tall' : 'wide'], h = T ? Math.min((H * 0.93 - fy) / 1.9, W * 0.62) : Math.min((H * 0.92 - fy) * 0.9, W * 0.29);   // fy: 벽과 바닥이 만나는 높이
      return { bg: im, fy: fy, h: h, w: h * 0.64, pos: [0, 1, 2, 3].map(function (i) { return T ? [W * (i % 2 ? 0.73 : 0.27), H * 0.985 - (i < 2 ? h * 0.96 : 0)] : [W * (0.14 + i * 0.24), H * 0.98]; }) };
    },
    draw: function () {
      var g = S.g, q = this.geo(), H = S.H, W = S.W, b = cover(q.bg), i, z, u, dy = Math.max(q.fy + H * 0.035, q.pos[0][1] - q.h * 0.86);
      ctx.fillStyle = 'rgba(28,42,92,' + (g.dim * 0.42) + ')'; ctx.fillRect(0, 0, W, H);
      if (g.sun) sprite(img('village/sun.webp'), W / 2 - H * 0.05, Math.max(5, b.y + 10 * b.s) + Math.sin(S.t * 2) * 3, H * 0.1);
      teacher(g.at, dy, Math.min(q.h * 0.86, dy * 1.02), g.all && !g.up ? 'hush' : 'stand');
      for (i = 0; i < 4; i++) {
        var o = g.k[i], x = q.pos[i][0], y = q.pos[i][1], d = S.t - o.at, sq = d < 0.3 ? Math.sin(d / 0.3 * Math.PI) * 0.025 : 0, n = 'k' + (i + 1) + '-', sleep = o.pat >= 3 && !g.up;
        var k = !o.cover ? 0 : g.up ? 1 - ease((S.t - g.up) / 0.8) : ease((S.t - o.cover) / 0.8);
        matShadow(x, y, q.h);
        if (!sleep) person(n + 'awake', x, y, q.h, { sy: 1 - sq });
        if (k > 0) {   // 이불이 발치에서 가슴까지 올라옴 (잠든 그림의 아래쪽만)
          ctx.save();
          if (!sleep) { ctx.beginPath(); ctx.rect(x - q.w, y - q.h * BLANKET * k, q.w * 2, q.h); ctx.clip(); }
          person(n + 'sleep', x, y, q.h, { sy: 1 - sq + (sleep ? 0.008 * Math.sin(S.t * 1.8 + i) : 0) }); ctx.restore();
        }
        S.head[i] = [x, y - q.h * 0.88, q.h];
        for (z = 0; sleep && z < 3; z++) {
          u = (S.t * 0.4 + z / 3 + i * 0.2) % 1; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.translate(x + q.w * (0.24 + u * 0.2), y - q.h * (0.78 + u * 0.16));
          ctx.fillStyle = '#fff'; ctx.strokeStyle = '#6d86c9'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.font = (16 + u * 14) + 'px Jua, sans-serif'; ctx.textAlign = 'center'; ctx.strokeText('z', 0, 0); ctx.fillText('z', 0, 0); ctx.restore();
        }
      }
    },
    step: function (dt) {
      var g = S.g, n = g.k.filter(function (o) { return o.pat >= 3; }).length, a;
      g.dim += ((g.up ? 0 : n / 4) - g.dim) * Math.min(1, dt * 1.6);
      if (g.tx !== undefined) g.at += (g.tx - g.at) * Math.min(1, dt * 5);
      if (!g.all || g.up || S.t < g.noteAt || S.t - g.all < 2.5) return;
      a = LULLABY[g.note % LULLABY.length]; sfx('note', a[0], a[1] * 0.75); g.note++;
      g.noteAt = S.t + a[1] * 0.75 + (g.note % LULLABY.length ? 0 : 2);
    },
    tap: function (p) {
      var g = S.g, q = this.geo(), i, j = -1, o;
      if (g.up) return;
      if (g.all) {
        if (S.t - g.all < 3) return;
        S.wait = []; g.sun = true; g.up = S.t; sfx('finish'); ask('일어나요!'); pose('cheer', 3); hop('t');
        later(1.6, function () { say(pick([0, 1, 2, 3]), '잘 잤다!'); }); later(5, function () { open('room'); }); return;
      }
      for (i = 0; i < 4; i++) if (Math.abs(p.x - q.pos[i][0]) < q.w * 0.54 && p.y < q.pos[i][1] && p.y > q.pos[i][1] - q.h * 0.92) j = i;
      if (j < 0) return;
      o = g.k[j]; g.tx = q.pos[j][0];
      if (!o.cover) { o.cover = S.t; sfx('puff'); return ask('토닥토닥 해 줘요'); }
      if (o.pat >= 3 || S.t - o.cover < 0.7 || S.t - o.at < 0.25) return;
      o.at = S.t; o.pat++; sfx('note', [392, 349.23, 329.63][o.pat - 1], 0.4);
      S.fx.push({ heart: true, x: p.x, y: p.y - 10, vx: 0, vy: -55, r: 14, t: S.t, life: 1.3, g: 0 });
      if (o.pat < 3) return;
      if (g.k.every(function (v) { return v.pat >= 3; })) { g.all = S.t; ask('쉿! 모두 잠들었어요'); later(7, function () { g.sun = true; quest('화면을 누르면 일어나요'); }); }
      else quest(g.k.some(function (v) { return !v.cover; }) ? '이불을 덮어 줘요' : '토닥토닥 해 줘요');
    }
  };

  function matShadow(x, y, h) {   // 바닥에 붙은 매트 그림자
    ctx.save(); ctx.shadowColor = 'rgba(95,60,30,0.5)'; ctx.shadowBlur = h * 0.05; ctx.shadowOffsetY = h * 0.015; ctx.fillStyle = 'rgba(150,110,70,0.55)';
    ctx.beginPath(); ctx.moveTo(x - h * 0.17, y - h * 0.8); ctx.lineTo(x + h * 0.17, y - h * 0.8); ctx.lineTo(x + h * 0.205, y - h * 0.03); ctx.lineTo(x - h * 0.205, y - h * 0.03); ctx.closePath(); ctx.fill(); ctx.restore();
  }

  /* ---------- 그림 카드 (짝 맞추기) ---------- */

  // cards: { k 그림 번호, up 앞면인가, t 뒤집은 때, done 짝을 찾은 때 }
  ACTS.cards = {
    start: function () { this.deal(low() ? Math.min(12, S.memo || 12) : S.memo || 12); },
    deal: function (n) {
      var set = pick(DECKS.filter(function (d) { return d !== S.deck; })), list = mix(set).slice(0, n / 2);
      S.memo = n; S.deck = set;
      S.g = { list: list, open: [], from: S.t, found: 0, cards: mix(list.concat(list)).map(function (c) { return { c: c, up: false, t: -9, done: 0 }; }) };
      list.forEach(function (c) { img('art/study/' + c[0] + '.webp'); });
      ask('같은 그림을 찾아요'); cardBar();
    },
    geo: function () {
      var W = S.W, H = S.H, T = tall(), n = S.g.cards.length, a = 1.236, bx = T ? 8 : W * 0.21, bw = T ? W - 16 : W * 0.58, by = 8, bh = T ? H * 0.7 : H - 16, best = null, c, r, w, gap = Math.min(12, bw * 0.02), pad = Math.min(20, bw * 0.035);
      for (c = 2; c <= n; c++) {
        r = Math.ceil(n / c); if (n % c && n % c < c - 2) continue;   // 마지막 줄은 두 장까지만 모자라게
        w = Math.min((bw - pad * 2 - gap * (c - 1)) / c, (bh - pad * 2 - gap * (r - 1)) / r / a);
        if (!best || w > best.w) best = { w: w, c: c, r: r };
      }
      w = best.w; bw = best.c * w + (best.c - 1) * gap + pad * 2; bh = best.r * w * a + (best.r - 1) * gap + pad * 2;
      bx = (W - bw) / 2; by = T ? by : (H - bh) / 2;
      return { w: w, h: w * a, bx: bx, by: by, bw: bw, bh: bh, at: function (i) { return [bx + pad + (i % best.c) * (w + gap), by + pad + Math.floor(i / best.c) * (w * a + gap)]; } };
    },
    draw: function () {
      var g = S.g, q = this.geo(), W = S.W, H = S.H, T = tall(), i, o, a, f, k, face, im, z, ih, h, base = g.all ? 'dance' : 'stand';
      cover(art('plain'));
      if (T) {
        h = Math.min(H - q.by - q.bh - 4, W * 0.4); h = Math.min(h, H * 0.3);
        for (i = 0; i < 4; i++) kid(i, base, W * [0.11, 0.3, 0.7, 0.89][i], H * 0.985, h * 0.86, { flip: !!g.all && Math.floor(S.t * 3 + i) % 2 === 1 });
        teacher(W / 2, H * 0.985, h, g.all ? 'cheer' : 'card');
      } else {
        h = Math.min(H * 0.52, W * 0.27);
        kid(1, base, W * 0.155, H * 0.84, h * 0.8, { flip: !!g.all && Math.floor(S.t * 3) % 2 === 1 }); teacher(W * 0.075, H * 0.98, h, g.all ? 'cheer' : 'card');
        kid(2, base, W * 0.845, H * 0.84, h * 0.8, { flip: !!g.all && Math.floor(S.t * 3) % 2 === 1 }); kid(3, base, W * 0.94, H * 0.88, h * 0.82); kid(0, base, W * 0.89, H * 0.985, h * 0.86);
      }
      ctx.save(); ctx.shadowColor = 'rgba(90,55,30,0.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; ctx.fillStyle = '#d9a066'; box(q.bx - 5, q.by - 5, q.bw + 10, q.bh + 10, 24); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#eaf6ee'; box(q.bx + 3, q.by + 3, q.bw - 6, q.bh - 6, 18); ctx.fill();   // 나무 테두리를 두른 판
      for (i = 0; i < g.cards.length; i++) {
        o = g.cards[i]; a = q.at(i); f = Math.max(0, Math.min(1, (S.t - g.from - i * 0.05) / 0.25));
        k = Math.min(1, (S.t - o.t) / 0.32); face = k < 0.5 ? !o.up : o.up; z = S.t - o.done;
        ctx.save(); ctx.translate(a[0] + q.w / 2, a[1] + q.h / 2); ctx.scale(Math.max(0.02, Math.abs(Math.cos(k * Math.PI))) * f, f);
        if (o.done && z > 0 && z < 0.5) { k = 1 + 0.1 * Math.sin(z / 0.5 * Math.PI); ctx.scale(k, k); }
        sprite(face ? 'card' : 'card-back', -q.w / 2, -q.h / 2, q.w, q.h);
        im = img('art/study/' + o.c[0] + '.webp');
        if (face && ready(im)) { k = Math.min(q.w * 0.74 / im.naturalWidth, q.h * 0.74 / im.naturalHeight); ih = im.naturalHeight * k; ctx.drawImage(im, -im.naturalWidth * k / 2, -ih / 2, im.naturalWidth * k, ih); }
        ctx.restore();
      }
    },
    step: function () { if (S.g.shut && S.t > S.g.shut) this.shut(); },
    shut: function () { var g = S.g; g.open.forEach(function (o) { o.up = false; o.t = S.t; }); g.open = []; g.shut = 0; sfx('puff'); },
    tap: function (p) {
      var g = S.g, q = this.geo(), i, a, o, m;
      if (g.all) { if (S.t - g.all > 1.5) this.deal(S.memo); return; }
      for (i = 0; i < g.cards.length; i++) { a = q.at(i); if (inside(p, [a[0] - 4, a[1] - 4, q.w + 8, q.h + 8])) o = g.cards[i]; }
      if (!o) { for (i = 0; i < 4; i++) if (near(i, p)) { hop(i); sfx('boing'); return; } if (near('t', p)) { hop('t'); sfx('boing'); } return; }
      if (o.done || (o.up && !g.shut)) return;
      if (g.shut) { m = o.up; this.shut(); if (m) return; }   // 다른 카드를 누르면 기다리지 않고 바로 덮음
      o.up = true; o.t = S.t; g.open.push(o); sfx('tap'); voice(o.c[1]);
      if (g.open.length < 2) return;
      if (g.open[0].c !== o.c) { g.shut = S.t + 2.2; return; }
      g.open.forEach(function (c) { c.done = S.t + 0.35; }); g.open = []; g.found++;
      later(0.4, function () {
        sfx('correct'); star(a0(g, q, o)[0], a0(g, q, o)[1], 8); i = pick([0, 1, 2, 3]); hop(i); hop('t'); pose('wow', 1.2);
        if (g.found * 2 < g.cards.length) return say(i, pick(['찾았다!', '똑같아요!', '우와!']), true);
        g.all = S.t; allHop(); sfx('finish'); star(S.W / 2, S.H * 0.4, 20); ask('모두 찾았어요!');
        later(3, function () { quest('화면을 누르면 또 해요'); });
      });
    }
  };
  function a0(g, q, o) { var a = q.at(g.cards.indexOf(o)); return [a[0] + q.w / 2, a[1] + q.h / 2]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1, j, t; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function low() { return (document.documentElement.clientHeight || window.innerHeight) < 480; }   // 눕힌 폰은 카드가 너무 작아져서 12장까지
  function cardBar() { bar((low() ? [6, 12] : [6, 12, 16, 20]).map(function (n) { return { name: n + '장', on: S.memo === n, go: function () { S.wait = []; S.says = []; ACTS.cards.deal(n); } }; })); }

  /* ---------- 마당 (그네와 미끄럼틀) ---------- */

  // p[누구] = { st: wait 줄 서기(제자리로 걸어감) · swing · go 사다리로 · climb · top 꼭대기에서 기다림 · slide · land, at 그때, x, y }
  // 그네는 진짜 흔들이(진자) — 누르면 밀기를 모아 두었다가 뒤로 왔을 때 밀어 줌. 그래서 언제 눌러도 됨
  ACTS.yard = {
    start: function () {
      var q, g;
      g = S.g = { p: {}, line: [1, 2, 3], ride: 0, a: 0, v: 0, push: 0, total: 0, next: [], pushAt: -9 };
      [0, 1, 2, 3, 't'].forEach(function (w) { g.p[w] = { st: w ? 'wait' : 'swing', at: S.t }; });
      fit(); q = this.geo(); g.line.concat(['t']).forEach(function (w) { var h = ACTS.yard.home(q, w); g.p[w].x = h[0]; g.p[w].y = h[1]; });
      ask('마당에서 놀아요');
    },
    geo: function () {
      var W = S.W, H = S.H, T = tall(), F = T ? Math.min(H * 0.43, W * 0.68) : Math.min(H * 0.8, W * 0.4), sh = F * 0.95, sw = sh * SLIDE.r;
      var px = T ? W * 0.54 : W * 0.05 + F * 0.62, py = T ? H * 0.53 : H * 0.9, sx = W - sw - W * (T ? 0.03 : 0.035), sy = T ? H * 0.975 : H * 0.93;
      return { F: F, h: F * 0.47, px: px, base: py, py: py - F + F * 0.05, L: F * 0.8, sx: sx, top: sy - sh, sy: sy, sw: sw, sh: sh, T: T };
    },
    home: function (q, w) {   // 줄 서는 자리 (선생님은 그네 뒤)
      if (w === 't') return [q.px - q.F * 0.43, q.base + q.h * 0.06];
      var i = S.g.line.indexOf(w), d = q.T ? 0.26 : 0.36;
      if (i > 2) return [q.px - q.F * 0.43, q.base + q.h * 0.06];   // 다니가 그네를 타면 넷째 친구가 밀어 줌
      return [q.sx - q.h * (0.24 + d * i), q.sy + q.h * (i % 2 ? 0.02 : -0.05)];
    },
    on: function (q, u) { return [q.sx + u[0] * q.sw, q.top + u[1] * q.sh]; },
    chute: function (q, k) {   // 미끄럼틀 위 k(0~1) 자리와 기울기
      var P = SLIDE.path, i = 0, len = [], sum = 0, d, a, b;
      for (; i < P.length - 1; i++) { d = Math.sqrt(Math.pow((P[i + 1][0] - P[i][0]) * SLIDE.r, 2) + Math.pow(P[i + 1][1] - P[i][1], 2)); len.push(d); sum += d; }
      k *= sum; for (i = 0; i < len.length - 1 && k > len[i]; i++) k -= len[i];
      k = Math.min(1, k / len[i]); a = this.on(q, P[i]); b = this.on(q, P[i + 1]);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])];
    },
    busy: function () { var p = S.g.p, w; for (w in p) if (/go|climb|top|slide/.test(p[w].st)) return w; return null; },
    set: function (w, st) { S.g.p[w].st = st; S.g.p[w].at = S.t; },
    turn: function (w) {   // 미끄럼틀 탈 차례
      var g = S.g, b = this.busy();
      if (g.p[w].st !== 'wait') return;
      hop(w); sfx('pop');
      if (b !== null) { if (g.next.indexOf(w) < 0) g.next.push(w); return say(w, '다음은 나!'); }
      g.next = g.next.filter(function (n) { return n !== w; });
      if (w !== 't') { g.line.splice(g.line.indexOf(w), 1); }
      this.set(w, 'go');
    },
    step: function (dt) {
      var g = S.g, q = this.geo(), me = this, was = g.v, w2 = 5.6, amp, w, o, h, d, m, n;
      // 그네
      g.v += (-w2 * Math.sin(g.a) - g.v * (g.off ? 1.6 : 0.09)) * dt; g.a += g.v * dt;
      amp = Math.sqrt(g.a * g.a + g.v * g.v / w2);
      if (g.push && !g.off && ((was < 0 && g.v >= 0) || amp < 0.04)) {
        g.push--; g.total++; g.pushAt = S.t; if (g.ride === 't' && g.line.length > 3) hop(g.line[3]); if (amp < 0.62) g.v += amp < 0.04 ? 0.75 : 0.42; sfx('puff');
        if (g.total === 3) say(g.ride, '더 높이!'); else if (g.total === 7) say(g.ride, '하늘까지 가요!'); else if (g.total === 11) { say(g.ride, '이제 바꿔 줄게!'); g.off = S.t; g.push = 0; }
      }
      if (g.off && S.t - g.off > 1.5 && amp < 0.06) this.swap(q);
      // 걷기 · 미끄럼틀
      for (w in g.p) {
        o = g.p[w]; if (w !== 't') w = +w;
        if (o.st === 'wait' || o.st === 'go') {
          h = o.st === 'go' ? [q.sx - q.h * 0.06, q.sy] : this.home(q, w); d = h[0] - o.x; n = h[1] - o.y; m = Math.sqrt(d * d + n * n); o.walk = m > 3;
          if (o.walk) { n = Math.min(1, q.F * 0.75 * dt / m); o.x += d * n; o.y += (h[1] - o.y) * n; } else if (o.st === 'go') this.set(w, 'climb');
        } else if (o.st === 'climb' && S.t - o.at > 1.9) { this.set(w, 'top'); say(w, w === 't' ? '우와, 높다!' : pick(['우와, 높다!', '선생님, 여기예요!'])); quest('누르면 내려가요'); }
        else if (o.st === 'slide' && S.t - o.at > 1.15) { h = this.chute(q, 1); o.x = h[0]; o.y = q.sy + q.h * 0.02; this.set(w, 'land'); hop(w); sfx('boing'); star(o.x, o.y - q.h * 0.5, 9); say(w, pick(['또 탈래요!', '재밌다!', '야호!'])); }
        else if (o.st === 'land' && S.t - o.at > 1.1) { if (w !== 't') g.line.push(w); this.set(w, 'wait'); quest('마당에서 놀아요'); if (g.next.length) me.turn(g.next.shift()); }
      }
    },
    swap: function (q) {   // 그네를 다음 친구에게 (다니도 한 번)
      var g = S.g, o = g.p[g.ride], i, w, was = g.ride;
      for (i = 1; i < 5; i++) { w = RIDE[(RIDE.indexOf(g.ride) + i) % 5]; if (g.p[w].st === 'wait' && !g.p[w].walk && g.next.indexOf(w) < 0) break; w = null; }
      g.off = 0; g.total = 0; g.a = g.v = 0;
      if (w === null) return;
      o.x = q.px; o.y = q.base; this.set(was, 'wait'); if (was !== 't') g.line.push(was);
      if (w !== 't') g.line.splice(g.line.indexOf(w), 1);
      g.ride = w; this.set(w, 'swing'); hop(w); sfx('pop'); say(w, w === 't' ? '나도 탈래!' : '밀어 주세요!');
    },
    nm: function (w, p) { return (w === 't' ? 't-' : 'k' + (w + 1) + '-') + p; },
    big: function (q, w) { return q.h * (w === 't' ? 1.12 : 1); },
    draw: function () {
      var g = S.g, q = this.geo(), T = q.T, me = this, h, o, a, k, w, who, list;
      cover(art(T ? 'yard-tall' : 'yard'));
      // 그네
      shadow(q.px, q.base, q.F * 0.3); sprite('swing', q.px - q.F * 0.342, q.base - q.F, q.F * 0.684, q.F);
      h = this.big(q, g.ride); a = h * (512 - SEAT) / 512;
      ctx.save(); ctx.translate(q.px, q.py); ctx.rotate(-g.a);
      ctx.strokeStyle = '#a87842'; ctx.lineWidth = Math.max(2.5, h * 0.016); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, q.L); ctx.stroke();
      person(this.nm(g.ride, g.v > 0.05 || Math.abs(g.v) <= 0.05 && g.a > 0.2 ? 'swing1' : 'swing2'), 0, q.L + a, h); ctx.restore();
      S.head[g.ride] = [q.px + Math.sin(g.a) * q.L * 0.6 - h * 0.08, q.py + Math.cos(g.a) * q.L - h * 0.78, h];
      // 미끄럼틀
      shadow(q.sx + q.sw * 0.15, q.sy, q.sw * 0.18); shadow(q.sx + q.sw * 0.88, q.sy, q.sw * 0.14); sprite('slide', q.sx, q.top, q.sw, q.sh);
      list = [0, 1, 2, 3, 't'].filter(function (n) { return g.p[n].st !== 'swing'; }).sort(function (m, n) { return (g.p[m].y || 0) - (g.p[n].y || 0); });
      list.forEach(function (w) {
        o = g.p[w]; h = me.big(q, w); k = S.t - o.at; who = w;
        if (o.st === 'climb') {
          k = Math.min(1, k / 1.9); a = me.on(q, [0.13, SLIDE.deck]); o.y = q.sy + (a[1] - q.sy) * k;
          person(me.nm(w, 'climb'), q.sx - h * 0.08 + (a[0] - q.sx + h * 0.08) * Math.max(0, k * 5 - 4), o.y, h, { rot: Math.sin(k * 25) * 0.04 }); S.head[w] = [q.sx, o.y - h * 0.93, h];
        } else if (o.st === 'top') {
          a = me.on(q, SLIDE.path[0]); person(me.nm(w, 'slide'), a[0], a[1], h, { up: Math.abs(Math.sin(S.t * 5)) * h * 0.03 });
          ctx.save(); ctx.beginPath(); ctx.rect(q.sx - 2, q.top - 2, q.sw * 0.34, q.sh * 0.26); ctx.clip(); sprite('slide', q.sx, q.top, q.sw, q.sh); ctx.restore();   // 난간이 앞에 오게 S.head[w] = [a[0], a[1] - h * 0.72, h];
        } else if (o.st === 'slide') {
          a = me.chute(q, Math.pow(Math.min(1, k / 1.1), 1.8)); person(me.nm(w, 'slide'), a[0], a[1], h, { rot: Math.max(0, a[2] - 0.3) * 0.6 }); S.head[w] = [a[0], a[1] - h * 0.72, h];
        } else if (w === 't') {
          k = S.t - g.pushAt; shadow(o.x, o.y, h * 0.15);
          person(o.st === 'land' ? 't-cheer' : o.walk ? 't-stand' : g.ride !== 't' && k < 0.45 ? 't-push' : 't-ready', o.x + (k < 0.45 ? h * 0.05 : 0), o.y, h, { up: hopOf('t') * h * 0.08 + (o.walk ? Math.abs(Math.sin(S.t * 9)) * h * 0.04 : 0) }); S.head.t = [o.x, o.y - h * 0.93, h];
        } else kid(w, o.st === 'land' ? 'dance' : 'stand', o.x, o.y, h, { up: o.walk ? Math.abs(Math.sin(S.t * 9)) * h * 0.04 : 0 });
      });
    },
    tap: function (p) {
      var g = S.g, q = this.geo(), b = this.busy(), w, i, o;
      if (b !== null) { w = b === 't' ? b : +b; if (g.p[w].st === 'top' && (near(w, p) || inside(p, [q.sx, q.top, q.sw, q.sh]))) { this.set(w, 'slide'); sfx('puff'); return say(w, '슝!'); } }
      if (Math.abs(p.x - S.head[g.ride][0]) < q.h * 0.42 && p.y > S.head[g.ride][1] - 8 && p.y < q.base + q.h * 0.1) return this.shove();
      for (i = 0; i < 5; i++) { w = RIDE[i]; o = g.p[w]; if (o.st === 'wait' && near(w, p)) return this.turn(w); }
      if (inside(p, [q.sx, q.top, q.sw, q.sh])) { if (b === null && g.line.length) this.turn(g.line[0]); return; }
      if (inside(p, [q.px - q.F * 0.45, q.base - q.F, q.F * 0.9, q.F])) this.shove();
    },
    shove: function () { var g = S.g; if (g.off) return; g.push = Math.min(2, g.push + 1); sfx('tap'); }
  };

  /* ---------- 동화 ---------- */

  ACTS.story = {
    start: function () { bookGrid(); ask('어떤 책을 읽을까요?'); },
    draw: function () {
      var g = S.g, W = S.W, H = S.H, T = tall(), i, a, x, y, m, k, kh, w;
      cover(art('plain'));
      if (!g.book) return;
      a = T ? Math.min(W * 0.96, H * 0.62) : Math.min(H * 0.76, W * 0.5); x = T ? (W - a) / 2 : W * 0.61 - a / 2; y = H * 0.02; m = a * 0.022; w = a - 2 * m;
      kh = T ? Math.min(H * 0.3, W * 0.42) : H * 0.34; k = ease((S.t - g.turn) / 0.45);
      ctx.save(); ctx.shadowColor = 'rgba(90,55,30,0.3)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; ctx.fillStyle = '#fffdf7'; box(x, y, a, a, 18); ctx.fill(); ctx.restore();
      ctx.save(); box(x + m, y + m, w, w, 12); ctx.clip();
      if (g.old) sprite(img(g.old), x + m, y + m, w, w);
      if (g.old) { ctx.beginPath(); ctx.rect(g.back ? x : x + a * (1 - k), y, a * k, a); ctx.clip(); }
      sprite(img(page(g.p)), x + m, y + m, w, w); ctx.restore();
      if (g.old && k < 1) { ctx.fillStyle = 'rgba(255,253,247,0.95)'; ctx.fillRect(Math.max(x, Math.min(x + a - 16, g.back ? x + a * k - 8 : x + a * (1 - k) - 8)), y + m, 16, w); }
      g.pic = [x, y, a, a];
      teacher(W * (T ? 0.17 : 0.17), H * (T ? 0.99 : 0.9), T ? Math.min(H * 0.38, W * 0.56) : Math.min(H * 0.72, W * 0.36), g.end ? 'clap' : 'read');
      for (i = 0; i < 4; i++) kid(i, 'back', W * (T ? 0.42 + i * 0.165 : 0.38 + i * 0.15), H * (T ? 1 - (i % 2 ? 0 : 0.035) : 1), kh, { rot: Math.sin(S.t * 1.3 + i * 2) * 0.02, flat: true, top: 0.84 });
    },
    tap: function (p) {
      var g = S.g, i;
      if (!g.book) return;
      for (i = 0; i < 4; i++) if (near(i, p)) { hop(i); sfx('boing'); return say(i, pick(WOW), true); }
      if (inside(p, g.pic)) { star(p.x, p.y, 6); sfx('ping'); i = pick([0, 1, 2, 3]); hop(i); say(i, pick(WOW), true); }
    }
  };
  function page(n) { var b = S.g.book; return 'books/' + b.id + '/' + b.pages[n].img + '.webp'; }
  function bookGrid() {
    el.books.innerHTML = '';
    (window.BOOKS || []).forEach(function (b) {
      var d = document.createElement('button'); d.type = 'button';
      d.innerHTML = '<img src="' + b.coverBook + '" alt=""><span>' + b.titleKo + '</span>';
      d.addEventListener('click', function () { sfx('correct'); S.g = { book: b, p: 0, turn: S.t }; el.books.hidden = true; el.tale.hidden = false; quest(b.titleKo); show(); fit(); });
      el.books.appendChild(d);
    });
  }
  function show() {
    var g = S.g, t = g.book.pages[g.p].ko;
    el.text.textContent = t; el.text.scrollTop = 0; $('prevBtn').disabled = !g.p;
    if (g.p + 1 < g.book.pages.length) img(page(g.p + 1));
    voice(t);
  }
  function turn(d) {
    var g = S.g;
    if (!g.book || g.end || g.p + d < 0) return;
    if (g.p + d >= g.book.pages.length) {
      S.wait = []; g.end = true; sfx('finish'); star(S.W / 2, S.H * 0.4, 18); allHop(); say(pick([0, 1, 2, 3]), '또 읽어 주세요!');
      return later(4, function () { open('story'); });
    }
    g.old = page(g.p); g.p += d; g.back = d < 0; g.turn = S.t; S.says = []; sfx('puff'); show();
    if (d > 0) later(0.9, function () { var i = pick([0, 1, 2, 3]); hop(i); say(i, pick(WOW), true); });
  }
  $('prevBtn').addEventListener('click', function () { turn(-1); });
  $('nextBtn').addEventListener('click', function () { turn(1); });
  $('hearBtn').addEventListener('click', function () { if (S.g.book) voice(S.g.book.pages[S.g.p].ko); });

  /* ---------- 틀 ---------- */

  function fit() {
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0), sh = document.documentElement.clientHeight || window.innerHeight, bar = !el.tale.hidden ? el.tale : !el.songs.hidden ? el.songs : null;
    var pad = parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingBottom) || 0, dpr = Math.min(2, window.devicePixelRatio || 1);
    var h = Math.round(Math.max(180, sh - top - (bar ? bar.offsetHeight + 8 : 0) - pad - 4)), w;
    el.stage.style.height = h + 'px'; w = el.stage.clientWidth;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    S.W = w; S.H = h; S.dpr = dpr;
    el.books.classList.toggle('tall', tall());
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  function effects(dt) {
    var im = img('art/study/star.webp');
    S.fx = S.fx.filter(function (f) { return S.t - f.t < f.life; });
    S.fx.forEach(function (f) {
      f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      ctx.globalAlpha = Math.max(0, Math.min(1, (1 - (S.t - f.t) / f.life) * 2));
      if (f.heart) sprite(img('cake/heart.webp'), f.x - f.r, f.y - f.r, f.r * 2);
      else if (f.note) { ctx.font = f.r + 'px sans-serif'; ctx.fillStyle = f.c; ctx.textAlign = 'center'; ctx.fillText('♪', f.x + Math.sin(S.t * 5 + f.t) * 6, f.y); }
      else sprite(im, f.x - f.r, f.y - f.r, f.r * 2);
      ctx.globalAlpha = 1;
    });
  }
  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0, due;
    last = now; S.t += dt;
    if (S.on) {
      due = S.wait.filter(function (w) { return S.t >= w.at; });
      S.wait = S.wait.filter(function (w) { return S.t < w.at; });
      due.forEach(function (w) { w.fn(); });
      if (ACTS[S.act].step) ACTS[S.act].step(dt);
    }
    ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); ctx.clearRect(0, 0, S.W, S.H);
    ACTS[S.act].draw(); effects(dt);
    S.says.forEach(function (b) { var h = S.head[b.who]; if (h) Dani.bubble(ctx, h[0], Math.max(24, h[1] - 26), b.text, h[0] < S.W / 2 ? 1 : -1, S.t - b.at, S.W); });
  }

  function at(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', function (e) {
    if (!S.on) return;
    if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    ACTS[S.act].tap(at(e));
  });
  canvas.addEventListener('pointermove', function (e) { var A = ACTS[S.act]; if (S.on && A.move) A.move(at(e)); });
  ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function (e) { var A = ACTS[S.act]; if (S.on && A.up) A.up(at(e)); }); });
  canvas.addEventListener('touchend', function (e) { if (e.cancelable) e.preventDefault(); });   // 뒤따라오는 click 이 새로 뜬 책·단추를 누르지 않게
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // 놀이 중의 뒤로는 교실로 (동화는 책 고르기로) — 교실에서는 ui.js 가 시작 화면으로 보냄. 그보다 먼저 받으려고 window 에서 잡음
  function up() { open(S.act === 'story' && S.g.book ? 'story' : 'room'); }
  window.addEventListener('click', function (e) {
    if (!S.on || S.act === 'room' || !(e.target.closest && e.target.closest('#backBtn'))) return;
    e.stopImmediatePropagation(); e.preventDefault(); sfx('tap'); up();
  }, true);
  window.addEventListener('popstate', function (e) {
    if (!S.on || S.act === 'room') return;
    e.stopImmediatePropagation();
    try { history.pushState({ dlPlay: 1 }, ''); } catch (err) { /* 무시 */ }
    up();
  });
  function back() { window.location.href = /from=village/.test(location.search) ? 'village.html' : Catalog.backHref('kinder.html'); }   // 마을에서 들어왔으면 마을로
  [$('backBtn'), $('startHome')].forEach(function (b) { b.addEventListener('click', back); });
  $('startBtn').addEventListener('click', function () {
    if (window.TTS && TTS.unlock) TTS.unlock();
    if (window.SFX && SFX.unlock) SFX.unlock();
    el.start.hidden = true; S.on = true; open('room');
  });
  window.addEventListener('pagehide', function () { if (window.TTS) TTS.cancel(); });

  fit();
  requestAnimationFrame(frame);
})();
