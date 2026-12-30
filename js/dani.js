/* =========================================================================
 * 다니랜드 - 다니 캐릭터 (캔버스 화면 공용)
 *
 * 다은이는 놀이 속에 다니(자기 캐릭터)가 나오면 아주 좋아합니다 (사용자, 2026-12-07 '다니 얼굴 나오니까 좋아해',
 * 2026-12-08 '다니 캐릭터 넣으면 베스트'). 그래서 캔버스 화면들이 같은 다니를 쓰도록 여기 한 곳에 모았습니다.
 * 기본 다니는 `dress/costume-dani.webp`(600×1000 투명 png) — 양갈래(분홍 리본) · 둥근 깃 흰 블라우스 · 분홍 멜빵 주름치마 · 빨간 운동화.
 * 2026-12-08 사용자가 외부 AI(GPT)로 다듬어 준 그림으로 바꿨습니다 — 기본·한복·소방관·경찰관·요리사·의사·우주복 일곱 벌이 모두
 * 같은 얼굴·같은 자세·같은 자리(머리끝 y≈110, 발끝 y=980, 얼굴 칸 HEAD, 손 HANDS)라 옷만 바꿔 그리면 됩니다.
 * 같이 받은 자세 그림: `dress/dani-walk.webp`(옆으로 걷기 — 기본 옷으로 걸을 때 씀) · `dani-hanbok-kneel.webp`·`dani-hanbok-bow.webp`
 * (세배 — Dani.kneel) · `dani-sit.webp`(앉기 — 아직 쓰는 곳 없음). 메인 아이콘 `dani.png`(얼굴)도 같은 때 강아지에서 바뀌었습니다.
 * 다른 옷(`opt.costume` — 코디 놀이 그림)은 단발 그대로입니다. 움직임(폴짝·걷기·도리도리·깜짝)만 캔버스로 합니다.
 *
 *   Dani.draw(ctx, x, footY, h, opt)   발끝 가운데가 (x, footY), 머리끝~발끝 높이 h
 *     opt.costume  'dani'(기본) · 'basic'(단발 평상복) · 'doctor' · 'hero' · 'astro' · 'sailor' … (dress/costume-*.webp)
 *     opt.wear     'fire' · 'police' · 'chef' · 'hanbok' — 일옷 (costume-dani-<일옷>.webp 로 바꿔 그림)
 *     opt.jump     위로 뜬 높이(px) · opt.walk 걷는 박자(초, 0 이면 서 있음) · opt.shake 도리도리 세기(0~1)
 *     opt.flip     좌우 뒤집기 · opt.hold { e: '🥢', hand: 'r' | 'l', size, rot, draw(ctx) } 손에 든 것(draw 가 있으면 이모지 대신 그것으로 그림) · opt.alpha
 *   Dani.kneel(ctx, x, footY, h, opt)  한복 입고 무릎 꿇고 앉은 다니 — opt.bow 숙인 정도(0 꼿꼿이 앉음 ~ 1 큰절) · opt.alpha (세배)
 *   Dani.head(ctx, cx, cy, size, ring)  얼굴만 동그랗게
 *   Dani.bubble(ctx, x, y, text, side, t, W)  말풍선 (t 는 띄운 뒤 흐른 초 — 4초면 사라짐)
 *   Dani.hand(x, footY, h, which, flip)  손 자리 (화면 좌표) — 무엇을 던지거나 칠 때
 * ========================================================================= */

(function () {
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var TWO_PI = Math.PI * 2;
  var TOP = 110;                                   // 그림에서 머리끝
  var FOOT = { dani: 980, basic: 980, doctor: 923, hero: 916, astro: 926, sailor: 965 };   // 그림에서 발끝 (옷마다 조금 다름)
  // 양갈래 다니가 따로 있는 옷 — dress/costume-dani-<옷>.webp. 발끝은 모두 980 (코디 놀이의 의사·우주복 그림과 다름)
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
    if (!imgs[key]) { var im = new Image(); im.src = 'dress/costume-' + key + '.webp'; imgs[key] = im; }
    return imgs[key];
  }
  img('dani');
  var poses = {};
  function pose(name) {   // dress/dani-<name>.webp — 자세 그림
    if (!poses[name]) { var im = new Image(); im.src = 'dress/dani-' + name + '.webp'; poses[name] = im; }
    return poses[name];
  }
  pose('walk');

  function ready(im) { return im.complete && im.naturalWidth; }
  function footOf(key) {
    key = key || 'dani';
    if (key.indexOf('dani-') === 0) return 980;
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
    // 기본 옷으로 걸을 때(손에 든 것 없이)는 옆으로 걷는 그림 — 오른쪽을 봄, opt.flip 이면 왼쪽
    var side = walk && !opt.hold && key === 'dani' ? pose('walk') : null;
    if (side && ready(side)) {
      ctx.save();
      if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
      ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(x, footY, h * 0.15, h * 0.03, 0, 0, TWO_PI); ctx.fill();
      var wh = h * 1.06, ww = wh * side.naturalWidth / side.naturalHeight;   // 그림 맨 위가 머리끝이라 조금 키워 서 있을 때와 키를 맞춤
      ctx.translate(x, footY - jump); ctx.rotate(tilt * 0.5);
      if (opt.flip) ctx.scale(-1, 1);
      ctx.drawImage(side, -ww / 2, -wh, ww, wh);
      ctx.restore();
      return;
    }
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
      if (opt.hold.draw) opt.hold.draw(ctx);   // 그림으로 그리는 손에 든 것 — 손 자리가 (0, 20), 단위는 다니 그림(600×1000) 픽셀
      else {
        ctx.font = Math.round(opt.hold.size || 170) + 'px ' + EMOJI_FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
        ctx.fillText(opt.hold.e, 0, 0);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // 무릎 꿇고 앉기 · 큰절 (세배) — 사용자가 준 그림 둘(dress/dani-hanbok-kneel.webp · dani-hanbok-bow.webp)을 씁니다.
  // opt.bow(0~1): 0 꼿꼿이 앉음 → 숙일수록 앉은 그림이 내려앉다가 0.5 쯤에서 큰절 그림(정수리·모은 손)으로 넘어갑니다.
  // h 는 서 있을 때의 키 — 얼굴 크기가 서 있을 때와 같아 보이게 두 그림의 크기를 맞췄습니다(KNEEL_H · BOW_W).
  // (2026-12-08 처음엔 서 있는 그림을 잘라 캔버스로 큰절을 그렸고, 같은 날 그림을 받아 바꿈)
  var KNEEL_H = 0.66, BOW_W = 0.7;
  function smooth(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function kneel(ctx, x, footY, h, opt) {
    opt = opt || {};
    var kn = pose('hanbok-kneel'), bw = pose('hanbok-bow'), bow = opt.bow || 0;
    if (!ready(kn) || !ready(bw)) return draw(ctx, x, footY, h * (1 - bow * 0.3), { wear: 'hanbok', alpha: opt.alpha });
    ctx.save();
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    var base = ctx.globalAlpha;
    var kh = h * KNEEL_H, kw = kh * kn.naturalWidth / kn.naturalHeight;
    var bww = h * BOW_W, bh = bww * bw.naturalHeight / bw.naturalWidth;
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(x, footY, Math.max(kw, bww) * 0.5, h * 0.035, 0, 0, TWO_PI); ctx.fill();
    var up = 1 - smooth((bow - 0.45) / 0.1), dn = smooth((bow - 0.45) / 0.1);
    if (up > 0) {   // 앉은 그림 — 숙일수록 조금 납작해지며 내려앉음
      var sq = 1 - Math.min(bow, 0.5) * 0.3;
      ctx.globalAlpha = base * up;
      ctx.drawImage(kn, x - kw / 2, footY - kh * sq, kw, kh * sq);
    }
    if (dn > 0) {   // 큰절 그림 — 넘어올 때 살짝 눌렸다 펴짐
      var st = 0.9 + 0.1 * smooth((bow - 0.5) / 0.3);
      ctx.globalAlpha = base * dn;
      ctx.drawImage(bw, x - bww / 2, footY - bh * st, bww, bh * st);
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

  // 말풍선 — 그림책 그림과 같은 따뜻한 갈색 선, 풍선과 꼬리를 한 줄로 이어 그림(꼬리가 따로 붙어 보이지 않게).
  // 글이 길면 줄을 바꿉니다(글자를 눌러 줄이지 않음). (x, y) 는 꼬리 끝 쪽 기준 — 한 줄일 때 풍선 가운데 높이
  function bubble(ctx, x, y, text, side, t, W) {
    if (!text || t > 4) return;
    side = side || 1;
    var size = W < 500 ? 16 : 18, lh = size + 6, padX = 14, padY = 9;
    ctx.save();
    ctx.font = size + 'px "Jua", "Nanum Gothic", sans-serif';
    var maxW = Math.min(W - 16, Math.max(180, W * 0.42)) - padX * 2;
    var lines = wrap(ctx, String(text), maxW), tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, ctx.measureText(l).width); });
    var w = tw + padX * 2, hh = lines.length * lh + padY * 2 - 6, r = Math.min(16, hh / 2);
    var bottom = y + (size + padY * 2 - 6) / 2, top = bottom - hh;
    var bx = side > 0 ? x - 18 : x - w + 18;
    bx = Math.max(4, Math.min(bx, W - w - 4));
    var tx = Math.max(bx + r + 9, Math.min(x, bx + w - r - 9)), tip = { x: tx - side * 7, y: bottom + 12 };
    var sc = t < 0.15 ? 0.6 + t / 0.15 * 0.4 : 1;
    ctx.globalAlpha = t > 3.6 ? (4 - t) / 0.4 : 1;
    ctx.translate(tip.x, tip.y); ctx.scale(sc, sc); ctx.translate(-tip.x, -tip.y);   // 꼬리 끝에서 퐁 하고 커짐
    ctx.beginPath();
    ctx.moveTo(bx + r, top);
    ctx.arcTo(bx + w, top, bx + w, bottom, r);
    ctx.arcTo(bx + w, bottom, bx, bottom, r);
    ctx.lineTo(tx + 9, bottom);
    ctx.quadraticCurveTo(tx + 2, bottom + 4, tip.x, tip.y);
    ctx.quadraticCurveTo(tx - 4, bottom + 3, tx - 9, bottom);
    ctx.arcTo(bx, bottom, bx, top, r);
    ctx.arcTo(bx, top, bx + w, top, r);
    ctx.closePath();
    ctx.shadowColor = 'rgba(90,55,30,0.22)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#fffdf7'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#7a5440'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#4a3428'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach(function (l, i) { ctx.fillText(l, bx + w / 2, top + padY - 3 + lh * (i + 0.5) + 1); });
    ctx.restore();
  }
  // 띄어쓰기에서 줄을 바꿈 (낱말 하나가 너무 길면 글자 단위로)
  function wrap(ctx, text, maxW) {
    var out = [], cur = '';
    text.split(' ').forEach(function (word) {
      var t = cur ? cur + ' ' + word : word;
      if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { out.push(cur); cur = word; }
      while (ctx.measureText(cur).width > maxW && cur.length > 1) {
        var k = cur.length - 1; while (k > 1 && ctx.measureText(cur.slice(0, k)).width > maxW) k--;
        out.push(cur.slice(0, k)); cur = cur.slice(k);
      }
    });
    if (cur) out.push(cur);
    return out;
  }
  // 폴짝 — 시작한 뒤 흐른 초 t 로 뜬 높이를 냅니다 (0.5초, 높이 hmax)
  function hop(t, hmax, dur) {
    dur = dur || 0.5;
    if (t < 0 || t > dur) return 0;
    return Math.sin(t / dur * Math.PI) * hmax;
  }

  window.Dani = { draw: draw, kneel: kneel, head: head, bubble: bubble, hand: hand, hop: hop,
    preload: function (costume, wear) { return img(keyOf(costume, wear)); },
    preloadPose: function (name) { return pose(name); } };
})();
