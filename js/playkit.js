/* =========================================================================
 * 다니랜드 - 캔버스 놀이 화면 공용 틀 (사회 과목 화면들)
 *
 * 과학·우주 화면은 화면마다 같은 뼈대(캔버스 맞추기 · 단추 줄 · 읽어 주기 · 시작/결과 화면 · 퀴즈)를 복사해 썼습니다.
 * 2026-12-08 사회 과목 카드 넷을 한꺼번에 만들면서 그 뼈대를 여기 한 곳으로 모았습니다 — 화면 js 는 놀이 내용만 적습니다.
 * HTML 은 quake.html 과 같은 모양(#stage #canvas #say #ctrl #questLabel #speakBtn #bar #score … #startOverlay #endOverlay)이고,
 * ui.js · data.js · catalog.js · tts.js · sfx.js · voicepicker.js · dani.js 다음에 이 파일, 그다음 화면 js 를 읽습니다.
 *
 *   var K = Kit.create({
 *     lang, bestKey, actKey, backFile: 'safety.html', title: '🛡️ 안전 대장', sample: '목소리 들어 보기 글',
 *     acts: [{ id, name, icon, art, desc, best: 'stars' | 'done' | null }],   // id 'quiz' 는 틀이 다 맡습니다 (quiz: [...] 필요)
 *     quiz: [{ e, q, a: [정답, …], why }], quizBg: ['#위', '#아래'], quizScene: { wide, tall, ground? } (퀴즈 배경 그림 · ground 는 땅 안쪽 끝의 높이 비율 { wide, tall } — 있으면 그 줄을 다니 발에 맞춤), 문제마다 art: '그림 경로' 면 이모지 대신 그림, quizArt(item, x, y, size) → true 면 이모지 대신 그것으로 그림,
 *     start: function (act) {}, step: function (dt) {}, draw: function () {}, tap: function (x, y) {},
 *     down / move / up: function (x, y) {}   // 끌기가 필요한 화면만
 *   });
 *   K.ctx · K.W() · K.H() · K.clock() · K.state(act·playing·stars) · K.ctrl([{ text, big, go, on, off, cls, fn }]) · K.label(t)
 *   K.speak(t, then) · K.toast(t) · K.finish(stars, total, text, saveKey) · K.say(t, 'jump'|'cheer'|'shake') · K.dani(x, 발끝, 키, side, opt)
 *   K.person(이름, x, 발끝, 키, { flip, walk, nod, alpha }) — people/<이름>.webp 어른 그림 · K.people([이름…]) 미리 받기
 *   K.emoji · K.tag · K.rr(roundRect) · K.blob · K.clamp · K.lerp · K.rnd · K.josa · K.bar(0~1) · K.score(t)
 *
 * 읽어 주기는 다른 화면과 같은 모양입니다 — TTS.holdMs 로 감싼 안전 타이머, then 이 있을 때만 wait (우리말 스스로 읽기).
 * ========================================================================= */

(function () {
  var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var TWO_PI = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  // 어른 그림 — 모든 화면이 같은 그림을 한 번만 받습니다
  var PEOPLE = {};
  function preloadPeople(names) {
    // 'kid-boy-red.webp' 처럼 확장자를 적으면 그 파일, 안 적으면 .webp
    names.forEach(function (n) { if (!PEOPLE[n]) { var im = new Image(); im.src = 'people/' + n + (n.indexOf('.') < 0 ? '.webp' : ''); PEOPLE[n] = im; } });
  }
  function rnd(b, k) { var s = Math.sin(b * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }
  function josa(word, a, b) {
    var c = word.charCodeAt(word.length - 1);
    if (c < 0xac00 || c > 0xd7a3) return word + b;
    return word + ((c - 0xac00) % 28 ? a : b);
  }

  function create(cfg) {
    var $ = function (id) { return document.getElementById(id); };
    var el = {
      stage: $('stage'), canvas: $('canvas'), say: $('say'), ctrl: $('ctrl'), label: $('questLabel'),
      speakBtn: $('speakBtn'), bar: $('bar'), score: $('score'), backBtn: $('backBtn'), voiceBtn: $('voiceBtn'),
      startOverlay: $('startOverlay'), modeRow: $('modeRow'), modeDesc: $('modeDesc'), startBtn: $('startBtn'), startHome: $('startHome'),
      endOverlay: $('endOverlay'), endTitle: $('endTitle'), endStars: $('endStars'), endText: $('endText'),
      againBtn: $('againBtn'), endModes: $('endModes'), endHome: $('endHome')
    };
    var ctx = el.canvas.getContext('2d');
    var LANG = cfg.lang || 'ko-KR';
    var PRAISE = cfg.praise || ['최고예요!', '척척박사!', '참 잘했어요!'];
    var W = 0, H = 0, clock = 0, last = 0;
    var state = { act: UI.loadValue(cfg.actKey) || cfg.acts[0].id, playing: false, stars: 0, prompt: '' };
    if (!findAct(state.act)) state.act = cfg.acts[0].id;
    var pageEl = document.querySelector('.sci-page');

    function findAct(id) { for (var i = 0; i < cfg.acts.length; i++) if (cfg.acts[i].id === id) return cfg.acts[i]; return null; }

    function fit() {
      if (pageEl) pageEl.style.height = (document.documentElement.clientHeight || window.innerHeight) + 'px';
      var w = el.stage.clientWidth, h = el.stage.clientHeight;
      if (!w || !h) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = w; H = h;
      el.canvas.width = Math.round(w * dpr); el.canvas.height = Math.round(h * dpr);
      el.canvas.style.width = w + 'px'; el.canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /* ----- 그리기 도구 ----- */
    function emoji(ch, x, y, size) {
      ctx.font = Math.round(size) + 'px ' + EMOJI_FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
      ctx.fillText(ch, x, y);
    }
    function rr(x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function blob(x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TWO_PI); ctx.fill(); }
    function tag(text, x, y, opt) {
      opt = opt || {};
      var size = opt.size || 13;
      ctx.font = (opt.bold === false ? '' : '700 ') + size + 'px "Nanum Gothic", sans-serif';
      var w = ctx.measureText(text).width + 14, h = size + 10;
      var bx = opt.align === 'right' ? x - w : (opt.align === 'left' ? x : x - w / 2);
      bx = clamp(bx, 4, Math.max(4, W - w - 4));
      ctx.fillStyle = opt.bg || 'rgba(255,255,255,0.9)';
      rr(bx, y - h / 2, w, h, h / 2); ctx.fill();
      ctx.fillStyle = opt.color || '#3a2f3a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + 7, y + 1);
      return { x: bx, y: y - h / 2, w: w, h: h };
    }

    /* ----- 어른 그림 (people/<이름>.webp, 사용자가 그려 준 것) -----
       서 있는 그림은 2:3(머리끝 위 3.9% · 발끝 위 95.7%), 방석에 앉은 그림은 정사각(머리끝 10.7% · 방석 바닥 95.7%).
       h 는 머리끝~발끝(방석 바닥) 키. o: flip(좌우 뒤집기) · walk(시계 — 걸을 때 통통) · nod(0~1 끄덕) · alpha */
    function person(name, x, foot, h, o) {
      o = o || {};
      if (!PEOPLE[name]) preloadPeople([name]);
      var im = PEOPLE[name];
      if (!im.complete || !im.naturalWidth) return;
      var iw = im.naturalWidth, ih = im.naturalHeight, sit = ih < iw * 1.2;
      var top = ih * (sit ? 0.107 : 0.039), bot = ih * 0.957, s = h / (bot - top);
      var bob = o.walk ? Math.abs(Math.sin(o.walk * 9)) * h * 0.02 : 0, nod = o.nod || 0;
      ctx.save();
      if (o.alpha != null) ctx.globalAlpha = o.alpha;
      ctx.translate(x, foot - bob);
      if (o.walk) ctx.rotate(Math.sin(o.walk * 9) * 0.025);
      ctx.scale((o.flip ? -1 : 1) * s, s * (1 - nod * 0.035));
      ctx.drawImage(im, -iw / 2, -bot, iw, ih);
      ctx.restore();
    }

    /* ----- 다니 ----- */
    var dani = { text: '', t: 99, jumpT: 9, jumps: 0, shakeT: 9 };
    function say(text, act) {
      dani.text = text; dani.t = 0;
      if (act === 'jump') { dani.jumpT = 0; dani.jumps = 1; }
      else if (act === 'cheer') { dani.jumpT = 0; dani.jumps = 3; }
      else if (act === 'shake') dani.shakeT = 0;
    }
    function lift() { var n = Math.floor(dani.jumpT / 0.45); return n >= dani.jumps ? 0 : Dani.hop(dani.jumpT - n * 0.45, 1, 0.45); }
    function drawDani(x, foot, h, side, extra) {
      var up = lift() * h * 0.16;
      var o = { jump: up, shake: dani.shakeT < 0.6 ? 1 - dani.shakeT / 0.6 : 0, clock: clock };
      if (extra) for (var k in extra) o[k] = extra[k];
      Dani.draw(ctx, x, foot, h, o);
      var by = foot - h - 18 - up - (o.jump - up);
      if (extra && extra.bubbleMax != null) by = Math.min(by, extra.bubbleMax);   // 말풍선 꼬리 끝이 이 높이(- 28px)보다 아래로 안 내려옴 — 시장 보기의 돈 쟁반
      var bx = x + (side || 1) * h * 0.12;
      if (extra && extra.bubbleAt) { bx = extra.bubbleAt.x; by = extra.bubbleAt.y; }   // 말풍선을 머리 위 대신 이 자리에 (시장 보기 폰 — 선반 물건을 안 가리게)
      if (!(extra && extra.noBubble)) Dani.bubble(ctx, bx, by, dani.text, side || 1, dani.t, W);
    }

    /* ----- 단추 · 글 · 읽기 ----- */
    function ctrl(list) {
      el.ctrl.innerHTML = '';
      list.forEach(function (o) {
        var b = document.createElement('button');
        b.className = 'chip' + (o.big ? ' big' : '') + (o.go ? ' go' : '') + (o.on ? ' on' : '') + (o.cls ? ' ' + o.cls : '');
        b.textContent = o.text;
        if (o.off) b.disabled = true;
        b.addEventListener('click', function () { o.fn(b); });
        el.ctrl.appendChild(b);
      });
      setTimeout(fit, 0);
      return el.ctrl.children;
    }
    function label(t) { el.label.textContent = t; }
    function toast(t) { el.say.textContent = t; el.say.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.say.hidden = true; }, 2500); }
    var speakSeq = 0;
    function speak(text, then) {
      state.prompt = text || state.prompt;
      var seq = ++speakSeq, called = false;
      function once() {
        if (called) return; called = true;
        if (seq !== speakSeq) return;
        el.speakBtn.classList.remove('speaking');
        if (then) then();
      }
      if (!text || !window.TTS || !TTS.supported) { setTimeout(once, 900 + (text || '').length * 110); return; }
      el.speakBtn.classList.add('speaking');
      TTS.speak(text, LANG, { onend: once, wait: !!then });
      setTimeout(once, TTS.holdMs ? TTS.holdMs(text, 1000 + text.length * 200) : 1000 + text.length * 200);
    }
    function bar(k) { el.bar.style.width = Math.round(clamp(k, 0, 1) * 100) + '%'; }
    function score(t) { el.score.textContent = t; }

    function finish(stars, total, text, saveKey) {
      if (!state.playing) return;
      state.playing = false;
      bar(1);
      if (saveKey) UI.saveBest(saveKey, stars, total);
      el.endStars.textContent = UI.starLine(stars, total);
      el.endTitle.textContent = stars === total ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '잘했어요!';
      el.endText.textContent = text;
      el.endOverlay.hidden = false;
      if (window.SFX) SFX.finish();
    }

    /* ----- 퀴즈 (act 'quiz') ----- */
    var quiz = { deck: [], round: 0, item: null, firstTry: true, locked: false };
    function startQuiz() {
      quiz.deck = UI.shuffle(cfg.quiz.slice()).slice(0, cfg.quizRounds || 10);
      quiz.round = 0; state.stars = 0; quiz.coverKey = '';
      score('⭐ 0');
      nextQuiz();
    }
    function nextQuiz() {
      if (quiz.round >= quiz.deck.length) {
        var t = quiz.deck.length;
        UI.saveBest(cfg.bestKey + '.quiz', state.stars, t);
        return finish(state.stars, t, t + '개 중에 ' + state.stars + '개를 맞혔어요!', cfg.bestKey);
      }
      quiz.locked = false; quiz.item = quiz.deck[quiz.round]; quiz.firstTry = true;
      el.say.hidden = true;
      bar(quiz.round / quiz.deck.length);
      var right = quiz.item.a[0];
      ctrl(UI.shuffle(quiz.item.a.slice()).map(function (t) { return { text: t, big: true, fn: function (b) { pickQuiz(t === right, t, b); } }; }));
      label(quiz.item.q + ' (' + (quiz.round + 1) + '/' + quiz.deck.length + ')');
      setTimeout(function () { speak(quiz.item.q); }, 300);
    }
    function pickQuiz(ok, text, btn) {
      if (quiz.locked) return;
      if (window.TTS) TTS.cancel();
      if (!ok) { quiz.firstTry = false; btn.disabled = true; if (window.SFX) SFX.wrong(); toast('다시 골라 봐요'); say('음… 다시!', 'shake'); return; }
      quiz.locked = true;
      btn.classList.add('picked');
      Array.prototype.forEach.call(el.ctrl.children, function (b) { b.disabled = (b !== btn); });
      if (quiz.firstTry) { state.stars += 1; UI.confettiAt(el.stage); }
      if (window.SFX) SFX.correct();
      say(quiz.firstTry ? '맞았다!' : '그렇구나!', 'jump');
      score('⭐ ' + state.stars);
      quiz.round += 1;
      bar(quiz.round / quiz.deck.length);
      toast(text);
      var t = (quiz.firstTry ? '맞았어요! ' : '') + quiz.item.why;
      label(t);
      speak(t, function () { setTimeout(nextQuiz, 900); });
    }
    // 퀴즈 배경 그림(cfg.quizScene = { wide, tall }, Codex 2026-12-14 — 빈 바탕이 밋밋하다는 사용자 말).
    // 가로 화면은 wide, 세로(폰·세운 태블릿)는 tall 을 화면에 꽉 차게(cover) 깔고, 못 받았으면 색 바탕만.
    var quizScene = {};
    function sceneImg(k) {
      if (!cfg.quizScene || !cfg.quizScene[k]) return null;
      if (!quizScene[k]) { quizScene[k] = new Image(); quizScene[k].src = cfg.quizScene[k]; }
      var im = quizScene[k];
      return im.complete && im.naturalWidth ? im : null;
    }
    if (cfg.quizScene) { sceneImg('wide'); sceneImg('tall'); }
    // 퀴즈 문제 그림 — 문제에 art(그림 파일 경로)가 있으면 이모지 대신 그것(이모지는 폰마다 달라서, 2026-12-14 사용자)
    var quizPics = {};
    function quizPic(src, x, y, size) {
      if (!src) return false;
      var im = quizPics[src];
      if (!im) { im = quizPics[src] = new Image(); im.src = src; }
      if (!(im.complete && im.naturalWidth)) return true;   // 받는 동안은 빈 자리(이모지로 떨어지지 않음)
      var k = size * 0.9 / Math.max(im.naturalWidth, im.naturalHeight);
      ctx.drawImage(im, x - im.naturalWidth * k / 2, y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k);
      return true;
    }
    // ground(cfg.quizScene.ground = { wide, tall } — 그림 높이 비율로 잰 땅의 안쪽 끝)가 있으면 그 줄이 다니 발(footY) 조금 뒤에 오게
    // 그림을 올리거나 내립니다(최대 1.6배까지 키움, 모자란 아래는 그림 맨 아래 줄을 늘여 채움 — 땅은 민무늬라 티가 안 남).
    // 없으면 화면에 꽉 차게(넘치면 위를 조금 더 자름).
    function drawQuizScene(footY) {
      var tall = W < H * 0.9, im = sceneImg(tall ? 'tall' : 'wide') || sceneImg(tall ? 'wide' : 'tall');
      if (!im) return;
      var k = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      var iw = im.naturalWidth * k, ih = im.naturalHeight * k, iy = (H - ih) * 0.6;
      var gv = cfg.quizScene.ground && cfg.quizScene.ground[tall ? 'tall' : 'wide'];
      if (gv && footY) {
        var target = footY, need = Math.max(ih, target / gv, (H - target) / (1 - gv));
        ih = Math.min(need, ih * 1.6); iw = ih * im.naturalWidth / im.naturalHeight;
        iy = Math.min(0, Math.max(target - ih * gv, H - ih - (H - target) * 0.5));
      }
      ctx.drawImage(im, (W - iw) / 2, iy, iw, ih);
      if (iy + ih < H) ctx.drawImage(im, 0, im.naturalHeight - 2, im.naturalWidth, 2, (W - iw) / 2, iy + ih - 1, iw, H - iy - ih + 1);
    }
    // 모든 문제 가운데 보기 단추 줄이 가장 높은 것 — 화면 크기가 바뀔 때만 다시 잽니다.
    // 지금 단추(눌린 것·흐린 것)는 잠깐 빼 두었다가 그대로 되돌립니다.
    function quizCover() {
      var key = W + 'x' + H + ':' + (document.fonts ? document.fonts.status : '');   // 글꼴이 다 오면 단추 폭이 달라져 다시 잼
      if (quiz.coverKey === key) return quiz.cover;
      var keep = Array.prototype.slice.call(el.ctrl.children), max = 0;
      function perms(a) {   // 보기는 섞여 나오고 줄바꿈은 순서에 따라 달라서, 나올 수 있는 순서를 다 잼(보기 넷이면 24가지)
        if (a.length < 2) return [a];
        var out = [];
        a.forEach(function (x, i) { perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); });
        return out;
      }
      cfg.quiz.forEach(function (it) {   // 이 판에 안 나온 문제까지 — 판을 다시 해도 크기가 같게
        perms(it.a.slice(0, 5)).forEach(function (order) {
          el.ctrl.innerHTML = '';
          order.forEach(function (t) {
            var b = document.createElement('button');
            b.className = 'chip big'; b.textContent = t;
            el.ctrl.appendChild(b);
          });
          max = Math.max(max, el.ctrl.offsetHeight);
        });
      });
      el.ctrl.innerHTML = '';
      keep.forEach(function (b) { el.ctrl.appendChild(b); });
      quiz.coverKey = key; quiz.cover = max ? max + 12 : 0;
      return quiz.cover;
    }
    function drawQuiz() {
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      var c = cfg.quizBg || ['#fff8ec', '#ffe6c9'];
      bg.addColorStop(0, c[0]); bg.addColorStop(1, c[1]);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      if (!quiz.item) { drawQuizScene(0); return; }
      // 보기 단추 줄은 그림 칸 아래에 겹쳐 뜹니다(ui.js .over-stage) — 다니와 그림은 그 위 빈 곳에 둡니다.
      // 폰에서 보기가 두세 줄이 되면 다니 몸이 단추 뒤에 깔려 보기가 어지러웠습니다(2026-12-14 사용자).
      var c2 = el.ctrl, cover = (c2 && !c2.hidden && c2.children.length && c2.classList.contains('over-stage')) ? c2.offsetHeight + 12 : 0;
      // 문제마다 보기 줄 수가 달라도 다니 크기·자리는 그대로(2026-12-14 사용자) — 가장 높은 보기 줄에 맞추되,
      // 좁은 폰에서 보기 넷이 한 줄씩 서면 다니가 손톱만 해지고 위로 떠서(사용자) 화면의 42% 까지만 비웁니다(그보다 높으면 발이 조금 가림)
      if (cover) cover = Math.min(Math.max(cover, quizCover()), H * 0.42);
      var base = H - 8 - cover;
      var dh = clamp(Math.min(H * 0.62, base * 0.92, cover ? (base - 110) / 0.9 : 1e9), 80, 300);   // 머리 위 말풍선이 위쪽 알림(.sci-say)과 안 겹치게
      drawQuizScene(base - dh * 0.06);
      var size = Math.min(base * 0.55, (W - dh * 0.5) * 0.4);
      var qy = (cover ? Math.max(size * 0.55 + 10, base - dh * 0.6) : H * 0.5) + Math.sin(clock * 2) * size * 0.03;
      if (!(cfg.quizArt && cfg.quizArt(quiz.item, W * 0.58, qy, size)) && !quizPic(quiz.item.art, W * 0.58, qy, size)) emoji(quiz.item.e, W * 0.58, qy, size);   // 그림이 있으면 그림(화면 js 의 quizArt) — 이모지는 폰마다 달라서
      drawDani(dh * 0.3 + 10, base, dh, 1);
    }

    /* ----- 흐름 ----- */
    function frame(now) {
      requestAnimationFrame(frame);
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now; clock += dt;
      dani.t += dt; dani.jumpT += dt; dani.shakeT += dt;
      if (state.playing && state.act !== 'quiz' && cfg.step) cfg.step(dt);
      if (!W) return;
      if (state.act === 'quiz') drawQuiz();
      else if (cfg.draw) cfg.draw();
    }

    function startGame() {
      state.playing = true; state.stars = 0;
      el.endOverlay.hidden = true;
      bar(0);
      el.speakBtn.hidden = !(window.TTS && TTS.supported);
      el.say.hidden = true;
      dani.text = '';
      fit();
      if (state.act === 'quiz') return startQuiz();
      cfg.start(state.act);
    }

    function bestText(a) {
      var key = cfg.bestKey + '.' + a.id, b = UI.readBest(key);
      if (!b) return '';
      return a.best === 'done' ? '🏆' : '<img class="star-art" src="art/study/star.webp" alt="">' + b.stars + '/' + b.total;   // 별은 그림(이모지는 폰마다 달라서)
    }
    function buildModeRow() {
      el.modeRow.innerHTML = '';
      cfg.acts.forEach(function (a) {
        var b = document.createElement('button');
        b.className = 'mode-btn' + (a.id === state.act ? ' on' : '');
        b.innerHTML = '<span class="mi">' + (a.art ? '<img class="mode-art" src="' + a.art + '" alt="">' : a.icon) + '</span><span class="mn">' + a.name + '</span><span class="mb">' + bestText(a) + '</span>';
        b.addEventListener('click', function () {
          state.act = a.id;
          UI.saveValue(cfg.actKey, a.id);
          Array.prototype.forEach.call(el.modeRow.children, function (x) { x.classList.toggle('on', x === b); });
          el.modeDesc.textContent = a.desc;
        });
        el.modeRow.appendChild(b);
      });
      el.modeDesc.textContent = findAct(state.act).desc;
    }

    function local(e) { var r = el.stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    el.stage.addEventListener('pointerdown', function (e) {
      if (!state.playing || state.act === 'quiz') return;
      var p = local(e);
      if (cfg.down) { if (cfg.down(p.x, p.y)) { try { el.stage.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } } }
      if (cfg.tap) cfg.tap(p.x, p.y);
    });
    if (cfg.move) {
      el.stage.style.touchAction = 'none';
      el.stage.addEventListener('pointermove', function (e) { if (state.playing) { var p = local(e); cfg.move(p.x, p.y); } });
      el.stage.addEventListener('pointerup', function (e) { if (state.playing && cfg.up) { var p = local(e); cfg.up(p.x, p.y); } });
      el.stage.addEventListener('pointercancel', function () { if (cfg.up) cfg.up(-1, -1); });
    }

    if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;
    el.startBtn.addEventListener('click', function () {
      if (window.TTS) TTS.unlock();
      if (window.SFX) SFX.unlock();
      el.startOverlay.hidden = true;
      startGame();
    });
    el.againBtn.addEventListener('click', function () { startGame(); });
    el.endModes.addEventListener('click', function () {
      if (window.TTS) TTS.cancel();
      el.endOverlay.hidden = true;
      state.playing = false;
      el.ctrl.innerHTML = '';
      el.say.hidden = true;
      buildModeRow();
      el.startOverlay.hidden = false;
    });
    el.speakBtn.addEventListener('click', function () { speak(state.prompt); });
    el.voiceBtn.addEventListener('click', function () {
      VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || cfg.sample || '안녕하세요'; } });
    });
    var back = Catalog.backHref(cfg.backFile);
    [[el.backBtn, back], [el.startHome, back], [el.endHome, 'index.html']].forEach(function (p) {
      p[0].addEventListener('click', function () { if (window.TTS) TTS.cancel(); window.location.href = p[1]; });
    });

    window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(el.stage);
    window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });
    buildModeRow();
    fit();
    label(cfg.title || '');
    requestAnimationFrame(frame);

    return {
      ctx: ctx, el: el, state: state,
      W: function () { return W; }, H: function () { return H; }, clock: function () { return clock; },
      ctrl: ctrl, label: label, speak: speak, toast: toast, finish: finish, bar: bar, score: score,
      say: say, dani: drawDani, lift: lift,
      emoji: emoji, tag: tag, rr: rr, blob: blob, person: person, people: preloadPeople, clamp: clamp, lerp: lerp, rnd: rnd, josa: josa, TWO_PI: TWO_PI
    };
  }

  window.Kit = { create: create };
})();
