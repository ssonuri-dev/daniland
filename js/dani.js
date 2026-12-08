/* =========================================================================
 * 다니랜드 - 다니 캐릭터 (캔버스 화면 공용)
 *
 * 다은이는 놀이 속에 다니(자기 캐릭터)가 나오면 아주 좋아합니다 (사용자, 2026-12-07 '다니 얼굴 나오니까 좋아해',
 * 2026-12-08 '다니 캐릭터 넣으면 베스트'). 그래서 캔버스 화면들이 같은 다니를 쓰도록 여기 한 곳에 모았습니다.
 * 기본 다니는 `dress/costume-dani.png`(600×1000 투명 png) — 코디 놀이의 평상복 다니(`costume-basic`)에 양갈래 머리
 * (`hair-twin`)를 얹고 유치원 원복처럼 둥근 깃 블라우스(빨간 리본·퍼프 소매) + 분홍 멜빵 주름치마 + 빨간 운동화로
 * 바꿔 만든 그림입니다 (사용자 2026-12-08: 단발·무지옷이 밋밋하다, 다니는 양갈래에 핑크~레드 옷 · 드레스는 너무 화려해서
 * 투피스로 · 처음의 흰 티는 '직각 네모라 밋밋' 해서 블라우스로). 다른 옷(`opt.costume`)은 코디 놀이 그림 그대로라
 * 단발입니다. 일옷(소방관·경찰관·요리사·한복)과 의사·우주복도 양갈래 다니 그림이 따로 있습니다(`costume-dani-<옷>.png` — 처음엔
 * 일옷을 캔버스 네모로 얹었는데 '직각 네모라 밋밋' 해서 그림으로 바꿈). 움직임(폴짝·걷기·도리도리·깜짝)만 캔버스로 합니다.
 *
 *   Dani.draw(ctx, x, footY, h, opt)   발끝 가운데가 (x, footY), 머리끝~발끝 높이 h
 *     opt.costume  'dani'(기본) · 'basic'(단발 평상복) · 'doctor' · 'hero' · 'astro' · 'sailor' … (dress/costume-*.png)
 *     opt.wear     'fire' · 'police' · 'chef' · 'hanbok' — 일옷 (costume-dani-<일옷>.png 로 바꿔 그림)
 *     opt.jump     위로 뜬 높이(px) · opt.walk 걷는 박자(초, 0 이면 서 있음) · opt.shake 도리도리 세기(0~1)
 *     opt.flip     좌우 뒤집기 · opt.hold { e: '🥢', hand: 'r' | 'l', size, rot } 손에 든 것 · opt.alpha
 *   Dani.kneel(ctx, x, footY, h, opt)  무릎 꿇고 앉은 다니 — opt.bow 숙인 정도(0 꼿꼿이 앉음 ~ 1 큰절) · opt.wear · opt.alpha (세배)
 *   Dani.head(ctx, cx, cy, size, ring)  얼굴만 동그랗게
 *   Dani.bubble(ctx, x, y, text, side, t, W)  말풍선 (t 는 띄운 뒤 흐른 초 — 4초면 사라짐)
 *   Dani.hand(x, footY, h, which, flip)  손 자리 (화면 좌표) — 무엇을 던지거나 칠 때
 * ========================================================================= */

(function () {
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var TWO_PI = Math.PI * 2;
  var TOP = 110;                                   // 그림에서 머리끝
  var FOOT = { dani: 980, basic: 980, doctor: 923, hero: 916, astro: 926, sailor: 965 };   // 그림에서 발끝 (옷마다 조금 다름)
  // 양갈래 다니가 따로 있는 옷 — dress/costume-dani-<옷>.png (의사·우주복은 코디 놀이 그림에 양갈래만 얹은 것,
  // 일옷 넷은 다니 그림 위에 옷을 그리고 양갈래·모자를 얹은 것). 발끝은 바탕 그림과 같습니다.
  var TWIN = { doctor: 'doctor', astro: 'astro' };
  var WEAR = { fire: 1, police: 1, chef: 1, hanbok: 1 };
  function keyOf(costume, wear) {
    if (wear && WEAR[wear]) return 'dani-' + wear;
    if (costume && TWIN[costume]) return 'dani-' + costume;
    return costume || 'dani';
  }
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
  function footOf(key) {
    key = key || 'dani';
    if (key.indexOf('dani-') === 0) key = WEAR[key.slice(5)] ? 'dani' : key.slice(5);
    return FOOT[key] || 960;
  }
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

  function draw(ctx, x, footY, h, opt) {
    opt = opt || {};
    var key = keyOf(opt.costume, opt.wear);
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
    if (!ready(im) && key.indexOf('dani-') === 0 && ready(img('dani'))) im = img('dani');   // 옷 그림을 받는 동안은 기본 다니
    if (ready(im)) ctx.drawImage(im, 0, 0, 600, 1000);
    else {
      ctx.font = '600px ' + EMOJI_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
      ctx.fillText('👧', 300, 560);
    }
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

  // 무릎 꿇고 앉아 절하기 (세배) — 서 있는 그림을 둘로 나눠, 치마(아래)는 납작하게 바닥에 퍼뜨리고 윗몸(머리~소매 끝)을 얹습니다.
  // opt.bow(0~1)만큼 앞(보는 사람 쪽)으로 숙이는데, 숙일수록 윗몸이 내려앉고 납작해지다가 '정수리가 보이는 큰절' 그림
  // (모은 손 위에 이마, 양갈래가 바닥으로 늘어짐 — 캔버스로 그림)으로 넘어갑니다. h 는 서 있을 때의 키.
  // 2026-12-08 사용자 '세배하는 것처럼 보이게' — 그전엔 서 있는 그림을 기울이고 줄이기만 했고, 옆으로 숙여 보니 쓰러진 것 같았습니다.
  var WAIST = 560, SKIRT = [120, 540, 360, 370];   // 그림에서 허리 · 치마 칸(x, y, w, h)
  var SAEKDONG = ['#3d8bd8', '#ffffff', '#4fbf5a', '#ffd447', '#e8453c', '#8a5ac8'];
  function smooth(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function kneel(ctx, x, footY, h, opt) {
    opt = opt || {};
    var key = keyOf(opt.costume, opt.wear), im = img(key);
    if (!ready(im)) im = img('dani');
    if (!ready(im)) return;
    var s = scaleOf(key, h), bow = opt.bow || 0;
    var sw = SKIRT[2] * s * 1.2, sh = SKIRT[3] * s * 0.3;
    ctx.save();
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    var base = ctx.globalAlpha;
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(x, footY, sw * 0.55, h * 0.035, 0, 0, TWO_PI); ctx.fill();
    ctx.drawImage(im, SKIRT[0], SKIRT[1], SKIRT[2], SKIRT[3], x - sw / 2, footY - sh, sw, sh);
    // 꼿꼿이 앉은 윗몸 — 숙일수록 내려앉고 납작해지며 흐려짐
    var up = 1 - smooth((bow - 0.5) / 0.08);   // 겹쳐 흐려 보이는 때를 짧게
    if (up > 0) {
      ctx.save(); ctx.globalAlpha = base * up;
      ctx.translate(x, footY - sh * 0.8 + bow * 120 * s); ctx.scale(s, s * (1 - bow * 0.45));
      ctx.drawImage(im, 0, 90, 600, 510, -300, 90 - WAIST, 600, 510);
      ctx.fillStyle = '#fde0cc'; ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 4;
      [[-128, 62], [128, 62]].forEach(function (p) { ctx.beginPath(); ctx.ellipse(p[0], p[1], 30, 24, 0, 0, TWO_PI); ctx.fill(); ctx.stroke(); });
      ctx.restore();
    }
    // 큰절 — 정수리가 보이게 엎드림
    var dn = smooth((bow - 0.5) / 0.08);
    if (dn > 0) {
      ctx.save(); ctx.globalAlpha = base * dn;
      ctx.translate(x, footY - sh * 0.5); ctx.scale(s * 1.25, s * 1.25);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 등 (노란 저고리)
      ctx.fillStyle = '#f7c948'; ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, -190, 170, 80, 0, 0, TWO_PI); ctx.fill(); ctx.stroke();
      // 양갈래 (바닥으로 늘어짐)
      [-1, 1].forEach(function (d) {
        ctx.fillStyle = '#5b3a2c'; ctx.beginPath();
        ctx.moveTo(d * 90, -170);
        ctx.bezierCurveTo(d * 200, -150, d * 170, -60, d * 230, 10);
        ctx.bezierCurveTo(d * 200, 30, d * 150, 20, d * 140, -10);
        ctx.bezierCurveTo(d * 120, -60, d * 110, -110, d * 70, -130); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(d * 130, -140); ctx.bezierCurveTo(d * 170, -100, d * 160, -40, d * 190, 0); ctx.stroke();
      });
      // 색동 소매 — 어깨에서 앞으로 모은 손까지
      [-1, 1].forEach(function (d) {
        var x0 = d * 150, y0 = -200, x1 = d * 105, y1 = -30, ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
        ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang);
        for (var i = 0; i < 12; i++) { ctx.fillStyle = SAEKDONG[i % 6]; ctx.fillRect(i * len / 12, -42, len / 12 + 1, 84); }
        ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 5; ctx.strokeRect(0, -42, len, 84);
        ctx.restore();
      });
      // 모은 손
      ctx.fillStyle = '#fde0cc'; ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(-48, -18, 58, 26, 0.12, 0, TWO_PI); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(48, -18, 58, 26, -0.12, 0, TWO_PI); ctx.fill(); ctx.stroke();
      // 머리 — 정수리와 가르마
      ctx.fillStyle = '#5b3a2c'; ctx.strokeStyle = '#3e271d'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, -128, 108, 92, 0, 0, TWO_PI); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.ellipse(-30, -150, 70, 45, -0.4, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
      ctx.strokeStyle = '#3e271d'; ctx.lineWidth = 3;
      for (var hl = -3; hl <= 3; hl++) { if (!hl) continue; ctx.beginPath(); ctx.moveTo(hl * 8, -210); ctx.quadraticCurveTo(hl * 34, -165, hl * 30, -45); ctx.stroke(); }
      ctx.strokeStyle = '#f0c8b0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -212); ctx.lineTo(0, -120); ctx.stroke();
      // 분홍 리본
      [-1, 1].forEach(function (d) {
        var rx = d * 110, ry = -175;
        ctx.fillStyle = '#f7a8c0'; ctx.strokeStyle = '#c96a8a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 40, ry - 28); ctx.lineTo(rx - 40, ry + 24); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 40, ry - 28); ctx.lineTo(rx + 40, ry + 24); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(rx, ry, 12, 0, TWO_PI); ctx.fill(); ctx.stroke();
      });
      ctx.restore();
    }
    ctx.restore();
  }

  function hand(x, footY, h, which, flip, key) {
    key = keyOf(key);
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

  window.Dani = { draw: draw, kneel: kneel, head: head, bubble: bubble, hand: hand, hop: hop,
    preload: function (costume, wear) { return img(keyOf(costume, wear)); } };
})();
