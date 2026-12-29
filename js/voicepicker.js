/* =========================================================================
 * 다니랜드 - 목소리 고르기 패널 (어른용)
 * 여러 페이지에서 함께 씁니다.
 *
 *   VoicePicker.open({ lang: 'en-US', sample: function () { return 'apple'; } });
 *
 * 기록 내보내기 · 가져오기 (2026-12-29 사용자) — 기록은 기기(브라우저)마다 따로라, 글자로 복사해 다른 기기에 붙여 넣습니다. 서버는 없습니다
 *   (다른 집도 쓰는 사이트라 남의 기록을 맡지 않기로 함). daniland.* 전부를 옮기고 SKIP(문 비밀번호·기기마다 다른 목소리·케이크 앨범 — 앨범은 글자가 너무 길어져서)만 뺍니다.
 *   글자는 'DANI1.<d|j>.<검사값>.<base64>' — d 는 압축(deflate-raw), j 는 압축을 못 하는 브라우저. 가져오면 있던 기록을 통째로 바꿉니다.
 * ========================================================================= */

(function () {
  var overlay = null;
  var listEl, hintEl, rateInput, rateVal;
  var opts = { lang: 'en-US', sample: function () { return 'hello'; } };

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="panel">' +
        // 2026-12-09 '목소리' 단추가 '설정' 이 됨 — 우리말 읽기와 목소리를 칸으로 나눠 보여 줍니다
        '<h3><img class="panel-icon" src="art/ui/chip-gear.webp" alt="">설정</h3>' +
        '<p class="panel-sec">우리말 읽기</p>' +
        '<div class="quiet-row"><button class="chip quiet-btn"></button></div>' +
        '<p class="panel-sec">기록</p>' +
        '<div class="rec-row"><button class="chip rec-out">기록 내보내기</button><button class="chip rec-in">기록 가져오기</button></div>' +
        '<textarea class="rec-text" rows="3" spellcheck="false" autocomplete="off" placeholder="여기에 붙여 넣어 주세요" aria-label="기록" hidden></textarea>' +
        '<p class="hint rec-say" role="status" hidden></p>' +
        '<div class="rec-row rec-ask" hidden><button class="chip rec-yes">가져오기</button><button class="chip rec-no">그만두기</button></div>' +
        '<p class="panel-sec">목소리</p>' +
        '<p class="hint">눌러서 들어보고, 아이가 알아듣기 좋은 목소리를 골라 주세요.</p>' +
        '<div class="rate-row">' +
          '<span>느리게</span>' +
          '<input type="range" min="0.4" max="1.1" step="0.05">' +
          '<span>빠르게</span>' +
        '</div>' +
        '<div class="rate-val">말하기 속도 <b>0.75</b></div>' +
        '<div class="voice-list"></div>' +
        '<p class="hint vp-hint"></p>' +
        '<button class="big-btn">다 골랐어요</button>' +
      '</div>';

    document.body.appendChild(overlay);

    listEl = overlay.querySelector('.voice-list');
    hintEl = overlay.querySelector('.vp-hint');
    rateInput = overlay.querySelector('input[type=range]');
    rateVal = overlay.querySelector('.rate-val b');

    // 우리말 스스로 읽기 — 켜면 우리말은 소리 대신 글자로 (영어는 그대로)
    var quietBtn = overlay.querySelector('.quiet-btn');
    quietBtn.addEventListener('click', function () {
      TTS.setQuiet(!TTS.isQuiet());
      paintQuiet();
    });

    bindRecord();

    rateInput.addEventListener('input', function () {
      TTS.setRate(this.value);
      rateVal.textContent = Number(this.value).toFixed(2);
    });

    rateInput.addEventListener('change', function () {
      TTS.speak(opts.sample(), opts.lang);
    });

    overlay.querySelector('.big-btn').addEventListener('click', function () {
      TTS.cancel();
      overlay.hidden = true;
    });
  }

  /* ---------- 기록 내보내기 · 가져오기 ---------- */

  var SKIP = /^daniland\.(pass$|voice\.|cakes$)/;
  var ready = null;      // 붙여 넣은 글자에서 읽은 기록 { 키: 값 }
  var turn = 0;          // 늦게 끝난 읽기가 새로 붙여 넣은 것을 덮지 않게

  function recKeys() {
    var out = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k.indexOf('daniland.') === 0 && !SKIP.test(k)) out.push(k);
    }
    return out;
  }
  function snapshot() {
    var o = {};
    recKeys().forEach(function (k) { o[k] = localStorage.getItem(k); });
    return o;
  }
  function replaceAll(o) {
    recKeys().forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(o).forEach(function (k) { localStorage.setItem(k, o[k]); });
  }
  function checksum(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function through(bytes, stream) { return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer(); }

  function pack() {
    var bytes = new TextEncoder().encode(JSON.stringify(snapshot()));
    function done(kind, buf) {
      var a = new Uint8Array(buf), s = '';
      for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
      s = btoa(s);
      return 'DANI1.' + kind + '.' + checksum(s) + '.' + s;
    }
    var z = null;
    try { z = new CompressionStream('deflate-raw'); } catch (e) { /* 옛 브라우저 */ }
    return z ? through(bytes, z).then(function (b) { return done('d', b); }) : Promise.resolve(done('j', bytes));
  }
  // 잘리거나 고쳐진 글자는 검사값이 안 맞아 거절됩니다. 메신저가 넣은 줄바꿈·빈칸은 지우고 읽음
  function unpack(text) {
    return Promise.resolve().then(function () {
      var m = /DANI1\.([dj])\.([0-9a-z]+)\.([A-Za-z0-9+\/=]+)/.exec(text.replace(/\s+/g, ''));
      if (!m || checksum(m[3]) !== m[2]) throw new Error('기록 글자가 아님');
      var s = atob(m[3]), a = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      return m[1] === 'd' ? through(a, new DecompressionStream('deflate-raw')) : a;
    }).then(function (buf) {
      var v = JSON.parse(new TextDecoder().decode(buf)), o = {};
      Object.keys(v).forEach(function (k) { if (k.indexOf('daniland.') === 0 && !SKIP.test(k) && typeof v[k] === 'string') o[k] = v[k]; });
      if (!Object.keys(o).length) throw new Error('빈 기록');
      return o;
    });
  }
  function copy(text, box) {
    function old() {   // 복사 권한이 없는 브라우저 — 글자를 보여 주고 골라 둠
      box.hidden = false; box.value = text; box.focus(); box.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* 무시 */ }
      if (ok) { box.hidden = true; box.value = ''; }
      return ok;
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) return Promise.resolve(old());
    return navigator.clipboard.writeText(text).then(function () { return true; }, old);
  }

  function recSay(text) {
    var p = overlay.querySelector('.rec-say');
    p.textContent = text; p.hidden = !text;
  }
  function recReset() {
    var box = overlay.querySelector('.rec-text');
    turn++; ready = null; box.value = ''; box.hidden = true;
    overlay.querySelector('.rec-ask').hidden = true;
    recSay('');
  }
  function bindRecord() {
    var box = overlay.querySelector('.rec-text'), ask = overlay.querySelector('.rec-ask');

    overlay.querySelector('.rec-out').addEventListener('click', function () {
      recReset();
      pack().then(function (t) { return copy(t, box); }).then(function (ok) {
        if (ok) recSay('복사했어요. 카카오톡 같은 곳에 붙여 두세요.');
      });
    });
    overlay.querySelector('.rec-in').addEventListener('click', function () {
      recReset();
      box.hidden = false; box.focus();
    });
    box.addEventListener('input', function () {
      var my = ++turn;
      ready = null; ask.hidden = true; recSay('');
      if (!box.value.trim()) return;
      unpack(box.value).then(function (o) {
        if (my !== turn) return;
        ready = o; ask.hidden = false; recSay('이 기기의 기록이 바뀌어요. 가져올까요?');
      }, function () {
        if (my === turn) recSay('기록을 읽을 수 없어요. 다시 복사해 주세요.');
      });
    });
    overlay.querySelector('.rec-no').addEventListener('click', recReset);
    overlay.querySelector('.rec-yes').addEventListener('click', function () {
      if (!ready) return;
      var before = snapshot();
      try { replaceAll(ready); } catch (e) {   // 자리가 모자라면 원래대로
        replaceAll(before);
        ask.hidden = true;
        return recSay('기록을 읽을 수 없어요. 다시 복사해 주세요.');
      }
      location.reload();
    });
  }

  function buildList() {
    var lang = opts.lang;
    var list = TTS.voicesFor(lang);
    var current = TTS.getPreferred(lang);

    if (!current) {
      var cur = TTS.currentVoice(lang);
      current = cur ? cur.voiceURI : '';
    }

    listEl.innerHTML = '';

    if (!list.length) {
      hintEl.textContent = '이 브라우저에 ' + lang + ' 목소리가 없어요. 크롬이나 엣지에서 열어 보세요.';
      return;
    }

    list.forEach(function (v, i) {
      var row = document.createElement('button');
      row.className = 'voice-row' + (v.voiceURI === current ? ' on' : '');

      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = prettyName(v);

      var tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = (i === 0) ? '추천' : '▶';

      row.appendChild(nm);
      row.appendChild(tag);

      row.addEventListener('click', function () {
        TTS.setPreferred(lang, v.voiceURI);
        Array.prototype.forEach.call(listEl.children, function (x) {
          x.classList.toggle('on', x === row);
        });
        TTS.speak(opts.sample(), lang, { voice: v });
      });

      listEl.appendChild(row);
    });

    // 자연스러운 목소리가 하나도 없으면 안내해 줍니다.
    var hasGood = list.some(function (v) {
      return /natural|neural|online|google|premium|enhanced/i.test(v.name || '');
    });

    hintEl.textContent = hasGood
      ? '‘추천’이 대체로 가장 자연스러워요. 인터넷 연결이 필요한 목소리도 있어요.'
      : '더 자연스러운 목소리를 쓰려면 이 파일을 엣지(Edge)나 크롬에서 열어 보세요. ' +
        '윈도우 설정 → 시간 및 언어 → 음성 에서 목소리를 추가할 수도 있어요.';
  }

  function paintQuiet() {
    var b = overlay.querySelector('.quiet-btn'), on = TTS.isQuiet();
    b.textContent = on ? '📖 우리말은 글로' : '🔊 우리말은 소리로';
    b.classList.toggle('on', on);
  }

  function prettyName(v) {
    var name = (v.name || '').replace(/\s*-\s*(English|Korean)[^-]*$/i, '');
    return name.split(' - ')[0].trim() || v.name;
  }

  window.VoicePicker = {
    open: function (options) {
      if (!window.TTS || !TTS.supported) return;
      opts.lang = (options && options.lang) || 'en-US';
      if (options && options.sample) opts.sample = options.sample;

      TTS.unlock();
      if (window.SFX) SFX.unlock();

      if (!overlay) build();

      recReset();
      paintQuiet();
      rateInput.value = TTS.getRate();
      rateVal.textContent = TTS.getRate().toFixed(2);
      buildList();
      overlay.hidden = false;
    },

    isOpen: function () { return !!overlay && !overlay.hidden; }
  };
})();
