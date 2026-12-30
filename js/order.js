/* =========================================================================
 * 다니랜드 - 아이스크림 주문 (영어 '문장·놀이', 2026-12-28 사용자)
 *
 * 놀이 과목의 아이스크림 가게 그림을 그대로 써서 영어로 주문을 주고받습니다. '재밌으면서도 다니가 익숙해지게'(사용자) —
 *   · sell 주문 받기 — "What flavor?" → "Mint, please!" 를 듣고 만듦. 주문 그림은 안 보여 주고(들어야 풀림), 두 번 틀리면 보여 줌.
 *     1단계 맛 하나 · 2단계 맛 둘 · 3단계 콘·컵 → 맛 → 토핑을 하나씩 물어봄. 손님 여섯이 한 판, 마지막 손님은 "More!" 하며 높은 탑을 쌓게 함.
 *   · buy 주문하기 — 다니가 손님. 누르면 "I want mango, please!" 가 되고 고른 대로 나옴. 정답 없음, 다 받으면 눌러서 냠냠.
 * 익숙해지게 하는 장치:
 *   · 문장 틀이 늘 같음(What flavor? / ___, please! / Here you are! / Thank you!) · 누른 것은 맞든 틀리든 제 이름을 말함
 *   · 맛 낱말은 셋에서 시작해 별 넷 이상이면 다음 판에 하나씩 늘어남. 새 낱말은 먼저 보여 주며 두 번 들려주고 첫 손님이 바로 주문함
 *   · 틀린 낱말은 더 자주 나옴(miss) — 한 번에 맞히면 줄어듦
 * 시간 제한 없음(손이 느림 — 기다림 막대를 넣지 마세요). 가만히 있으면 한 번 더 들려주고, 더 있으면 맞는 단추가 반짝입니다.
 * 우리말 뜻은 답이 되지 않게 맞힌(또는 누른) 뒤에만 적습니다. 소리는 모두 영어입니다.
 * ========================================================================= */

(function () {
  var LANG = 'en-US', GUESTS_PER = 6, SAVE_KEY = 'daniland.order', BEST_KEY = 'daniland.best.order';
  var COUNTER_V = { wide: 0.555, tall: 0.4565 };   // 배경 그림에서 판 뒤 끝 높이 (icecream.js 와 같음)

  // en: 낱말(단추) · ask: 주문할 때 말 — 맛은 이 차례로 늘어남
  var SCOOPS = [
    { id: 's-berry',   en: 'strawberry', ko: '딸기' },
    { id: 's-choco',   en: 'chocolate',  ko: '초코' },
    { id: 's-vanilla', en: 'vanilla',    ko: '바닐라' },
    { id: 's-mint',    en: 'mint',       ko: '민트' },
    { id: 's-mango',   en: 'mango',      ko: '망고' },
    { id: 's-cookie',  en: 'cookie',     ko: '쿠키' },
    { id: 's-rainbow', en: 'rainbow',    ko: '무지개' },
    { id: 's-soda',    en: 'soda',       ko: '소다' }
  ];
  var BASES = [
    { id: 'b-cone', en: 'cone', ask: 'a cone', ko: '콘' },
    { id: 'b-cup',  en: 'cup',  ask: 'a cup',  ko: '컵' }
  ];
  var TOPS = [
    { id: 't-cherry',   en: 'cherry',     ask: 'a cherry',     ko: '체리' },
    { id: 't-star',     en: 'star',       ask: 'a star',       ko: '별 과자' },
    { id: 't-bear',     en: 'gummy bear', ask: 'a gummy bear', ko: '곰 젤리' },
    { id: 't-sprinkle', en: 'sprinkles',  ask: 'sprinkles',    ko: '사탕 가루' }
  ];
  var GROUPS = { base: BASES, scoop: SCOOPS, top: TOPS }, ITEM = {};
  Object.keys(GROUPS).forEach(function (k) { GROUPS[k].forEach(function (o) { o.kind = k; ITEM[o.id] = o; }); });
  var Q = {
    base:  { en: 'Cone or cup?',  ko: '콘에 줄까요, 컵에 줄까요?' },
    scoop: { en: 'What flavor?',  ko: '무슨 맛?' },
    top:   { en: 'Any toppings?', ko: '토핑은요?' }
  };
  var YUM = [['Yummy!', '맛있다!'], ['So good!', '정말 맛있어!'], ['I love it!', '정말 좋아!']];

  var ACTS = [
    { id: 'sell', name: '주문 받기', art: 'art/english/menu-order.webp', desc: '듣고 만들어요' },
    { id: 'buy',  name: '주문하기',  art: 'icecream/s-mango.webp',       desc: '먹고 싶은 맛을 골라요' }
  ];
  var LEVELS = ['맛 하나', '맛 둘', '콘·맛·토핑'];

  var GUESTS = [
    { src: 'people/happy-boy.webp',   box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-girl.webp',  box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-cap.webp',   box: [0, 0, 1, 1], kid: true },
    { src: 'people/happy-band.webp',  box: [0, 0, 1, 1], kid: true },
    { src: 'people/grandma-wave.webp', box: [0.158, 0.059, 0.842, 0.957] },
    { src: 'people/grandpa.webp',     box: [0.197, 0.054, 0.785, 0.970] },
    { src: 'people/mom.webp',          box: [0.277, 0.059, 0.723, 0.957] }
  ];
  var CLERK = { src: 'people/staff.webp', box: [0.183, 0.056, 0.817, 0.959] };

  function $(id) { return document.getElementById(id); }
  var canvas = $('canvas'), ctx = canvas.getContext('2d');
  var el = { stage: $('stage'), tools: $('tools'), say: $('say'), hint: $('hint'), speakBtn: $('speakBtn'), bar: $('bar'), score: $('score'), backBtn: $('backBtn'),
    start: $('startOverlay'), modeRow: $('modeRow'), modeDesc: $('modeDesc'), levelRow: $('levelRow'), startBtn: $('startBtn'),
    end: $('endOverlay'), endStars: $('endStars'), endNew: $('endNew'), againBtn: $('againBtn') };

  var IMG = {};
  function img(src) { if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; } return IMG[src]; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  var art = IceArt.art;
  ['bg-wide', 'bg-tall', 'stand'].concat(Object.keys(ITEM)).forEach(art);
  GUESTS.concat([CLERK]).forEach(function (g) { img(g.src); });
  if (window.Dani) Dani.preload('dani', 'chef');

  /* ---------- 저장 — 아는 맛 수(n) · 소개한 수(seen) · 틀린 낱말 ---------- */

  var save = load();
  function load() {
    var d = { n: 3, seen: 0, miss: {} };
    try {
      var v = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (v) {
        if (v.n >= 3) d.n = Math.min(SCOOPS.length, Math.floor(v.n));
        if (v.seen >= 0) d.seen = Math.min(d.n, Math.floor(v.seen));
        if (v.miss) d.miss = v.miss;
      }
    } catch (e) { /* 무시 */ }
    return d;
  }
  function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 무시 */ } }

  function blank(base) { return { base: base || null, scoops: [], tops: [], at: {} }; }
  var state = {
    act: UI.loadValue('daniland.orderAct') === 'buy' ? 'buy' : 'sell',
    level: Math.max(1, Math.min(3, parseInt(UI.loadValue('daniland.orderLevel'), 10) || 1)),
    playing: false, busy: true, group: '', made: blank(), show: null,
    guest: null,       // { g, x, asks: [{ kind, need: [id…], say, again }], i, tries, missed, reveal, leaving }
    served: 0, stars: 0, prompt: '', touchAt: 0, nudge: 0, eating: false,
    t: 0, hopAt: -9, shakeAt: -9, noAt: -9, bub: null, W: 0, H: 0, dpr: 1
  };

  /* ---------- 말하기 — 새 말을 시작하면 앞의 이어 말하기는 끊김 ---------- */

  var seq = 0;
  function speak(text, then) {
    var my = ++seq, called = false, ms = 1200 + text.length * 90;
    function once() {
      if (called) return;
      called = true;
      if (my !== seq) return;
      el.speakBtn.classList.remove('speaking');
      if (then) then();
    }
    if (!window.TTS || !TTS.supported) { setTimeout(once, 700 + text.length * 40); return; }
    el.speakBtn.classList.add('speaking');
    TTS.speak(text, LANG, { onend: once, wait: !!then });
    setTimeout(once, TTS.holdMs ? TTS.holdMs(text, ms) : ms);
  }
  // 줄 하나 = [누가('g' 손님·점원, 'd' 다니, '' 아무도), 영어, 우리말] — 차례로 말하고 then
  function talk(lines, then) {
    var i = 0;
    (function next() {
      if (i >= lines.length) { if (then) then(); return; }
      var l = lines[i++];
      line(l[1], l[2]);
      state.bub = l[0] ? { who: l[0], text: l[1] } : null;
      speak(l[1], next);
    })();
  }
  function line(en, ko) { el.say.textContent = en; el.hint.textContent = ko || ''; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function word(o) { return o.ask || o.en; }
  function words(ids) { return ids.map(function (id) { return word(ITEM[id]); }).join(' and '); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- 고르는 단추 ---------- */

  function choices(kind) { return kind === 'scoop' && state.act === 'sell' ? SCOOPS.slice(0, save.n) : GROUPS[kind]; }
  function setGroup(kind, skip) {
    state.group = kind;
    el.tools.innerHTML = '';
    choices(kind).forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'ic-tool'; b.dataset.k = o.id;
      b.innerHTML = '<img src="icecream/' + o.id + '.webp" alt="" draggable="false"><span>' + o.en + '</span>';
      b.addEventListener('click', function () { choose(o); });
      el.tools.appendChild(b);
    });
    if (skip) {
      var n = document.createElement('button');
      n.className = 'ic-tool order-no'; n.innerHTML = '<span>No, thank you!</span>';
      n.addEventListener('click', noThanks);
      el.tools.appendChild(n);
    }
  }
  function clearTools() { state.group = ''; el.tools.innerHTML = ''; }
  function glowTool(id) { Array.prototype.forEach.call(el.tools.children, function (b) { b.classList.toggle('next', !!id && b.dataset.k === id); }); }
  // 놀이 내내 가장 많은 묶음에 맞춘 높이 — 묶음이 바뀌어도 그림 칸 크기가 그대로
  function toolsHeight() {
    var phone = (window.innerWidth || 800) <= 600, n = state.act === 'buy' ? SCOOPS.length + (phone ? 2 : 1) : Math.max(save.n, state.level === 3 ? TOPS.length : 0);
    var rows = Math.ceil(n / (phone ? 4 : 8));
    return rows * (phone ? 78 : 88) + (rows - 1) * (phone ? 6 : 8);
  }
  function put(o) {
    var m = state.made;
    if (o.kind === 'base') { m.base = o.id; m.at.base = state.t; }
    else if (o.kind === 'scoop') { m.at['s' + m.scoops.length] = state.t; m.scoops.push(o.id); }
    else { m.tops.push(o.id); m.at[o.id] = state.t; }
    if (window.SFX) SFX.pop();
  }

  /* ---------- 시작 ---------- */

  function begin() {
    unlock();
    el.start.hidden = true; el.end.hidden = true;
    state.made = blank('b-cone'); state.guest = null; state.show = null; state.bub = null; state.eating = false;
    state.served = 0; state.stars = 0; state.busy = true;
    el.score.style.visibility = el.bar.parentNode.style.visibility = state.act === 'buy' ? 'hidden' : '';
    el.score.textContent = '⭐ 0'; el.bar.style.width = '0%';
    line('', ''); el.speakBtn.hidden = !(window.TTS && TTS.supported);
    clearTools(); fit();
    state.playing = true;
    if (state.act === 'buy') return buyHello();
    intro(SCOOPS.slice(save.seen, save.n), nextGuest);
  }

  // 새 맛 소개 — 크게 보여 주고 두 번 들려줌
  function intro(list, then) {
    state.fresh = null;
    if (!list.length) return then();
    if (list.length === 1) state.fresh = list[0].id;
    setGroup('scoop');
    (function next(i) {
      if (i >= list.length) { state.show = null; save.seen = save.n; store(); clearTools(); return then(); }
      var o = list[i];
      state.show = { id: o.id, at: state.t }; glowTool(o.id); state.hopAt = state.t;
      if (window.SFX) SFX.bubble();
      talk([['', cap(o.en) + '!', o.ko], ['', cap(o.en) + '!', o.ko]], function () { next(i + 1); });
    })(0);
  }

  /* ---------- 주문 받기 ---------- */

  function pickFlavor(not) {
    var bag = [];
    SCOOPS.slice(0, save.n).forEach(function (o) {
      if (o.id === not) return;
      for (var k = 0; k < 1 + 2 * Math.min(2, save.miss[o.id] || 0); k++) bag.push(o.id);
    });
    return pick(bag);
  }
  function askFor(kind, ids, more) {
    var s = cap(words(ids)) + ', please!';
    return { kind: kind, need: ids.slice(), say: (more ? 'More! ' : '') + s };
  }
  function makeAsks() {
    var asks = [], a = state.fresh || pickFlavor(state.lastF);
    state.fresh = null; state.lastF = a;
    if (state.level === 3) asks.push(askFor('base', [pick(BASES).id]));
    if (state.served === GUESTS_PER - 1) {   // 마지막 손님 — 하나 얹을 때마다 '더!'
      asks.push(askFor('scoop', [a]));
      for (var i = 0; i < 3; i++) { a = pickFlavor(a); asks.push(askFor('scoop', [a], true)); }
    } else asks.push(askFor('scoop', state.level === 2 ? [a, pickFlavor(a)] : [a]));
    if (state.level === 3) asks.push(askFor('top', [pick(TOPS).id]));
    return asks;
  }
  function nextGuest() {
    if (state.served >= GUESTS_PER) return finish();
    var who = pick(GUESTS);
    if (state.last === who) who = GUESTS[(GUESTS.indexOf(who) + 1) % GUESTS.length];
    state.last = who; state.busy = true; state.bub = null;
    state.guest = { g: who, x: state.W * 1.2, asks: makeAsks(), i: 0, tries: 0, missed: false, reveal: false };
    state.made = blank(state.level === 3 ? null : 'b-cone');
    clearTools();
    if (window.SFX) SFX.ping();
    talk([['g', 'Hello!', '안녕하세요!']], ask);
  }
  function cur() { var q = state.guest; return q && !q.leaving && q.asks ? q.asks[q.i] : null; }
  // 다니가 묻고 손님이 대답 — 대답이 시작되면 바로 누를 수 있음
  function ask() {
    var a = cur(), q = state.guest, more = q.i > 0 && a.kind === 'scoop' && q.asks[q.i - 1].kind === 'scoop';
    state.busy = true; q.tries = 0; q.reveal = false;
    if (state.group !== a.kind) setGroup(a.kind);
    function answer() { state.busy = false; state.touchAt = state.t; state.nudge = 0; order(a.say); }
    if (more) return answer();
    talk([['d', Q[a.kind].en, Q[a.kind].ko]], answer);
  }
  function order(text) {
    state.prompt = text;
    line(text, '듣고 만들어요');
    state.bub = { who: 'g', text: text };
    speak(text);
  }

  function choose(o) {
    unlock();
    if (!state.playing || state.busy) return;
    state.touchAt = state.t; state.nudge = 0;
    if (state.act === 'buy') return buyPick(o);
    var a = cur(), q = state.guest, k = a ? a.need.indexOf(o.id) : -1;
    if (!a) return;
    glowTool(null);
    if (k < 0) {   // 누른 것은 제 이름을 말하고, 손님이 다시 말함
      q.missed = true; q.tries++; state.shakeAt = state.noAt = state.t;
      if (o.kind === 'scoop') a.need.forEach(function (id) { save.miss[id] = Math.min(3, (save.miss[id] || 0) + 1); });
      store();
      if (q.tries >= 2) q.reveal = true;
      if (window.SFX) SFX.creak();
      line(cap(o.en), o.ko);
      state.bub = null;
      speak(cap(o.en) + '.', function () { order('No, ' + words(a.need) + ', please!'); });
      return;
    }
    a.need.splice(k, 1);
    put(o);
    if (!q.tries && save.miss[o.id]) { save.miss[o.id]--; store(); }
    line(cap(o.en) + '!', o.ko);
    if (a.need.length) { state.prompt = cap(words(a.need)) + ', please!'; speak(cap(o.en) + '!'); return; }
    state.busy = true; state.hopAt = state.t; state.bub = null;
    speak(cap(o.en) + '!', function () {
      if (++q.i < q.asks.length) return ask();
      clearTools(); state.busy = false; state.touchAt = state.t;
      state.prompt = 'Here you are!';
      line('Here you are!', '손님을 눌러서 주어요');
      if (window.SFX) SFX.bubble();
    });
  }
  function done() { var q = state.guest; return state.act === 'sell' && !!q && !q.leaving && q.i >= q.asks.length; }
  function serve() {
    var q = state.guest, y = pick(YUM);
    state.busy = true;
    q.leaving = true; q.leaveAt = Infinity; q.made = state.made;
    state.made = blank(); state.hopAt = state.t;
    state.served++;
    if (!q.missed) { state.stars++; el.score.textContent = '⭐ ' + state.stars; }
    el.bar.style.width = (state.served / GUESTS_PER * 100) + '%';
    if (window.SFX) SFX.correct();
    if (state.served === GUESTS_PER) UI.confettiAt(el.stage);
    talk([['d', 'Here you are!', '여기 있어요!'], ['g', 'Thank you!', '고맙습니다!'], ['g', y[0], y[1]]], function () {
      q.leaveAt = state.t; state.bub = null;
      setTimeout(nextGuest, 900);
    });
  }
  function finish() {
    if (!state.playing) return;
    state.playing = false; state.guest = null;
    UI.saveBest(BEST_KEY + '.lv' + state.level, state.stars, GUESTS_PER);
    UI.saveBest(BEST_KEY, state.stars, GUESTS_PER);
    var grew = state.stars >= 4 && save.n < SCOOPS.length, o;
    if (grew) { save.n++; store(); o = SCOOPS[save.n - 1]; el.endNew.innerHTML = '<img src="icecream/' + o.id + '.webp" alt=""><span>' + o.en + '</span>'; }
    el.endNew.hidden = !grew;
    el.endStars.textContent = UI.starLine(state.stars, GUESTS_PER);
    el.end.hidden = false;
    if (window.SFX) SFX.finish();
  }

  /* ---------- 주문하기 (다니가 손님) ---------- */

  function buyHello() {
    state.guest = { g: CLERK, x: geom().gx };
    state.made = blank(); state.eating = false; state.busy = true;
    talk([['g', 'Hello!', '안녕하세요!']], function () { buyAsk('base', Q.base.en, Q.base.ko, false); });
  }
  function buyAsk(kind, en, ko, skip) {
    setGroup(kind, skip); state.busy = false; state.touchAt = state.t;
    state.prompt = en;
    talk([['g', en, ko]]);
  }
  function buyPick(o) {
    if (o.kind === 'top' && state.made.tops.indexOf(o.id) >= 0) return;
    state.busy = true;
    talk([['d', o.kind === 'scoop' ? 'I want ' + o.en + ', please!' : cap(word(o)) + ', please!', o.ko + ' 주세요!']], function () {
      var m = state.made;
      put(o); state.hopAt = state.t;
      if (o.kind === 'base') return buyAsk('scoop', 'What flavor do you want?', '무슨 맛을 줄까요?', false);
      if (o.kind === 'scoop' && m.scoops.length < 3) return buyAsk('scoop', 'Anything else?', '더 줄까요?', true);
      if (o.kind === 'scoop') return buyAsk('top', Q.top.en, Q.top.ko, true);
      if (m.tops.length < 2) return buyAsk('top', 'Anything else?', '더 줄까요?', true);
      buyGet([]);
    });
  }
  function noThanks() {
    unlock();
    if (state.busy) return;
    var no = ['d', 'No, thank you!', '괜찮아요!'];
    state.busy = true;
    if (state.group === 'top') return buyGet([no]);
    talk([no], function () { buyAsk('top', Q.top.en, Q.top.ko, true); });
  }
  function buyGet(before) {
    clearTools();
    talk(before.concat([['g', 'Here you are!', '여기 있어요!'], ['d', 'Thank you!', '고맙습니다!']]), function () {
      state.busy = false; state.eating = true; state.bub = null;
      state.prompt = 'Yummy!'; line('Yummy!', '눌러서 먹어요');
    });
  }
  function bite() {
    var m = state.made, y;
    if (state.busy || !m.base) return;
    if (m.tops.length) m.tops.pop(); else if (m.scoops.length) m.scoops.pop(); else m.base = null;
    state.hopAt = state.t;
    if (window.SFX) SFX.pop();
    if (m.base) { y = pick(YUM); line(y[0], y[1]); state.bub = { who: 'd', text: y[0] }; speak(y[0]); return; }
    state.busy = true; state.eating = false;
    talk([['d', 'All gone!', '다 먹었다!']], buyHello);
  }

  /* ---------- 진행 ---------- */

  function step(dt) {
    var g = geom(), q = state.guest, a = state.act === 'sell' && !state.busy && cur();
    if (q) q.x = q.leaving && state.t > q.leaveAt ? q.x + g.W * 0.7 * dt : q.x + (g.gx - q.x) * Math.min(1, dt * 3);
    // 가만히 있으면 — 한 번 다시 들려주고, 더 있으면 맞는 단추가 반짝
    if (a && state.nudge === 0 && state.t - state.touchAt > 10) { state.nudge = 1; order(cap(words(a.need)) + ', please!'); }
    if (a && state.nudge === 1 && state.t - state.touchAt > 20) { state.nudge = 2; glowTool(a.need[0]); }
  }

  /* ---------- 자리 (icecream.js 와 같은 짜임) ---------- */

  function fit() {
    var side = !!(window.Landscape && Landscape.on());
    el.tools.style.height = side ? '' : toolsHeight() + 'px';
    var top = el.stage.getBoundingClientRect().top + (window.scrollY || 0), screenH = document.documentElement.clientHeight || window.innerHeight;
    var under = side ? 0 : el.tools.offsetHeight + 8, pad = parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingBottom) || 0;
    var h = Math.round(Math.max(side ? 180 : 250, screenH - top - under - pad - 4)), w, dpr = Math.min(2, window.devicePixelRatio || 1);
    el.stage.style.height = h + 'px'; w = el.stage.clientWidth;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    state.W = w; state.H = h; state.dpr = dpr;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  function geom() {
    var W = state.W, H = state.H, tall = H > W * 1.05, bg = art(tall ? 'bg-tall' : 'bg-wide');
    var iw = tall ? 1024 : 1536, ih = tall ? 1536 : 1024, cv = tall ? COUNTER_V.tall : COUNTER_V.wide;
    var s = Math.max(W / iw, H / ih), bw = iw * s, bh = ih * s, by = Math.max(H - bh, Math.min(0, H * (tall ? 0.46 : 0.56) - cv * bh));
    var g = { W: W, H: H, tall: tall, bg: bg, bx: (W - bw) / 2, by: by, bw: bw, bh: bh, cy: by + cv * bh };
    if (tall) {
      g.dh = Math.min(H * 0.4, W * 0.62); g.dx = W * 0.2; g.ix = W * 0.66; g.ibase = H - H * 0.03; g.imax = H * 0.5;
      g.gx = W * 0.27; g.gh = Math.min(g.cy * 1.15, W * 0.72); g.sw = Math.min(W * 0.3, H * 0.17);
      g.bub = { x: W * 0.52, y: 12, w: W * 0.45 };
    } else {
      g.dh = Math.min(H * 0.8, W * 0.36); g.dx = Math.max(g.dh * 0.26, W * 0.13); g.ix = W * 0.4; g.ibase = H - H * 0.04; g.imax = H * 0.9;
      g.gx = W * 0.62; g.gh = Math.min(g.cy * 1.35, W * 0.36); g.sw = Math.min(W * 0.15, H * 0.27);
      g.bub = { x: W * 0.75, y: 12, w: W * 0.235 };
    }
    g.dfoot = H + g.dh * 0.05;
    return g;
  }

  /* ---------- 그리기 ---------- */

  function draw() {
    var g = geom(), q = state.guest, m = state.made;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0); ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#f7ece2'; ctx.fillRect(0, 0, g.W, g.H);
    if (ready(g.bg)) ctx.drawImage(g.bg, g.bx, g.by, g.bw, g.bh);
    if (q) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, g.W, g.cy); ctx.clip(); drawGuest(g, q); ctx.restore(); }

    // 만드는 아이스크림 (또는 소개하는 새 맛)
    var cup = m.base === 'b-cup', sw = g.sw, H1 = IceArt.heightOf(m), base = g.ibase, st;
    if (sw * H1 > g.imax) sw = g.imax / H1;
    if (state.show) {
      var k = Math.min(1, (state.t - state.show.at) / 0.3), z = g.sw * 1.7 * (k < 1 ? k * (2 - k) : 1 + Math.sin(state.t * 4) * 0.02);
      var s = IceArt.sizeOf(state.show.id, z), cy = g.H * (g.tall ? 0.62 : 0.5);
      glow(g.ix, cy, g.sw * 1.7);
      if (ready(s.im)) ctx.drawImage(s.im, g.ix - s.w / 2, cy - s.h / 2, s.w, s.h);
    } else {
      st = IceArt.sizeOf('stand', sw * 0.9);
      if (done() || state.eating) glow(g.ix, base - sw * H1 * 0.55, sw * 1.05);
      if (!cup && ready(st.im)) ctx.drawImage(st.im, g.ix - st.w / 2, base - st.h, st.w, st.h);
      if (cup) IceArt.draw(ctx, m, g.ix, base - sw * 0.02, sw, state.t);
      else if (m.base) {
        IceArt.draw(ctx, m, g.ix, base - st.h * 0.3, sw, state.t);
        if (ready(st.im)) {   // 받침 앞쪽을 다시 — 콘 끝이 구멍에 들어간 것처럼
          ctx.save(); ctx.beginPath(); ctx.rect(g.ix - st.w / 2, base - st.h * 0.7, st.w, st.h * 0.7); ctx.clip();
          ctx.drawImage(st.im, g.ix - st.w / 2, base - st.h, st.w, st.h); ctx.restore();
        }
      }
    }
    if (window.Dani) Dani.draw(ctx, g.dx, g.dfoot, g.dh, { wear: state.act === 'sell' ? 'chef' : undefined, jump: Dani.hop(state.t - state.hopAt, g.dh * 0.1, 0.5), shake: Math.max(0, 1 - (state.t - state.shakeAt) / 0.7) });
    if (state.bub && state.bub.who === 'd') {
      ctx.font = '24px Jua, sans-serif';
      var bw = ctx.measureText(state.bub.text).width + 36, bx = Math.max(8, Math.min(g.W - bw - 8, g.dx - g.dh * 0.15)), top = Math.max(6, g.dfoot - g.dh * 1.02 - 62);
      balloon(bx, top, bw, 46, Math.max(bx + 26, g.dx), top + 58, '#ff8fab');
      ctx.fillStyle = '#5a4636'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(state.bub.text, bx + bw / 2, top + 24);
    }
    if (state.bub && state.bub.who === 'g' && q && Math.abs(g.gx - q.x) < 80) drawOrder(g, q);
  }

  function glow(x, y, r) {
    var a = 0.6 + 0.25 * Math.sin(state.t * 5), gr = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.3);
    gr.addColorStop(0, 'rgba(255, 224, 110,' + a.toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255, 224, 110, 0)');
    ctx.fillStyle = gr; ctx.fillRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
  }
  function drawGuest(g, q) {
    var im = img(q.g.src), b = q.g.box;
    if (!ready(im)) return;
    var h = g.gh * (q.g.kid ? 0.9 : 1), full = h / (b[3] - b[1]), fw = full * im.naturalWidth / im.naturalHeight, foot = g.cy + h * 0.42;
    var walking = q.leaving ? state.t > q.leaveAt : Math.abs(g.gx - q.x) > 4, no = state.t - state.noAt;
    var bob = walking ? Math.abs(Math.sin(state.t * 8)) * h * 0.02 : q.leaving ? Math.abs(Math.sin(state.t * 6)) * h * 0.05 : 0;
    var x = q.x + (no < 0.6 && !q.leaving ? Math.sin(no * 32) * h * 0.02 : 0);
    ctx.drawImage(im, x - (b[0] + b[2]) / 2 * fw, foot - b[3] * full - bob, fw, full);
    if (q.made) { var H1 = IceArt.heightOf(q.made), sw = Math.min(h * 0.17, h * 0.5 / H1); IceArt.draw(ctx, q.made, x + h * 0.17, g.cy - bob - 2, sw); }
  }

  // 손님 말풍선 — 말한 글. 두 번 틀리면 그림도
  function drawOrder(g, q) {
    var b = g.bub, a = cur(), pics = q.reveal && a && !state.busy ? a.need : [], size = Math.min(34, Math.max(17, b.w * 0.125)), lines = [], w, rowH, h, y;
    ctx.font = size + 'px Jua, sans-serif';
    state.bub.text.split(' ').forEach(function (p) {
      var last = lines.length - 1, t = last >= 0 ? lines[last] + ' ' + p : p;
      if (last >= 0 && ctx.measureText(t).width < b.w - 28) lines[last] = t; else lines.push(p);
    });
    rowH = size * 1.25; w = pics.length ? Math.min(b.w * 0.36, 84) : 0;
    h = lines.length * rowH + 30 + w;
    balloon(b.x, b.y, b.w, h, b.x - 16, b.y + Math.min(h * 0.6, 56), '#e2d6c8');
    ctx.fillStyle = '#5a4636'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    y = b.y + 15 + rowH / 2;
    lines.forEach(function (t) { ctx.fillText(t, b.x + b.w / 2, y); y += rowH; });
    pics.forEach(function (id, i) {
      var s = IceArt.sizeOf(id, w * 0.86);
      if (s.h > w) { s.w *= w / s.h; s.h = w; }
      if (ready(s.im)) ctx.drawImage(s.im, b.x + b.w / 2 + (i - (pics.length - 1) / 2) * w - s.w / 2, y - rowH / 2 + 4, s.w, s.h);
    });
  }
  // 말풍선 — (tx, ty) 는 꼬리 끝(아래쪽이거나 왼쪽)
  function balloon(x, y, w, h, tx, ty, c) {
    var r = Math.min(20, h / 2 - 1);
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = c; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    if (ty > y + h) { ctx.lineTo(tx + 10, y + h); ctx.lineTo(tx, ty); ctx.lineTo(tx - 6, y + h); }
    ctx.arcTo(x, y + h, x, y, r);
    if (tx < x) { ctx.lineTo(x, ty + 9); ctx.lineTo(tx, ty); ctx.lineTo(x, ty - 9); }
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  /* ---------- 누르기 ---------- */

  canvas.addEventListener('pointerdown', function (e) {
    unlock();
    if (!state.playing || state.busy) return;
    var r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = geom();
    if (state.eating) { if (Math.abs(x - g.ix) < g.sw || Math.abs(x - g.dx) < g.dh * 0.3) bite(); return; }
    var onGuest = y < g.cy + 10 && x > g.gx - g.gh * 0.45;
    if (done()) { if (onGuest || Math.abs(x - g.ix) < g.sw) serve(); }
    else if (onGuest) replay();
  });
  function replay() {
    if (!state.playing || state.busy || !state.prompt) return;
    state.touchAt = state.t;
    if (cur()) order(state.prompt); else speak(state.prompt);
  }
  el.speakBtn.addEventListener('click', function () { unlock(); replay(); });

  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (window.TTS && TTS.unlock) TTS.unlock();
    if (window.SFX && SFX.unlock) SFX.unlock();
  }

  /* ---------- 시작 화면 ---------- */

  function buildStart() {
    el.modeRow.innerHTML = ''; el.levelRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + (a.id === state.act ? ' on' : '');
      b.innerHTML = '<span class="mi"><img class="mode-art" src="' + a.art + '" alt=""></span><span class="mn">' + a.name + '</span>';
      b.addEventListener('click', function () { state.act = a.id; UI.saveValue('daniland.orderAct', a.id); buildStart(); });
      el.modeRow.appendChild(b);
      if (a.id === state.act) el.modeDesc.textContent = a.desc;
    });
    el.levelRow.style.visibility = state.act === 'sell' ? '' : 'hidden';
    LEVELS.forEach(function (n, i) {
      var b = document.createElement('button');
      b.className = 'level-btn' + (i + 1 === state.level ? ' on' : '');
      b.innerHTML = UI.levelName(i + 1) + '<span class="lb">' + n + '</span>';
      b.addEventListener('click', function () { state.level = i + 1; UI.saveValue('daniland.orderLevel', String(i + 1)); buildStart(); });
      el.levelRow.appendChild(b);
    });
  }
  function back() { if (window.TTS) TTS.cancel(); window.location.href = Catalog.backHref('order.html'); }
  [el.backBtn, $('startHome'), $('endModes')].forEach(function (b) { b.addEventListener('click', back); });
  $('endHome').addEventListener('click', function () { window.location.href = 'index.html'; });
  el.startBtn.addEventListener('click', begin);
  el.againBtn.addEventListener('click', begin);
  window.addEventListener('pagehide', function () { if (window.TTS) TTS.cancel(); });

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; state.t += dt;
    if (state.playing) step(dt);
    draw();
  }
  buildStart();
  fit();
  requestAnimationFrame(frame);
})();
