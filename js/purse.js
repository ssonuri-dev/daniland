/* =========================================================================
 * 다니랜드 - 다니의 지갑과 은행 (window.Purse, 2026-12-28 사용자)
 *
 * 가게 놀이(붕어빵 · 아이스크림 · 나중에 카페)에서 번 돈이 모두 이 지갑 하나에 모이고, 다니 마을(village.js)에서 씁니다.
 *   Purse.get() · set(n) · add(n) · spend(n) → 모자라면 false
 *   Purse.bank() · put(n) · take(n) — 은행에 맡기고 찾기 (수수료·손해 없음)
 *   Purse.dayDone() — 가게 하루가 끝날 때마다 불러 주면 맡긴 돈의 1할이 이자로 붙음(100원 단위, 한 번에 1,000원까지)
 *   Purse.interest() — 지난번에 은행을 본 뒤로 붙은 이자 (읽으면 0 이 됨)
 *   Purse.bind(obj) — obj.money 를 지갑으로 이어 줌 (가게 화면 코드는 예전처럼 shopData.money 를 쓰면 됨)
 * 예전엔 가게마다 돈이 따로였습니다(daniland.bungeo · daniland.icecream 의 money) — 처음 한 번 더해서 옮깁니다.
 * ========================================================================= */

(function () {
  var KEY = 'daniland.purse', MAX = 99999900;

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
    return { money: num(v.money), bank: num(v.bank), interest: num(v.interest) };
  }
  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); mem = null; } catch (e) { mem = v; }
  }

  window.Purse = {
    get: function () { return load().money; },
    set: function (n) { var v = load(); v.money = num(n); write(v); },
    add: function (n) { var v = load(); v.money = num(v.money + n); write(v); },
    spend: function (n) { var v = load(); if (v.money < n) return false; v.money -= n; write(v); return true; },
    bank: function () { return load().bank; },
    put: function (n) { var v = load(); n = Math.min(num(n), v.money); v.money -= n; v.bank = num(v.bank + n); write(v); return n; },
    take: function (n) { var v = load(); n = Math.min(num(n), v.bank); v.bank -= n; v.money = num(v.money + n); write(v); return n; },
    dayDone: function () {
      var v = load(), i = Math.min(1000, Math.floor(v.bank * 0.1 / 100) * 100);
      if (!i) return;
      v.bank = num(v.bank + i); v.interest += i; write(v);
    },
    interest: function () { var v = load(), i = v.interest; if (i) { v.interest = 0; write(v); } return i; },
    bind: function (obj) {
      Object.defineProperty(obj, 'money', { get: window.Purse.get, set: window.Purse.set, enumerable: false, configurable: true });
      return obj;
    },
    won: function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
  };
})();
