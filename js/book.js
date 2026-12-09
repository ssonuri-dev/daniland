/* =========================================================================
 * 다니랜드 - 영어 그림책 (book.html?book=<id>)
 *
 * js/books.js 의 BOOKS 를 펼친 책 모양으로 보여 줍니다. 왼쪽은 그 장의 통그림, 오른쪽은 글.
 * 모든 책이 이 한 화면을 같이 쓰고, 책을 더할 때는 books.js 에 객체 하나 + books/<id>/ 그림 폴더면 됩니다.
 *
 * 2026-12-09 다시 짰습니다 — '내가 만들래요'(빈칸 고르기)를 없애고 **읽는 책만** 남겼습니다 (사용자).
 * 빈칸 조합 때문에 장면을 '배경 + 붙인 인물' 로밖에 못 그려서, 다니가 장면에 녹아들지 않고
 * (용을 만나도 드레스 자락을 잡고 서 있음) 이야기도 단조로웠습니다. 이제 장마다 통그림 한 장입니다.
 *
 * 글에서 *낱말* 처럼 별표로 감싼 것은 그 책에서 익힐 낱말 — 분홍 밑줄로 보이고, 누르면 그 낱말을 읽어 줍니다.
 * 다른 낱말도 누르면 읽어 줍니다. 장을 넘기면 그 장의 글을 읽어 줍니다.
 * ========================================================================= */

(function () {
  var LANG = 'en-US';
  var KO_KEY = 'daniland.book.ko';       // 우리말 뜻을 보일지
  var LAST_KEY = 'daniland.book.last';   // 마지막에 본 책

  var el = {
    spread: document.getElementById('spread'),
    scene: document.getElementById('scene'),
    text: document.getElementById('text'),
    ko: document.getElementById('ko'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    speakBtn: document.getElementById('speakBtn'),
    koBtn: document.getElementById('koBtn'),
    voiceBtn: document.getElementById('voiceBtn'),
    backBtn: document.getElementById('backBtn'),

    startOverlay: document.getElementById('startOverlay'),
    shelf: document.getElementById('shelf'),
    startTitle: document.getElementById('startTitle'),
    readBtn: document.getElementById('readBtn'),
    startHome: document.getElementById('startHome'),

    endOverlay: document.getElementById('endOverlay'),
    endAgain: document.getElementById('endAgain'),
    endShelf: document.getElementById('endShelf')
  };

  var books = window.BOOKS || [];
  var book = findBook(UI.getParam('book')) || findBook(UI.loadValue(LAST_KEY)) || books[0] || null;
  var state = { page: 0, showKo: UI.loadValue(KO_KEY) !== '0' };

  if (!book) { window.location.replace(backHref()); return; }

  showCover();
  applyKo();
  fit();

  // 책장에서 책을 누르면 바로 첫 장 — 시작 화면은 건너뜁니다 (2026-12-09 사용자: 책 누르면 바로 읽게).
  // 새 페이지라 첫 장 소리는 막힐 수 있어, 첫 터치 때 소리를 깨우고 그 장을 다시 읽어 줍니다.
  if (UI.getParam('book')) {
    el.spread.classList.add('opening');
    begin();
    document.addEventListener('pointerdown', function wake(e) {
      document.removeEventListener('pointerdown', wake, true);
      if (window.TTS) TTS.unlock();
      if (window.SFX) SFX.unlock();
      if (state.page === 0 && !(e.target.closest && e.target.closest('button, .w'))) say(plainText(page().text));
    }, true);
  }

  el.readBtn.addEventListener('click', begin);
  el.endAgain.addEventListener('click', begin);

  el.prevBtn.addEventListener('click', function () { if (state.page > 0) go(state.page - 1); });
  el.nextBtn.addEventListener('click', function () {
    if (state.page >= book.pages.length - 1) finish();
    else go(state.page + 1);
  });
  el.speakBtn.addEventListener('click', function () { say(plainText(page().text)); });
  el.koBtn.addEventListener('click', function () {
    state.showKo = !state.showKo;
    UI.saveValue(KO_KEY, state.showKo ? '1' : '0');
    applyKo();
  });

  if (!window.TTS || !TTS.supported) { el.voiceBtn.hidden = true; el.speakBtn.hidden = true; }
  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return plainText(page().text) || 'Hello, Dani!'; } });
  });

  bindGo(el.backBtn, backHref());
  bindGo(el.startHome, backHref());
  bindGo(el.endShelf, backHref());

  /* ---------- 시작 · 끝 ---------- */

  // 시작 화면 — 책장과 같은 표지와 제목 판
  function showCover() {
    document.title = book.title + ' · 다니랜드';
    el.startTitle.textContent = book.titleKo || book.title;
    el.shelf.innerHTML = '';
    var hero = document.createElement('div');
    hero.className = 'shelf-book bs-hero';
    hero.innerHTML = '<img class="bs-cover" alt=""><div class="bs-plaque"><span class="bs-title"></span></div>';
    hero.querySelector('img').src = book.coverBook || book.coverArt;
    hero.querySelector('.bs-title').textContent = book.title;
    el.shelf.appendChild(hero);
    var t = hero.querySelector('.bs-title');
    fitTitle(t);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitTitle(t); });
  }

  // 제목이 두 줄 칸을 넘으면 글자를 조금씩 줄입니다 (책장 subject.js 의 fitTitle 과 같음)
  function fitTitle(t) {
    t.style.fontSize = '';
    var base = parseFloat(getComputedStyle(t).fontSize);
    var size = base;
    var lh = parseFloat(getComputedStyle(t).lineHeight) / base || 1.15;
    while (t.scrollHeight > size * lh * 2 + 1 && size > base * 0.6) {
      size -= 0.5;
      t.style.fontSize = size + 'px';
    }
  }

  function begin() {
    if (window.TTS) TTS.unlock();
    if (window.SFX) SFX.unlock();
    UI.saveValue(LAST_KEY, book.id);
    el.startOverlay.hidden = true;
    el.endOverlay.hidden = true;
    fit();
    go(0);
  }

  function finish() {
    if (window.TTS) TTS.cancel();
    UI.saveValue('daniland.book.' + book.id + '.read', '1');   // 책장의 책갈피 리본
    if (window.SFX) SFX.finish();
    UI.confettiAt(el.scene);
    setTimeout(function () { el.endOverlay.hidden = false; }, 500);
  }

  /* ---------- 장 ---------- */

  function page() { return book.pages[state.page]; }

  function go(i) {
    if (window.TTS) TTS.cancel();
    state.page = i;
    el.spread.classList.remove('flip');
    void el.spread.offsetWidth;
    el.spread.classList.add('flip');

    renderScene();
    renderText();
    updateNav();
    preload(i + 1);
    setTimeout(function () { if (state.page === i) say(plainText(page().text)); }, 350);
  }

  function imgSrc(name) { return 'books/' + book.id + '/' + name + '.webp'; }

  function renderScene() {
    el.scene.innerHTML = '';
    var img = document.createElement('img');
    img.className = 'book-page-art';
    img.alt = '';
    img.draggable = false;
    img.src = imgSrc(page().img);
    el.scene.appendChild(img);
  }

  // 다음 장 그림을 미리 받아 둡니다 — 넘길 때 빈 칸이 번쩍이지 않게
  function preload(i) {
    if (!book.pages[i]) return;
    var im = new Image();
    im.src = imgSrc(book.pages[i].img);
  }

  // *낱말* 은 익힐 낱말(분홍 밑줄). 낱말마다 누르면 읽어 줍니다.
  function renderText() {
    var p = page();
    el.text.innerHTML = '';
    // 띄어쓰기로 나눈 덩어리마다 — *낱말* 뒤에 붙은 문장부호('forest!"')가 혼자 다음 줄로 떨어지지 않게 한 덩어리로 둡니다
    p.text.split(/(\s+)/).forEach(function (tok) {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { el.text.appendChild(document.createTextNode(' ')); return; }
      var key = /^([^*]*)\*([^*]+)\*(.*)$/.exec(tok);
      var w = document.createElement('span');
      w.className = 'w';
      if (key) {
        if (key[1]) w.appendChild(document.createTextNode(key[1]));
        var k = document.createElement('span');
        k.className = 'key';
        k.textContent = key[2];
        w.appendChild(k);
        if (key[3]) w.appendChild(document.createTextNode(key[3]));
      } else {
        w.textContent = tok;
      }
      var plain = key ? key[2] : tok.replace(/^[^A-Za-z']+|[^A-Za-z'!?]+$/g, '');
      if (plain) w.addEventListener('click', function () { say(plain); });
      el.text.appendChild(w);
    });
    el.ko.textContent = p.ko || '';
  }

  function plainText(t) { return String(t || '').replace(/\*/g, ''); }

  function applyKo() {
    el.ko.hidden = !state.showKo;
    el.koBtn.classList.toggle('on', state.showKo);
  }

  function updateNav() {
    var n = book.pages.length;
    el.score.textContent = (state.page + 1) + ' / ' + n;
    el.bar.style.width = Math.round((state.page + 1) / n * 100) + '%';
    el.prevBtn.disabled = state.page === 0;
  }

  /* ---------- 소리 ---------- */

  function say(text) {
    if (!text || !window.TTS || !TTS.supported) return;
    el.speakBtn.classList.add('speaking');
    TTS.speak(text, LANG, { onend: function () { el.speakBtn.classList.remove('speaking'); }, wait: false });
    setTimeout(function () { el.speakBtn.classList.remove('speaking'); }, 900 + text.length * 90);
  }

  /* ---------- 오가기 ---------- */

  function bindGo(btn, href) {
    if (btn) btn.addEventListener('click', function () { window.location.href = href; });
  }

  // 책장(과목 페이지의 '책 읽기' 묶음)으로
  function backHref() {
    var pages = window.PAGES || [];
    for (var i = 0; i < pages.length; i++) {
      if ((pages[i].href || '').indexOf('book.html') === 0 && pages[i].subject) {
        return Catalog.href(pages[i].subject, pages[i].group);
      }
    }
    return 'index.html';
  }

  function findBook(id) {
    for (var i = 0; i < books.length; i++) if (books[i].id === id) return books[i];
    return null;
  }

  /* ---------- 화면에 맞추기 ----------
   * 넓은 화면: 펼친 책(16:10)이 아래 단추 줄까지 스크롤 없이 들어오게 너비를 정합니다.
   * 좁은 화면(639px 이하): CSS 가 위아래로 쌓고, 너비는 그대로 둡니다. */

  function px(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }

  function fit() {
    var narrow = window.matchMedia('(max-width: 639px)').matches;
    if (narrow) { el.spread.style.width = ''; return; }

    var top = el.spread.getBoundingClientRect().top;
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var wrapEl = document.querySelector('.wrap');
    var nav = document.querySelector('.book-nav');
    var bottomPad = wrapEl ? px(getComputedStyle(wrapEl).paddingBottom) : 0;
    var navH = nav ? nav.offsetHeight + px(getComputedStyle(nav).marginTop) : 0;

    var availH = screenH - top - navH - bottomPad - 6;
    var availW = el.spread.parentNode.clientWidth;
    var w = Math.floor(Math.max(560, Math.min(availW, availH * 1.6)));
    el.spread.style.width = w + 'px';
  }

  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  // 컴퓨터에서는 화살표로 장을 넘깁니다
  document.addEventListener('keydown', function (e) {
    if (!el.startOverlay.hidden || !el.endOverlay.hidden) return;
    if (e.key === 'ArrowRight') { el.nextBtn.click(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { el.prevBtn.click(); e.preventDefault(); }
  });
})();
