/* =========================================================================
 * 다니랜드 - 따라 말하기 (speak.html) — 영어 '문장·놀이'
 *
 * 문장을 고르면 원어민 목소리(브라우저 TTS)로 들려주고, 🎤 를 눌러 따라 말하면 받아 적어
 * 정답 문장과 낱말마다 견줍니다 — 맞은 낱말은 초록, 틀리거나 빠진 낱말은 빨강, 그리고 점수.
 * 낱말을 누르면 그 낱말만 다시 들려줍니다.
 *
 * 문장은 js/speak-sentences.js 의 SPEAK_SETS, 받아쓰기·채점은 js/speak-engine.js 의 SpeakEngine 입니다.
 * 이 파일은 화면만 그리므로, 나중에 채점을 Azure 발음 평가로 바꿔도 여기는 안 고칩니다
 * (결과의 words[].acc 가 0~100 사이 값이면 낱말 아래에 작게 보여 줍니다).
 *
 * 기록: 문장마다 가장 좋은 점수를 SCORE_KEY 에 문장 글(en)로 기억하고,
 *       카드의 ⭐ 는 '다 맞힌(100점) 문장 수 / 전체 문장 수' 입니다(BEST_KEY).
 * 용돈: 잘 말한 문장(PAY_SCORE 점 이상 = 별 두 개부터)마다 100원 (2027-01-02 사용자). 같은 문장은 하루 한 번 (Purse.speak).
 * ========================================================================= */
(function () {
  var LANG = 'en-US';
  var BEST_KEY = 'daniland.best.speak';
  var SCORE_KEY = 'daniland.speak.score';
  var SET_KEY = 'daniland.speakSet';
  var PAY_SCORE = 70;     // 받아쓰기가 아이 말을 한 낱말쯤 놓쳐도 받게, 100 점이 아니라 별 두 개부터

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    backBtn: $('backBtn'), head: $('head'), score: $('score'),
    listView: $('listView'), sets: $('sets'), list: $('list'),
    practiceView: $('practiceView'), emoji: $('emoji'), words: $('words'), ko: $('ko'),
    listenBtn: $('listenBtn'), slowBtn: $('slowBtn'),
    micBtn: $('micBtn'), micText: $('micText'),
    heard: $('heard'), result: $('result'),
    prevBtn: $('prevBtn'), nextBtn: $('nextBtn'),
    voiceBtn: $('voiceBtn')
  };

  var state = {
    set: null,            // 지금 묶음
    index: -1,            // 연습 중인 문장 (-1 이면 목록)
    stop: null,           // 녹음 중이면 멈추는 함수
    unlocked: false
  };

  var ttsOk = !!(window.TTS && TTS.supported);
  if (!ttsOk) { el.voiceBtn.hidden = true; el.listenBtn.hidden = true; el.slowBtn.hidden = true; }

  /* ---------- 기록 ---------- */

  function loadScores() {
    try {
      var v = JSON.parse(localStorage.getItem(SCORE_KEY) || '{}');
      return (v && typeof v === 'object') ? v : {};
    } catch (e) { return {}; }
  }

  function allItems() {
    var out = [];
    SPEAK_SETS.forEach(function (s) { out = out.concat(s.items); });
    return out;
  }

  function saveScore(en, score) {
    var all = loadScores();
    if (!(all[en] >= score)) all[en] = score;
    try { localStorage.setItem(SCORE_KEY, JSON.stringify(all)); } catch (e) { /* 무시 */ }
    showTotal();
  }

  // 위 막대의 ✅ 와 카드의 ⭐ — 지워진 문장은 안 셉니다
  function showTotal() {
    var all = loadScores();
    var items = allItems();
    var done = items.filter(function (it) { return all[it.en] >= 100; }).length;
    el.score.textContent = '✅ ' + done + '/' + items.length;
    if (done) UI.saveBest(BEST_KEY, done, items.length);
  }

  function starsFor(score) {
    if (score >= 100) return '⭐⭐⭐';
    if (score >= 70) return '⭐⭐';
    if (score >= 40) return '⭐';
    return '';
  }

  /* ---------- 소리 ---------- */

  function unlock() {
    if (state.unlocked) return;
    state.unlocked = true;
    if (ttsOk) TTS.unlock();
    if (window.SFX) SFX.unlock();
  }

  function say(text, slow, btn) {
    if (!ttsOk) return;
    stopListening();
    if (btn) btn.classList.add('speaking');
    var opts = { onend: function () { if (btn) btn.classList.remove('speaking'); } };
    if (slow) opts.rate = Math.max(0.4, TTS.getRate() * 0.65);
    TTS.speak(text, LANG, opts);
  }

  /* ---------- 목록 ---------- */

  function pickSet(id) {
    state.set = SPEAK_SETS.filter(function (s) { return s.id === id; })[0] || SPEAK_SETS[0];
    try { localStorage.setItem(SET_KEY, state.set.id); } catch (e) { /* 무시 */ }
  }

  function showList() {
    stopListening();
    if (ttsOk) TTS.cancel();
    state.index = -1;
    el.practiceView.hidden = true;
    el.listView.hidden = false;
    el.head.textContent = '🎤 따라 말하기';

    el.sets.innerHTML = '';
    SPEAK_SETS.forEach(function (s) {
      var b = document.createElement('button');
      b.className = 'chip' + (s === state.set ? ' on' : '');
      b.textContent = s.icon + ' ' + s.name;
      b.addEventListener('click', function () { unlock(); pickSet(s.id); showList(); });
      el.sets.appendChild(b);
    });

    var scores = loadScores();
    el.list.innerHTML = '';
    state.set.items.forEach(function (it, i) {
      var b = document.createElement('button');
      b.className = 'speak-item' + (scores[it.en] >= 100 ? ' done' : '');
      b.innerHTML = '<span class="si-emoji"></span><span class="si-body"><span class="si-en"></span>' +
        '<span class="si-ko"></span></span><span class="si-best"></span>';
      b.querySelector('.si-emoji').textContent = it.emoji || '💬';
      b.querySelector('.si-en').textContent = it.en;
      b.querySelector('.si-ko').textContent = it.ko || '';
      b.querySelector('.si-best').textContent = scores[it.en] != null ? starsFor(scores[it.en]) || '·' : '';
      b.addEventListener('click', function () { unlock(); openSentence(i); });
      el.list.appendChild(b);
    });
  }

  /* ---------- 따라 말하기 ---------- */

  function current() { return state.set.items[state.index]; }

  function openSentence(i) {
    stopListening();
    // 폰의 뒤로 가기(제스처·단추)가 페이지를 떠나지 않고 문장 목록으로 오게 한 칸 쌓아 둡니다.
    // 앞·다음 문장으로 옮길 때는 더 쌓지 않습니다 — 그래야 뒤로 한 번이면 목록입니다.
    if (state.index < 0) {
      try { history.pushState({ speak: 'sentence' }, ''); } catch (e) { /* 무시 */ }
    }
    state.index = i;
    var it = current();
    el.listView.hidden = true;
    el.practiceView.hidden = false;
    el.head.textContent = state.set.icon + ' ' + state.set.name + ' ' + (i + 1) + '/' + state.set.items.length;

    el.emoji.textContent = it.emoji || '💬';
    el.ko.textContent = it.ko || '';
    drawWords(null);
    el.heard.textContent = '';
    el.heard.classList.remove('live');
    el.result.hidden = true;
    el.prevBtn.disabled = i === 0;
    el.nextBtn.disabled = i === state.set.items.length - 1;
    window.scrollTo(0, 0);
    say(it.en, false, el.listenBtn);
  }

  // 결과가 없으면 문장을 그대로, 있으면 낱말마다 초록/빨강
  function drawWords(result) {
    var it = current();
    var list = result ? result.words : it.en.split(/\s+/).map(function (w) { return { text: w }; });
    el.words.innerHTML = '';
    list.forEach(function (w) {
      var s = document.createElement('button');
      s.className = 'sw' + (result ? (w.ok ? ' ok' : ' bad') : '');
      s.textContent = w.text;
      // Azure 처럼 낱말 점수를 주는 엔진이면 작게 적습니다 (브라우저 받아쓰기는 0/100 뿐이라 안 적음)
      if (result && SpeakEngine.name !== 'browser' && typeof w.acc === 'number') {
        var a = document.createElement('small');
        a.textContent = Math.round(w.acc);
        s.appendChild(a);
      }
      s.addEventListener('click', function () {
        say(w.text.replace(/[^A-Za-z0-9'’ -]/g, ''), true, null);
      });
      el.words.appendChild(s);
    });
  }

  function setMic(on) {
    el.micBtn.classList.toggle('on', on);
    el.micText.textContent = on ? '듣고 있어요… (다 말하면 눌러요)' : '따라 말하기';
  }

  function stopListening() {
    if (state.stop) { var f = state.stop; state.stop = null; f(); }
  }

  el.micBtn.addEventListener('click', function () {
    unlock();
    if (state.stop) { stopListening(); return; }   // 듣는 중에 누르면 거기까지로 채점
    if (!SpeakEngine.supported) { showError('unsupported'); return; }
    if (ttsOk) TTS.cancel();                          // 원어민 목소리를 받아 적지 않게
    var it = current();
    var seq = state.index;

    el.result.hidden = true;
    el.heard.textContent = '';
    drawWords(null);
    setMic(true);

    state.stop = SpeakEngine.listen(it.en, {
      interim: function (text) {
        if (seq !== state.index) return;
        el.heard.textContent = '🎧 ' + text;
        el.heard.classList.add('live');
      },
      result: function (r) {
        if (seq !== state.index) return;
        showResult(r);
      },
      error: function (code) {
        if (seq !== state.index) return;
        showError(code);
      },
      end: function () {
        state.stop = null;
        setMic(false);
      }
    });
  });

  function showResult(r) {
    var it = current();
    drawWords(r);
    el.heard.classList.remove('live');
    el.heard.textContent = r.heard ? '🎧 ' + r.heard : '';
    var good = r.words.filter(function (w) { return w.ok; }).length;
    var stars = starsFor(r.score);

    var msg;
    if (r.score >= 100) msg = '와, 다 맞혔어요! 🎉';
    else if (good) msg = '빨간 낱말을 눌러 들어 보고 한 번 더 해 봐요';
    else msg = '🔊 다시 듣고 천천히 말해 봐요';

    el.result.innerHTML = '<div class="sr-score"></div><div class="sr-msg"></div>';
    el.result.querySelector('.sr-score').textContent =
      r.words.length + '개 중 ' + good + '개 · ' + r.score + '점 ' + stars;
    el.result.querySelector('.sr-msg').textContent = msg;
    el.result.classList.toggle('perfect', r.score >= 100);
    el.result.hidden = false;

    saveScore(it.en, r.score);
    if (r.score >= 100) {
      if (window.SFX) SFX.correct();
      UI.confettiAt(el.words);
    } else if (window.SFX) {
      SFX.tap();
    }
    var won = r.score >= PAY_SCORE ? Purse.speak(it.en) : 0;
    if (won) {
      var d = document.createElement('div');
      d.className = 'study-pay';
      d.innerHTML = '<img src="village/wallet.webp" alt=""><span>용돈 ' + Purse.won(won) + '</span>';
      el.result.appendChild(d);
      setTimeout(function () { if (window.SFX && SFX.ping) SFX.ping(); }, 900);
    }
  }

  var ERRORS = {
    'not-allowed': '마이크를 쓸 수 없어요 — 주소창 옆 🔒 에서 마이크를 허용해 주세요',
    'service-not-allowed': '마이크를 쓸 수 없어요 — 주소창 옆 🔒 에서 마이크를 허용해 주세요',
    'audio-capture': '마이크를 찾지 못했어요',
    'no-speech': '소리가 안 들렸어요. 마이크 가까이에서 크게 말해 봐요',
    'network': '인터넷이 있어야 받아 적을 수 있어요',
    'unsupported': '이 브라우저는 받아쓰기를 못 해요 — 안드로이드 크롬에서 열어 주세요'
  };

  function showError(code) {
    el.heard.classList.remove('live');
    el.heard.textContent = '';
    el.result.innerHTML = '<div class="sr-msg"></div>';
    el.result.querySelector('.sr-msg').textContent = ERRORS[code] || ('받아 적지 못했어요 (' + code + ') — 다시 눌러 봐요');
    el.result.classList.remove('perfect');
    el.result.hidden = false;
  }

  /* ---------- 단추 ---------- */

  el.listenBtn.addEventListener('click', function () { unlock(); say(current().en, false, el.listenBtn); });
  el.slowBtn.addEventListener('click', function () { unlock(); say(current().en, true, el.slowBtn); });
  el.prevBtn.addEventListener('click', function () { if (state.index > 0) openSentence(state.index - 1); });
  el.nextBtn.addEventListener('click', function () {
    if (state.index < state.set.items.length - 1) openSentence(state.index + 1);
  });

  el.voiceBtn.addEventListener('click', function () {
    unlock();
    VoicePicker.open({ lang: LANG, sample: function () { return state.index >= 0 ? current().en : 'How are you?'; } });
  });

  // ← 는 연습 중이면 목록으로, 목록이면 영어 묶음 페이지로
  el.backBtn.addEventListener('click', function () {
    if (state.index >= 0) {
      // 쌓아 둔 칸을 걷어 내야 다음 뒤로 가기가 묶음 페이지로 갑니다 (popstate 가 목록을 띄웁니다)
      if (history.state && history.state.speak) history.back();
      else showList();
      return;
    }
    stopListening();
    if (ttsOk) TTS.cancel();
    window.location.href = Catalog.backHref('speak.html');
  });

  window.addEventListener('pagehide', stopListening);

  // 폰의 뒤로 가기 — 문장을 보고 있었으면 목록으로
  window.addEventListener('popstate', function () {
    if (state.index >= 0) showList();
  });

  /* ---------- 시작 ---------- */

  var saved = null;
  try { saved = localStorage.getItem(SET_KEY); } catch (e) { /* 무시 */ }
  pickSet(saved);
  showTotal();
  showList();
  if (!SpeakEngine.supported) {
    var note = document.createElement('div');
    note.className = 'speak-note';
    note.textContent = ERRORS.unsupported + ' (듣기는 돼요)';
    el.listView.insertBefore(note, el.list);
  }
})();
