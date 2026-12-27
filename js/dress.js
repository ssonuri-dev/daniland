/* =========================================================================
 * 다니랜드 - 코디 놀이
 *
 * js/outfits.js 의 배경·옷·소품을 무대 위에 겹쳐서 보여 줍니다.
 * 점수 없는 자유 놀이라 정답도, 최고 기록도 없습니다 — 그림 그리기(draw.html)와 같은 성격입니다.
 *
 * 옷·배경·머리·신발은 하나만 고르고(같은 자리를 바꿔 끼움), 소품은 여러 개를 동시에 걸칠 수 있습니다.
 * 머리는 안 골라도 됩니다 — 옷 그림의 다니가 원래 짧은 머리라 그게 '기본' 입니다.
 *
 * ★ 이모지 대체 그림을 쓰지 않습니다 — 전부 dress/ 폴더의 그림 파일로만 그립니다 (outfits.js 머리 주석의
 *   파일 자리 참고). 그림이 아직 없으면 이름 글자가 든 빈 칸(artBox 의 .dress-missing)으로 보이고,
 *   파일을 넣으면 다음에 열 때 자동으로 그 그림이 나옵니다.
 * ========================================================================= */

(function () {
  var DATA = window.OUTFITS || {};
  ['scenes', 'costumes', 'hairs', 'hairColors', 'shoes', 'accessories'].forEach(function (k) { if (!DATA[k]) DATA[k] = []; });

  var el = {
    scene: document.getElementById('scene'),
    tabs: document.getElementById('tabs'),
    choices: document.getElementById('choices'),
    colors: document.getElementById('colors'),
    backBtn: document.getElementById('backBtn'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    resetBtn: document.getElementById('resetBtn')
  };

  var state = {
    tab: 'scene',
    sceneId: (DATA.scenes[0] || {}).id,
    costumeId: (DATA.costumes[0] || {}).id,
    hairId: null,   // null 이면 옷 그림의 짧은 머리 그대로
    hairColor: (DATA.hairColors[0] || {}).id,   // 첫 번째(갈색)는 그림 그대로
    shoeId: null,   // null 이면 그 옷에 어울리는 신발(costumes 의 shoe)
    acc: {}         // 소품 id → true
  };

  bindGo(el.backBtn, Catalog.backHref('dress.html'));

  el.shuffleBtn.addEventListener('click', function () {
    unlock();
    if (window.SFX) SFX.tap();
    state.sceneId = pickRandom(DATA.scenes).id;
    state.costumeId = pickRandom(DATA.costumes).id;
    state.hairId = Math.random() < 0.25 || !DATA.hairs.length ? null : pickRandom(DATA.hairs).id;
    state.hairColor = (Math.random() < 0.4 || !DATA.hairColors.length ? DATA.hairColors[0] || {} : pickRandom(DATA.hairColors)).id;
    state.shoeId = Math.random() < 0.5 || !DATA.shoes.length ? null : pickRandom(DATA.shoes).id;
    state.acc = {};
    randomAccessories();
    render();
    renderChoices();
  });

  el.resetBtn.addEventListener('click', function () {
    unlock();
    if (window.SFX) SFX.tap();
    state.sceneId = (DATA.scenes[0] || {}).id;
    state.costumeId = (DATA.costumes[0] || {}).id;
    state.hairId = null;
    state.hairColor = (DATA.hairColors[0] || {}).id;
    state.shoeId = null;
    state.acc = {};
    render();
    renderChoices();
  });

  Array.prototype.forEach.call(el.tabs.children, function (btn) {
    btn.addEventListener('click', function () {
      state.tab = btn.dataset.tab;
      Array.prototype.forEach.call(el.tabs.children, function (b) { b.classList.toggle('on', b === btn); });
      renderChoices();
    });
  });

  function unlock() { if (window.TTS) TTS.unlock(); if (window.SFX) SFX.unlock(); }
  function bindGo(btn, href) { btn.addEventListener('click', function () { window.location.href = href; }); }
  function pickRandom(list) { return list[Math.floor(Math.random() * list.length)]; }
  function findById(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  // 소품 두어 개를 무작위로 걸쳐 줍니다 ('오늘의 코디' 를 재밌게 만드는 용도)
  function randomAccessories() {
    var costume = findById(DATA.costumes, state.costumeId);
    var pool = DATA.accessories.filter(function (a) { return !hidden(a, costume); });   // 모자 옷이면 머리 소품은 빼고
    var n = Math.min(2, pool.length);
    for (var i = 0; i < n; i++) {
      var idx = Math.floor(Math.random() * pool.length);
      putOn(pool[idx]);
      pool.splice(idx, 1);
    }
  }

  // 소품을 걸칩니다 — 손에 드는 것은 그 손에 하나만(둘이면 겹쳐 보여서), 먼저 든 것은 내려놓습니다
  function putOn(item) {
    if (item.hand) DATA.accessories.forEach(function (a) { if (a.hand === item.hand) delete state.acc[a.id]; });
    state.acc[item.id] = true;
  }

  // 모자 든 옷(noHair)을 입는 동안은 머리에 얹는 소품(head)이 모자와 겹쳐서 안 보이게 합니다
  function hidden(item, costume) { return !!(item.head && costume && costume.noHair); }

  /* ---------- 그림 (배경 · 옷 · 소품 공용) ---------- */

  // kind: 'bg' | 'costume' | 'hair' | 'acc'  — 배경은 jpg, 머리는 webp, 나머지는 투명 png
  function artPath(kind, id) {
    return 'dress/' + kind + '-' + id + (kind === 'bg' ? '.jpg' : kind === 'hair' ? '.webp' : '.png');
  }

  // 무대에 놓을 그림 한 칸 — 파일이 없으면 이름이 든 빈 칸을 대신 보여 줍니다.
  // 옷·머리 그림은 고른 머리색으로 머리카락을 물들여서 보여 줍니다 (tintHair).
  function artBox(kind, id, name) {
    var box = document.createElement('div');
    box.className = 'dress-art ' + (kind === 'bg' ? 'dress-bg' : kind === 'costume' ? 'dress-actor' : 'dress-prop');

    var img = document.createElement('img');
    img.alt = name || '';
    img.draggable = false;
    img.addEventListener('error', function () {
      img.remove();
      var m = document.createElement('div');
      m.className = 'dress-missing';
      m.textContent = name || '';
      box.appendChild(m);
    });
    var color = (kind === 'costume' || kind === 'hair') ? hairColorOf(state.hairColor) : null;
    if (color && (color.tones || color.h !== undefined)) {
      // 물들인 그림은 dataURL 로 기억해 두었다가 다시 씁니다 — 같은 옷·같은 색이면 두 번 계산하지 않게
      var key = kind + '/' + id + '/' + color.id;
      if (tintCache[key]) img.src = tintCache[key];
      else {
        var src = new Image();
        src.onload = function () {
          var url = tintHair(src, color, kind === 'costume');
          if (url) tintCache[key] = url;
          img.src = url || artPath(kind, id);
        };
        src.onerror = function () { img.src = artPath(kind, id); };   // 파일이 없으면 img 의 error 로 넘어가 빈 칸이 됩니다
        src.src = artPath(kind, id);
      }
    } else img.src = artPath(kind, id);
    box.appendChild(img);
    return box;
  }

  var tintCache = {};
  function hairColorOf(id) { return findById(DATA.hairColors, id); }

  /* ---------- 머리색 물들이기 ----------
   * 머리색마다 그림 파일을 따로 두면 옷 30벌 × 색 7가지가 되어 너무 많아서, 그림의 갈색 머리카락 픽셀을 찾아
   * 화면에서 바로 물들입니다. 명암은 원래 그림에서 가져오므로 머릿결이 남습니다 (검정은 색조·채도, 나머지는 색 다섯 — 아래 toneAt).
   *  - 머리카락 = 어둡고(v<0.7) 갈색 계열(hue 340~55°)이며 채도가 있는 픽셀. 가장자리는 부드럽게 섞습니다(weight).
   *  - 눈·눈썹도 짙은 갈색이라 같이 잡히는데, 머리카락 덩어리보다 훨씬 작아서 '큰 덩어리만' 남기는 것으로 거릅니다
   *    (costume 그림만 — 머리 그림은 머리카락뿐이라 그대로).
   *  - file:// 로 열면 canvas 가 그림을 못 읽습니다(SecurityError) — 그때는 null 을 돌려주고 원래 색으로 보입니다.
   */
  var HAIR_END = 0.36;   // 옷 그림에서 짧은 머리가 끝나는 높이(비율)
  function tintHair(src, color, guardFace) {
    var w = src.naturalWidth, h = src.naturalHeight;
    if (!w || !h) return null;
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d');
    ctx.drawImage(src, 0, 0);
    var data;
    try { data = ctx.getImageData(0, 0, w, h); } catch (e) { return null; }
    var d = data.data, n = w * h;
    var weight = new Float32Array(n);
    var i, x, y, r, g, b, mx, mn, v, s, hue, dw, sw;

    var last = guardFace ? Math.round(h * HAIR_END) * w : n;   // 옷 그림은 머리 높이까지만 — 어두운 옷(로커·무당벌레)이 같이 물들지 않게
    for (i = 0; i < last; i++) {
      if (d[i * 4 + 3] < 8) continue;
      r = d[i * 4]; g = d[i * 4 + 1]; b = d[i * 4 + 2];
      mx = Math.max(r, g, b); mn = Math.min(r, g, b);
      v = mx / 255;
      if (v < 0.36) { weight[i] = 1; continue; }       // 윤곽선 — 거의 검정이라 색조를 못 믿음(빼면 점선처럼 남음)
      if (mx === mn) continue;
      s = (mx - mn) / mx;
      hue = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
      hue = (hue * 60 + 360) % 360;
      if (hue > 55 && hue < 340) continue;             // 갈색 계열만 (붉은 갈색~노란 갈색)
      dw = (0.7 - v) / 0.17;  sw = (s - 0.12) / 0.15;  // 어두울수록·채도 있을수록 머리카락
      if (!guardFace && hue < 28 && s < 0.45) dw = (0.88 - v) / 0.1;   // 머리 그림에는 살이 없어서 밝은 윤기까지 물들입니다(리본·머리끈은 색조로 빠짐)
      if (dw <= 0 || sw <= 0) continue;
      weight[i] = Math.min(1, dw) * Math.min(1, sw);
    }

    if (!guardFace) spareDeco(d, weight, w, h);
    // 옷 그림: 얼굴·팔 윤곽선은 머리카락에 이어져 있어도 가늘어서, 두툼한 곳(둘레 5칸이 다 머리카락)에서 먼 것은 버립니다
    if (guardFace) keepThick(weight, w, h);
    // 옷 그림: 머리카락 덩어리(수만 픽셀)만 남기고 눈·눈썹·윤곽선 같은 작은 덩어리는 버립니다
    if (guardFace) {
      var seen = new Uint8Array(n), stack = [], comp, k, p, q, limit = n * 0.01;
      for (i = 0; i < n; i++) {
        if (weight[i] < 0.5 || seen[i]) continue;
        comp = []; stack.push(i); seen[i] = 1;
        while (stack.length) {
          p = stack.pop(); comp.push(p);
          x = p % w;
          for (k = 0; k < 4; k++) {
            if ((k === 0 && x === 0) || (k === 1 && x === w - 1)) continue;
            q = k === 0 ? p - 1 : k === 1 ? p + 1 : k === 2 ? p - w : p + w;
            if (q < 0 || q >= n || seen[q] || weight[q] < 0.5) continue;
            seen[q] = 1; stack.push(q);
          }
        }
        if (comp.length < limit) for (k = 0; k < comp.length; k++) { weight[comp[k]] = 0; seen[comp[k]] = 2; }
      }
      // 연한 가장자리(weight<0.5)는 남긴 덩어리 옆에 붙은 것만 물들입니다 — 버린 덩어리(눈) 둘레는 그대로
      for (i = 0; i < n; i++) {
        if (weight[i] <= 0 || weight[i] >= 0.5) continue;
        x = i % w;
        if (!((x > 0 && seen[i - 1] === 1) || (x < w - 1 && seen[i + 1] === 1) ||
              (i >= w && seen[i - w] === 1) || (i + w < n && seen[i + w] === 1))) weight[i] = 0;
      }
    }

    var lo = color.lo, hi = color.hi, t, l, rgb, wt;
    var tones = color.tones && color.tones.map(hexToRgb), mid = tones ? middleLight(d, weight) : 0;
    for (i = 0; i < n; i++) {
      wt = weight[i];
      if (wt <= 0) continue;
      r = d[i * 4]; g = d[i * 4 + 1]; b = d[i * 4 + 2];
      mx = Math.max(r, g, b); mn = Math.min(r, g, b);
      l = (mx + mn) / 510;                              // 원래 밝기(0~1) — 갈색 머리는 대략 0.08~0.42
      if (tones) rgb = toneAt(tones, l / mid);
      else {
        t = Math.max(0, Math.min(1, (l - 0.08) / 0.34));
        rgb = hslToRgb(color.h, color.s, lo + (hi - lo) * t);
      }
      d[i * 4]     = Math.round(r + (rgb[0] - r) * wt);
      d[i * 4 + 1] = Math.round(g + (rgb[1] - g) * wt);
      d[i * 4 + 2] = Math.round(b + (rgb[2] - b) * wt);
    }
    ctx.putImageData(data, 0, 0);
    return cv.toDataURL('image/png');
  }

  /* 밝은 머리색은 색 다섯(tones)으로 물들입니다 — 윤곽선 · 머릿결 · 그늘 · 바탕 · 윤기.
   * 원래 머리는 밝기가 거의 한 가지(가운데값의 0.9~1.1배에 몰림)라, 색조 하나로 물들이면 형광색으로 납작해지고
   * 결과 윤곽선이 사라졌습니다(2026-12-27 사용자: 이상함). 그림마다 밝기가 조금 달라 가운데값(mid)으로 나눠서 견줍니다. */
  var TONE_AT = [0.42, 0.74, 0.93, 1.02, 1.3];
  function toneAt(tones, p) {
    var k = 0, f, a, b;
    if (p > 1.65) p = 1.02;      // 이만큼 밝은 점은 윤기가 아니라 틈새의 흰 자국 — 바탕색으로
    while (k < 3 && p > TONE_AT[k + 1]) k++;
    f = Math.max(0, Math.min(1, (p - TONE_AT[k]) / (TONE_AT[k + 1] - TONE_AT[k])));
    a = tones[k]; b = tones[k + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  function middleLight(d, weight) {
    var hist = new Uint32Array(511), sum = 0, i, r, g, b, half;
    for (i = 0; i < weight.length; i++) {
      if (weight[i] < 0.5) continue;
      r = d[i * 4]; g = d[i * 4 + 1]; b = d[i * 4 + 2];
      hist[Math.max(r, g, b) + Math.min(r, g, b)]++; sum++;
    }
    for (i = 0, half = sum / 2; i < 510 && half > hist[i]; i++) half -= hist[i];
    return Math.max(1, i) / 510;
  }
  // 머리 그림의 리본·머리끈·꽃·잎(선명하거나 밝은 색) 둘레 6칸은 물들이지 않습니다 — 그 테두리까지 머리색이 되지 않게
  function spareDeco(d, weight, w, h) {
    var x, y, i, j, k, r, g, b, mx, mn, deco = new Uint8Array(w * h), n;
    for (i = 0; i < deco.length; i++) {
      if (d[i * 4 + 3] < 200) continue;
      r = d[i * 4]; g = d[i * 4 + 1]; b = d[i * 4 + 2];
      mx = Math.max(r, g, b); mn = Math.min(r, g, b);
      if (mx > 225 || (g > r && mx > 90 && mx - mn > 25)) deco[i] = 1;
    }
    for (y = 6; y < h - 6; y++) for (x = 6; x < w - 6; x++) {
      i = y * w + x;
      if (!deco[i]) continue;
      for (n = 0, j = -2; j <= 2; j++) for (k = -2; k <= 2; k++) n += deco[i + j * w + k];
      if (n < 20) continue;                                    // 낱점(윤기·틈새)은 장식이 아님
      for (j = -6; j <= 6; j++) for (k = -6; k <= 6; k++) if (j * j + k * k <= 40) weight[i + j * w + k] = 0;
    }
  }
  // 두툼한 머리카락(가로세로 5칸이 모두 찬 곳)에서 9칸 안에 있는 것만 남깁니다
  function keepThick(weight, w, h) {
    var core = new Uint8Array(w * h), near = new Uint8Array(w * h), x, y, i, j, k, ok;
    for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) {
      i = y * w + x; ok = weight[i] >= 0.5;
      for (j = -2; ok && j <= 2; j++) for (k = -2; k <= 2; k++) if (weight[i + j * w + k] < 0.5) { ok = false; break; }
      if (ok) core[i] = 1;
    }
    for (y = 9; y < h - 9; y++) for (x = 9; x < w - 9; x++) {
      i = y * w + x;
      if (!core[i]) continue;
      for (j = -9; j <= 9; j++) for (k = -9; k <= 9; k++) near[i + j * w + k] = 1;
    }
    for (i = 0; i < near.length; i++) if (!near[i]) weight[i] = 0;
  }
  function hexToRgb(s) {
    var v = parseInt(s.slice(1), 16);
    return [v >> 16, (v >> 8) & 255, v & 255];
  }

  function hslToRgb(h, s, l) {
    var c = (1 - Math.abs(2 * l - 1)) * s, hp = h / 60, xx = c * (1 - Math.abs(hp % 2 - 1)), m = l - c / 2;
    var r = 0, g = 0, b = 0;
    if (hp < 1) { r = c; g = xx; } else if (hp < 2) { r = xx; g = c; } else if (hp < 3) { g = c; b = xx; }
    else if (hp < 4) { g = xx; b = c; } else if (hp < 5) { r = xx; b = c; } else { r = c; b = xx; }
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
  }

  /* ---------- 신발 ----------
   * 신발 그림(dress/shoe-<id>.png, 360×360)은 다리째 그린 것이고 신발 바닥이 y=350 입니다. 옷 그림에는 다리가 없어서
   * 옷 '뒤' 에 깔면 다리 위쪽은 치마에 가려집니다. 바닥을 옷의 foot(옷 그림 600×1000 의 y)에 맞춥니다.
   * 발이 없거나 신발이 옷과 한 벌인 것(noShoes)은 신발을 안 깝니다. */
  var SHOE_W = 274, SHOE_X = 298, SHOE_UP = 129;   // 옷 그림 픽셀로 잰 신발 그림의 폭 · 가운데 x · 바닥에서 가운데까지
  function shoeOf(costume) {
    if (!costume || costume.noShoes) return null;
    return findById(DATA.shoes, state.shoeId) || findById(DATA.shoes, costume.shoe) || DATA.shoes[0] || null;
  }
  function shoeY(costume) { return (costume.foot || 915) - SHOE_UP; }

  // 고르는 칸에 쓰는 작은 미리보기 — 무대 그림과 같은 파일을 작게 보여 줍니다
  function thumbEl(kind, id) {
    var box = document.createElement('div');
    box.className = 'dress-thumb';
    var img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.addEventListener('error', function () {
      img.remove();
      box.classList.add('missing');
    });
    img.src = artPath(kind, id);
    // 옷 그림에는 다리가 없어서 그 옷의 신발을 뒤에 깝니다. 신발 칸은 발 쪽을 크게 (css)
    var c = kind === 'costume' ? findById(DATA.costumes, id) : null;
    var shoe = c && !c.noShoes ? findById(DATA.shoes, c.shoe) || DATA.shoes[0] : null;
    if (shoe) {
      var s = document.createElement('img');
      s.className = 'dress-thumb-shoe'; s.alt = ''; s.draggable = false;
      s.src = artPath('shoe', shoe.id);
      s.style.top = shoeY(c) / 10 + '%';
      box.appendChild(s);
    }
    if (kind === 'shoe') box.classList.add('shoe');
    box.appendChild(img);
    return box;
  }

  /* ---------- 무대 ---------- */

  function render() {
    el.scene.innerHTML = '';
    var scene = findById(DATA.scenes, state.sceneId);
    var costume = findById(DATA.costumes, state.costumeId);

    if (scene) el.scene.appendChild(artBox('bg', scene.id, scene.name));

    var shoe = shoeOf(costume);
    if (shoe) {
      var pt = stagePoint(SHOE_X, shoeY(costume));
      var feet = propBox('shoe', { id: shoe.id, name: shoe.name, x: pt.x, y: pt.y, size: SHOE_W / 600 * ACTOR_W });
      // 긴바지(cuff — 바지 끝 y)는 두 가랑이 사이로 맨다리가 비쳐서, 바지 끝보다 위쪽 다리는 잘라 냅니다
      if (costume.cuff) feet.style.clipPath = 'inset(' + ((costume.cuff - shoeY(costume)) / SHOE_W + 0.5) * 100 + '% 0 0 0)';
      el.scene.appendChild(feet);
    }

    if (costume) {
      var actor = artBox('costume', costume.id, costume.name);
      actor.style.setProperty('--w', 66);   // 무대 너비의 66% — 머리·소품 좌표(outfits.js)가 이 값 기준이라 바꾸면 같이 다시 재야 합니다
      el.scene.appendChild(actor);
    }

    // 모자 든 옷(noHair)은 머리 그림이 모자를 덮어 버려서 머리 층을 뺍니다 — 머리 탭에는 머리색만 남습니다 (renderChoices)
    var noHair = !!(costume && costume.noHair);
    var hair = noHair ? null : findById(DATA.hairs, state.hairId);
    if (hair) el.scene.appendChild(propBox('hair', hair));

    DATA.accessories.forEach(function (a) {
      if (state.acc[a.id] && !hidden(a, costume)) el.scene.appendChild(propBox('acc', a, costume));
    });
  }

  // 손에 드는 소품(hand: 'l'|'r')은 그 옷 그림의 손 자리에 쥐는 곳(grip)을 맞춥니다 — 옷마다 팔 모양이 달라서
  // (평상복은 팔을 내리고, 마녀는 조금 들고…). 손 자리는 옷 그림(600×1000) 픽셀이고, 옷에 hands 가 없으면 HANDS.
  var HANDS = [[135, 600], [465, 600]];
  var ACTOR_W = 66;   // render() 의 --w 와 같아야 합니다
  function handPoint(costume, side) {
    var hp = (costume && costume.hands || HANDS)[side === 'l' ? 0 : 1];
    return stagePoint(hp[0], hp[1]);
  }
  // 옷 그림(600×1000)의 한 점 → 무대의 %
  function stagePoint(px, py) {
    var top = 98 - ACTOR_W * 5 / 3 / 1.5;   // 무대(2:3) 높이에 대한 옷 그림 위 끝(%) — bottom 2%
    return { x: 50 - ACTOR_W / 2 + px / 600 * ACTOR_W, y: top + py / 1000 * ACTOR_W * 5 / 3 / 1.5 };
  }

  // 머리·소품처럼 무대 위 한 자리(x·y·size)에 얹는 그림
  function propBox(kind, item, costume) {
    var prop = artBox(kind, item.id, item.name);
    var size = item.size || 16, x = item.x, y = item.y;
    if (item.hand) {
      var h = handPoint(costume, item.hand), g = item.grip || [0.5, 0.5];
      x = h.x - (g[0] - 0.5) * size;
      y = h.y - (g[1] - 0.5) * size / 1.5;   // 소품은 정사각형 — 세로 % 는 무대 높이(너비의 1.5배) 기준
    }
    prop.style.setProperty('--w', size);
    prop.style.left = x + '%';
    prop.style.top = y + '%';
    return prop;
  }

  /* ---------- 고르는 칸 ---------- */

  function renderChoices() {
    el.choices.innerHTML = '';
    var tab = state.tab;
    renderColors(tab === 'hair');
    var kind = { scene: 'bg', costume: 'costume', hair: 'hair', shoe: 'shoe', accessory: 'acc' }[tab];
    var list = { scene: DATA.scenes, costume: DATA.costumes, hair: DATA.hairs, shoe: DATA.shoes, accessory: DATA.accessories }[tab];
    var multi = tab === 'accessory';

    // 모자 든 옷을 입고 있으면 머리 모양은 못 고릅니다 (모자에 가려서) — 색 단추 줄만 남깁니다
    if (tab === 'hair') {
      var costume = findById(DATA.costumes, state.costumeId);
      if (costume && costume.noHair) return;
    }

    // 머리는 '기본'(옷 그림의 짧은 머리)도 고를 수 있게 맨 앞에 한 칸
    if (tab === 'hair') el.choices.appendChild(choiceBtn(null, '기본', state.hairId === null, function () { state.hairId = null; }));

    var wearing = findById(DATA.costumes, state.costumeId);
    var worn = shoeOf(wearing);
    list.forEach(function (item) {
      var on = multi ? !!state.acc[item.id]
             : tab === 'scene' ? state.sceneId === item.id
             : tab === 'hair' ? state.hairId === item.id
             : tab === 'shoe' ? !!worn && worn.id === item.id
             : state.costumeId === item.id;
      var btn = choiceBtn(thumbEl(kind, item.id), item.name, on, function () {
        if (multi) { if (state.acc[item.id]) delete state.acc[item.id]; else putOn(item); }
        else if (tab === 'scene') state.sceneId = item.id;
        else if (tab === 'hair') state.hairId = item.id;
        else if (tab === 'shoe') state.shoeId = item.id;
        else state.costumeId = item.id;
      });
      if (tab === 'shoe' && !worn) btn.disabled = true;          // 신발이 없는 옷(noShoes)
      if (multi && hidden(item, wearing)) btn.disabled = true;   // 모자와 겹치는 머리 소품 — 흐리게, 눌리지 않게
      el.choices.appendChild(btn);
    });
  }

  // 머리색 단추 줄 — 머리 탭에서만 보이고, 색 하나를 고르면 옷·머리 그림을 다시 물들입니다
  function renderColors(show) {
    el.colors.hidden = !show || !DATA.hairColors.length;
    el.colors.innerHTML = '';
    if (el.colors.hidden) return;
    DATA.hairColors.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'dress-color' + (state.hairColor === c.id ? ' on' : '');
      var dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = c.swatch;
      b.appendChild(dot);
      b.appendChild(document.createTextNode(c.name));
      b.addEventListener('click', function () {
        unlock();
        if (window.SFX) SFX.tap();
        state.hairColor = c.id;
        render();
        renderChoices();
        speak(c.name + ' 머리');
      });
      el.colors.appendChild(b);
    });
  }

  function choiceBtn(thumb, name, on, apply) {
    var b = document.createElement('button');
    b.className = 'book-choice dress-choice' + (on ? ' on' : '');
    if (thumb) b.appendChild(thumb);
    var word = document.createElement('span');
    word.className = 'word';
    word.textContent = name;
    b.appendChild(word);
    b.addEventListener('click', function () {
      unlock();
      if (window.SFX) SFX.tap();
      apply();
      render();
      renderChoices();
      speak(name);
    });
    return b;
  }

  function speak(name) {
    if (!window.TTS || !TTS.supported) return;
    TTS.speak(name, 'ko-KR');
  }

  render();
  renderChoices();
})();
