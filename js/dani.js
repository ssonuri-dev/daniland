/* =========================================================================
 * 다니랜드 - 다니 캐릭터 (캔버스 화면 공용)
 *
 * 다은이는 놀이 속에 다니(자기 캐릭터)가 나오면 아주 좋아합니다 (사용자, 2026-12-07 '다니 얼굴 나오니까 좋아해',
 * 2026-12-08 '다니 캐릭터 넣으면 베스트'). 그래서 캔버스 화면들이 같은 다니를 쓰도록 여기 한 곳에 모았습니다.
 * 기본 다니는 `dress/costume-dani.png`(600×1000 투명 png) — 코디 놀이의 평상복 다니(`costume-basic`)에 양갈래 머리
 * (`hair-twin`)를 얹고 유치원 원복처럼 둥근 깃 블라우스(빨간 리본·퍼프 소매) + 분홍 멜빵 주름치마 + 빨간 운동화로
 * 바꿔 만든 그림입니다 (사용자 2026-12-08: 단발·무지옷이 밋밋하다, 다니는 양갈래에 핑크~레드 옷 · 드레스는 너무 화려해서
 * 투피스로 · 처음의 흰 티는 '직각 네모라 밋밋' 해서 블라우스로). 다른 옷(`opt.costume`)은 코디 놀이 그림 그대로라
 * 단발입니다. 움직임(폴짝·걷기·도리도리·깜짝)과 일 모자·옷(소방관·경찰관·요리사·한복)은 캔버스로 그 위에 얹습니다.
 *
 *   Dani.draw(ctx, x, footY, h, opt)   발끝 가운데가 (x, footY), 머리끝~발끝 높이 h
 *     opt.costume  'dani'(기본) · 'basic'(단발 평상복) · 'doctor' · 'hero' · 'astro' · 'sailor' … (dress/costume-*.png)
 *     opt.wear     'fire' · 'police' · 'chef' · 'hanbok' — 옷 위에 캔버스로 얹는 일옷
 *     opt.jump     위로 뜬 높이(px) · opt.walk 걷는 박자(초, 0 이면 서 있음) · opt.shake 도리도리 세기(0~1)
 *     opt.flip     좌우 뒤집기 · opt.hold { e: '🥢', hand: 'r' | 'l', size, rot } 손에 든 것 · opt.alpha
 *   Dani.head(ctx, cx, cy, size, ring)  얼굴만 동그랗게
 *   Dani.bubble(ctx, x, y, text, side, t, W)  말풍선 (t 는 띄운 뒤 흐른 초 — 4초면 사라짐)
 *   Dani.hand(x, footY, h, which, flip)  손 자리 (화면 좌표) — 무엇을 던지거나 칠 때
 * ========================================================================= */

(function () {
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var TWO_PI = Math.PI * 2;
  var TOP = 110;                                   // 그림에서 머리끝
  var FOOT = { dani: 980, basic: 980, doctor: 923, hero: 916, astro: 926, sailor: 965 };   // 그림에서 발끝 (옷마다 조금 다름)
  var HANDS = { l: [150, 640], r: [455, 640] };     // 그림에서 손 (보는 사람 기준 왼쪽 · 오른쪽)
  var HEAD = { x: 150, y: 100, w: 300, h: 310 };   // 얼굴 칸
  var imgs = {};

  function img(key) {
    key = key || 'dani';
    if (!imgs[key]) { var im = new Image(); im.src = 'dress/costume-' + key + '.png'; imgs[key] = im; }
    return imgs[key];
  }
  img('dani');

  function ready(im) { return im.complete && im.naturalWidth; }
  function footOf(key) { return FOOT[key || 'dani'] || 960; }
  function scaleOf(key, h) { return h / (footOf(key) - TOP); }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function ell(ctx, x, y, rx, ry, fill, a0, a1) {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, a0 || 0, a1 == null ? TWO_PI : a1); ctx.fill();
  }

  // 일옷 — 그림 좌표(600×1000)로 그립니다
  function wear(ctx, kind) {
    if (kind === 'fire') {
      // 방화복 윗도리 (반사띠 둘)
      ctx.fillStyle = '#c9822f'; roundRect(ctx, 178, 418, 246, 215, 26); ctx.fill();
      ctx.fillStyle = '#f2e14b'; ctx.fillRect(178, 520, 246, 16); ctx.fillRect(178, 590, 246, 16);
      ctx.fillStyle = '#dcdcdc'; ctx.fillRect(178, 524, 246, 6); ctx.fillRect(178, 594, 246, 6);
      ctx.fillStyle = '#8c5a1e'; ctx.fillRect(296, 430, 8, 200);
      // 헬멧
      ell(ctx, 300, 232, 205, 32, '#b8231d');
      ell(ctx, 300, 226, 158, 128, '#e0322a', Math.PI, TWO_PI);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(232, 160, 40, 22, -0.5, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.moveTo(300, 128); ctx.lineTo(332, 148); ctx.lineTo(324, 196); ctx.lineTo(300, 208); ctx.lineTo(276, 196); ctx.lineTo(268, 148); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b8231d'; ctx.font = '700 34px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('119', 300, 170);
    } else if (kind === 'police') {
      ctx.fillStyle = '#2f4a7a'; roundRect(ctx, 178, 418, 246, 215, 26); ctx.fill();
      ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.moveTo(262, 418); ctx.lineTo(300, 470); ctx.lineTo(338, 418); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1d2f52'; ctx.beginPath(); ctx.moveTo(285, 440); ctx.lineTo(315, 440); ctx.lineTo(308, 540); ctx.lineTo(300, 550); ctx.lineTo(292, 540); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.arc(370, 470, 14, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = '#1d2f52'; ctx.fillRect(178, 600, 246, 18);
      // 모자
      ell(ctx, 300, 160, 178, 66, '#2f4a7a');
      ctx.fillStyle = '#1d2f52'; roundRect(ctx, 158, 172, 284, 56, 10); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(300, 226, 150, 28, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.arc(300, 178, 22, 0, TWO_PI); ctx.fill();
      ctx.fillStyle = '#2f4a7a'; ctx.beginPath(); ctx.arc(300, 178, 10, 0, TWO_PI); ctx.fill();
    } else if (kind === 'chef') {
      ctx.fillStyle = '#ffffff'; roundRect(ctx, 178, 418, 246, 215, 26); ctx.fill();
      ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#e04a4a'; [455, 505, 555].forEach(function (y) { ctx.beginPath(); ctx.arc(270, y, 8, 0, TWO_PI); ctx.fill(); ctx.beginPath(); ctx.arc(330, y, 8, 0, TWO_PI); ctx.fill(); });
      ctx.fillStyle = '#e04a4a'; ctx.beginPath(); ctx.moveTo(250, 420); ctx.lineTo(300, 455); ctx.lineTo(350, 420); ctx.closePath(); ctx.fill();
      // 요리사 모자
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#dcdcdc'; ctx.lineWidth = 4;
      [[215, 100, 62], [300, 72, 75], [385, 100, 62], [258, 128, 55], [342, 128, 55]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, TWO_PI); ctx.fill(); ctx.stroke(); });
      roundRect(ctx, 172, 140, 256, 90, 14); ctx.fill(); ctx.stroke();
    } else if (kind === 'hanbok') {
      // 치마 (발목까지)
      var sk = ctx.createLinearGradient(0, 590, 0, 900);
      sk.addColorStop(0, '#e8455c'); sk.addColorStop(1, '#c42a45');
      ctx.fillStyle = sk;
      ctx.beginPath(); ctx.moveTo(205, 560); ctx.lineTo(395, 560); ctx.quadraticCurveTo(470, 760, 460, 905);
      ctx.lineTo(140, 905); ctx.quadraticCurveTo(130, 760, 205, 560); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3;
      [230, 270, 330, 370].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x + (x - 300) * 0.1, 600); ctx.lineTo(x + (x - 300) * 0.6, 900); ctx.stroke(); });
      ctx.fillStyle = '#f5c542'; ctx.fillRect(145, 870, 312, 14);
      // 저고리 (노랑) + 색동 소매
      ctx.fillStyle = '#ffd84a'; roundRect(ctx, 182, 418, 238, 160, 30); ctx.fill();
      var bands = ['#e8455c', '#ffd84a', '#3fa0e0', '#7ccf5a', '#ffffff', '#b46ad8'];
      [[176, 430, -1], [424, 430, 1]].forEach(function (s) {
        for (var i = 0; i < 6; i++) {
          ctx.fillStyle = bands[i];
          ctx.save(); ctx.translate(s[0], s[1]); ctx.rotate(s[2] * 0.42);
          ctx.fillRect(s[2] > 0 ? 0 : -60, 18 + i * 22, 60, 22);
          ctx.restore();
        }
      });
      // 깃 · 고름
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(250, 418); ctx.lineTo(300, 490); ctx.lineTo(310, 480); ctx.lineTo(268, 418); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c42a45'; ctx.beginPath(); ctx.moveTo(300, 490); ctx.quadraticCurveTo(330, 540, 318, 600); ctx.lineTo(332, 600); ctx.quadraticCurveTo(342, 540, 308, 486); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(296, 500, 18, 10, 0.4, 0, TWO_PI); ctx.fill();
    }
  }

  function draw(ctx, x, footY, h, opt) {
    opt = opt || {};
    var key = opt.costume || 'dani';
    var im = img(key);
    var s = scaleOf(key, h);
    var walk = opt.walk || 0;
    var bob = walk ? Math.abs(Math.sin(walk * 9)) * h * 0.03 : 0;
    var tilt = walk ? Math.sin(walk * 9) * 0.06 : 0;
    if (opt.shake) tilt += Math.sin((opt.clock || 0) * 30) * 0.1 * opt.shake;
    if (opt.tilt) tilt += opt.tilt;
    var jump = (opt.jump || 0) + bob;
    ctx.save();
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    // 그림자
    ctx.fillStyle = 'rgba(0,0,0,' + (0.16 * Math.max(0.3, 1 - jump / (h * 0.6))) + ')';
    ctx.beginPath(); ctx.ellipse(x, footY, h * 0.17 * Math.max(0.5, 1 - jump / h), h * 0.03, 0, 0, TWO_PI); ctx.fill();
    ctx.translate(x, footY - jump);
    ctx.rotate(tilt);
    if (opt.flip) ctx.scale(-1, 1);
    ctx.scale(s, s);
    ctx.translate(-300, -footOf(key));
    if (ready(im)) ctx.drawImage(im, 0, 0, 600, 1000);
    else {
      ctx.font = '600px ' + EMOJI_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
      ctx.fillText('👧', 300, 560);
    }
    if (opt.wear) wear(ctx, opt.wear);
    if (opt.hold) {
      var hp = HANDS[opt.hold.hand || 'r'];
      ctx.save();
      ctx.translate(hp[0], hp[1] - 20);
      if (opt.hold.rot) ctx.rotate(opt.hold.rot);
      if (opt.flip) ctx.scale(-1, 1);
      ctx.font = Math.round(opt.hold.size || 170) + 'px ' + EMOJI_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
      ctx.fillText(opt.hold.e, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function hand(x, footY, h, which, flip, key) {
    var s = scaleOf(key, h), hp = HANDS[which || 'r'];
    var dx = (hp[0] - 300) * s * (flip ? -1 : 1);
    return { x: x + dx, y: footY - (footOf(key) - hp[1]) * s };
  }

  function head(ctx, cx, cy, size, ring) {
    var im = img('dani');
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, size / 2, 0, TWO_PI);
    ctx.fillStyle = '#fff3d6'; ctx.fill();
    ctx.clip();
    if (ready(im)) {
      var s = size * 1.15;
      ctx.drawImage(im, HEAD.x, HEAD.y, HEAD.w, HEAD.h, cx - s / 2, cy - s * 0.46, s, s * HEAD.h / HEAD.w);
    }
    ctx.restore();
    ctx.strokeStyle = ring || '#ffb347'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, size / 2, 0, TWO_PI); ctx.stroke();
  }

  function bubble(ctx, x, y, text, side, t, W) {
    if (!text || t > 4) return;
    var size = W < 500 ? 15 : 17;
    ctx.save();
    ctx.font = size + 'px "Jua", "Nanum Gothic", sans-serif';
    var w = Math.min(ctx.measureText(text).width + 22, W - 12), hh = size + 16;
    var bx = side > 0 ? x : x - w;
    bx = Math.max(4, Math.min(bx, W - w - 4));
    var sc = t < 0.15 ? 0.6 + t / 0.15 * 0.4 : 1;
    ctx.globalAlpha = t > 3.6 ? (4 - t) / 0.4 : 1;
    ctx.translate(bx + w / 2, y); ctx.scale(sc, sc); ctx.translate(-(bx + w / 2), -y);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(58,47,58,0.25)'; ctx.lineWidth = 2;
    roundRect(ctx, bx, y - hh / 2, w, hh, hh / 2); ctx.fill(); ctx.stroke();
    var tx = Math.max(bx + 10, Math.min(x, bx + w - 10));
    ctx.beginPath(); ctx.moveTo(tx - 6, y + hh / 2 - 1); ctx.lineTo(tx - side * 4, y + hh / 2 + 10); ctx.lineTo(tx + 6, y + hh / 2 - 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2f3a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 11, y + 1, w - 22);
    ctx.restore();
  }

  // 폴짝 — 시작한 뒤 흐른 초 t 로 뜬 높이를 냅니다 (0.5초, 높이 hmax)
  function hop(t, hmax, dur) {
    dur = dur || 0.5;
    if (t < 0 || t > dur) return 0;
    return Math.sin(t / dur * Math.PI) * hmax;
  }

  window.Dani = { draw: draw, head: head, bubble: bubble, hand: hand, hop: hop, preload: img };
})();
