/* =========================================================================
 * 다니랜드 - 다니의 지갑과 은행 (window.Purse, 2026-12-28 사용자)
 *
 * 가게 놀이(붕어빵 · 아이스크림 · 카페)에서 번 돈이 모두 이 지갑 하나에 모이고, 다니 마을(village.js)에서 씁니다.
 *   Purse.get() · set(n) · add(n) · spend(n) → 모자라면 false
 *   Purse.bank() · put(n) · take(n) — 은행에 맡기고 찾기 (수수료·손해 없음)
 *   Purse.log() — 통장 [[날짜, 'in'|'out'|'int', 돈], …] 새것이 앞, 60줄까지 · newBook() — 통장을 처음 받는 것이면 true
 *       (2026-12-29 사용자: 다은이가 저금을 돈이 없어지는 것으로 느낌 — 돈이 어디로 갔는지 한 줄씩 보여 줌. 은행 돈이 바뀌면 꼭 note 로 적을 것)
 *   Purse.dayDone() — 가게 하루가 끝날 때마다 불러 주면 맡긴 돈의 1할이 이자로 붙음(100원 단위, 한 번에 500원까지)
 *   Purse.interest() — 지난번에 은행을 본 뒤로 붙은 이자 (읽으면 0 이 됨)
 *   Purse.plays() — 끝낸 공부·가게 판 수(study·dayDone 때 하나씩 늘어남). 마을의 밭이 이것으로 자람
 *   Purse.bind(obj) — obj.money 를 지갑으로 이어 줌 (가게 화면 코드는 예전처럼 shopData.money 를 쓰면 됨)
 *   Purse.study(이름) — 공부 한 판을 끝까지 했을 때 용돈 (js/ui.js 가 결과 화면이 열리면 부름). 준 돈을 돌려줌
 *       사용자: 돈 때문에 공부하는 건 반대, '유인 정도' — 그래서 점수와 상관없이 똑같이 STUDY 원, 같은 공부는 하루 한 번, 하루 STUDY_MAX 번까지.
 *       별 개수대로 주거나 문제마다 주지 마세요 (영어 말하기만 예외 — 아래 speak).
 *   Purse.speak(문장) — 따라 말하기에서 한 문장을 잘 말했을 때 SPEAK 원 (2027-01-02 사용자: 영어 말하기를 잘했으면 해서 문장마다 100원).
 *       같은 문장은 하루 한 번, 공부 용돈의 하루 다섯 번과는 따로 셈. 준 돈을 돌려줌
 *   Purse.open() — 지갑 펼치기(지폐·동전 그림) · Purse.chip(단추) — 누르면 지갑이 펼쳐지는 단추로 (가게·마을 — 홈에는 돈을 안 보이고 마을 그림만)
 * 값의 기준: 공부 다섯 번(2,500원) + 가게 하루(1,500원쯤, 하나 100원) = 집 한 채 4,000원. 공부로 버는 것이 놀이보다 조금 더 많아야 하고 마을 만들기는 조금 어려워야 한다고 사용자가 정함(2026-12-28).
 * 예전엔 가게마다 돈이 따로였습니다(daniland.bungeo · daniland.icecream 의 money) — 처음 한 번 더해서 옮깁니다.
 * ========================================================================= */

(function () {
  var KEY = 'daniland.purse', MAX = 99999900, STUDY = 500, STUDY_MAX = 5, STUDY_KEY = 'daniland.allowance', SPEAK = 100, SPEAK_KEY = 'daniland.speak.paid';

  function num(v) { v = Math.floor(Number(v)); return isFinite(v) && v > 0 ? Math.min(MAX, v) : 0; }
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  var d = read(KEY), mem = null;
  if (!d) {
    var a = read('daniland.bungeo') || {}, b = read('daniland.icecream') || {};
    write({ money: num(a.money) + num(b.money), bank: 0, interest: 0 });
  }

  // 다른 화면(탭)에서 바뀌었을 수 있으니 늘 새로 읽음. 저장이 막힌 기기에서는 mem 으로만 돎
  function load() {
    var v = mem || read(KEY) || {};
    return { money: num(v.money), bank: num(v.bank), interest: num(v.interest), book: !!v.book, log: Array.isArray(v.log) ? v.log : [] };
  }
  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); mem = null; } catch (e) { mem = v; }
  }

  // 공부·가게를 몇 판 끝냈나 — 다니 마을의 밭이 이만큼 자람 (돈을 받았는지와 상관없음)
  function plays() { return num(read('daniland.plays')); }
  function played() { try { localStorage.setItem('daniland.plays', String(plays() + 1)); } catch (e) { /* 무시 */ } }
  function note(v, k, n) {
    var t = new Date();
    if (n > 0) { v.log.unshift([(t.getMonth() + 1) + '/' + t.getDate(), k, n]); v.log = v.log.slice(0, 60); }
  }

  // 하루에 이름마다 한 번, 모두 max 번까지 주는 돈
  function daily(key, name, max, pay) {
    var n = new Date(), day = n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate(), v = read(key);
    if (!v || v.day !== day || !Array.isArray(v.done)) v = { day: day, done: [] };
    if (v.done.length >= max || v.done.indexOf(name) >= 0) return 0;
    v.done.push(name);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { return 0; }   // 못 적으면 끝없이 받게 되므로 안 줌
    window.Purse.add(pay);
    return pay;
  }

  /* ---------- 지갑 펼치기 ---------- */

  // 돈을 지폐·동전 그림으로 — 다섯 장까지만 겹쳐 그리고 몇 장인지 적음
  function cash(n) {
    var h = '';
    [[1000, 'bill1000'], [500, 'coin500'], [100, 'coin100']].forEach(function (k) {
      var c = Math.floor(n / k[0]), s = '', num = window.Purse.won(k[0]).replace('원', '');
      n -= c * k[0];
      for (var i = 0; i < Math.min(5, c); i++) s += '<i class="' + k[1] + '"><img src="shop/' + k[1] + '.webp" alt=""><b>' + num + '</b></i>';
      if (c) h += '<div class="vil-cash">' + s + '<em>' + window.Purse.won(c).replace('원', '') + (k[0] === 1000 ? '장' : '개') + '</em></div>';
    });
    return h || '<div class="vil-cash"><em>텅 비었어요</em></div>';
  }
  function openWallet() {
    var p = document.createElement('div'), here = /village\.html/.test(location.pathname), n = window.Purse.get();
    p.className = 'vil-panel';
    p.innerHTML = '<div class="vil-card-big"><button class="vil-close" aria-label="닫기"><img src="art/ui/btn-back.webp" alt=""></button>' +
      '<img class="vil-big" src="village/wallet-open.webp" alt=""><h3>다니 지갑</h3><div class="vil-sum">' + window.Purse.won(n) + '</div>' + cash(n) +
      (here ? '' : '<a class="vil-go" href="village.html"><img src="art/play/village.webp" alt="">마을로</a>') + '</div>';
    p.addEventListener('click', function (e) { if (e.target === p || e.target.closest && e.target.closest('.vil-close')) p.remove(); });
    document.body.appendChild(p);
    if (window.SFX) SFX.bubble();
  }

  window.Purse = {
    get: function () { return load().money; },
    set: function (n) { var v = load(); v.money = num(n); write(v); },
    add: function (n) { var v = load(); v.money = num(v.money + n); write(v); },
    spend: function (n) { var v = load(); if (v.money < n) return false; v.money -= n; write(v); return true; },
    bank: function () { return load().bank; },
    put: function (n) { var v = load(); n = Math.min(num(n), v.money); v.money -= n; v.bank = num(v.bank + n); note(v, 'in', n); write(v); return n; },
    take: function (n) { var v = load(); n = Math.min(num(n), v.bank); v.bank -= n; v.money = num(v.money + n); note(v, 'out', n); write(v); return n; },
    log: function () { return load().log; },
    newBook: function () {
      var v = load();
      if (v.book) return false;
      v.book = true; if (!v.log.length) note(v, 'in', v.bank);   // 통장이 생기기 전에 맡긴 돈
      write(v); return true;
    },
    plays: plays,
    dayDone: function () {
      played();
      var v = load(), i = Math.min(500, Math.floor(v.bank * 0.1 / 100) * 100);
      if (!i) return;
      v.bank = num(v.bank + i); v.interest += i; note(v, 'int', i); write(v);
    },
    interest: function () { var v = load(), i = v.interest; if (i) { v.interest = 0; write(v); } return i; },
    bind: function (obj) {
      Object.defineProperty(obj, 'money', { get: window.Purse.get, set: window.Purse.set, enumerable: false, configurable: true });
      return obj;
    },
    study: function (name) {
      played();
      return daily(STUDY_KEY, name, STUDY_MAX, STUDY);
    },
    speak: function (sentence) { return daily(SPEAK_KEY, sentence, Infinity, SPEAK); },
    open: openWallet,
    chip: function (btn) {
      function show() { var s = btn.querySelector('span'); if (s) s.textContent = window.Purse.won(window.Purse.get()); }
      show();
      btn.addEventListener('click', openWallet);
      window.addEventListener('pageshow', show);
    },
    won: function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  };
})();
