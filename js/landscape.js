/* =========================================================================
 * 다니랜드 - 폰에서는 가로 전체화면으로 (2026-12-27 사용자)
 *
 * 가로가 좋은 놀이 다섯(폭탄 던지기 · 장애물 피하기 · 붕어빵 가게 · 아이스크림 가게 · 활쏘기)만 씁니다 — 코디·스도쿠·미로처럼
 * 세로가 나은 화면에는 넣지 마세요. 태블릿은 그대로(짧은 쪽이 600px 넘으면 아무것도 안 함).
 *   · 이 파일을 화면 js 뒤에 읽으면, 시작·한 번 더 단추를 누를 때 저절로 전체화면 + 가로로 돌립니다(안드로이드 크롬).
 *     전체화면은 손가락으로 누른 그 순간에만 허락되어서 단추에 겁니다. 화면을 나가면 브라우저가 알아서 되돌립니다.
 *   · 아이폰은 막혀 있어서, 세워 들고 있으면 돌려 달라는 말만 잠깐 띄웁니다(누르기를 막지 않음).
 *   · 눕힌 폰의 배치는 css '눕힌 폰' 묶음과, 각 화면 fit() 의 Landscape.on() 갈래.
 * ========================================================================= */

(function () {
  var QUERY = '(orientation: landscape) and (max-height: 500px)';

  function phone() {
    var s = window.screen || {}, touch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
    return touch && Math.min(s.width || 9999, s.height || 9999) < 600;
  }
  function on() { return !!(window.matchMedia && window.matchMedia(QUERY).matches); }

  function go() {
    if (!phone()) return;
    var root = document.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen;
    var o = window.screen && screen.orientation, p;
    if (ask && !document.fullscreenElement) {
      try { p = ask.call(root, { navigationUI: 'hide' }); } catch (e) { /* 무시 */ }
    }
    function turn() {
      if (!o || !o.lock) return tell();
      try { o.lock('landscape').then(null, tell); } catch (e) { tell(); }
    }
    if (p && p.then) p.then(turn, tell); else turn();
  }
  function tell() {
    if (on()) return;
    var t = document.createElement('div');
    t.className = 'turn-phone';
    t.textContent = '폰을 옆으로 돌려 주세요';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }

  ['startBtn', 'againBtn', 'shopBtn', 'freeBtn'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', go);
  });
  // 돌아간 뒤 주소창이 사라지며 높이가 한 번 더 바뀜
  document.addEventListener('fullscreenchange', function () { setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 250); });

  window.Landscape = { on: on };
})();
