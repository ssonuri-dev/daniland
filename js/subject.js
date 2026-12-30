/* =========================================================================
 * 다니랜드 - 과목 페이지
 *
 * 주소 예) subject.html?name=영어              과목의 카드 (묶음이 있으면 묶음 카드)
 *         subject.html?name=영어&group=단어 공부   그 묶음 안의 수업·놀이 카드
 *
 * 카드가 많은 과목은 js/data.js 의 SUBJECTS[].groups 로 한 층 더 나뉩니다 —
 * 과목 카드를 누르면 먼저 묶음 카드가 나오고, 묶음을 누르면 그 안의 카드가 나옵니다.
 * 묶음이 없는 과목(세계 · 놀이)은 카드가 바로 나옵니다.
 * ========================================================================= */

(function () {
  var el = {
    icon: document.getElementById('subjectIcon'),
    name: document.getElementById('subjectName'),
    up: document.getElementById('upBtn'),
    host: document.getElementById('lessons')
  };

  var subject = Catalog.find(UI.getParam('name'));

  // 없는 과목 주소로 들어왔으면 홈으로 되돌립니다.
  if (!subject) {
    window.location.replace('index.html');
    return;
  }

  var groupName = UI.getParam('group');
  var group = groupName ? Catalog.findGroup(subject.name, groupName) : null;

  // 없는 묶음 주소면 과목 페이지로 되돌립니다.
  if (groupName && !group) {
    window.location.replace(Catalog.href(subject.name));
    return;
  }

  var grid = document.createElement('div');
  grid.className = 'lesson-grid';

  // 우주 과목은 목록부터 까만 우주 — 그림도 사진처럼 (2026-12-09 사용자)
  if (subject.name === '우주') document.body.classList.add('space-catalog');

  if (group) {
    // 묶음 안의 카드 — ← 는 과목 페이지로
    document.title = group.name + ' · ' + subject.name + ' · 다니랜드 🐾';
    if (group.art) {
      el.icon.textContent = '';
      addArt(el.icon, group.art);
    } else el.icon.textContent = group.icon;
    el.name.textContent = group.name;
    el.up.href = Catalog.href(subject.name);
    el.up.classList.add('header-nav--back');
    el.up.title = subject.name;
    el.up.setAttribute('aria-label', subject.name + ' 과목으로 돌아가기');
    group.cards.forEach(function (card) { grid.appendChild(makeCard(card)); });
  } else {
    document.title = subject.name + ' · 다니랜드 🐾';
    if (subject.art) {
      el.icon.classList.add('subject-art', 'art-' + subject.art);
      el.icon.textContent = '';
    } else el.icon.textContent = subject.icon;
    el.name.textContent = subject.name;

    if (subject.groups.length) {
      // 묶음 카드 — 누르면 그 묶음의 카드가 나옵니다. 그 옆에 top 카드(어느 묶음에도 안 넣은 것)가 바로 놓입니다.
      subject.groups.forEach(function (g) { grid.appendChild(makeGroupCard(g)); });
      subject.top.forEach(function (card) { grid.appendChild(makeCard(card)); });
    } else {
      subject.cards.forEach(function (card) { grid.appendChild(makeCard(card)); });
    }
  }

  // 그림책 묶음(책 읽기)은 카드 대신 책장 — 책 표지가 나무 선반 위에 나란히 섭니다 (2026-12-09).
  var shelfCards = (group ? group.cards : []).filter(function (c) { return c.book; });
  if (group && shelfCards.length && shelfCards.length === group.cards.length) {
    makeShelf(shelfCards);
  } else {
    el.host.appendChild(grid);
  }

  /* ---------- 책장 ----------
   * 책은 모두 같은 크기이고, 한 층에 놓는 권수는 화면 폭으로 정합니다(폰 2 · 태블릿 3 · 넓으면 4).
   * 제목은 표지 위쪽 빈 하늘의 제목 판에 얹습니다 — 두 줄 칸에 고르게 나누고(text-wrap: balance),
   * 그래도 넘치면 글자를 조금씩 줄입니다(fitTitle). 우리말 제목은 선반 앞판에 작게. */
  function makeShelf(cards) {
    var shelf = document.createElement('div');
    shelf.className = 'bookshelf';
    el.host.appendChild(shelf);

    function perTier() {
      var w = shelf.clientWidth || window.innerWidth;
      return w < 520 ? 2 : (w < 820 ? 3 : 4);
    }

    var lastN = 0;
    function render() {
      var n = perTier();
      if (n === lastN) { fitAll(); return; }
      lastN = n;
      shelf.innerHTML = '';
      shelf.style.setProperty('--per', n);
      for (var i = 0; i < cards.length; i += n) {
        var tier = document.createElement('div');
        tier.className = 'shelf-tier';
        cards.slice(i, i + n).forEach(function (c) { tier.appendChild(makeBook(c)); });
        shelf.appendChild(tier);
      }
      fitAll();
    }

    function fitAll() {
      Array.prototype.forEach.call(shelf.querySelectorAll('.bs-title'), fitTitle);
    }

    render();
    window.addEventListener('resize', render);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  }

  function makeBook(card) {
    var slot = document.createElement('div');
    slot.className = 'shelf-slot';

    var a = document.createElement('a');
    a.className = 'shelf-book';
    a.href = card.href;
    a.setAttribute('aria-label', card.title + (card.book.titleKo ? ' · ' + card.book.titleKo : ''));
    a.addEventListener('click', function (e) { e.preventDefault(); openBook(a, card.href); });

    var img = document.createElement('img');
    img.className = 'bs-cover';
    img.src = card.book.cover;
    img.alt = '';
    a.appendChild(img);

    var plaque = document.createElement('div');
    plaque.className = 'bs-plaque';
    var t = document.createElement('span');
    t.className = 'bs-title';
    t.textContent = card.title;
    plaque.appendChild(t);
    a.appendChild(plaque);

    // 끝까지 읽은 책에는 책갈피 리본 (book.js 가 남기는 daniland.book.<id>.read)
    try {
      if (localStorage.getItem('daniland.book.' + card.book.id + '.read')) {
        var mark = document.createElement('span');
        mark.className = 'bs-ribbon';
        slot.appendChild(mark);   // 책 밖(아래)으로 늘어지게 — 책은 overflow 로 잘리므로 slot 에
      }
    } catch (e) {}

    slot.insertBefore(a, slot.firstChild);
    if (card.book.titleKo) add(slot, 'bs-ko', card.book.titleKo);
    return slot;
  }

  // 책을 누르면 — 책장이 옅어지며 책이 화면 가운데로 커지고, 표지가 넘어가는 것은 book.html 이 이어서 합니다 (2026-12-30).
  // (여기서 표지까지 넘기면 뒷면에 보여 줄 첫 장이 없어 빈 종이만 남았음.) 커진 자리는 sessionStorage 로 넘깁니다.
  function openBook(a, href) {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.querySelector('.book-fly')) return;
    if (reduce) { window.location.href = href; return; }

    var r = a.getBoundingClientRect();
    var veil = document.createElement('div');
    veil.className = 'book-veil';
    var fly = document.createElement('div');
    fly.className = 'book-fly';
    fly.style.left = r.left + 'px';
    fly.style.top = r.top + 'px';
    fly.style.width = r.width + 'px';
    fly.style.height = r.height + 'px';
    var cover = a.cloneNode(true);
    cover.className = 'shelf-book book-fly-cover';
    cover.removeAttribute('href');
    fly.appendChild(cover);
    document.body.appendChild(veil);
    document.body.appendChild(fly);
    a.style.visibility = 'hidden';

    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var s = Math.min(vh * 0.7 / r.height, vw * (vw < 600 ? 0.7 : 0.42) / r.width);
    var w = r.width * s, h = r.height * s, x = (vw - w) / 2, y = (vh - h) / 2;
    try {
      sessionStorage.setItem('daniland.bookFrom', JSON.stringify({ x: x + w / 2 - vw / 2, y: y, w: w, h: h, t: Date.now(),
        w0: r.width, h0: r.height, font: getComputedStyle(a.querySelector('.bs-title')).fontSize }));
    } catch (e) {}
    requestAnimationFrame(function () {
      veil.classList.add('on');
      fly.style.transform = 'translate(' + (x - r.left) + 'px,' + (y - r.top) + 'px) scale(' + s + ')';
      setTimeout(function () { window.location.href = href; }, 480);
    });
    // 뒤로 가기로 이 페이지에 돌아오면(bfcache) 책을 제자리로
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { fly.remove(); veil.remove(); a.style.visibility = ''; }
    }, { once: true });
  }

  // 제목이 두 줄 칸을 넘으면 글자를 조금씩 줄입니다 (최소 0.7배).
  function fitTitle(t) {
    t.style.fontSize = '';
    var base = parseFloat(getComputedStyle(t).fontSize);
    var size = base;
    var lh = parseFloat(getComputedStyle(t).lineHeight) / base || 1.15;
    while (t.scrollHeight > size * lh * 2 + 1 && size > base * 0.7) {
      size -= 0.5;
      t.style.fontSize = size + 'px';
    }
  }

  function makeGroupCard(g) {
    var a = document.createElement('a');
    a.className = 'lesson-card group-card';
    a.href = Catalog.href(subject.name, g.name);

    if (g.art) addArt(a, g.art);
    else add(a, 'icon', g.icon);
    add(a, 'name', g.name);
    add(a, 'count', g.cards.length + '가지');

    return a;
  }

  function makeCard(card) {
    var a = document.createElement('a');
    a.className = 'lesson-card';
    a.href = card.href;

    if (card.art) addArt(a, card.art);
    else add(a, 'icon', card.icon);
    add(a, 'name', card.title);
    if (card.best) {
      // 단위가 있으면 '⭐ 최고 5단계', 없으면 '⭐ 최고 8/10'
      var best = '최고 ' + card.best.stars + (card.bestUnit || ('/' + card.best.total));
      // 별은 이모지 대신 별 그림 (2026-12-10 디자인 가이드)
      var line = add(a, 'best', best);
      var star = document.createElement('img');
      star.className = 'star-art';
      star.src = 'art/study/star.webp';
      star.alt = '';
      line.insertBefore(star, line.firstChild);
    }

    return a;
  }

  function addArt(parent, src) {
    var picture = document.createElement('img');
    picture.className = 'lesson-art';
    picture.src = src;
    picture.alt = '';
    picture.loading = 'lazy';
    parent.appendChild(picture);
  }

  function add(parent, className, text) {
    var d = document.createElement('div');
    d.className = className;
    d.textContent = text;
    parent.appendChild(d);
    return d;
  }
})();
