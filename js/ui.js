/* =========================================================================
 * 다니랜드 - 여러 페이지가 함께 쓰는 도우미
 * ========================================================================= */

(function () {
  // 정답 폭죽 — 이모지는 폰마다 그림이 달라서 그림을 씁니다(2026-12-14 사용자)
  var CONFETTI = ['art/study/star.webp', 'art/ui/heart.webp', 'art/ui/party.webp', 'art/study/star.webp'];
  // 처음 맞혔을 때 그림이 늦게 떠서 빈 폭죽이 되지 않게 미리 받아 둡니다
  CONFETTI.forEach(function (src) { new Image().src = src; });

  // 👩‍🏫 처럼 부호 여러 개가 합쳐진 이모지를 한 글자로 세어 주는 도구
  var segmenter = (window.Intl && Intl.Segmenter)
    ? new Intl.Segmenter('ko', { granularity: 'grapheme' })
    : null;

  var scienceControlArt = {
    '▶': 'art/ui/btn-start.webp',
    '▶️': 'art/ui/btn-start.webp',
    '🔁': 'art/ui/btn-again.webp',
    '🔄': 'art/ui/btn-again.webp',
    '🧹': 'art/ui/chip-erase.webp',
    '💬': 'art/ui/chip-mean.webp',
    '💡': 'art/circuit.webp',
    '💧': 'art/water.webp',
    '🧊': 'sci/float/ice.webp',
    '🔮': 'sci/float/marble.webp',
    '🧲': 'sci/magnet/horseshoe.webp',
    '🐇': 'art/study/rabbit.webp',
    '🦊': 'art/study/fox.webp',
    '🌿': 'art/study/grass.webp',
    '🌳': 'art/study/tree.webp',
    '🌸': 'art/study/flower.webp',
    '📏': 'art/math/measure-ruler.webp',
    '✂️': 'art/study/scissors.webp',
    '🎵': 'art/sound.webp',
    '🔥': 'art/study/hot.webp',
    '🫨': 'art/quake.webp'
  };

  window.UI = {

    // 과학 조작 단추에서 이미 그림이 있는 표시를 삽화로 보여 줍니다.
    scienceControl: function (button, label) {
      var parts = label.split(' ');
      var art = scienceControlArt[parts[0]];
      if (!art && parts[parts.length - 1] === '▶') {
        art = scienceControlArt['▶'];
        parts.pop();
      } else if (art) {
        parts.shift();
      }
      button.textContent = art ? parts.join(' ') : label;
      if (!art) return;
      var image = document.createElement('img');
      image.className = 'chip-icon';
      image.src = art;
      image.alt = parts.length ? '' : button.getAttribute('aria-label') || label;
      button.prepend(image);
    },

    scienceStars: function (element, stars, total) {
      var row = document.createElement('span');
      row.className = 'science-stars';
      row.setAttribute('role', 'img');
      row.setAttribute('aria-label', UI.starLine(stars, total));
      for (var i = 0; i < total; i++) {
        var image = document.createElement('img');
        image.src = 'art/study/star.webp';   // art/star.webp 는 성운 사진이라 바꿈 (2026-12-10)
        image.alt = '';
        if (i >= stars) image.className = 'unearned';
        row.appendChild(image);
      }
      element.replaceChildren(row);
    },

    // 난이도 단추의 이름 — 새싹(1)에서 큰 나무(4)로 자라는 그림 + 'n단계' (html)
    levelName: function (n) {
      return '<img class="lv-art" src="art/level/' + n + '.webp" alt="">' + n + '단계';
    },

    // 배열 섞기
    shuffle: function (arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    },

    // 1 ~ max 사이의 정수
    randInt: function (min, max) {
      return min + Math.floor(Math.random() * (max - min + 1));
    },

    // 이모지 개수 세기
    // 👩‍🏫 🧑‍🚒 처럼 부호 여러 개가 합쳐진 이모지도 '한 개' 로 셉니다.
    // (그냥 세면 세 개로 잡혀서 그림이 작게 나옵니다)
    countEmoji: function (text) {
      if (!text) return 0;
      if (segmenter) return Array.from(segmenter.segment(String(text))).length;

      // Intl.Segmenter 가 없는 옛 브라우저용
      var chars = Array.from(String(text));
      var n = 0, joined = false;
      for (var i = 0; i < chars.length; i++) {
        var cp = chars[i].codePointAt(0);
        if (cp === 0xFE0F || cp === 0x20E3) continue;      // 모양·키캡 지정 부호
        if (cp >= 0x1F3FB && cp <= 0x1F3FF) continue;      // 피부색 부호
        if (cp === 0x200D) { joined = true; continue; }    // 이어 붙이는 부호
        if (joined) { joined = false; continue; }          // 이어 붙인 뒷 글자
        n++;
      }
      return n;
    },

    // 이모지 개수에 따라 글자 크기를 줄여 주는 클래스
    sizeClass: function (emoji) {
      var n = UI.countEmoji(emoji);
      if (n >= 9) return 'n-9';
      if (n >= 6) return 'n-6';
      if (n >= 4) return 'n-4';
      if (n >= 2) return 'n-2';
      return '';
    },

    // 주소의 ?이름=값 읽기
    getParam: function (name) {
      return new URLSearchParams(window.location.search).get(name) || '';
    },

    // 카드 위에 ⭕ 같은 표시 달기
    addMark: function (card, text) {
      if (card.querySelector('.mark')) return;
      var m = document.createElement('div');
      m.className = 'mark';
      m.textContent = text;
      card.appendChild(m);
    },

    // 정답을 맞혔을 때 터지는 폭죽 — 가운데서 반짝 빛나고, 그림이 둥글게 퐁 튀어나갔다가
    // 살랑살랑 떨어지며 사라집니다. 크기를 섞고 고르게 퍼뜨려 뭉치지 않게 합니다.
    confettiAt: function (card) {
      var box = card.getBoundingClientRect();
      var cx = box.left + box.width / 2;
      var cy = box.top + box.height / 2;
      var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

      function drop(node, ms) { setTimeout(function () { node.remove(); }, ms); }

      var glow = document.createElement('div');
      glow.className = 'confetti-glow';
      glow.style.left = cx + 'px';
      glow.style.top = cy + 'px';
      document.body.appendChild(glow);
      drop(glow, 700);

      var n = calm ? 6 : 16;
      var reach = Math.max(90, Math.min(170, Math.max(box.width, box.height) * 0.6 + 60));
      for (var i = 0; i < n; i++) {
        var s = document.createElement('img');
        var size = i % 3 === 0 ? 38 : (i % 3 === 1 ? 28 : 22);
        s.className = 'confetti';
        s.alt = '';
        s.src = CONFETTI[i % CONFETTI.length];
        s.style.left = cx + 'px';
        s.style.top = cy + 'px';
        s.style.width = s.style.height = size + 'px';
        s.style.margin = (-size / 2) + 'px 0 0 ' + (-size / 2) + 'px';
        document.body.appendChild(s);

        // 둥글게 고르게 + 조금씩 흔들어, 위쪽으로 조금 더 높이
        var a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        var r = reach * (0.65 + Math.random() * 0.45);
        var dx = Math.cos(a) * r;
        var dy = Math.sin(a) * r * 0.8 - 40;
        var spin = (Math.random() < 0.5 ? -1 : 1) * (90 + Math.random() * 200);
        var tilt = (Math.random() - 0.5) * 40;
        var ms = 1150 + Math.random() * 350;
        var delay = Math.random() * 80;

        if (s.animate && !calm) {
          s.animate([
            { transform: 'translate(0,0) scale(0.2) rotate(' + tilt + 'deg)', opacity: 0, easing: 'cubic-bezier(.15,.8,.3,1.2)' },
            { transform: 'translate(' + (dx * 0.25) + 'px,' + (dy * 0.25) + 'px) scale(1.15) rotate(' + tilt + 'deg)', opacity: 1, offset: 0.12, easing: 'cubic-bezier(.2,.7,.3,1)' },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1) rotate(' + (tilt + spin * 0.6) + 'deg)', opacity: 1, offset: 0.5, easing: 'ease-in' },
            { transform: 'translate(' + (dx * 1.08 + (Math.random() - 0.5) * 30) + 'px,' + (dy + 90) + 'px) scale(0.7) rotate(' + (tilt + spin) + 'deg)', opacity: 0 }
          ], { duration: ms, delay: delay, fill: 'both' });
          drop(s, ms + delay + 50);
        } else {
          s.style.setProperty('--dx', dx.toFixed(0) + 'px');
          s.style.setProperty('--dy', dy.toFixed(0) + 'px');
          s.style.setProperty('--rot', spin.toFixed(0) + 'deg');
          s.classList.add('css-fly');
          drop(s, 1100);
        }
      }
    },

    // ⭐⭐⭐☆☆
    starLine: function (stars, total) {
      var out = '';
      for (var i = 0; i < total; i++) out += (i < stars ? '⭐' : '☆');
      return out;
    },

    /* ---------- 이 기기에 저장하기 ---------- */

    loadValue: function (key) {
      try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
    },

    saveValue: function (key, value) {
      try { localStorage.setItem(key, value); } catch (e) { /* 무시 */ }
    },

    // 최고 기록은 더 잘한 경우에만 덮어씁니다.
    saveBest: function (key, stars, total) {
      try {
        var prev = UI.readBest(key);
        if (!prev || stars > prev.stars) {
          localStorage.setItem(key, JSON.stringify({ stars: stars, total: total }));
        }
      } catch (e) { /* 무시 */ }
    },

    readBest: function (key) {
      try {
        var raw = localStorage.getItem(key);
        if (!raw) return null;
        var v = JSON.parse(raw);
        if (!v || !Number.isFinite(v.stars) || !Number.isFinite(v.total) || v.stars < 0 || v.total <= 0) return null;
        return v;
      } catch (e) {
        return null;
      }
    }
  };
})();

/* ---------- 놀이 중의 뒤로 가기는 놀이 고르기로 (2026-12-07) ----------
 *
 * 시작 화면(#startOverlay)이 있는 놀이 화면 모두에 저절로 붙습니다 — 화면마다 따로 짜지 마세요.
 * 놀이를 시작하면(아이가 눌러서 시작 화면이 닫히면) history 에 한 칸 쌓아, 폰의 뒤로 가기(제스처·단추)와
 * 위 ← 가 페이지를 떠나지 않고 시작 화면으로 옵니다. 시작 화면에서 한 번 더 뒤로 가면 묶음 페이지입니다.
 * 시작 화면으로 돌아오는 방법은 페이지를 다시 여는 것입니다 — 화면마다 도는 타이머·애니메이션을 하나하나
 * 멈추지 않아도 되고, 고른 놀이는 화면들이 localStorage 에 기억해 두어 그대로 골라져 있습니다.
 * 따라 말하기(speak.js)는 시작 화면이 없어 따로 같은 일을 합니다. */
(function () {
  function init() {
    var start = document.getElementById('startOverlay');
    if (!start || !document.getElementById('backBtn') || !window.MutationObserver) return;
    var lastTouch = 0, started = false;
    function touched() { lastTouch = Date.now(); }
    document.addEventListener('pointerdown', touched, true);
    document.addEventListener('keydown', touched, true);
    // 아이가 눌러서 닫혔을 때만 — 저절로 닫히는 화면이면 뒤로 가기가 다시 여는 것을 되풀이합니다
    new MutationObserver(function () {
      if (start.hidden && !started && Date.now() - lastTouch < 1500) {
        started = true;
        try { history.pushState({ dlPlay: 1 }, ''); } catch (e) { /* 무시 */ }
      }
    }).observe(start, { attributes: true, attributeFilter: ['hidden'] });

    function toStart() {
      if (window.TTS) TTS.cancel();
      location.reload();
    }
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('#backBtn') : null;
      if (!b || !started || !start.hidden) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (history.state && history.state.dlPlay) history.back();   // popstate 가 시작 화면을 엽니다
      else toStart();
    }, true);
    window.addEventListener('popstate', function () {
      if (!started) return;
      if (start.hidden) toStart();
      else history.back();   // '다른 놀이' 로 이미 시작 화면이면 한 칸 더 — 묶음 페이지로
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* -------------------------------------------------------------------------
 * 그림 칸 크기 고정 (2026-12-08 사용자: '배경이 아래 단추 유무에 따라 커졌다 작아졌다 하는 건 아니다 —
 * 단추가 배경 위에 나오더라도 배경 크기는 고정')
 * .sci-page 화면(과학·사회)의 단추 줄(#ctrl)을 그림 칸(#stage) 아래쪽 위에 겹쳐 띄웁니다. 단추 줄 높이만큼 위로 당기고
 * 같은 만큼 아래를 비워서, 단추가 몇 줄이 되든 그림 칸의 크기가 그대로입니다. 안내 줄도 두 줄 높이로 고정(css).
 * ------------------------------------------------------------------------- */
(function () {
  function init() {
    var page = document.querySelector('.sci-page'), ctrl = page && document.getElementById('ctrl');
    var stage = page && document.getElementById('stage');
    if (!ctrl || !stage || ctrl.previousElementSibling !== stage || !window.ResizeObserver) return;
    ctrl.classList.add('over-stage');
    var GAP = 12;
    function place() {
      var h = ctrl.hidden ? 0 : ctrl.offsetHeight;
      ctrl.style.marginTop = -(h + GAP) + 'px';   // 높이 + 위아래 여백의 합이 늘 0 — 비어 있을 때도
      ctrl.style.marginBottom = GAP + 'px';
    }
    new ResizeObserver(place).observe(ctrl);
    new MutationObserver(place).observe(ctrl, { attributes: true, attributeFilter: ['hidden'] });
    place();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ---------------------------------------------------------------------------
 * 동화풍 수업 화면(<body class="english-lesson">)의 시작 화면 머리 — 2026-12-09
 * 영어 낱말 수업처럼 '과목 · 묶음' 꼬리표와, 제목 앞 이모지 대신 과목 카드의 그림(PAGES[].art)을 저절로 붙입니다.
 * 수학 화면(numbers·hundred·clock·shape·measure)이 씁니다 — 화면 js 가 제목을 '🔢 세어 보기' 처럼 적어도 여기서 바꿉니다.
 * 카드는 지금 주소(파일 + ?act=)와 href 가 같은 것, 없으면 파일 이름이 같은 첫 카드. game.js(play.html)는 스스로 하므로 건너뜁니다.
 * ------------------------------------------------------------------------- */
(function () {
  function card() {
    var here = location.pathname.split('/').pop() + location.search;
    var file = here.split('?')[0];
    var act = /[?&]act=([^&]+)/.exec(location.search);
    var list = window.PAGES || [], first = null;
    for (var j = 0; j < list.length; j++) if (list[j].href === here) return list[j];   // 주소가 똑같은 카드가 먼저 (write.html?lang=en)
    for (var i = 0; i < list.length; i++) {
      var h = list[i].href || '';
      if (h.split('?')[0] !== file) continue;
      if (!first) first = list[i];
      if (act && h.indexOf('act=' + act[1]) >= 0) return list[i];
    }
    return first;
  }
  function dress() {
    var title = document.getElementById('startTitle');
    if (!(document.body.classList.contains('english-lesson') || document.body.classList.contains('space-body')) || !title || /play\.html$/.test(location.pathname)) return;
    var c = card();
    if (!c) return;
    function apply() {
      var text = (title.textContent || '').replace(/^[^0-9A-Za-z가-힣]+/, '').trim() || c.title;
      title.textContent = text;
      if (c.art) {
        var img = document.createElement('img');
        img.className = 'lesson-title-art';
        img.src = c.art;
        img.alt = '';
        title.insertBefore(img, title.firstChild);
      }
    }
    apply();
    if (!document.querySelector('#startOverlay .lesson-path')) {
      var tag = document.createElement('p');
      tag.className = 'lesson-path';
      tag.textContent = c.subject + (c.group ? ' · ' + c.group : '');
      title.parentNode.insertBefore(tag, title);
    }
    // 화면 js 가 나중에 제목을 다시 적으면(놀이를 바꿀 때) 그림을 다시 붙입니다
    new MutationObserver(function () {
      if (!title.querySelector('.lesson-title-art')) apply();
    }).observe(title, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dress);
  else dress();
})();

// ⭐ 이모지를 별 그림으로 (2026-12-10 디자인 가이드 — 이모지 최소화).
// 위 점수 칸(.topbar .score)과 결과 화면의 별 줄(.stars — UI.starLine 의 ⭐☆)이 대상입니다.
// 화면 js 는 그대로 글자를 적고, 여기서 글이 바뀔 때마다 ⭐ 는 별 그림, ☆ 는 흐린 별 그림으로 바꿉니다.
// 우주(까만 화면)는 동화풍 그림을 쓰지 않으므로 건너뜁니다.
(function () {
  var STAR = 'art/study/star.webp';
  function starImg(off) {
    var img = document.createElement('img');
    img.className = 'star-art' + (off ? ' off' : '');
    img.src = STAR;
    img.alt = '';
    return img;
  }
  function fix(el) {
    var t = el.textContent;
    if (!/[⭐☆]/.test(t)) return;
    el.setAttribute('aria-label', t);
    el.textContent = '';
    t.replace(/^⭐\s+/, '⭐').split(/([⭐☆])/).forEach(function (part) {
      if (!part) return;
      if (part === '⭐' || part === '☆') el.appendChild(starImg(part === '☆'));
      else el.appendChild(document.createTextNode(part));
    });
  }
  function init() {
    if (document.body.classList.contains('space-body')) return;
    var list = document.querySelectorAll('.topbar .score, .overlay .stars');
    for (var i = 0; i < list.length; i++) {
      (function (el) {
        fix(el);
        new MutationObserver(function () { fix(el); })
          .observe(el, { childList: true, characterData: true, subtree: true });
      })(list[i]);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

// 시작·결과 화면의 '뒤로'·'처음으로' 를 왼쪽 위로 (2026-12-10 사용자: 뒤로 가기는 어디서든 왼쪽 위).
// 판(.overlay)이 화면 위쪽 ← 를 덮으므로, 판 안 왼쪽 위에 같은 모양의 ← · 집 단추를 놓고
// 누르면 원래 단추를 대신 눌러 줍니다(화면 js 의 동작은 그대로). 원래 큰 단추는 숨깁니다.
// 아래 큰 단추에는 앞으로 가는 것(시작 · 한 번 더)만 남습니다.
(function () {
  function txt(b) { return b ? (b.textContent || '').trim() : ''; }
  function pick(ov) {
    var $ = function (id) { var b = document.getElementById(id); return b && ov.contains(b) ? b : null; };
    var back = null, home = null;
    if (ov.id === 'startOverlay') back = $('startHome');
    else {
      var cands = [$('endModes'), $('endHome'), $('endTop'), $('endLevels'), $('endShelf')];
      cands.forEach(function (b) {
        if (!b) return;
        if (/처음으로/.test(txt(b))) { if (!home) home = b; }
        else if (b.id === 'endModes' || b.id === 'endShelf' || /뒤로/.test(txt(b))) { if (!back) back = b; }
      });
    }
    return { back: back, home: home };
  }
  function navBtn(orig, isBack) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'icon-btn header-nav' + (isBack ? ' header-nav--back' : '');
    b.setAttribute('aria-label', isBack ? '뒤로' : '처음으로');
    b.title = isBack ? '뒤로' : '처음으로';
    b.innerHTML = '<span class="header-nav-icon" aria-hidden="true"></span>';
    b.addEventListener('click', function () { orig.click(); });
    orig.classList.add('moved-to-nav');
    // 화면 js 가 원래 단추를 숨기면(hidden) 왼쪽 위 단추도 같이 숨깁니다
    function sync() { b.hidden = orig.hidden; }
    sync();
    new MutationObserver(sync).observe(orig, { attributes: true, attributeFilter: ['hidden'] });
    return b;
  }
  function place(nav) {
    var top = document.getElementById('backBtn') || document.querySelector('.topbar .header-nav, .topbar .icon-btn');
    var r = top && top.offsetParent ? top.getBoundingClientRect() : null;
    nav.style.left = (r ? r.left : 16) + 'px';
    nav.style.top = (r ? r.top : 20) + 'px';
  }
  function init() {
    // 놀이 중 위 줄의 ← 도 시작·목록 화면과 같은 살구빛 네모 화살표로 (2026-12-14 사용자: 퀴즈와 카드의 뒤로 단추 모양이 다름).
    // 옛 화면(사회·세계·영어 문장 등)의 html 은 흰 동그라미 '←' 글자 그대로라 여기서 한꺼번에 바꿉니다.
    var bb = document.getElementById('backBtn');
    if (bb && !bb.classList.contains('header-nav')) {
      bb.classList.add('header-nav', 'header-nav--back');
      bb.setAttribute('aria-label', bb.getAttribute('aria-label') || '뒤로');
      bb.innerHTML = '<span class="header-nav-icon" aria-hidden="true"></span>';
    }
    ['startOverlay', 'endOverlay'].forEach(function (id) {
      var ov = document.getElementById(id);
      if (!ov || ov.querySelector('.overlay-nav')) return;
      var p = pick(ov);
      if (!p.back && !p.home) return;
      var nav = document.createElement('div');
      nav.className = 'overlay-nav';
      if (p.back) nav.appendChild(navBtn(p.back, true));
      if (p.home) nav.appendChild(navBtn(p.home, false));
      ov.insertBefore(nav, ov.firstChild);
      place(nav);
      window.addEventListener('resize', function () { place(nav); });
      new MutationObserver(function () { if (!ov.hidden) place(nav); })
        .observe(ov, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ---------------------------------------------------------------------------
 * 공부 용돈 (2026-12-28 사용자) — 놀이 과목이 아닌 화면에서 결과 화면(#endOverlay)이 열리면 지갑(js/purse.js)에 용돈을 조금 넣고
 * 결과 화면에 한 줄로 알립니다. 점수와 상관없이 같은 돈, 같은 공부는 하루 한 번 (규칙은 Purse.study). 놀이 중에는 돈 이야기를 하지 않습니다.
 * 화면마다 따로 부르지 마세요 — #endOverlay 와 PAGES(또는 LESSONS) 카드가 있으면 저절로 됩니다.
 * ------------------------------------------------------------------------- */
(function () {
  function subject() {
    var file = location.pathname.split('/').pop(), id = /[?&]lesson=([^&]+)/.exec(location.search), found = '';
    if (id) (window.LESSONS || []).forEach(function (l) { if (l.id === decodeURIComponent(id[1])) found = l.subject; });
    if (!found) (window.PAGES || []).forEach(function (p) { if (!found && (p.href || '').split('?')[0] === file) found = p.subject; });
    return found;
  }
  function init() {
    var end = document.getElementById('endOverlay'), s = end && subject();
    if (!end || !s || s === '놀이') return;
    if (!window.Purse) { var j = document.createElement('script'); j.src = 'js/purse.js'; document.body.appendChild(j); }
    var was = end.hidden;
    new MutationObserver(function () {
      if (end.hidden === was) return;
      was = end.hidden;
      var old = end.querySelector('.study-pay');
      if (old) old.remove();
      if (was || !window.Purse) return;
      var on = document.querySelector('#startOverlay .mode-btn.on .mn');
      var won = Purse.study(location.pathname.split('/').pop() + location.search + (on ? '#' + on.textContent : ''));
      if (!won) return;
      var d = document.createElement('div');
      d.className = 'study-pay';
      d.innerHTML = '<img src="village/wallet.webp" alt=""><span>용돈 ' + Purse.won(won) + '</span>';
      end.insertBefore(d, end.querySelector('.big-btn'));
      setTimeout(function () { if (window.SFX && SFX.ping) SFX.ping(); }, 900);
    }).observe(end, { attributes: true, attributeFilter: ['hidden'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
