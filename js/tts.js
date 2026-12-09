/* =========================================================================
 * 다니랜드 - 말하기(TTS) 도우미
 *
 * 브라우저에 내장된 음성 합성 기능을 사용합니다.
 * 목소리 품질 차이가 커서, 자연스러운 목소리를 먼저 고르고
 * 사용자가 직접 고른 목소리가 있으면 그것을 최우선으로 씁니다.
 * ========================================================================= */

(function () {
  var synth = window.speechSynthesis;
  var voices = [];
  var rate = loadRate();

  function loadVoices() {
    if (!synth) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }

  loadVoices();
  if (synth && typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', loadVoices);
  }

  /* ---------- 목소리 고르기 ---------- */

  // 이름만 보고도 품질을 어느 정도 알 수 있습니다.
  //   Natural / Neural : 엣지의 최신 신경망 목소리 (가장 사람 같음)
  //   Online           : 인터넷으로 합성 — 대체로 품질이 좋음
  //   Google           : 크롬 기본 제공 — 윈도우 기본보다 훨씬 자연스러움
  // 반대로 이름에 아무 표시가 없는 로컬 목소리는 대개 딱딱한 편입니다.
  //
  // FAVORITE — 품질 점수와 상관없이 맨 앞에 둘 목소리 (이름 앞머리, 소문자). 사용자가 고른 것 (2026-09-29).
  //   영어는 엣지의 'Microsoft Ana Online (Natural)' — 아이 목소리라 다니가 좋아합니다.
  //   그 목소리가 없는 브라우저(크롬·사파리)에서는 아무 일도 안 하고 원래 순서대로 고릅니다.
  //   🎤 목소리 패널에서 직접 고른 것이 있으면 그것이 더 앞입니다 (candidates()).
  var FAVORITE = { en: 'microsoft ana' };

  function score(v, lang) {
    var name = (v.name || '').toLowerCase();
    var vl = (v.lang || '').toLowerCase().replace('_', '-');
    var s = 0;

    var fav = FAVORITE[lang.toLowerCase().split('-')[0]];
    if (fav && name.indexOf(fav) === 0) s += 1000;

    if (name.indexOf('natural') >= 0) s += 100;
    if (name.indexOf('neural') >= 0) s += 90;
    if (name.indexOf('premium') >= 0 || name.indexOf('enhanced') >= 0) s += 70;
    if (name.indexOf('online') >= 0) s += 50;
    if (name.indexOf('google') >= 0) s += 45;

    if (vl === lang.toLowerCase()) s += 20;        // 지역까지 정확히 일치
    if (v.default) s += 3;
    if (v.localService) s += 2;                    // 동점일 때만 영향 (인터넷 없이도 됨)

    return s;
  }

  // 해당 언어에서 쓸 수 있는 목소리를 좋은 순서로 돌려줍니다.
  function voicesFor(lang) {
    if (!voices.length) loadVoices();
    lang = (lang || 'en-US').toLowerCase().replace('_', '-');
    var base = lang.split('-')[0];

    return voices
      .filter(function (v) {
        var vl = (v.lang || '').toLowerCase().replace('_', '-');
        return vl.split('-')[0] === base;
      })
      .sort(function (a, b) { return score(b, lang) - score(a, lang); });
  }

  // 실제로 말할 때 시도할 순서 (사용자가 고른 목소리가 있으면 맨 앞)
  function candidates(lang) {
    var ranked = voicesFor(lang);
    var savedURI = getPreferred(lang);
    if (!savedURI) return ranked;

    var chosen = null;
    var rest = [];
    ranked.forEach(function (v) {
      if (v.voiceURI === savedURI) chosen = v; else rest.push(v);
    });
    return chosen ? [chosen].concat(rest) : ranked;
  }

  /* ---------- 저장해 두는 설정 ---------- */

  function getPreferred(lang) {
    try { return localStorage.getItem('daniland.voice.' + lang) || ''; }
    catch (e) { return ''; }
  }

  function setPreferred(lang, voiceURI) {
    try {
      if (voiceURI) localStorage.setItem('daniland.voice.' + lang, voiceURI);
      else localStorage.removeItem('daniland.voice.' + lang);
    } catch (e) { /* 무시 */ }
  }

  function loadRate() {
    try {
      var v = parseFloat(localStorage.getItem('daniland.rate'));
      return (v >= 0.4 && v <= 1.2) ? v : 0.75;
    } catch (e) { return 0.75; }
  }

  function setRate(v) {
    rate = Math.min(1.2, Math.max(0.4, parseFloat(v) || 0.75));
    try { localStorage.setItem('daniland.rate', String(rate)); } catch (e) { /* 무시 */ }
  }

  /* ---------- 우리말 스스로 읽기 (2026-12-07) ----------
   *
   * 다은이가 한글을 읽기 시작해서, 우리말은 소리 대신 글자로 읽게 하는 모드입니다 (사용자가 정한 것):
   *   - 우리말(ko)만 끕니다. 영어는 아직 못 읽으니 그대로 소리 냅니다.
   *   - 꺼진 우리말은 그 글이 화면에 안 보이면 화면을 반투명으로 덮고 그 위 카드에 띄웁니다(.tts-modal, 2026-12-08) —
   *     '듣고 찾기' 의 낱말은 안내 줄에 '🔎 낱말' 로 적어 '읽고 찾기' 가 됩니다. 놀이마다 따로 고칠 필요가 없게 여기 한 곳에서 합니다.
   *   - 🔊 가 적힌 단추를 누른 직후의 말은 그대로 소리 냅니다 (막히면 들어 볼 수 있게).
   *   - 소리를 안 내면 기다리는 시간이 없습니다 — 아이가 다 읽고 **화면 아무 곳이나 누르면** 자막이 꺼지고
   *     onend 를 불러 다음으로 넘어갑니다 (2026-12-07 사용자가 정함: 읽는 빠르기는 아이마다 달라서).
   *     넘어갈 것이 있는 동안에는 '👆 다 읽으면 화면을 눌러요' 를 같이 띄웁니다. onend 가 넘어가는 일이 아니면
   *     (단추 반짝임 끄기 등) speak 에 wait: false 를 주세요 — 안 그러면 쓸데없이 '눌러요' 가 뜹니다.
   *     화면들의 안전 타이머는 holdMs() 가 아주 길게 늘여서 저절로 넘어가지 않습니다.
   * 전환은 🎤 목소리 패널에서 합니다. 저장 키 daniland.quietKo ('1' 이면 끔). */

  var QUIET_KEY = 'daniland.quietKo';
  var forceUntil = 0;
  var pending = null;       // 소리 없이 읽는 중인 말의 { onend } — 화면을 누르면 부릅니다
  var caption = null, capText = null, capHint = null;

  function isQuiet() {
    try { return localStorage.getItem(QUIET_KEY) === '1'; } catch (e) { return false; }
  }
  function isKo(text, lang) {
    if (lang) return /^ko/i.test(lang);
    return /[가-힣]/.test(text || '');
  }
  function muted(text, lang) { return isQuiet() && isKo(text, lang) && Date.now() > forceUntil; }

  function flushPending() {
    if (!pending) return;
    var f = pending.onend;
    pending = null;
    if (f) f();
  }

  function norm(t) { return String(t || '').replace(/[\s.,!?~…·'"“”‘’()\-]/g, ''); }

  // 읽어 줄 말이 이미 화면에 적혀 있나 — 문장 조각마다 찾아서 글자의 3/4 이상이 보이면 적힌 것으로 칩니다
  // ('목성이에요. 가장 큰 행성 — …' 처럼 앞에 짧은 말만 덧붙인 것도 자막을 또 띄우지 않게)
  function onScreen(text) {
    var page = norm(document.body.innerText);
    var parts = String(text).split(/[.!?…—:]+/), seen = 0, total = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = norm(parts[i]);
      if (!p) continue;
      total += p.length;
      if (page.indexOf(p.slice(0, 24)) >= 0) seen += p.length;
    }
    return total > 0 && seen / total >= 0.75;
  }

  // 자막 두 가지 (2026-12-08 다시 정함 — 사용자: 바다 탐험에서 자막이 끼어들 때마다 화면이 내려갔다 올라감)
  //   - 글 자막: 화면을 반투명으로 덮고 그 위 가운데 카드에 글을 띄웁니다(.tts-modal). 아무 곳이나 누르면 꺼지고
  //     (넘어갈 것이 있으면 넘어가고), 그 누르기는 아래 화면에 닿지 않습니다. 화면 배치는 전혀 안 바뀝니다.
  //     카드의 🔊 는 그 글을 소리로 들려줄 뿐 닫지 않습니다.
  //   - '눌러요' 한 줄: 글이 이미 화면에 있고 넘어갈 것만 있으면 오른쪽 아래 구석에 작게(.tts-caption.hint-only) — 화면을 덮지 않음.
  //   듣고 찾기의 낱말(caption: true)은 고르는 동안 계속 보여야 해서 덮지 않고 안내 줄(#questLabel) 앞에 '🔎 낱말' 로 적습니다.
  var modal = null, modalText = null, modalHint = null, modalSay = { text: '', lang: '' };

  function hideCaption() {
    if (caption && !caption.hidden) caption.hidden = true;
    if (modal && !modal.hidden) modal.hidden = true;
  }

  function ensureModal() {
    if (modal) return;
    modal = document.createElement('div');
    modal.className = 'tts-modal';
    var card = document.createElement('div');
    card.className = 'tts-modal-card';
    modalText = document.createElement('div');
    modalText.className = 'tts-modal-text';
    var foot = document.createElement('div');
    foot.className = 'tts-modal-foot';
    var again = document.createElement('button');
    again.className = 'speak-btn small tts-modal-speak';
    again.textContent = '🔊 들어 보기';
    again.addEventListener('click', function (e) {
      e.stopPropagation();
      speak(modalSay.text, modalSay.lang, { replay: true });
    });
    modalHint = document.createElement('div');
    modalHint.className = 'tts-modal-hint';
    foot.appendChild(again);
    foot.appendChild(modalHint);
    card.appendChild(modalText);
    card.appendChild(foot);
    modal.appendChild(card);
    modal.hidden = true;
    document.body.appendChild(modal);
  }

  function showCaption(text, waiting, force, lang) {   // force: 화면에 같은 글이 있어도 보여 줌 (듣고 찾기의 낱말)
    if (!document.body) return;
    if (!caption) {
      caption = document.createElement('div');
      caption.className = 'tts-caption hint-only';
      capText = null;
      capHint = document.createElement('div');
      capHint.className = 'tts-caption-hint';
      capHint.innerHTML = '👆 <span class="long">다 읽으면 화면을 눌러요</span><span class="short">다 읽으면 톡</span>';
      caption.appendChild(capHint);
      caption.hidden = true;
      document.body.appendChild(caption);
    }
    hideCaption();
    var q = document.getElementById('questLabel');
    if (force && q && q.offsetParent) {
      var cur = q.textContent, base = cur.indexOf('🔎') === 0 ? (q.getAttribute('data-base') || '') : cur;
      q.setAttribute('data-base', base);
      q.textContent = '';
      var big = document.createElement('b');
      big.className = 'tts-find';
      big.textContent = '🔎 ' + text;
      q.appendChild(big);
      if (base) q.appendChild(document.createTextNode('  ' + base));
      return;
    }
    var want = norm(text);
    var onPage = !force && (want.length < 2 || onScreen(text));
    if (onPage) { if (waiting) caption.hidden = false; return; }
    ensureModal();
    modalSay.text = text; modalSay.lang = lang || 'ko-KR';
    modalText.textContent = text;
    modalHint.textContent = waiting ? '👆 다 읽으면 화면을 눌러요' : '👆 다 읽으면 눌러서 닫아요';
    modal.hidden = false;
  }

  // 🔊 단추를 누른 직후에는 우리말도 소리를 냅니다
  function isSpeakBtn(e) {
    var b = e.target && e.target.closest ? e.target.closest('button, .speak-btn') : null;
    // 🔊 글자 대신 스피커 그림을 단 단추는 data-speak 를 붙입니다 (그림책의 다시 듣기 — 2026-12-09)
    return !!(b && (b.hasAttribute('data-speak') || (b.textContent || '').indexOf('🔊') >= 0));
  }
  function markForce(e) {
    if (isSpeakBtn(e)) forceUntil = Date.now() + 800;
  }
  document.addEventListener('pointerdown', markForce, true);
  document.addEventListener('click', markForce, true);

  // 다 읽고 화면 아무 곳이나 누르면 자막을 끄고 넘어갑니다 (🔊 단추는 다시 듣기라 빼고).
  // 덮개(글 자막)를 닫는 누르기는 아래 화면으로 보내지 않습니다 — 닫으려다 카드를 고르면 안 되니까요.
  document.addEventListener('pointerdown', function (e) {
    if (isSpeakBtn(e)) return;
    var covered = modal && !modal.hidden;
    if (!pending && !covered && (!caption || caption.hidden)) return;
    hideCaption();
    flushPending();
    if (covered) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  /* ---------- 말하기 ---------- */

  // speak() 를 부를 때마다 하나씩 올라갑니다.
  // 이미 지나간 발화가 되살아나 다시 말하는 것을 막는 표식입니다.
  var speakSeq = 0;

  function speak(text, lang, options) {
    options = options || {};
    lang = lang || 'en-US';
    if (options.replay) {          // 덮개의 🔊 들어 보기 — 넘어가지도 닫지도 않고 소리만
      forceUntil = Date.now() + 800;
    } else flushPending();
    if (muted(text, lang)) {
      ++speakSeq;
      if (synth) { try { synth.cancel(); } catch (e) { /* 무시 */ } }
      // wait:false — 끝나고 넘어갈 것이 없는 말(단추 반짝임만 끄는 등)은 누르기를 기다리지 않습니다
      var force = !!options.caption;
      if (options.onend && options.wait === false) { setTimeout(options.onend, 0); options = {}; }
      pending = options.onend ? { onend: options.onend } : null;
      showCaption(text, !!pending, force, lang);
      return;
    }
    if (!options.replay) hideCaption();
    if (!synth) return;

    var list = candidates(lang);
    var forced = options.voice || null;   // 미리듣기에서 특정 목소리를 지정할 때
    if (forced) list = [forced];

    var seq = ++speakSeq;
    synth.cancel();   // 이전 소리가 남아 있으면 지웁니다.
    tryIndex(0);

    function tryIndex(i) {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      if (list[i]) u.voice = list[i];
      u.rate = options.rate || rate;
      u.pitch = options.pitch || 1.05;
      u.volume = 1;

      var done = false;

      u.onend = function () {
        if (done) return;
        done = true;
        if (options.onend) options.onend();
      };

      // 인터넷이 끊겨 온라인 목소리가 실패하면 다음 목소리로 넘어갑니다.
      u.onerror = function (e) {
        if (done) return;
        done = true;

        // 새로 말하기 시작해서 끊긴 것은 목소리 탓이 아닙니다.
        // 여기서 다음 목소리로 넘어가면 이미 지나간 말을 다시 하게 됩니다.
        var why = e && e.error;
        var stale = (seq !== speakSeq);
        if (stale || why === 'canceled' || why === 'interrupted') {
          if (options.onend) options.onend();
          return;
        }

        if (!forced && i + 1 < list.length) tryIndex(i + 1);
        else if (options.onend) options.onend();
      };

      try { synth.resume(); } catch (e) { /* 무시 */ }
      synth.speak(u);
    }
  }

  window.TTS = {
    supported: !!synth,

    // 모바일/태블릿은 첫 소리가 사용자의 터치 안에서 시작돼야 합니다.
    unlock: function () {
      if (!synth) return;
      loadVoices();
      try {
        var u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        synth.speak(u);
      } catch (e) { /* 무시 */ }
    },

    speak: speak,
    voicesFor: voicesFor,
    getPreferred: getPreferred,
    setPreferred: setPreferred,
    getRate: function () { return rate; },
    setRate: setRate,

    // 지금 실제로 쓰이게 될 목소리
    currentVoice: function (lang) {
      var list = candidates(lang);
      return list.length ? list[0] : null;
    },

    cancel: function () {
      flushPending();
      hideCaption();
      if (synth) { try { synth.cancel(); } catch (e) { /* 무시 */ } }
    },

    // 우리말 스스로 읽기
    isQuiet: isQuiet,
    setQuiet: function (on) {
      try { localStorage.setItem(QUIET_KEY, on ? '1' : '0'); } catch (e) { /* 무시 */ }
      if (!on) { hideCaption(); flushPending(); }
    },
    // 화면의 '다 읽었나' 안전 타이머 — 우리말을 끈 동안에는 화면을 누를 때까지 저절로 넘어가지 않게 아주 길게
    holdMs: function (text, ms) {
      return muted(text, null) ? 24 * 3600 * 1000 : ms;
    }
  };
})();
