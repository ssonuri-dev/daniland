/* =========================================================================
 * 다니랜드 - 다니의 시장 보기 (shop.html) — 사회
 *
 * 2026-12-08 사용자가 고른 사회 카드 넷 중 하나. 다니(js/dani.js, 장바구니를 든)가 엄마 심부름 쪽지를 들고
 * 가게 넷(문방구·과일 가게·빵집·채소 가게)을 돌며 물건을 고르고 돈을 냅니다. 뼈대는 js/playkit.js.
 *
 * 놀이 (단계)
 *   lv1 : 100원 동전만 — 물건 하나, 100~500원 (세기)
 *   lv2 : 100원·500원 동전과 1000원 지폐 — 물건 한두 개, 300~2500원 (딱 맞게 내기 · 모으기)
 *   lv3 : 거스름돈 — 1000원 한 장을 내고 거스름돈이 얼마인지 고르기 (100~900원)
 *   quiz: 열 문제
 * 딱 맞게 내야 합니다 — 많이 내면 '하나 빼 볼까요?', 모자라면 '조금 모자라요'. 별은 첫 번에 딱 맞게 냈을 때만.
 * 기록: daniland.best.shop.lv1 · .lv2 · .lv3 · .quiz · daniland.best.shop(카드의 ⭐ = 퀴즈)
 * 돈 그림은 진짜 돈 도안을 흉내 내지 않고 숫자만 적은 동그라미·네모입니다. 값은 놀이용(진짜 시세 아님).
 * ========================================================================= */

(function () {
  var SHOPS = [
    { id: 'stationery', name: '문방구', keeper: '👩', awn: '#ff6b6b',
      items: [{ e: '✏️', n: '연필', art: 'pencil' }, { e: '📒', n: '공책', art: 'notebook' }, { e: '🖍️', n: '크레파스', art: 'crayon' }, { e: '📏', n: '자', art: 'ruler' }, { e: '🎈', n: '풍선', art: 'balloon' }, { e: '🍬', n: '사탕', art: 'candy' }] },
    { id: 'fruit', name: '과일 가게', keeper: '👨‍🌾', awn: '#ffa94d',
      items: [
        { e: '🍎', n: '사과', word: 'apple' }, { e: '🍌', n: '바나나', word: 'banana' },
        { e: '🍊', n: '귤', word: 'mandarin' }, { e: '🍇', n: '포도', word: 'grapes' },
        { e: '🍓', n: '딸기', word: 'strawberry' }, { e: '🍑', n: '복숭아', word: 'peach' }
      ] },
    { id: 'bakery', name: '빵집', keeper: '🧑‍🍳', awn: '#c08552',
      items: [{ e: '🍞', n: '식빵', art: 'bread' }, { e: '🥐', n: '크루아상', art: 'croissant' }, { e: '🍩', n: '도넛', art: 'donut' }, { e: '🍰', n: '케이크', art: 'cake' }, { e: '🍪', n: '쿠키', art: 'cookie' }, { e: '🥯', n: '베이글', art: 'bagel' }] },
    { id: 'veg', name: '채소 가게', keeper: '👵', awn: '#51cf66',
      items: [{ e: '🥕', n: '당근', art: 'carrot' }, { e: '🥒', n: '오이', art: 'cucumber' }, { e: '🥔', n: '감자', art: 'potato' }, { e: '🌽', n: '옥수수', art: 'corn' }, { e: '🥦', n: '브로콜리', art: 'broccoli' }, { e: '🧅', n: '양파', art: 'onion' }] }
  ];
  var LEVELS = {
    lv1: { lo: 1, hi: 5, items: 1, money: [100] },
    lv2: { lo: 3, hi: 12, items: 2, money: [100, 500, 1000] },
    lv3: { lo: 1, hi: 9, items: 1, money: [] }
  };

  var QUIZ = [
    { e: '🪙', art: 'money:100', q: '100원짜리 동전 10개는 모두 얼마일까요?', a: ['1000원', '100원', '10원'], why: '100원이 열 개 모이면 1000원이에요.' },
    { e: '🪙', art: 'money:500', q: '500원은 100원짜리 동전 몇 개와 같을까요?', a: ['5개', '50개', '2개'], why: '100, 200, 300, 400, 500 — 다섯 개예요.' },
    { e: '🍬', art: 'art/study/candy.webp', q: '300원짜리 사탕을 사려면 100원짜리 동전이 몇 개 있어야 할까요?', a: ['3개', '30개', '1개'], why: '100원짜리 세 개면 300원이에요.' },
    { e: '🧾', art: 'shop/receipt.webp', q: '1000원을 내고 700원짜리 과자를 샀어요. 거스름돈은?', a: ['300원', '700원', '1700원'], why: '1000원에서 700원을 빼면 300원이 남아요.' },
    { e: '💵', art: 'money:1000', q: '1000원짜리 지폐 다섯 장은 모두 얼마일까요?', a: ['5000원', '500원', '1500원'], why: '1000원이 다섯 장이면 5000원이에요.' },
    { e: '🪙', art: 'money:500', q: '500원짜리 동전 두 개는 얼마일까요?', a: ['1000원', '500원', '200원'], why: '500원과 500원을 더하면 1000원이에요.' },
    { e: '🏷️', art: 'shop/price-tag.webp', q: '가격표에는 무엇이 적혀 있을까요?', a: ['물건의 값', '가게 주인 생일', '오늘 날씨'], why: '가격표를 보면 그 물건이 얼마인지 알 수 있어요.' },
    { e: '🧾', art: 'shop/receipt.webp', q: '물건을 사면 받는 영수증에는 무엇이 적혀 있을까요?', a: ['무엇을 얼마에 샀는지', '그림', '동화'], why: '영수증에는 산 물건과 값, 모두 얼마인지 적혀 있어요.' },
    { e: '🐷', art: 'shop/piggy-bank.webp', q: '돼지 저금통에 돈을 모으면 좋은 점은?', a: ['나중에 필요한 것을 살 수 있어요', '돼지가 배불러요', '돈이 사라져요'], why: '조금씩 모으면 나중에 꼭 필요한 것을 살 수 있어요.' },
    { e: '🛒', art: 'shop/cart.webp', q: '사고 싶은 게 많은데 돈이 모자라요. 어떻게 할까요?', a: ['꼭 필요한 것부터 골라요', '몰래 가져가요', '떼를 써요'], why: '돈이 모자라면 꼭 필요한 것부터 고르고, 나머지는 돈을 모아서 사요.' },
    { e: '💳', art: 'shop/card.webp', q: '카드로 물건을 사면 돈은 어디서 나갈까요?', a: ['은행에 넣어 둔 내 돈', '공짜예요', '가게 주인이 내요'], why: '카드로 사도 공짜가 아니에요. 은행에 넣어 둔 돈에서 나가요.' },
    { e: '🏪', art: 'shop/store.webp', q: '물건 값을 내는 곳을 뭐라고 할까요?', a: ['계산대', '놀이터', '침대'], why: '가게에서는 계산대에서 물건 값을 내요.' }
  ];

  var sh = { lv: 'lv1', list: [], idx: 0, shop: null, items: [], want: [], got: [], phase: 'pick', tray: [], firstTry: true, fly: [], total: 0, change: 0 };

  var K = Kit.create({
    bestKey: 'daniland.best.shop', actKey: 'daniland.shopAct', backFile: 'shop.html', title: '다니의 시장 보기',
    sample: '사과 하나에 500원이에요.',
    praise: ['심부름 대장!', '최고예요!', '척척박사!'],
    acts: [
      { id: 'lv1', name: '100원으로', art: 'art/mode/coin.webp', icon: '🪙', desc: '100원짜리로 내요', best: 'stars' },
      { id: 'lv2', name: '모아서 내기', art: 'art/mode/money.webp', icon: '💵', desc: '동전과 지폐로 내요', best: 'stars' },
      { id: 'lv3', name: '거스름돈', art: 'art/mode/change.webp', icon: '🧾', desc: '거스름돈을 받아요', best: 'stars' },
      { id: 'quiz', name: '퀴즈', art: 'art/english/quiz.webp', icon: '❓', desc: '열 문제를 풀어요', best: 'stars' }
    ],
    quiz: QUIZ, quizBg: ['#fff7e6', '#ffe8c2'], quizScene: { wide: 'art/quiz/shop-wide.webp', tall: 'art/quiz/shop-tall.webp' }, quizArt: drawQuizArt,
    start: startShop, step: step, draw: draw, tap: tap
  });
  var ctx = K.ctx;
  // 퀴즈 위 그림 (Kit 의 quizArt) — 'money:500' 이면 쟁반과 같은 돈(액수 적힘), 아니면 그림 파일
  var quizPics = {};
  function drawQuizArt(item, x, y, size) {
    if (!item.art) return false;
    if (item.art.indexOf('money:') === 0) {
      var v = +item.art.slice(6);
      coinOn(ctx, x, y, v, v >= 1000 ? size * 0.95 / 4.4 : size * 0.42 / (v === 500 ? 1.15 : 1));
      return true;
    }
    var im = quizPics[item.art];
    if (!im) { im = quizPics[item.art] = new Image(); im.src = item.art; }
    if (!(im.complete && im.naturalWidth)) return true;
    var k = size * 0.9 / Math.max(im.naturalWidth, im.naturalHeight);
    ctx.drawImage(im, x - im.naturalWidth * k / 2, y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
    return true;
  }
  // 물건 그림 — 영어 낱말이 있으면 낱말 그림(StudyArt), 없으면 art/study/<art>.webp. 이모지(e)는 그림을 못 받았을 때만
  var itemArt = new Map();
  SHOPS.forEach(function (shop) {
    shop.items.forEach(function (item) {
      var src = item.art ? 'art/study/' + item.art + '.webp' : StudyArt.src(item.word);
      if (!src || itemArt.has(item.n)) return;
      var image = new Image();
      image.src = src;
      itemArt.set(item.n, image);
    });
  });

  // 가게 안 배경 그림 (사용자가 그려 준 것, shop/<id>.jpg — 1672×941 정면, 긴 선반 하나 + 아래 계산대).
  // 그림이 있는 가게는 그 선반 위에 물건을 올리고, 아직 없는 가게는 캔버스 선반을 그립니다.
  var BG = {
    // 네 가게 모두 주인이 그림 안에 있음(keeper) — 이모지 주인을 안 얹음
    stationery: { src: 'shop/stationery.jpg', shelf: 0.387, counter: 0.657, keeper: true },
    fruit: { src: 'shop/fruit.jpg', shelf: 0.414, counter: 0.70, keeper: true },
    bakery: { src: 'shop/bakery.jpg', shelf: 0.414, counter: 0.70, keeper: true },
    veg: { src: 'shop/veg.jpg', shelf: 0.414, counter: 0.70, keeper: true }
  };
  // 세로 화면(폰)용 그림 — 긴 선반 두 줄이 그림에 있음(Codex, 2026-12-14). shelves = 두 선반 윗면, board = 선반 판 앞면 두께 (그림 높이 비율 — 그림을 바꾸면 다시 재기)
  var TALL = {
    stationery: { src: 'shop/stationery-tall.webp', shelves: [0.469, 0.596], board: 0.011, keeper: true },
    fruit: { src: 'shop/fruit-tall.webp', shelves: [0.476, 0.595], board: 0.011, keeper: true },
    bakery: { src: 'shop/bakery-tall.webp', shelves: [0.425, 0.568], board: 0.012, keeper: true },
    veg: { src: 'shop/veg-tall.webp', shelves: [0.469, 0.599], board: 0.012, keeper: true }
  };
  Object.keys(TALL).forEach(function (id) { var im = new Image(); im.src = TALL[id].src; TALL[id].im = im; });
  // 다니의 장바구니 (Codex, 2026-12-14 — 🧺 이모지가 폰에 따라 달걀 바구니로 보였음). 앞 테두리(front, 그림 아래 38%)를 산 물건 위에 겹쳐 그려 안에 담긴 것처럼
  var BASKET = new Image(), BASKET_FRONT = new Image();
  BASKET.src = 'shop/basket.webp'; BASKET_FRONT.src = 'shop/basket-front.webp';
  var BASKET_CUT = 0.62;
  // 돈 그림 (Codex, 2026-12-14 — 진짜 화폐 도안이 아닌 장난감 돈, 숫자는 그림 위에 적음)
  var MONEY = {};
  [100, 500, 1000].forEach(function (v) { var im = new Image(); im.src = 'shop/' + (v >= 1000 ? 'bill' : 'coin') + v + '.webp'; MONEY[v] = im; });
  function moneyArt(v) { var im = MONEY[v >= 1000 ? 1000 : v === 500 ? 500 : 100]; return im.complete && im.naturalWidth ? im : null; }
  // 돈 단추는 그림만 — 쟁반과 똑같이 액수를 적은 돈(coinOn)을 작은 캔버스에 그림. 이모지(🪙💵)는 폰마다 모양이 달라서 뺌.
  // values[k] 는 k번째 단추에 붙일 돈(null 이면 안 붙임)
  function moneyButtons(btns, values) {
    values.forEach(function (v, k) {
      var b = btns[k]; if (!b || v == null) return;
      var cv = document.createElement('canvas');
      cv.className = 'chip-icon money-icon' + (v >= 1000 ? ' bill' : '');
      cv.setAttribute('aria-hidden', 'true');
      b.textContent = '';   // 돈 그림에 액수가 적혀 있어 글자는 안 붙임 (2026-12-14 사용자)
      b.setAttribute('aria-label', won(v));
      b.classList.add('money-only');
      b.appendChild(cv);
      paintIcon(cv, v);
    });
  }
  function paintIcon(cv, v) {
    var w = cv.clientWidth || 34, h = cv.clientHeight || 34, d = Math.min(3, (window.devicePixelRatio || 1) * 1.5);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    var c = cv.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0);
    var r = v >= 1000 ? w / 4.4 : v === 500 ? h / 2 / 1.15 - 0.5 : h / 2 - 0.5;
    coinOn(c, w / 2, h / 2, v, r);
    var art = MONEY[v >= 1000 ? 1000 : v === 500 ? 500 : 100];
    if (!(art.complete && art.naturalWidth)) art.addEventListener('load', function () { paintIcon(cv, v); }, { once: true });
  }
  var BOARD = 0.026;   // 그림 선반 판의 앞면 두께 (그림 높이 비율) — 가격표를 이 앞면에 붙입니다
  Object.keys(BG).forEach(function (id) { var im = new Image(); im.src = BG[id].src; BG[id].im = im; });
  function bgOf(shop, tall) {
    var t = tall && shop && TALL[shop.id];
    if (t && t.im.complete && t.im.naturalWidth) return t;
    var b = shop && BG[shop.id];
    return b && b.im.complete && b.im.naturalWidth ? b : null;
  }
  // 화면을 덮게 그릴 자리 — 넘치는 가로는 선반·계산대가 남게 조금 오른쪽을, 넘치는 세로는 위(차양)를 더 자름
  function bgRect(b, W, H) {
    var iw = b.im.naturalWidth, ih = b.im.naturalHeight, k = Math.max(W / iw, H / ih), w = iw * k, h = ih * k;
    return { x: (W - w) * 0.6, y: (H - h) * 0.25, w: w, h: h };
  }

  function won(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }

  function startShop(lv) {
    sh.lv = lv;
    sh.list = UI.shuffle(SHOPS.slice());
    sh.idx = -1;
    K.state.stars = 0;
    K.score('⭐ 0');
    nextShop();
  }

  function nextShop() {
    sh.idx += 1;
    K.bar(sh.idx / sh.list.length);
    if (sh.idx >= sh.list.length) {
      var n = sh.list.length;
      K.say('심부름 끝!', 'cheer');
      return K.finish(K.state.stars, n, '가게 ' + n + '곳 중에 ' + K.state.stars + '곳에서 한 번에 딱 맞게 했어요!', 'daniland.best.shop.' + sh.lv);
    }
    var L = LEVELS[sh.lv];
    sh.shop = sh.list[sh.idx];
    sh.items = UI.shuffle(sh.shop.items.slice()).map(function (it) {
      return { e: it.e, n: it.n, word: it.word, p: (L.lo + Math.floor(Math.random() * (L.hi - L.lo + 1))) * 100 };
    });
    var nWant = L.items === 2 ? 1 + Math.floor(Math.random() * 2) : 1;
    sh.want = sh.items.slice(0, nWant);
    if (sh.lv === 'lv2' && nWant === 2 && sh.want[0].p + sh.want[1].p > 2500) sh.want[1].p = Math.max(100, 2500 - sh.want[0].p);
    sh.items = UI.shuffle(sh.items);
    sh.got = []; sh.tray = []; sh.phase = 'pick'; sh.firstTry = true; sh.fly = [];
    K.ctrl([]);
    var names = sh.want.map(function (w) { return w.n; });
    var t = sh.shop.name + '에 왔어요. 심부름 쪽지를 봐요. ' + (names.length > 1 ? K.josa(names[0], '과', '와') + ' ' + names[1] : names[0]) + '을 찾아서 눌러요!';
    t = t.replace(/(\S+)을 찾아서/, function (m, w) { return K.josa(w, '을', '를') + ' 찾아서'; });
    K.label('심부름: ' + sh.want.map(function (w) { return w.n; }).join(' · ') + ' — 찾아서 눌러요');
    K.say(sh.shop.name + '에 왔다!', 'jump');
    K.speak(t);
  }

  // 가로 화면은 다니가 왼쪽에 크게 서고, 세로(폰)는 선반이 위에 가로로 다 차고 다니는 아래 왼쪽에 작게 섭니다
  function shopGeom() {
    var W = K.W(), H = K.H(), tall = W < H * 0.9;
    var dh = tall ? K.clamp(H * 0.42, 90, 220) : K.clamp(H * 0.62, 100, 280);
    var left = tall ? 10 : dh * 0.55 + 16;
    var shelfTop = tall ? 64 + sh.want.length * 28 : 54, shelfBot = H * 0.56, counter = H * 0.62;
    var n = sh.items.length, cols = W - left > 520 ? 6 : 3, rows = Math.ceil(n / cols);
    var cw = (W - left - 16) / cols, rh = (shelfBot - shelfTop) / rows;
    var cell = Math.min(cw, rh), pos, b = bgOf(sh.shop, tall), bg = null, planks = [];
    if (b && b.shelves) {
      // 세로 그림 — 선반 두 줄이 그림에 있음. 둘째 줄은 다니 머리가 선반보다 높이 올라오면 다니 오른쪽에만
      bg = bgRect(b, W, H);
      var s1 = bg.y + bg.h * b.shelves[0], s2 = bg.y + bg.h * b.shelves[1], th = bg.h * b.board / 2;
      dh = Math.max(110, Math.min(dh, H - 8 - s2 - 14));   // 다니 머리가 아래 선반보다 낮게 — 짧은 폰에서 물건을 가리지 않게
      cols = 3;   // 그림의 선반 두 줄에 세 개씩
      var lo = left + 4, hi = Math.min(W - 6, bg.x + bg.w * 0.96), cwT = (hi - lo) / cols;
      var cellT = Math.min(cwT, (s2 - s1) * 1.25, 130);
      var head = H - 8 - dh, x2T = head < s2 + 4 ? dh * 0.62 + 14 : lo, cw2T = (hi - x2T) / cols, cell2T = Math.min(cellT, cw2T);
      counter = H * 0.62;
      pos = sh.items.map(function (it, i) {
        var row = Math.floor(i / cols), c0 = i % cols;
        if (row === 0) return { x: lo + (c0 + 0.5) * cwT, y: s1 - cellT * 0.2, s: cellT, tagY: s1 + th };
        return { x: x2T + (c0 + 0.5) * cw2T, y: s2 - cell2T * 0.2, s: cell2T, tagY: s2 + th };
      });
    } else if (b) {
      // 그림의 선반 위에 한 줄(폰은 두 줄 — 둘째 줄은 같은 나무 판을 하나 더 그림). 물건 밑동이 판에 닿게 놓습니다
      bg = bgRect(b, W, H);
      var surf = bg.y + bg.h * b.shelf, top = Math.max(shelfTop, bg.y + bg.h * 0.12);
      counter = bg.y + bg.h * b.counter;
      cell = Math.min(cw, (surf - top) * 1.3, 130);
      planks.push({ y: surf, x0: left - 4, x1: W - 6 });
      // 폰의 둘째 줄은 다니 머리에 안 닿게 다니 오른쪽에만, 계산대 위 주인 얼굴보다 위에 — 판을 하나 더 그림
      var x2 = dh * 0.66 + 14, cw2 = (W - 8 - x2) / cols, cell2 = Math.min(cell, cw2);
      if (rows > 1) planks.push({ y: Math.min(surf + cell * 1.15, counter - 52 - cell2 * 0.2), x0: x2 - 4, x1: W - 6 });
      pos = sh.items.map(function (it, i) {
        var row = Math.floor(i / cols), c0 = i % cols;
        var bt = bg.h * BOARD / 2;
        if (row === 0) return { x: left + (c0 + 0.5) * cw, y: surf - cell * 0.2, s: cell, tagY: surf + bt };
        return { x: x2 + (c0 + 0.5) * cw2, y: planks[1].y - cell2 * 0.2, s: cell2, tagY: planks[1].y + bt };
      });
    } else {
      pos = sh.items.map(function (it, i) {
        return { x: left + (i % cols + 0.5) * cw, y: shelfTop + (Math.floor(i / cols) + 0.45) * rh, s: cell };
      });
    }
    var tx = tall ? dh * 0.5 + 12 : left + 10;
    // 돈 쟁반은 그림 칸 아래쪽 위에 겹쳐 뜨는 단추 줄(#ctrl, js/ui.js) 바로 위에서 끝납니다 — 폰에서 단추가 두세 줄이 되면 쟁반을 덮었음
    var cover = coverOf(), trayBot = Math.min(H * 0.96, H - cover - 6);
    var trayTop = Math.min(H * 0.66, trayBot - 74);
    return { W: W, H: H, dh: dh, left: left, tall: tall, shelfTop: shelfTop, shelfBot: shelfBot, pos: pos, counter: counter, bg: bg, planks: planks,
             tray: { x: tx, y: trayTop, w: Math.min(W - tx - 10, 520), h: trayBot - trayTop } };
  }
  // 단추 줄이 그림 칸 아래를 가리는 높이 (겹쳐 뜨지 않거나 비었으면 0)
  function coverOf() {
    var c = K.el.ctrl;
    if (!c || c.hidden || !c.children.length || !c.classList.contains('over-stage')) return 0;
    return c.offsetHeight + 12;
  }

  function tap(x, y) {
    if (sh.phase !== 'pick') return;
    var g = shopGeom();
    for (var i = 0; i < sh.items.length; i++) {
      var p = g.pos[i], it = sh.items[i];
      if (sh.got.indexOf(it) >= 0) continue;
      if (Math.abs(x - p.x) > p.s * 0.45 || Math.abs(y - p.y) > p.s * 0.5) continue;
      if (sh.want.indexOf(it) < 0) {
        sh.firstTry = false;
        if (window.SFX) SFX.wrong();
        K.say(K.josa(it.n, '은', '는') + ' 쪽지에 없어!', 'shake');
        return;
      }
      sh.got.push(it);
      sh.fly.push({ item: it, x: p.x, y: p.y, t: 0 });
      if (window.SFX) SFX.pop();
      K.say(it.n + ' ' + won(it.p) + '!', 'jump');
      if (sh.got.length === sh.want.length) setTimeout(toPay, 700);
      return;
    }
  }

  function toPay() {
    sh.total = sh.want.reduce(function (s, w) { return s + w.p; }, 0);
    if (sh.lv === 'lv3') {
      sh.phase = 'change';
      sh.tray = [1000];
      sh.change = 1000 - sh.total;
      var opts = [sh.change];
      [100, -100, 200, -200].forEach(function (d) { var v = sh.change + d; if (v > 0 && v < 1000 && opts.length < 3 && opts.indexOf(v) < 0) opts.push(v); });
      var right = won(sh.change);
      opts = UI.shuffle(opts);
      K.ctrl(opts.map(function (v) { return { text: won(v), big: true, cls: 'change-pick', fn: function (b) { pickChange(won(v) === right, b); } }; }));
      var t = '모두 ' + won(sh.total) + '이에요. 다니는 1000원짜리 한 장을 냈어요. 거스름돈은 얼마일까요?';
      K.label('모두 ' + won(sh.total) + ' — 1000원을 내면 거스름돈은?');
      K.say('1000원 드릴게요!');
      K.speak(t);
      return;
    }
    sh.phase = 'pay';
    var L = LEVELS[sh.lv];
    var list = L.money.map(function (v) {
      return { text: won(v), big: true, cls: 'money', fn: function () { sh.tray.push(v); sh.tray.sort(function (a, b) { return b - a; }); if (window.SFX) SFX.tap(); } };
    });
    list.push({ text: '하나 빼기', big: true, cls: 'money money-act', fn: function () { if (sh.tray.length) { sh.tray.pop(); if (window.SFX) SFX.tap(); } } });
    list.push({ text: '내기', big: true, go: true, cls: 'money money-act', fn: pay });
    moneyButtons(K.ctrl(list), L.money);
    var t = '모두 ' + won(sh.total) + '이에요. 돈을 딱 맞게 올려놓고 내기를 눌러요.';
    K.label('모두 ' + won(sh.total) + ' — 딱 맞게 내요');
    K.speak(t);
  }

  function traySum() { return sh.tray.reduce(function (s, v) { return s + v; }, 0); }

  function pay() {
    if (sh.phase !== 'pay') return;
    var s = traySum();
    if (s === sh.total) return paid();
    sh.firstTry = false;
    if (window.SFX) SFX.wrong();
    var t = s < sh.total ? '조금 모자라요. ' + won(sh.total - s) + ' 더 내야 해요.' : '너무 많이 냈어요. ' + won(s - sh.total) + '만큼 빼 볼까요?';
    K.say(s < sh.total ? '앗, 모자라!' : '너무 많아!', 'shake');
    K.label(t);
    K.speak(t);
  }

  function paid() {
    sh.phase = 'done';
    if (sh.firstTry) { K.state.stars += 1; UI.confettiAt(K.el.stage); }
    if (window.SFX) SFX.correct();
    K.score('⭐ ' + K.state.stars);
    K.say('감사합니다!', 'cheer');
    var t = '딱 맞아요! 감사합니다, 또 오세요!';
    K.label(t);
    K.speak(t, function () { K.ctrl([{ text: sh.idx + 1 >= sh.list.length ? '집으로 ▶' : '다음 가게 ▶', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); nextShop(); } }]); });
  }

  function pickChange(ok, btn) {
    if (sh.phase !== 'change') return;
    if (window.TTS) TTS.cancel();
    if (!ok) {
      sh.firstTry = false; btn.disabled = true;
      if (window.SFX) SFX.wrong();
      K.say('다시 세어 볼까?', 'shake');
      K.toast('1000원에서 ' + won(sh.total) + '을 빼 봐요');
      return;
    }
    Array.prototype.forEach.call(K.el.ctrl.children, function (b) { b.disabled = true; });
    btn.classList.add('picked');
    sh.tray = [];
    for (var v = sh.change; v > 0; v -= 100) sh.tray.push(100);
    sh.phase = 'done';
    if (sh.firstTry) { K.state.stars += 1; UI.confettiAt(K.el.stage); }
    if (window.SFX) SFX.correct();
    K.score('⭐ ' + K.state.stars);
    K.say('거스름돈 ' + won(sh.change) + '!', 'cheer');
    var t = '맞아요! 1000원에서 ' + won(sh.total) + '을 빼면 ' + won(sh.change) + '이 남아요. 100원짜리 ' + (sh.change / 100) + '개를 돌려받았어요.';
    t = t.replace(won(sh.total) + '을', K.josa(won(sh.total), '을', '를'));
    K.label('거스름돈 ' + won(sh.change));
    K.speak(t, function () { K.ctrl([{ text: sh.idx + 1 >= sh.list.length ? '집으로 ▶' : '다음 가게 ▶', big: true, go: true, fn: function () { if (window.SFX) SFX.tap(); nextShop(); } }]); });
  }

  function step(dt) { sh.fly.forEach(function (f) { f.t += dt; }); }

  /* ---------- 그림 ---------- */

  function coin(x, y, v, r) { coinOn(ctx, x, y, v, r); }
  function coinOn(ctx, x, y, v, r) {
    var art = moneyArt(v);
    if (art) {
      var bw = v >= 1000 ? r * 4.4 : (v === 500 ? r * 1.15 : r) * 2, bh = bw * art.naturalHeight / art.naturalWidth;
      ctx.drawImage(art, x - bw / 2, y - bh / 2, bw, bh);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (v >= 1000) {
        // 지폐의 빈 타원 칸(가로 36% 자리, 폭 54% · 높이 70%) 안에 — 그림을 바꾸면 다시 재기
        var fs = Math.round(bh * 0.4);
        ctx.font = '800 ' + fs + 'px "Nanum Gothic", sans-serif';
        var tw = ctx.measureText('1,000').width;
        if (tw > bw * 0.44) { fs = Math.floor(fs * bw * 0.44 / tw); ctx.font = '800 ' + fs + 'px "Nanum Gothic", sans-serif'; }
        ctx.fillStyle = '#2f6f62';
        ctx.fillText('1,000', x - bw * 0.14, y + 1);
        return;
      }
      ctx.fillStyle = '#4a4652';
      ctx.font = '800 ' + Math.round((v === 500 ? r * 1.15 : r) * 0.62) + 'px "Nanum Gothic", sans-serif';
      ctx.fillText(String(v), x, y + 1);
      return;
    }
    if (v >= 1000) {
      var w = r * 3.2, h = r * 1.7;
      ctx.fillStyle = v >= 5000 ? '#ffcf8a' : '#9fd3ff';
      K.rr(x - w / 2, y - h / 2, w, h, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#244a6a'; ctx.font = '700 ' + Math.round(r * 0.75) + 'px "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(v), x, y + 1);
      return;
    }
    var rr = v === 500 ? r * 1.15 : r;
    var gr = ctx.createRadialGradient(x - rr * 0.3, y - rr * 0.3, 1, x, y, rr);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, v === 10 ? '#d49a5a' : '#b9c2cc');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, rr, 0, K.TWO_PI); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#3a3a48'; ctx.font = '700 ' + Math.round(rr * 0.62) + 'px "Nanum Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(v), x, y + 1);
  }

  function draw() {
    var W = K.W(), H = K.H();
    ctx.fillStyle = '#fff7ec'; ctx.fillRect(0, 0, W, H);
    if (!sh.shop) return;
    var g = shopGeom(), c = K.clock();
    if (g.bg) drawBgShop(g);
    else drawPlainShop(g);
    var memoW = g.tall ? 150 : Math.min(170, g.left + 40);
    drawRest(g, c, memoW);
  }
  function drawBgShop(g) {
    var W = g.W, b = bgOf(sh.shop, g.tall), r = g.bg;
    ctx.drawImage(b.im, r.x, r.y, r.w, r.h);
    // 폰의 둘째 줄 선반 — 그림의 선반과 같은 나무 판
    for (var k = 1; k < g.planks.length; k++) {
      var y = g.planks[k].y, x0 = g.planks[k].x0, x1 = g.planks[k].x1, th = Math.max(6, r.h * BOARD);
      ctx.fillStyle = 'rgba(120,70,20,0.18)'; ctx.fillRect(x0 + 4, y + th, x1 - x0 - 8, th * 0.8);
      ctx.fillStyle = '#d7924e'; K.rr(x0, y, x1 - x0, th, 2); ctx.fill();
      ctx.fillStyle = '#e9ad6c'; ctx.fillRect(x0 + 2, y, x1 - x0 - 4, th * 0.35);
      ctx.fillStyle = '#c47f3c'; [x0 + 18, x1 - 30].forEach(function (bx) { ctx.beginPath(); ctx.moveTo(bx, y + th); ctx.lineTo(bx + 12, y + th); ctx.lineTo(bx + 12, y + th * 3); ctx.fill(); });
    }
    sh.items.forEach(function (it, k) { drawItem(g, it, k, false); });
  }
  function drawItem(g, it, k, ledge) {
    var p = g.pos[k], c = K.clock();
    if (ledge) { ctx.fillStyle = '#c99a6b'; ctx.fillRect(p.x - p.s * 0.48, p.y + p.s * 0.28, p.s * 0.96, 5); }
    if (sh.got.indexOf(it) >= 0) { K.tag('✓', p.x, p.y, { size: 14, color: '#2f9e44' }); return; }
    var want = sh.phase === 'pick' && sh.want.indexOf(it) >= 0;
    drawItemArt(it, p.x, p.y - p.s * 0.05 + (want ? Math.sin(c * 3 + k) * 2 : 0), K.clamp(36, p.s * 0.46, p.s * 0.6));   // 폰의 좁은 칸도 그림은 36px 이상
    // 가격표 — 그림 가게는 선반 판 앞면에 붙은 이름표처럼, 캔버스 가게는 물건 아래
    K.tag(won(it.p), p.x, p.tagY != null ? p.tagY : p.y + p.s * 0.36, { size: K.clamp(p.s * 0.13, 11, 15), bg: '#fffbe6', color: '#c2410c' });
  }
  // 손 자리(0, 20) 아래로 매달린 바구니 — 손잡이 꼭대기가 손에 걸림. 단위는 다니 그림 픽셀(다니 키 ≈ 870)
  function drawBasket(c) {
    if (!(BASKET.complete && BASKET.naturalWidth)) return;
    var w = 250, x0 = -w / 2, y0 = -10, got = sh.got.filter(function (it) { return !sh.fly.some(function (f) { return f.item === it && f.t <= 0.7; }); });
    c.drawImage(BASKET, x0, y0, w, w);
    var rim = y0 + w * BASKET_CUT;
    got.forEach(function (it, k) {
      var n = got.length, dx = n > 1 ? (k / (n - 1) - 0.5) * w * 0.42 : 0;
      drawItemArtOn(c, it, dx, rim - 42 + (k % 2) * 10, 110);
    });
    if (BASKET_FRONT.complete && BASKET_FRONT.naturalWidth) c.drawImage(BASKET_FRONT, x0, rim, w, w * (1 - BASKET_CUT));
  }
  function drawItemArt(item, x, y, size) { drawItemArtOn(ctx, item, x, y, size); }
  function drawItemArtOn(ctx, item, x, y, size) {
    var image = itemArt.get(item.n);
    if (!image || !image.complete || !image.naturalWidth) {
      K.emoji(item.e, x, y, size);
      return;
    }
    var scale = size / Math.max(image.naturalWidth, image.naturalHeight);
    var width = image.naturalWidth * scale;
    var height = image.naturalHeight * scale;
    ctx.drawImage(image, x - width / 2, y - height / 2, width, height);
  }
  function drawPlainShop(g) {
    var W = g.W, H = g.H;
    // 차양
    var stripes = 10, sw = W / stripes;
    for (var i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : sh.shop.awn;
      ctx.beginPath(); ctx.moveTo(i * sw, 0); ctx.lineTo((i + 1) * sw, 0); ctx.lineTo((i + 1) * sw, 30); ctx.arc((i + 0.5) * sw, 30, sw / 2, 0, Math.PI); ctx.closePath(); ctx.fill();
    }
    K.tag(sh.shop.name, W / 2, 16, { size: 14 });
    // 선반 · 물건 · 가격표
    ctx.fillStyle = '#e8c79a'; ctx.fillRect(g.left - 8, g.shelfTop - 6, W - g.left, g.shelfBot - g.shelfTop + 12);
    sh.items.forEach(function (it, k) { drawItem(g, it, k, true); });
    // 계산대 · 주인
    ctx.fillStyle = '#b07a4a'; ctx.fillRect(g.left - 8, g.counter, W - g.left, H - g.counter);
    ctx.fillStyle = '#c98f5b'; ctx.fillRect(g.left - 8, g.counter, W - g.left, 10);
  }
  function drawRest(g, c, memoW) {
    var W = g.W, H = g.H;
    // 쪽지
    ctx.fillStyle = '#fffbe0'; ctx.save(); ctx.translate(10, 44); ctx.rotate(-0.04);
    K.rr(0, 0, memoW, 26 + sh.want.length * 28, 6); ctx.fill(); ctx.strokeStyle = '#e0c060'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#7a5a20'; ctx.font = '700 13px "Nanum Gothic", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('엄마 심부름', 8, 13);
    sh.want.forEach(function (w, k) {
      drawItemArt(w, 19, 40 + k * 28, 22);
      ctx.textAlign = 'left';
      ctx.font = '700 14px "Nanum Gothic", sans-serif'; ctx.fillStyle = sh.got.indexOf(w) >= 0 ? '#2f9e44' : '#3a2f3a';
      ctx.fillText((sh.got.indexOf(w) >= 0 ? '✓ ' : '') + w.n, 38, 40 + k * 28); ctx.fillStyle = '#7a5a20';
    });
    ctx.restore();
    // 돈 놓는 쟁반
    if (sh.phase !== 'pick') {
      var t = g.tray;
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; K.rr(t.x, t.y, t.w, t.h, 14); ctx.fill();
      // 쟁반이 낮아도 돈이 넘치지 않게 — 들어갈 때까지 크기를 줄임
      var r = K.clamp(t.h * 0.18, 14, 26);
      var label = sh.phase === 'change' || (sh.phase === 'done' && sh.lv === 'lv3') ? (sh.phase === 'change' ? '다니가 낸 돈' : '돌려받은 돈') : '낸 돈 ' + won(traySum());
      // '모두 n원' 은 이름표와 한 줄에 들어가면 위에, 아니면 아래 — 아래에 두면 돈 자리가 줄어 폰에서 돈이 손톱만 했음
      ctx.font = '700 14px "Nanum Gothic", sans-serif';
      var totalW = ctx.measureText('모두 ' + won(sh.total)).width + ctx.measureText(label).width + 50;
      var tagLow = totalW > t.w, low = tagLow ? 28 : 0;
      // 돈 하나의 폭(지폐 4.4r · 500원 2.3r · 100원 2r)대로 왼쪽부터 늘어놓고, 넘치면 다음 줄
      function wOf(v, r) { return v >= 1000 ? r * 4.4 : v === 500 ? r * 2.3 : r * 2; }
      function layout(r, put) {
        var rows = 1, lx = t.x + r * 0.8, y = t.y + Math.max(t.h * 0.42, 28 + r);   // '낸 돈' 이름표 아래부터
        sh.tray.forEach(function (v) {
          var wv = wOf(v, r);
          if (lx + wv > t.x + t.w - r * 0.6) { lx = t.x + r * 0.8; y += r * 2.1; rows++; }
          if (put) coin(lx + wv / 2, y, v, r);
          lx += wv + r * 0.3;
        });
        return rows;
      }
      for (; r > 9; r--) {
        if (Math.max(t.h * 0.42, 28 + r) + (layout(r) - 1) * r * 2.1 + r * 1.1 <= t.h - low) break;
      }
      layout(r, true);
      K.tag(label, t.x + 8, t.y + 14, { align: 'left', size: 13 });
      K.tag('모두 ' + won(sh.total), t.x + t.w - 8, tagLow ? t.y + t.h - 16 : t.y + 14, { align: 'right', size: 14, bg: '#fff3bf', color: '#c2410c' });
    }
    // 장바구니로 날아가는 물건
    var hp = Dani.hand(g.dh * 0.3 + 8, H - 8, g.dh, 'r');
    hp.y += g.dh * 0.15;   // 손이 아니라 바구니 안으로
    sh.fly.forEach(function (f) {
      if (f.t > 0.7) return;
      var k = f.t / 0.7;
      drawItemArt(f.item, K.lerp(f.x, hp.x, k), K.lerp(f.y, hp.y, k) - Math.sin(k * Math.PI) * 60, 40);
    });
    // 돈 내는 동안 말풍선('문방구에 왔다!'·'앗, 모자라!')이 쟁반을 덮지 않게 쟁반 위에서 끝냄
    var dopt = { hold: { e: '🧺', hand: 'r', size: 200, draw: drawBasket } };   // 바구니 그림을 받기 전엔 빈 손(이모지 🧺 는 폰마다 달라서 안 씀)
    if (sh.phase !== 'pick') dopt.bubbleMax = g.tray.y - 28;
    else if (g.bg && bgOf(sh.shop, g.tall).shelves) dopt.bubbleAt = { x: g.dh * 0.3 + 8 + g.dh * 0.2, y: H - 8 - g.dh * 0.8 };   // 고르는 동안은 얼굴 옆 — 머리 위는 선반 물건 자리
    K.dani(g.dh * 0.3 + 8, H - 8, g.dh, 1, dopt);
  }
})();
