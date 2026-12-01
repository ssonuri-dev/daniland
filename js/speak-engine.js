/* =========================================================================
 * 다니랜드 - 따라 말하기 채점 엔진 (speak.html)
 *
 * 화면(js/speak.js)은 이 파일의 SpeakEngine 하나만 압니다:
 *
 *   SpeakEngine.supported              이 기기에서 쓸 수 있나
 *   SpeakEngine.listen(target, on)     녹음을 시작하고 멈추는 함수를 돌려줍니다
 *       on.start()                     마이크가 켜졌을 때
 *       on.interim(text)               말하는 도중에 받아 적은 글 (화면에 흐리게)
 *       on.result(result)              다 끝났을 때 — 아래 '결과' 모양
 *       on.error(code)                 'not-allowed' 마이크 막힘 · 'no-speech' 소리 없음 ·
 *                                      'network' 인터넷 · 'unsupported' · 그 밖의 브라우저 코드
 *       on.end()                       어떻게 끝났든 마지막에 한 번
 *
 *   결과 = { heard: '받아 적은 글',
 *            score: 0~100,
 *            words: [{ text: 'Hello!', ok: true, acc: 100 }, …] }   ← 정답 문장의 낱말 차례 그대로
 *
 * ── 1단계: 'browser' (지금 쓰는 것, 무료) ─────────────────────────────────
 * 크롬의 Web Speech API(webkitSpeechRecognition)로 받아 적고 정답과 낱말마다 견줍니다(compare).
 * 받아쓰기는 문맥으로 너그럽게 고쳐 적기 때문에 '들린 낱말이 맞나' 까지만 보고 발음의 질은 못 봅니다.
 * 안드로이드 크롬은 소리를 구글 서버로 보내 받아 적으므로 인터넷이 있어야 하고, 마이크는 https 에서만 됩니다.
 *
 * ── 2단계: 'azure' (나중에 발음까지 볼 때) ──────────────────────────────────
 * Azure 발음 평가(Pronunciation Assessment)는 낱말마다 AccuracyScore 와 ErrorType(Omission·Mispronunciation…)
 * 을 줍니다 — 위 결과 모양의 words[].acc / ok 에 그대로 옮겨 담으면 화면은 안 고쳐도 됩니다.
 * 붙일 때 지킬 것:
 *   · 키를 이 저장소에 적지 마세요 — main 이 GitHub Pages 로 그대로 공개됩니다.
 *     작은 서버(예: Azure Functions)가 키로 10분짜리 토큰을 받아 주고, 이 파일은 그 토큰만 씁니다.
 *   · 이 저장소는 외부 스크립트를 들이지 않으므로 Speech SDK 대신 REST(짧은 음성용)로 부릅니다 —
 *     getUserMedia + AudioContext 로 16kHz 모노 PCM WAV 를 만들어 보내고,
 *     'Pronunciation-Assessment' 헤더에 { ReferenceText: target, GradingSystem: 'HundredMark',
 *     Granularity: 'Word' } 를 base64 로 붙입니다.
 *   · 아래 ENGINES 에 azure: { supported, listen } 을 더하고 USE 만 바꿉니다.
 * ========================================================================= */
(function () {
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---------- 낱말 견주기 ---------- */

  // 받아쓰기와 정답이 '같은 소리를 다르게 적은 것' 이면 같게 봅니다.
  // 줄임말은 풀어서(I'm → i am) 양쪽을 같은 모양으로 만들고,
  var CONTRACTIONS = {
    "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are',
    "it's": 'it is', "that's": 'that is', "what's": 'what is', "he's": 'he is', "she's": 'she is',
    "let's": 'let us', "don't": 'do not', "can't": 'can not', "cannot": 'can not',
    "isn't": 'is not', "i'll": 'i will', "i've": 'i have', "won't": 'will not'
  };
  // 소리가 같은 낱말은 하나로 모읍니다 — 받아쓰기는 문맥으로 철자를 고르므로
  // 'We go by bus' 를 바르게 말해도 'buy' 로 적힐 수 있습니다. 소리로는 맞힌 것입니다.
  var SAME_SOUND = {
    to: 'two', too: 'two', '2': 'two',
    for: 'four', '4': 'four',
    bye: 'by', buy: 'by',
    eye: 'i',
    their: 'there',
    ate: 'eight', '8': 'eight',
    won: 'one', '1': 'one',
    right: 'write',
    see: 'sea',
    hi: 'hi', hey: 'hi',
    mom: 'mom', mum: 'mom', mommy: 'mom',
    ok: 'okay',
    bytes: 'bites', byte: 'bite',
    grandma: 'grandma', grandmother: 'grandma',
    dany: 'dani', danny: 'dani', donnie: 'dani'
  };
  var DIGITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
                'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
                'nineteen', 'twenty'];

  // 낱말 하나(문장부호 포함)를 비교용 토큰 여러 개로 — "I'm" → ['i', 'am']
  function tokensOf(word) {
    var w = String(word).toLowerCase().replace(/[‘’ʼ]/g, "'")
      .replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
    if (!w) return [];
    if (CONTRACTIONS[w]) return CONTRACTIONS[w].split(' ');
    w = w.replace(/'s$/, '');                    // grandma's → grandma (소리는 거의 같음)
    w = w.replace(/'/g, '');
    if (/^\d+$/.test(w) && DIGITS[+w]) w = DIGITS[+w];
    return [SAME_SOUND.hasOwnProperty(w) ? SAME_SOUND[w] : w];
  }

  function splitWords(text) {
    return String(text || '').split(/\s+/).filter(function (s) { return s; });
  }

  // 정답 낱말마다 ok 를 붙입니다. 차례를 지켜 가장 많이 겹치게 짝짓는 것(LCS)이라
  // 낱말을 빼먹거나 하나 더 넣어도 나머지는 제대로 초록이 됩니다.
  function compare(target, heard) {
    var shown = splitWords(target);
    var t = [];                                  // { tok, w } — w 는 shown 의 몇 번째 낱말인지
    shown.forEach(function (word, wi) {
      tokensOf(word).forEach(function (tok) { t.push({ tok: tok, w: wi }); });
    });
    var h = [];
    splitWords(heard).forEach(function (word) { h = h.concat(tokensOf(word)); });

    var n = t.length, m = h.length, i, j;
    var L = [];
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i].push(0); }
    for (i = n - 1; i >= 0; i--) {
      for (j = m - 1; j >= 0; j--) {
        L[i][j] = t[i].tok === h[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      }
    }
    var hit = [];
    i = 0; j = 0;
    while (i < n && j < m) {
      if (t[i].tok === h[j]) { hit[i] = true; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++;
      else j++;
    }

    // 낱말 안의 토큰이 다 맞아야 그 낱말이 초록 ("I'm" 은 i·am 둘 다)
    var words = shown.map(function (text) { return { text: text, ok: true, acc: 100, has: false }; });
    t.forEach(function (x, k) {
      words[x.w].has = true;
      if (!hit[k]) { words[x.w].ok = false; words[x.w].acc = 0; }
    });
    words = words.filter(function (x) { return x.has; })
      .map(function (x) { return { text: x.text, ok: x.ok, acc: x.acc }; });

    var good = words.filter(function (x) { return x.ok; }).length;
    // 정답에 없는 말을 잔뜩 덧붙이면 조금 깎습니다 (다 맞혀도 'hello hello hello …' 는 100 이 아니게)
    var extra = Math.max(0, m - n - 1);
    var score = words.length ? Math.round(100 * good / (words.length + extra * 0.5)) : 0;
    return { heard: heard, score: Math.max(0, Math.min(100, score)), words: words };
  }

  /* ---------- 1단계: 브라우저 받아쓰기 ---------- */

  var browser = {
    supported: !!Recognition,

    listen: function (target, on) {
      on = on || {};
      var finished = false;
      var best = null;
      var lastInterim = '';

      function finish(fn, arg) {
        if (finished) return;
        finished = true;
        if (fn) fn(arg);
        if (on.end) on.end();
      }

      if (!Recognition) { finish(on.error, 'unsupported'); return function () {}; }

      var rec = new Recognition();
      rec.lang = 'en-US';
      rec.continuous = false;          // 한 문장 말하고 조용해지면 저절로 멈춥니다
      rec.interimResults = true;
      rec.maxAlternatives = 5;         // 받아쓰기 후보 여럿 중 정답에 가장 가까운 것을 씁니다

      rec.onstart = function () { if (on.start) on.start(); };

      rec.onresult = function (e) {
        var interim = '';
        for (var r = e.resultIndex; r < e.results.length; r++) {
          var res = e.results[r];
          if (res.isFinal) {
            for (var a = 0; a < res.length; a++) {
              var c = compare(target, res[a].transcript);
              if (!best || c.score > best.score) best = c;
            }
          } else {
            interim += res[0].transcript;
          }
        }
        if (interim) {
          lastInterim = interim;
          if (on.interim) on.interim(interim);
        }
      };

      rec.onerror = function (e) {
        // 'aborted' 는 우리가 멈춘 것 — 들은 것이 있으면 그것으로 채점합니다
        if (e.error === 'aborted') return;
        if (e.error === 'no-speech' && (best || lastInterim)) return;
        finish(on.error, e.error || 'error');
      };

      rec.onend = function () {
        // 안드로이드는 마지막 결과를 isFinal 없이 끝내는 때가 있어 흐린 글이라도 채점합니다
        if (!best && lastInterim) best = compare(target, lastInterim);
        if (best) finish(on.result, best);
        else finish(on.error, 'no-speech');
      };

      try { rec.start(); }
      catch (err) { finish(on.error, 'busy'); }

      return function stop() {
        try { rec.stop(); } catch (err) { /* 이미 끝남 */ }
      };
    }
  };

  /* ---------- 고르기 ---------- */

  var ENGINES = { browser: browser };
  var USE = 'browser';

  var engine = ENGINES[USE];
  window.SpeakEngine = {
    name: USE,
    supported: engine.supported,
    listen: engine.listen,
    compare: compare             // 화면과 상관없이 견주기만 시험해 볼 때
  };
})();
