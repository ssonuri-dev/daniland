/* =========================================================================
 * 다니랜드 - 아이스크림 그리기 (window.IceArt) — 아이스크림 가게(icecream.js) · 영어 아이스크림 주문(order.js) 이 같이 씀
 *
 *   아이스크림 하나 m = { base: 'b-cone', scoops: ['s-berry' …] 아래부터, tops: ['t-cherry' …], at: { 자리: 놓은 때 } }
 *   IceArt.draw(ctx, m, x, 바닥y, 덩이 폭, 시각) · heightOf(m) 덩이 폭이 1 일 때 전체 높이 · 그림은 icecream/
 * ========================================================================= */

(function () {
  var IMG = {};
  function art(name) { if (!IMG[name]) { var im = new Image(); im.src = 'icecream/' + name + '.webp'; IMG[name] = im; } return IMG[name]; }
  function ready(im) { return im && im.complete && im.naturalWidth; }

  // 덩이 폭을 1 로 본 크기 — 콘은 덩이의 물결 끝이 앞 테두리를 덮게 푹 얹고, 컵은 덩이를 안에 담은 뒤 컵 앞쪽을 그 위에 다시 그림
  // (2026-12-27 사용자: 컵·콘과 아이스크림이 떨어져 보임 — SIT 을 줄이면 안쪽 구멍이 보이며 다시 떠 보입니다)
  var LIFT = 0.6;
  var BASE_W = { 'b-cone': 0.84, 'b-choco': 0.93, 'b-cup': 1.2 }, SIT = { 'b-cone': 0.35, 'b-choco': 0.33, 'b-cup': 0.48 };
  var MOUTH = { x: 0.502, y: 0.192, rx: 0.434, ry: 0.161 };   // 컵 그림에서 안쪽 구멍 타원 (그림 폭·높이 비율)
  var TOP_W = { 't-cherry': 0.34, 't-bear': 0.4, 't-star': 0.44, 't-berry': 0.42, 't-cream': 0.62, 't-wafer': 0.44, 't-syrup': 0.93, 't-sprinkle': 0.74 };
  var SITS = ['t-cherry', 't-star', 't-bear', 't-berry'];
  function sizeOf(id, w) { var im = art(id); return { im: im, w: w, h: ready(im) ? w * im.naturalHeight / im.naturalWidth : w }; }
  function on(m, id) { return m.tops.indexOf(id) >= 0; }
  function heightOf(m) {   // 폭이 1 일 때 전체 높이
    var id = m.base || 'b-cone', h = sizeOf(id, BASE_W[id]).h;
    if (m.scoops.length) h += 0.97 - SIT[id] + (m.scoops.length - 1) * LIFT;
    if (SITS.some(function (s) { return on(m, s); })) h += 0.42;
    if (on(m, 't-cream')) h += 0.36;
    return h;
  }
  function drawIce(c, m, x, baseY, sw, t) {   // t: 지금 시각 (없으면 톡 떨어지는 움직임 없이)
    // 놓은 뒤 0.28초 동안 위에서 톡 떨어짐
    function drop(key) {
      if (t == null || m.at[key] === undefined) return 0;
      var k = (t - m.at[key]) / 0.28;
      return k >= 1 ? 0 : -(1 - k) * (1 - k) * sw * 0.9;
    }
    function set(id, w, cx, bottom, key, rot) {
      var s = sizeOf(id, w * sw), y = bottom + drop(key);
      if (!ready(s.im)) return s;
      c.save(); c.translate(cx, y - s.h / 2); if (rot) c.rotate(rot);
      c.drawImage(s.im, -s.w / 2, -s.h / 2, s.w, s.h); c.restore();
      return s;
    }
    // 컵 앞쪽(구멍의 아래 곡선보다 아래)만 다시 — 덩이가 컵 안에 들어간 것처럼
    function cupFront() {
      var s = sizeOf('b-cup', BASE_W['b-cup'] * sw), l = x - s.w / 2, t = baseY - s.h;
      if (!ready(s.im)) return;
      c.save(); c.beginPath();
      c.moveTo(l - 2, t + s.h * MOUTH.y);
      c.lineTo(l + s.w * (MOUTH.x - MOUTH.rx), t + s.h * MOUTH.y);
      c.ellipse(l + s.w * MOUTH.x, t + s.h * MOUTH.y, s.w * MOUTH.rx, s.h * MOUTH.ry, 0, Math.PI, 0, true);
      c.lineTo(l + s.w + 2, t + s.h * MOUTH.y); c.lineTo(l + s.w + 2, baseY + 2); c.lineTo(l - 2, baseY + 2); c.closePath(); c.clip();
      c.drawImage(s.im, l, t, s.w, s.h); c.restore();
    }
    if (!m.base) return;
    var rim = baseY - set(m.base, BASE_W[m.base], x, baseY, 'base').h;
    var bottom = rim + SIT[m.base] * sw, n = m.scoops.length, topY = 0;
    for (var i = 0; i < n; i++) {
      var by = bottom - i * LIFT * sw;
      if (i === n - 1 && on(m, 't-wafer')) set('t-wafer', TOP_W['t-wafer'], x + sw * 0.34, by - sw * 0.52, 't-wafer', 0.05);
      topY = by - set(m.scoops[i], 1, x, by, 's' + i).h;
      if (i === 0 && m.base === 'b-cup') cupFront();
    }
    if (!n) return;
    if (on(m, 't-syrup')) set('t-syrup', TOP_W['t-syrup'], x, topY - sw * 0.02 + sizeOf('t-syrup', TOP_W['t-syrup'] * sw).h, 't-syrup');
    if (on(m, 't-sprinkle')) set('t-sprinkle', TOP_W['t-sprinkle'], x, topY + sw * 0.07 + sizeOf('t-sprinkle', TOP_W['t-sprinkle'] * sw).h, 't-sprinkle');
    var sitY = topY + sw * 0.1;
    if (on(m, 't-cream')) sitY = topY + sw * 0.17 - set('t-cream', TOP_W['t-cream'], x, topY + sw * 0.17, 't-cream').h * 0.72;
    var sit = m.tops.filter(function (id) { return SITS.indexOf(id) >= 0; });
    sit.forEach(function (id, k) {
      var off = (k - (sit.length - 1) / 2) * (sit.length > 2 ? 0.27 : 0.36);
      set(id, TOP_W[id], x + off * sw, sitY + Math.abs(off) * sw * 0.3, id, off * 0.5);
    });
  }

  window.IceArt = { art: art, sizeOf: sizeOf, heightOf: heightOf, draw: drawIce };
})();
