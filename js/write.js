/* =========================================================================
 * 다니랜드 - 글자 쓰기 (따라 쓰기)
 *
 * 주소) write.html
 *
 * 연한 글자 위를 손가락으로 덧그립니다. 써 볼 것은 시작 화면에서 고릅니다
 * (자음 · 모음 · 숫자 · 알파벳 대문자 · 소문자).
 * 어느 묶음이든 획을 하나씩 안내합니다 (①번 획부터 차례대로).
 * 낱말은 글자를 자모로 풀어 그 획들을 이어 붙입니다 (아래 syllableStrokes).
 *
 * 화면 하나가 카드 셋을 섬깁니다 (아래 CARDS) — 들어온 카드의 묶음만 시작 화면에 보이고
 * ← 도 그 카드의 묶음 페이지로 돌아가며, ⭐ 기록도 카드마다 따로 남습니다.
 *   한글 '글자 쓰기'(write.html)                  자음 · 모음 · 숫자 (낱말은 한글 수업마다의 낱말 쓰기)
 *   영어 '알파벳 쓰기'(write.html?lang=en)         대문자 · 소문자
 *   영어 '단어 쓰기'(write.html?lang=en&kind=word) 세 글자 · 네 글자 (수업 낱말을 소문자 획으로)
 *
 * 잘 썼는지는 '얼마나 덮었나' 로 봅니다. 눈에 안 보이는 캔버스 두 장에
 *   ① 안내 획   ② 아이가 그은 획
 * 을 각각 그린 뒤 점을 세어, 안내를 얼마나 덮었는지(covered)와
 * 안내 밖으로 얼마나 나갔는지(spill)를 견줍니다. 획 모양이 조금 삐뚤어도
 * 통과하도록 넉넉하게 잡아 두었습니다 (아래 OK_COVER / OK_SPILL).
 *
 * 획 좌표는 모두 0~1 사이의 비율입니다. 칸 크기가 달라져도 그대로 쓰입니다.
 * 손가락으로 그은 점도 같은 비율로 저장하므로 화면을 돌려도 그림이 안 깨집니다.
 * ========================================================================= */

(function () {
  var ROUNDS = 8;          // 한 판에 쓸 글자 수 (묶음에서 rounds 로 덮어쓸 수 있습니다)
  var LANG = 'ko-KR';      // 묶음에 lang 이 없으면 이것으로 읽습니다 (알파벳은 en-US)

  // 이 화면을 여는 카드는 셋입니다 — 어느 카드로 들어왔는지에 따라 보이는 묶음이 갈립니다.
  //   ko  : 한글 '글자 쓰기'   (write.html)                 자음 · 모음 · 숫자
  //   abc : 영어 '알파벳 쓰기' (write.html?lang=en)          대문자 · 소문자
  //   enw : 영어 '단어 쓰기'   (write.html?lang=en&kind=word) 세 글자 · 네 글자
  //   lesson : 낱말 수업 안의 '낱말 쓰기' 놀이 (write.html?lesson=en-fruits · ko-fruits) — 그 수업 낱말만, 길이 상관없이
  //            (2026-12-09 영어 단어 쓰기 카드를, 이어서 한글 글자 쓰기의 '낱말' 묶음을 수업마다의 놀이로 옮김.
  //             태블릿 이상에서만 고를 수 있습니다 — game.js)
  var LESSON = (function (id) {
    if (!id) return null;
    return (window.LESSONS || []).filter(function (l) { return l.id === id; })[0] || null;
  })(UI.getParam('lesson'));

  var CARD = LESSON ? 'lesson'
           : UI.getParam('lang') !== 'en' ? 'ko'
           : (UI.getParam('kind') === 'word' ? 'enw' : 'abc');
  var LESSON_KO = !!(LESSON && /^ko/i.test(LESSON.lang || ''));

  var CARDS = {
    ko:  { first: 'cons', best: 'daniland.best.write',     title: '글자 쓰기',   icon: '✏️', href: 'write.html' },   // 자음 · 모음 · 숫자
    abc: { first: 'upper', best: 'daniland.best.write.en',  title: '알파벳 쓰기', icon: '✏️', href: 'write.html?lang=en' },
    enw: { first: 'enw3', best: 'daniland.best.write.enw', title: '단어 쓰기',   icon: '✏️', href: 'write.html?lang=en&kind=word' }
  };
  if (LESSON) {
    // 기록은 수업의 놀이 기록 자리에 — 카드의 ⭐ 가 다른 놀이와 같이 읽습니다 (catalog.js 의 MODE_IDS).
    CARDS.lesson = { first: 'lesson', best: 'daniland.best.' + LESSON.id + '.write', title: '낱말 쓰기',
                     icon: '', href: 'play.html?lesson=' + encodeURIComponent(LESSON.id), back: true };
  }
  var CELL_MIN = 120;      // 칸이 이보다 작아지면 손가락으로 못 씁니다
  var CELL_MAX = 420;
  var BORDER = 4;          // css 의 .write-cell 테두리 두께
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '와, 다 썼어요!'];

  /* ---------- 둥근 획 만들기 (ㅇ ㅎ 8 9 0 · 알파벳 곡선) ---------- */

  // 타원 위의 점을 각도 from 에서 to 까지 12° 마다 하나씩 뽑습니다.
  // 각도는 3시가 0, 6시가 90, 12시가 -90 (캔버스와 같은 방향 — 커지면 시계 방향).
  function arc(cx, cy, rx, ry, from, to) {
    var pts = [];
    var n = Math.max(6, Math.round(Math.abs(to - from) / 12));
    for (var i = 0; i <= n; i++) {
      var a = (from + (to - from) * (i / n)) * Math.PI / 180;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return pts;
  }

  // 12시에서 시작해 왼쪽으로 도는 동그라미.
  function ring(cx, cy, rx, ry) { return arc(cx, cy, rx, ry, -90, -450); }

  // 점 목록 여러 개를 한 획으로 잇습니다 (직선 → 곡선 → 직선).
  function join() { return [].concat.apply([], arguments); }

  /* =======================================================================
   * 쓸 글자와 획순
   *
   * strokes 안의 배열 하나가 획 하나입니다. 획 안의 [x, y] 는 칸을 1×1 로
   * 봤을 때의 자리(왼쪽 위가 0,0). 획을 긋는 방향도 이 차례를 따릅니다.
   *
   * 획순은 유아 쓰기 교재에서 흔히 쓰는 차례를 따랐습니다.
   * ===================================================================== */

  var CONSONANTS = [
    { ch: 'ㄱ', name: '기역', strokes: [ [[0.18, 0.22], [0.80, 0.22], [0.60, 0.82]] ] },
    { ch: 'ㄴ', name: '니은', strokes: [ [[0.25, 0.18], [0.25, 0.78], [0.80, 0.78]] ] },
    { ch: 'ㄷ', name: '디귿', strokes: [
      [[0.20, 0.20], [0.80, 0.20]],
      [[0.20, 0.20], [0.20, 0.78], [0.80, 0.78]]
    ] },
    { ch: 'ㄹ', name: '리을', strokes: [
      [[0.20, 0.20], [0.78, 0.20], [0.78, 0.48]],
      [[0.20, 0.48], [0.78, 0.48]],
      [[0.20, 0.48], [0.20, 0.76], [0.78, 0.76]]
    ] },
    { ch: 'ㅁ', name: '미음', strokes: [
      [[0.22, 0.20], [0.22, 0.78]],
      [[0.22, 0.20], [0.78, 0.20], [0.78, 0.78]],
      [[0.22, 0.78], [0.78, 0.78]]
    ] },
    { ch: 'ㅂ', name: '비읍', strokes: [
      [[0.22, 0.18], [0.22, 0.80]],
      [[0.78, 0.18], [0.78, 0.80]],
      [[0.22, 0.50], [0.78, 0.50]],
      [[0.22, 0.80], [0.78, 0.80]]
    ] },
    { ch: 'ㅅ', name: '시옷', strokes: [
      [[0.50, 0.20], [0.20, 0.82]],
      [[0.50, 0.42], [0.80, 0.82]]
    ] },
    { ch: 'ㅇ', name: '이응', strokes: [ ring(0.50, 0.50, 0.30, 0.30) ] },
    { ch: 'ㅈ', name: '지읒', strokes: [
      [[0.20, 0.26], [0.80, 0.26]],
      [[0.50, 0.26], [0.22, 0.80]],
      [[0.50, 0.26], [0.78, 0.80]]
    ] },
    { ch: 'ㅊ', name: '치읓', strokes: [
      [[0.50, 0.10], [0.50, 0.22]],
      [[0.20, 0.34], [0.80, 0.34]],
      [[0.50, 0.34], [0.22, 0.84]],
      [[0.50, 0.34], [0.78, 0.84]]
    ] },
    { ch: 'ㅋ', name: '키읔', strokes: [
      [[0.18, 0.22], [0.80, 0.22], [0.60, 0.82]],
      [[0.30, 0.50], [0.72, 0.50]]
    ] },
    { ch: 'ㅌ', name: '티읕', strokes: [
      [[0.20, 0.20], [0.80, 0.20]],
      [[0.20, 0.50], [0.80, 0.50]],
      [[0.20, 0.20], [0.20, 0.80], [0.80, 0.80]]
    ] },
    { ch: 'ㅍ', name: '피읖', strokes: [
      [[0.16, 0.26], [0.84, 0.26]],
      [[0.32, 0.26], [0.28, 0.76]],
      [[0.68, 0.26], [0.72, 0.76]],
      [[0.16, 0.76], [0.84, 0.76]]
    ] },
    { ch: 'ㅎ', name: '히읗', strokes: [
      [[0.50, 0.10], [0.50, 0.22]],
      [[0.22, 0.32], [0.78, 0.32]],
      ring(0.50, 0.62, 0.22, 0.22)
    ] }
  ];

  var VOWELS = [
    { ch: 'ㅏ', name: '아', strokes: [
      [[0.42, 0.10], [0.42, 0.90]],
      [[0.42, 0.50], [0.78, 0.50]]
    ] },
    { ch: 'ㅑ', name: '야', strokes: [
      [[0.44, 0.10], [0.44, 0.90]],
      [[0.44, 0.36], [0.80, 0.36]],
      [[0.44, 0.64], [0.80, 0.64]]
    ] },
    { ch: 'ㅓ', name: '어', strokes: [
      [[0.22, 0.50], [0.58, 0.50]],
      [[0.58, 0.10], [0.58, 0.90]]
    ] },
    { ch: 'ㅕ', name: '여', strokes: [
      [[0.20, 0.36], [0.56, 0.36]],
      [[0.20, 0.64], [0.56, 0.64]],
      [[0.56, 0.10], [0.56, 0.90]]
    ] },
    { ch: 'ㅗ', name: '오', strokes: [
      [[0.50, 0.22], [0.50, 0.62]],
      [[0.12, 0.62], [0.88, 0.62]]
    ] },
    { ch: 'ㅛ', name: '요', strokes: [
      [[0.34, 0.24], [0.34, 0.62]],
      [[0.66, 0.24], [0.66, 0.62]],
      [[0.12, 0.62], [0.88, 0.62]]
    ] },
    { ch: 'ㅜ', name: '우', strokes: [
      [[0.12, 0.40], [0.88, 0.40]],
      [[0.50, 0.40], [0.50, 0.80]]
    ] },
    { ch: 'ㅠ', name: '유', strokes: [
      [[0.12, 0.40], [0.88, 0.40]],
      [[0.34, 0.40], [0.34, 0.78]],
      [[0.66, 0.40], [0.66, 0.78]]
    ] },
    { ch: 'ㅡ', name: '으', strokes: [ [[0.10, 0.50], [0.90, 0.50]] ] },
    { ch: 'ㅣ', name: '이', strokes: [ [[0.50, 0.08], [0.50, 0.92]] ] }
  ];

  var NUMBERS = [
    { ch: '1', name: '일', strokes: [
      [[0.34, 0.28], [0.52, 0.12]],
      [[0.52, 0.12], [0.52, 0.88]]
    ] },
    { ch: '2', name: '이', strokes: [
      [[0.24, 0.30], [0.34, 0.18], [0.52, 0.14], [0.70, 0.24], [0.68, 0.42], [0.48, 0.60], [0.26, 0.82], [0.78, 0.82]]
    ] },
    { ch: '3', name: '삼', strokes: [
      [[0.26, 0.24], [0.44, 0.14], [0.66, 0.20], [0.68, 0.36], [0.48, 0.48], [0.70, 0.58], [0.70, 0.76], [0.48, 0.86], [0.26, 0.78]]
    ] },
    { ch: '4', name: '사', strokes: [
      [[0.62, 0.12], [0.20, 0.62], [0.84, 0.62]],
      [[0.62, 0.12], [0.62, 0.88]]
    ] },
    { ch: '5', name: '오', strokes: [
      [[0.34, 0.16], [0.32, 0.46], [0.52, 0.40], [0.72, 0.54], [0.68, 0.76], [0.46, 0.86], [0.28, 0.80]],
      [[0.34, 0.16], [0.72, 0.16]]
    ] },
    { ch: '6', name: '육', strokes: [
      [[0.68, 0.14], [0.44, 0.28], [0.32, 0.52], [0.30, 0.72], [0.44, 0.86], [0.64, 0.82], [0.70, 0.64], [0.58, 0.50], [0.38, 0.54], [0.32, 0.66]]
    ] },
    { ch: '7', name: '칠', strokes: [ [[0.24, 0.20], [0.78, 0.20], [0.44, 0.88]] ] },
    { ch: '8', name: '팔', strokes: [
      ring(0.50, 0.30, 0.18, 0.16),
      ring(0.50, 0.68, 0.24, 0.22)
    ] },
    { ch: '9', name: '구', strokes: [
      ring(0.48, 0.32, 0.20, 0.20),
      [[0.68, 0.32], [0.68, 0.88]]
    ] },
    { ch: '0', name: '영', strokes: [ ring(0.50, 0.50, 0.26, 0.38) ] }
  ];

  /* =======================================================================
   * 영어 알파벳 — 대문자 · 소문자
   *
   * 한글과 같은 칸에 쓰지만 안내선이 다릅니다. 한글은 가운데 십자, 알파벳은
   * 영어 공책처럼 가로줄 셋(윗줄 0.14 · 가운뎃줄 0.46 · 밑줄 0.78)입니다 —
   * 대문자는 윗줄~밑줄, 소문자는 가운뎃줄~밑줄에 쓰고 b d h k l 은 윗줄까지,
   * g j p q y 는 밑줄 아래(0.94)까지 내려갑니다. SETS 의 lines 가 그 줄입니다.
   *
   * 획순은 미국 유아 쓰기 교재(세로획 먼저, 둥근 획은 왼쪽으로)를 따랐습니다.
   * 곡선은 arc() 로 점을 뽑고, 한 획에 곡선과 직선이 섞이면 join() 으로 잇습니다.
   * ===================================================================== */

  var ABC_NAMES = ['에이', '비', '씨', '디', '이', '에프', '지', '에이치', '아이', '제이', '케이', '엘', '엠',
                   '엔', '오', '피', '큐', '알', '에스', '티', '유', '브이', '더블유', '엑스', '와이', '제트'];

  var UPPER = [
    { ch: 'A', strokes: [ [[0.50, 0.14], [0.24, 0.78]], [[0.50, 0.14], [0.76, 0.78]], [[0.33, 0.58], [0.67, 0.58]] ] },
    { ch: 'B', strokes: [
      [[0.27, 0.14], [0.27, 0.78]],
      join([[0.27, 0.14]], arc(0.54, 0.30, 0.18, 0.16, -90, 90), [[0.27, 0.46]],
           arc(0.55, 0.62, 0.21, 0.16, -90, 90), [[0.27, 0.78]])
    ] },
    { ch: 'C', strokes: [ arc(0.50, 0.46, 0.27, 0.32, -50, -310) ] },
    { ch: 'D', strokes: [
      [[0.27, 0.14], [0.27, 0.78]],
      join([[0.27, 0.14], [0.45, 0.14]], arc(0.45, 0.46, 0.31, 0.32, -90, 90), [[0.27, 0.78]])
    ] },
    { ch: 'E', strokes: [
      [[0.28, 0.14], [0.28, 0.78]],
      [[0.28, 0.14], [0.74, 0.14]],
      [[0.28, 0.46], [0.68, 0.46]],
      [[0.28, 0.78], [0.74, 0.78]]
    ] },
    { ch: 'F', strokes: [
      [[0.28, 0.14], [0.28, 0.78]],
      [[0.28, 0.14], [0.74, 0.14]],
      [[0.28, 0.46], [0.66, 0.46]]
    ] },
    { ch: 'G', strokes: [ arc(0.50, 0.46, 0.27, 0.32, -50, -360), [[0.77, 0.46], [0.52, 0.46]] ] },
    { ch: 'H', strokes: [ [[0.26, 0.14], [0.26, 0.78]], [[0.74, 0.14], [0.74, 0.78]], [[0.26, 0.46], [0.74, 0.46]] ] },
    { ch: 'I', strokes: [ [[0.50, 0.14], [0.50, 0.78]], [[0.32, 0.14], [0.68, 0.14]], [[0.32, 0.78], [0.68, 0.78]] ] },
    { ch: 'J', strokes: [ join([[0.62, 0.14], [0.62, 0.60]], arc(0.46, 0.60, 0.16, 0.18, 0, 180)) ] },
    { ch: 'K', strokes: [ [[0.27, 0.14], [0.27, 0.78]], [[0.72, 0.14], [0.29, 0.48]], [[0.40, 0.40], [0.74, 0.78]] ] },
    { ch: 'L', strokes: [ [[0.28, 0.14], [0.28, 0.78], [0.74, 0.78]] ] },
    { ch: 'M', strokes: [ [[0.24, 0.14], [0.24, 0.78]], [[0.24, 0.14], [0.50, 0.58], [0.76, 0.14]], [[0.76, 0.14], [0.76, 0.78]] ] },
    { ch: 'N', strokes: [ [[0.26, 0.14], [0.26, 0.78]], [[0.26, 0.14], [0.74, 0.78]], [[0.74, 0.14], [0.74, 0.78]] ] },
    { ch: 'O', strokes: [ ring(0.50, 0.46, 0.28, 0.32) ] },
    { ch: 'P', strokes: [
      [[0.28, 0.14], [0.28, 0.78]],
      join([[0.28, 0.14]], arc(0.53, 0.31, 0.21, 0.17, -90, 90), [[0.28, 0.48]])
    ] },
    { ch: 'Q', strokes: [ ring(0.50, 0.46, 0.28, 0.32), [[0.56, 0.60], [0.78, 0.82]] ] },
    { ch: 'R', strokes: [
      [[0.28, 0.14], [0.28, 0.78]],
      join([[0.28, 0.14]], arc(0.53, 0.31, 0.21, 0.17, -90, 90), [[0.28, 0.48]]),
      [[0.46, 0.48], [0.74, 0.78]]
    ] },
    { ch: 'S', strokes: [ join(arc(0.50, 0.30, 0.22, 0.16, -40, -270), arc(0.50, 0.62, 0.23, 0.16, -90, 140)) ] },
    { ch: 'T', strokes: [ [[0.50, 0.14], [0.50, 0.78]], [[0.22, 0.14], [0.78, 0.14]] ] },
    { ch: 'U', strokes: [ join([[0.26, 0.14], [0.26, 0.56]], arc(0.50, 0.56, 0.24, 0.22, 180, 0), [[0.74, 0.14]]) ] },
    { ch: 'V', strokes: [ [[0.24, 0.14], [0.50, 0.78], [0.76, 0.14]] ] },
    { ch: 'W', strokes: [ [[0.20, 0.14], [0.35, 0.78], [0.50, 0.30], [0.65, 0.78], [0.80, 0.14]] ] },
    { ch: 'X', strokes: [ [[0.26, 0.14], [0.74, 0.78]], [[0.74, 0.14], [0.26, 0.78]] ] },
    { ch: 'Y', strokes: [ [[0.26, 0.14], [0.50, 0.48], [0.50, 0.78]], [[0.74, 0.14], [0.50, 0.48]] ] },
    { ch: 'Z', strokes: [ [[0.26, 0.14], [0.74, 0.14], [0.26, 0.78], [0.74, 0.78]] ] }
  ];

  // 소문자의 둥근 부분(a d g q 의 배)은 오른쪽 위에서 시작해 왼쪽으로 한 바퀴 돕니다.
  var LOWER = [
    { ch: 'a', strokes: [ arc(0.46, 0.62, 0.19, 0.16, -40, -400), [[0.66, 0.46], [0.66, 0.78]] ] },
    { ch: 'b', strokes: [
      [[0.32, 0.14], [0.32, 0.78]],
      join([[0.32, 0.50]], arc(0.50, 0.62, 0.18, 0.16, -120, 120), [[0.32, 0.78]])
    ] },
    { ch: 'c', strokes: [ arc(0.50, 0.62, 0.18, 0.16, -50, -310) ] },
    { ch: 'd', strokes: [ arc(0.48, 0.62, 0.18, 0.16, -40, -400), [[0.66, 0.14], [0.66, 0.78]] ] },
    { ch: 'e', strokes: [ join([[0.32, 0.62], [0.68, 0.62]], arc(0.50, 0.62, 0.18, 0.16, 0, -310)) ] },
    { ch: 'f', strokes: [
      join(arc(0.60, 0.28, 0.14, 0.14, -30, -180), [[0.46, 0.78]]),
      [[0.32, 0.46], [0.62, 0.46]]
    ] },
    { ch: 'g', strokes: [
      arc(0.46, 0.62, 0.19, 0.16, -40, -400),
      join([[0.66, 0.46], [0.66, 0.84]], arc(0.50, 0.84, 0.16, 0.10, 0, 180))
    ] },
    { ch: 'h', strokes: [
      [[0.32, 0.14], [0.32, 0.78]],
      join([[0.32, 0.62]], arc(0.50, 0.62, 0.18, 0.16, -180, 0), [[0.68, 0.78]])
    ] },
    { ch: 'i', strokes: [ [[0.50, 0.46], [0.50, 0.78]], [[0.50, 0.24], [0.50, 0.28]] ] },
    { ch: 'j', strokes: [
      join([[0.54, 0.46], [0.54, 0.84]], arc(0.40, 0.84, 0.14, 0.10, 0, 180)),
      [[0.54, 0.24], [0.54, 0.28]]
    ] },
    { ch: 'k', strokes: [ [[0.32, 0.14], [0.32, 0.78]], [[0.66, 0.46], [0.34, 0.66]], [[0.42, 0.61], [0.68, 0.78]] ] },
    { ch: 'l', strokes: [ [[0.50, 0.14], [0.50, 0.78]] ] },
    { ch: 'm', strokes: [
      [[0.26, 0.46], [0.26, 0.78]],
      join([[0.26, 0.60]], arc(0.38, 0.60, 0.12, 0.14, -180, 0), [[0.50, 0.78]],
           arc(0.62, 0.60, 0.12, 0.14, -180, 0), [[0.74, 0.78]])
    ] },
    { ch: 'n', strokes: [
      [[0.32, 0.46], [0.32, 0.78]],
      join([[0.32, 0.62]], arc(0.50, 0.62, 0.18, 0.16, -180, 0), [[0.68, 0.78]])
    ] },
    { ch: 'o', strokes: [ ring(0.50, 0.62, 0.18, 0.16) ] },
    { ch: 'p', strokes: [
      [[0.32, 0.46], [0.32, 0.94]],
      join([[0.32, 0.50]], arc(0.50, 0.62, 0.18, 0.16, -120, 120), [[0.32, 0.78]])
    ] },
    { ch: 'q', strokes: [ arc(0.48, 0.62, 0.18, 0.16, -40, -400), [[0.66, 0.46], [0.66, 0.94]] ] },
    { ch: 'r', strokes: [ [[0.36, 0.46], [0.36, 0.78]], join([[0.36, 0.62]], arc(0.52, 0.62, 0.16, 0.16, -180, -20)) ] },
    { ch: 's', strokes: [ join(arc(0.50, 0.54, 0.14, 0.08, -40, -270), arc(0.50, 0.70, 0.15, 0.08, -90, 140)) ] },
    { ch: 't', strokes: [ join([[0.48, 0.20], [0.48, 0.66]], arc(0.60, 0.66, 0.12, 0.12, 180, 90)), [[0.32, 0.46], [0.66, 0.46]] ] },
    { ch: 'u', strokes: [
      join([[0.32, 0.46], [0.32, 0.64]], arc(0.50, 0.64, 0.18, 0.14, 180, 0), [[0.68, 0.46]]),
      [[0.68, 0.46], [0.68, 0.78]]
    ] },
    { ch: 'v', strokes: [ [[0.32, 0.46], [0.50, 0.78], [0.68, 0.46]] ] },
    { ch: 'w', strokes: [ [[0.24, 0.46], [0.37, 0.78], [0.50, 0.52], [0.63, 0.78], [0.76, 0.46]] ] },
    { ch: 'x', strokes: [ [[0.32, 0.46], [0.68, 0.78]], [[0.68, 0.46], [0.32, 0.78]] ] },
    { ch: 'y', strokes: [ [[0.32, 0.46], [0.50, 0.78]], [[0.68, 0.46], [0.38, 0.94]] ] },
    { ch: 'z', strokes: [ [[0.32, 0.46], [0.68, 0.46], [0.32, 0.78], [0.68, 0.78]] ] }
  ];

  // 이름은 우리말로 보여 주고(A · 에이), 읽을 때는 영어 대문자로 읽습니다
  // (소문자 'a' 를 그대로 읽히면 관사 a 처럼 '어' 로 읽는 목소리가 있습니다).
  UPPER.forEach(function (it, i) { it.name = ABC_NAMES[i]; it.speak = it.ch; });
  LOWER.forEach(function (it, i) { it.name = ABC_NAMES[i]; it.speak = it.ch.toUpperCase(); });

  var LETTERS = {};   // 'a' → 획 목록 (영어 낱말은 이 소문자 획을 이어 붙입니다)
  LOWER.forEach(function (it) { LETTERS[it.ch] = it.strokes; });
  // 수업 낱말 쓰기는 대문자도 씁니다 (Monday — 사용자 2026-12-09). 'A' 와 'a' 는 키가 달라 안 겹칩니다.
  UPPER.forEach(function (it) { LETTERS[it.ch] = it.strokes; });

  // 수업 하나의 낱말 — 대소문자 그대로, 길이 상관없이. 띄어 쓰는 낱말·글자 아닌 것이 든 낱말은 뺍니다.
  // 한글 수업은 자모 획으로 조립할 수 있는 낱말만 (쌍자음 ㄲ·이중모음 ㅘ·겹받침이 든 낱말은 빠짐 — syllableStrokes).
  function lessonWords(lesson) {
    return (lesson.items || []).filter(function (it) {
      var w = it.word || '';
      return w && w.split('').every(function (c) { return LESSON_KO ? !!syllableStrokes(c) : !!LETTERS[c]; });
    }).map(function (it) { return { emoji: it.emoji, word: it.word, ko: it.ko, src: it.src }; });
  }

  /* =======================================================================
   * 낱말 — 글자를 자모 획으로 조립합니다
   *
   * '아' 를 통째로 한 덩어리로 보면 '이' 라고 써도 통과합니다. ㅏ 의 짧은 가로획이
   * 빠져도 덮은 넓이로는 표가 안 나거든요. 그래서 낱말도 자음·모음과 똑같이
   * **획 하나씩** 안내하고 하나씩 봅니다 — '아' 는 ㅇ · ㅣ · ㅏ의 가로, 세 획입니다.
   *
   * 글자 안에서 자모가 놓이는 자리는 중성이 세로(ㅏ ㅓ ㅣ …)냐 가로(ㅗ ㅜ ㅡ …)냐와
   * 받침이 있느냐로 갈립니다. 그 네 가지 자리를 아래 BOXES 에 적어 두고,
   * 자모의 0~1 좌표를 그 칸 안으로 옮겨 붙입니다.
   * ===================================================================== */

  var BASE = 0xAC00;
  var CHO_LIST  = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var JUNG_LIST = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
  var JONG_LIST = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

  var TALL = ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅣ', 'ㅐ', 'ㅒ', 'ㅔ', 'ㅖ'];   // 세로로 선 모음 (오른쪽에 붙습니다)

  // [왼쪽, 위, 너비, 높이] — 글자 칸을 1 × 1 로 봤을 때
  var BOXES = {
    tall:     { cho: [0.05, 0.17, 0.44, 0.62], jung: [0.50, 0.06, 0.46, 0.88] },
    tallJong: { cho: [0.05, 0.07, 0.42, 0.48], jung: [0.48, 0.02, 0.46, 0.58],
                jong: [0.17, 0.62, 0.66, 0.34] },
    wide:     { cho: [0.25, 0.06, 0.50, 0.40], jung: [0.04, 0.46, 0.92, 0.48] },
    wideJong: { cho: [0.27, 0.02, 0.46, 0.30], jung: [0.04, 0.32, 0.92, 0.32],
                jong: [0.22, 0.64, 0.56, 0.33] },
    // 섞인 모음(ㅘ ㅚ ㅟ ㅢ …) — 초성은 왼쪽 위, 가로 모음은 그 아래, 세로 모음은 오른쪽에 길게
    mix:      { cho: [0.07, 0.04, 0.50, 0.48], wide: [0.02, 0.44, 0.62, 0.48], tall: [0.56, 0.02, 0.42, 0.94] },
    mixJong:  { cho: [0.08, 0.01, 0.46, 0.34], wide: [0.02, 0.26, 0.60, 0.36], tall: [0.54, 0.00, 0.44, 0.62],
                jong: [0.17, 0.64, 0.66, 0.34] }
  };

  var JAMO = {};   // 'ㄱ' → 획 목록 (자음·모음 표에서 그대로 씁니다)
  CONSONANTS.concat(VOWELS).forEach(function (it) { JAMO[it.ch] = it.strokes; });

  /* 겹자모 (2026-12-09 사용자 — 한글 낱말 쓰기에 딸기·배·책·시계·키위가 빠져서)
   * 쌍자음·겹받침은 홑자음 둘을 왼쪽·오른쪽 반 칸에 나란히, ㅐ·ㅔ·ㅒ·ㅖ 는 세로 모음에 ㅣ 를 하나 더.
   * ㅘ·ㅚ·ㅟ·ㅢ 처럼 가로+세로가 섞인 모음은 글자 자리(BOXES 의 mix)에서 두 모음을 따로 놓습니다 (MIX). */
  function pair(a, b) {
    var out = [];
    JAMO[a].forEach(function (st) { out.push(place(st, [-0.02, 0.04, 0.52, 0.92])); });
    JAMO[b].forEach(function (st) { out.push(place(st, [0.50, 0.04, 0.52, 0.92])); });
    return out;
  }
  [['ㄲ', 'ㄱ', 'ㄱ'], ['ㄸ', 'ㄷ', 'ㄷ'], ['ㅃ', 'ㅂ', 'ㅂ'], ['ㅆ', 'ㅅ', 'ㅅ'], ['ㅉ', 'ㅈ', 'ㅈ'],
   ['ㄳ', 'ㄱ', 'ㅅ'], ['ㄵ', 'ㄴ', 'ㅈ'], ['ㄶ', 'ㄴ', 'ㅎ'], ['ㄺ', 'ㄹ', 'ㄱ'], ['ㄻ', 'ㄹ', 'ㅁ'], ['ㄼ', 'ㄹ', 'ㅂ'],
   ['ㄽ', 'ㄹ', 'ㅅ'], ['ㄾ', 'ㄹ', 'ㅌ'], ['ㄿ', 'ㄹ', 'ㅍ'], ['ㅀ', 'ㄹ', 'ㅎ'], ['ㅄ', 'ㅂ', 'ㅅ']
  ].forEach(function (d) { if (JAMO[d[1]] && JAMO[d[2]]) JAMO[d[0]] = pair(d[1], d[2]); });
  // 세로 모음 + ㅣ — 획순: 앞 모음 → 오른쪽 ㅣ
  JAMO['ㅐ'] = [ [[0.24, 0.10], [0.24, 0.90]], [[0.24, 0.50], [0.56, 0.50]], [[0.80, 0.10], [0.80, 0.90]] ];
  JAMO['ㅒ'] = [ [[0.24, 0.10], [0.24, 0.90]], [[0.24, 0.36], [0.56, 0.36]], [[0.24, 0.64], [0.56, 0.64]], [[0.80, 0.10], [0.80, 0.90]] ];
  JAMO['ㅔ'] = [ [[0.08, 0.50], [0.44, 0.50]], [[0.44, 0.10], [0.44, 0.90]], [[0.82, 0.10], [0.82, 0.90]] ];
  JAMO['ㅖ'] = [ [[0.08, 0.36], [0.44, 0.36]], [[0.08, 0.64], [0.44, 0.64]], [[0.44, 0.10], [0.44, 0.90]], [[0.82, 0.10], [0.82, 0.90]] ];
  // 섞인 모음 = [가로 모음, 세로 모음] — 가로 쪽을 먼저 씁니다 (ㅘ: ㅗ → ㅏ)
  var DOUBLE = ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ', 'ㄳ', 'ㄵ', 'ㄶ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅄ'];
  var TWO_V = ['ㅐ', 'ㅒ', 'ㅔ', 'ㅖ'];
  var MIX = { 'ㅘ': ['ㅗ', 'ㅏ'], 'ㅙ': ['ㅗ', 'ㅐ'], 'ㅚ': ['ㅗ', 'ㅣ'], 'ㅝ': ['ㅜ', 'ㅓ'],
              'ㅞ': ['ㅜ', 'ㅔ'], 'ㅟ': ['ㅜ', 'ㅣ'], 'ㅢ': ['ㅡ', 'ㅣ'] };

  function place(pts, box) {
    return pts.map(function (p) {
      return [box[0] + p[0] * box[2], box[1] + p[1] * box[3]];
    });
  }

  // 글자 하나를 획 목록으로 (자모 획을 초성 → 중성 → 받침 차례로 이어 붙입니다)
  function syllableStrokes(ch) {
    var code = ch.charCodeAt(0) - BASE;
    if (code < 0 || code > 11171) return null;

    var cho = CHO_LIST[Math.floor(code / 588)];
    var jung = JUNG_LIST[Math.floor((code % 588) / 28)];
    var jong = JONG_LIST[code % 28];

    if (!JAMO[cho]) return null;
    if (jong && !JAMO[jong]) return null;

    var dblCho = DOUBLE.indexOf(cho) >= 0;
    var dblJong = !!jong && DOUBLE.indexOf(jong) >= 0;
    var twoV = TWO_V.indexOf(jung) >= 0;          // ㅐ ㅒ ㅔ ㅖ — 세로획이 둘
    var out = [];
    // 칸이 붐비는 글자(겹자모·섞인 모음)는 안내 획을 조금 가늘게 그립니다 (thin — 획끼리 덜 뭉침)
    out.thin = dblCho || dblJong || twoV || !!MIX[jung];

    if (MIX[jung]) {
      var mb = BOXES[jong ? 'mixJong' : 'mix'], parts = MIX[jung];
      JAMO[cho].forEach(function (s) { out.push(place(s, mb.cho)); });
      JAMO[parts[0]].forEach(function (s) { out.push(place(s, mb.wide)); });
      JAMO[parts[1]].forEach(function (s) { out.push(place(s, mb.tall)); });
      if (jong) JAMO[jong].forEach(function (s) { out.push(place(s, dblJong ? widen(mb.jong) : mb.jong)); });
      return out;
    }
    if (!JAMO[jung]) return null;

    var tall = TALL.indexOf(jung) >= 0;
    var box = BOXES[(tall ? 'tall' : 'wide') + (jong ? 'Jong' : '')];
    var choBox = box.cho, jungBox = box.jung, jongBox = box.jong;
    if (tall && (dblCho || twoV)) {
      // 왼쪽 초성·오른쪽 모음의 너비를 나눠 갖습니다 — 쌍자음은 초성을, ㅐ·ㅔ 는 모음을 넓게
      var cw = dblCho ? 0.54 : 0.42, jw = twoV ? 0.52 : 0.44, k = Math.min(1, 0.95 / (cw + jw));
      cw *= k; jw *= k;
      choBox = [0.02, choBox[1], cw, choBox[3]];
      jungBox = [0.03 + cw, jungBox[1], jw, jungBox[3]];
    } else if (!tall && dblCho) {
      choBox = [0.13, choBox[1], 0.74, choBox[3]];
    }
    if (dblJong) jongBox = widen(jongBox);

    JAMO[cho].forEach(function (s) { out.push(place(s, choBox)); });
    JAMO[jung].forEach(function (s) { out.push(place(s, jungBox)); });
    if (jong) JAMO[jong].forEach(function (s) { out.push(place(s, jongBox)); });

    return out;
  }

  // 겹받침·쌍받침 자리는 옆으로 넓게
  function widen(b) { return [0.08, b[1], 0.84, b[3]]; }

  // 한글 낱말은 2026-12-09 부터 낱말 수업(LESSONS 의 한글 '낱말 공부')에서 읽어 옵니다 — 여기에 낱말 배열을 두지 마세요.

  /* =======================================================================
   * 영어 낱말 — 소문자 획을 이어 붙입니다
   *
   * 낱말은 여기에 적지 않고 **영어 수업(LESSONS)에서 그대로 읽어 옵니다.**
   * 글자 만들기(make.js)가 한글 수업의 낱말을 읽는 것과 같은 규칙이라, 수업에 낱말을
   * 더하면 쓸 낱말도 같이 늘어납니다 — 여기에 낱말 배열을 새로 만들지 마세요.
   *
   * 글자 수가 곧 칸 수라, 세 글자와 네 글자만 씁니다 (다섯 글자는 칸이 손가락보다 작아집니다).
   * 국기 수업은 나라 이름이라 뺍니다 (wordKo — 우리말로 익히는 수업).
   * ===================================================================== */

  function enWords(len) {
    var seen = {};
    var out = [];

    (window.LESSONS || []).forEach(function (lesson) {
      if (lesson.lang !== 'en-US' || lesson.wordKo) return;

      (lesson.items || []).forEach(function (it) {
        var w = (it.word || '').toLowerCase();
        if (!it.emoji || w.length !== len || seen[w]) return;
        if (!w.split('').every(function (c) { return !!LETTERS[c]; })) return;
        seen[w] = true;
        out.push({ emoji: it.emoji, word: w, ko: it.ko });
      });
    });

    return out;
  }

  var SETS = [
    // 수업 낱말 쓰기 — 한 판은 낱말 수가 아니라 글자 수(letterBudget)로 끊습니다 (strawberry 가 몇 개 나와도 안 지치게).
    // 한글 수업은 글자 하나에 획이 대여섯이라 글자 10개쯤에서 끊고, 칸은 십자 안내선(영어는 공책 가로줄).
    { id: 'lesson', name: '낱말 쓰기', icon: '', hint: '그림을 보고 낱말을 획순대로 써요',
      items: LESSON ? lessonWords(LESSON) : [], lang: LESSON_KO ? 'ko-KR' : 'en-US',
      lines: LESSON_KO ? undefined : [0.14, 0.46, 0.78],
      card: 'lesson', letters: LESSON_KO ? undefined : LETTERS, letterBudget: LESSON_KO ? 10 : 20 },
    { id: 'cons',  name: '자음', icon: 'ㄱ',  hint: 'ㄱ 부터 ㅎ 까지 열네 자를 획순대로 써요', items: CONSONANTS },
    { id: 'vowel', name: '모음', icon: 'ㅏ',  hint: 'ㅏ 부터 ㅣ 까지 열 자를 획순대로 써요',   items: VOWELS },
    { id: 'num',   name: '숫자', icon: '1',   hint: '1 부터 0 까지 획순대로 써요',            items: NUMBERS },
    // 알파벳은 영어로 읽고, 칸에 십자 대신 영어 공책 가로줄을 긋습니다.
    { id: 'upper', name: '대문자', icon: 'A', hint: 'A 부터 Z 까지 큰 글자를 획순대로 써요',    items: UPPER,
      lang: 'en-US', lines: [0.14, 0.46, 0.78], card: 'abc' },
    { id: 'lower', name: '소문자', icon: 'a', hint: 'a 부터 z 까지 작은 글자를 획순대로 써요',   items: LOWER,
      lang: 'en-US', lines: [0.14, 0.46, 0.78], card: 'abc' },
    // 영어 낱말 — letters 가 붙은 묶음은 글자를 소문자 획으로 풀어 씁니다 (한글은 자모로).
    { id: 'enw3', name: '세 글자', icon: '🐱', hint: 'cat · dog 처럼 세 글자 낱말을 써요',   items: enWords(3),
      lang: 'en-US', lines: [0.14, 0.46, 0.78], card: 'enw', letters: LETTERS, rounds: 5 },
    { id: 'enw4', name: '네 글자', icon: '🐻', hint: 'bear · fish 처럼 네 글자 낱말을 써요', items: enWords(4),
      lang: 'en-US', lines: [0.14, 0.46, 0.78], card: 'enw', letters: LETTERS, rounds: 4 }
  ];

  /* ---------- 통과 기준 ----------
   * covered : 안내 획을 아이 획이 덮은 비율 (이만큼은 덮어야 통과)
   * spill   : 아이 획이 안내 밖으로 나간 비율 (이보다 많이 나가면 다시)
   *
   * 획 하나씩 따로 보기 때문에 이 두 가지로 충분합니다. 예전에는 낱말을 글자 통째로
   * 봤는데, 그러면 '아' 를 '이' 라고 써도 통과했습니다 — ㅏ 의 짧은 가로획은
   * 글자 넓이의 몇 %밖에 안 되니까요. 지금은 그 가로획이 '한 획'이라 빠뜨릴 수 없습니다. */
  var OK_COVER = 0.70;
  var OK_SPILL = 0.34;

  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  var el = {
    cells: document.getElementById('cells'),
    stage: document.getElementById('stage'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    questLabel: document.getElementById('questLabel'),
    hint: document.getElementById('hint'),
    showBtn: document.getElementById('showBtn'),
    soundBtn: document.getElementById('soundBtn'),
    clearBtn: document.getElementById('clearBtn'),
    skipBtn: document.getElementById('skipBtn'),
    voiceBtn: document.getElementById('voiceBtn'),
    backBtn: document.getElementById('backBtn'),

    startOverlay: document.getElementById('startOverlay'),
    setRow: document.getElementById('setRow'),
    setHint: document.getElementById('setHint'),
    startBtn: document.getElementById('startBtn'),
    startHome: document.getElementById('startHome'),

    endOverlay: document.getElementById('endOverlay'),
    endTitle: document.getElementById('endTitle'),
    endStars: document.getElementById('endStars'),
    endText: document.getElementById('endText'),
    againBtn: document.getElementById('againBtn'),
    endSets: document.getElementById('endSets'),
    endHome: document.getElementById('endHome')
  };

  var state = {
    set: UI.loadValue('daniland.writeSet') || 'cons',
    queue: [],
    round: 0,
    total: ROUNDS,
    stars: 0,
    item: null,
    cells: [],
    cellIndex: 0,
    firstTry: true,
    misses: 0,
    locked: true,
    busy: false,        // 획순을 보여주는 동안은 못 씁니다
    drawing: false,
    pointerId: null
  };

  if (CARD === 'lesson') state.set = 'lesson';
  if (!findSet(state.set)) state.set = CARDS[CARD].first;
  // 카드마다 자기 묶음만 보입니다. 마지막에 고른 묶음이 다른 카드 것이면 이 카드의 첫 묶음으로.
  if (cardOf(findSet(state.set)) !== CARD) state.set = CARDS[CARD].first;
  // 모든 카드(한글 글자 쓰기·알파벳 쓰기·낱말 쓰기)가 동화풍 수업 화면 디자인 — 아이보리·핑크 단추·꼬리표 (2026-12-09).
  {
    document.body.classList.add('english-lesson');
    var backIcon = document.createElement('span');
    backIcon.className = 'header-nav-icon';
    backIcon.setAttribute('aria-hidden', 'true');
    el.backBtn.classList.add('header-nav', 'header-nav--back');
    el.backBtn.setAttribute('aria-label', '뒤로');
    el.backBtn.replaceChildren(backIcon);
  }
  if (CARD !== 'ko') {
    document.title = CARDS[CARD].title + ' · 다니랜드 ✏️';
    document.querySelector('#startOverlay h2').textContent = (CARDS[CARD].icon ? CARDS[CARD].icon + ' ' : '') + CARDS[CARD].title;
  }
  if (CARD === 'lesson') {
    // 고를 묶음이 하나뿐이라 묶음 줄은 감추고, 무엇을 쓰는지(과일 · 동물 …)만 적습니다.
    el.setRow.hidden = true;
    var setAsk = el.setRow.previousElementSibling;
    if (setAsk && setAsk.classList.contains('hint')) setAsk.textContent = LESSON.title;
    document.title = LESSON.title + ' · 낱말 쓰기 · 다니랜드';
    el.endSets.hidden = true;
  }
  if (!window.TTS || !TTS.supported) { el.voiceBtn.hidden = true; el.soundBtn.hidden = true; }

  buildSetRow();
  bindHome();

  el.startBtn.addEventListener('click', function () {
    if (window.TTS) TTS.unlock();
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    startGame();
  });

  el.againBtn.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    startGame();
  });

  el.endSets.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    buildSetRow();
    el.startOverlay.hidden = false;
  });

  // 수업 낱말 쓰기는 놀이 고르기 화면(play.html)에서 '시작' 을 이미 눌렀으므로 시작 화면 없이 바로 씁니다 (사용자 2026-12-09).
  // 새 페이지라 소리는 첫 터치 때 깨웁니다 — 첫 낱말을 못 읽었으면 🔊 소리로 다시 들을 수 있습니다.
  if (CARD === 'lesson') {
    el.startOverlay.hidden = true;
    document.addEventListener('pointerdown', function wake() {
      document.removeEventListener('pointerdown', wake, true);
      if (window.TTS) TTS.unlock();
      if (window.SFX) SFX.unlock();
    }, true);
    setTimeout(startGame, 0);
  }

  el.showBtn.addEventListener('click', showDemo);
  el.soundBtn.addEventListener('click', speakItem);
  el.clearBtn.addEventListener('click', clearCell);
  el.skipBtn.addEventListener('click', skipPart);

  el.voiceBtn.addEventListener('click', function () {
    var set = findSet(state.set);
    VoicePicker.open({ lang: set.lang || LANG, sample: function () { return state.item ? state.item.speak : (set.lang === 'en-US' ? 'ABC' : '가나다'); } });
  });

  window.addEventListener('resize', function () {
    if (state.cells.length) fitCells();
  });

  /* ---------- 시작 화면 ---------- */

  function findSet(id) {
    for (var i = 0; i < SETS.length; i++) if (SETS[i].id === id) return SETS[i];
    return null;
  }

  function cardOf(set) { return set.card || 'ko'; }

  function buildSetRow() {
    el.setRow.innerHTML = '';

    SETS.forEach(function (s) {
      if (cardOf(s) !== CARD) return;     // 다른 카드의 묶음은 안 보입니다
      var best = UI.readBest('daniland.best.write.' + s.id);
      var b = document.createElement('button');
      b.className = 'mode-btn' + (s.id === state.set ? ' on' : '');
      b.innerHTML = '<span class="mi">' + s.icon + '</span>' +
                    '<span class="mn">' + s.name + '</span>' +
                    '<span class="mb">' + (best ? '⭐ ' + best.stars + '/' + best.total : '') + '</span>';
      b.addEventListener('click', function () {
        state.set = s.id;
        UI.saveValue('daniland.writeSet', s.id);
        Array.prototype.forEach.call(el.setRow.children, function (x) {
          x.classList.toggle('on', x === b);
        });
        el.setHint.textContent = s.hint;
      });
      el.setRow.appendChild(b);
    });

    el.setHint.textContent = findSet(state.set).hint;
  }

  /* ---------- 한 판 ---------- */

  function startGame() {
    var set = findSet(state.set);
    var items = UI.shuffle(set.items.slice());
    if (set.letterBudget) {
      // 글자를 budget 만큼 채울 때까지 낱말을 담습니다 (적어도 둘).
      var sum = 0;
      state.queue = [];
      items.forEach(function (it) {
        if (sum < set.letterBudget || state.queue.length < 2) { state.queue.push(it); sum += it.word.length; }
      });
    } else {
      state.queue = items.slice(0, Math.min(set.rounds || ROUNDS, items.length));
    }
    state.total = state.queue.length;
    state.round = 0;
    state.stars = 0;
    updateScore();
    nextRound();
  }

  function nextRound() {
    if (state.round >= state.queue.length) { finish(); return; }

    var raw = state.queue[state.round];
    state.round++;
    updateBar(state.round - 1);

    state.item = buildItem(raw);
    state.cells = state.item.cells;
    state.cellIndex = 0;
    state.firstTry = true;
    state.misses = 0;
    state.locked = false;
    el.skipBtn.hidden = true;

    el.questLabel.textContent = state.item.label;
    el.stage.textContent = state.item.emoji;
    el.stage.className = state.item.emoji ? 'write-art' : '';
    // 영어 수업 낱말은 이모지 대신 낱말 그림(art/study)으로 — 단어 공부 놀이와 같은 그림입니다.
    if (CARD === 'lesson' && window.StudyArt) {
      el.stage.className = 'write-art';
      StudyArt.render(el.stage, raw, LESSON.id);
    }
    el.hint.textContent = '파란 ① 부터 차례대로 그어 보세요';

    renderCells();
    setTimeout(speakItem, 250);
  }

  // 문제 하나 = 칸 하나(자모·숫자) 또는 글자 수만큼의 칸(낱말)
  function buildItem(raw) {
    var set = findSet(state.set);

    if (raw.strokes) {
      var parts = raw.strokes.map(function (pts) { return { pts: pts }; });
      return {
        label: raw.ch + ' · ' + raw.name,
        speak: raw.speak || raw.name,
        lang: set.lang || LANG,
        emoji: '',
        cells: [makeCell(raw.ch, parts)]
      };
    }

    // 낱말은 글자마다 칸 하나입니다 — 한글은 자모 획으로 풀고(syllableStrokes),
    // 영어는 묶음의 letters 에서 소문자 획을 가져옵니다.
    var chars = raw.word.split('');
    return {
      label: raw.word + (raw.ko && raw.ko !== raw.word ? ' · ' + raw.ko : ''),
      speak: raw.word,
      lang: set.lang || LANG,
      emoji: raw.emoji || '',
      cells: chars.map(function (ch) {
        var strokes = set.letters ? set.letters[ch] : syllableStrokes(ch);
        var parts = strokes.map(function (pts) { return { pts: pts }; });
        var cell = makeCell(ch, parts);
        cell.thin = !!strokes.thin;
        return cell;
      })
    };
  }

  function makeCell(ch, parts) {
    return { ch: ch, parts: parts, at: 0, ink: [], cur: null, size: 0, box: null, canvas: null, ctx: null };
  }

  function finish() {
    updateBar(state.total);

    // 묶음별 기록과, 그중 제일 잘한 기록(들어온 카드의 ⭐ 가 읽는 것)을 함께 남깁니다.
    if (CARD !== 'lesson') UI.saveBest('daniland.best.write.' + state.set, state.stars, state.total);
    UI.saveBest(CARDS[CARD].best, state.stars, state.total);

    el.endStars.textContent = UI.starLine(state.stars, state.total);
    el.endTitle.textContent = (state.stars === state.total)
      ? PRAISE[Math.floor(Math.random() * PRAISE.length)]
      : '잘했어요!';
    el.endText.textContent = state.total + '개 중에 ' + state.stars + '개를 한 번에 잘 썼어요!';
    el.endOverlay.hidden = false;

    if (window.SFX) SFX.finish();
  }

  /* ---------- 칸 만들기 · 크기 맞추기 ---------- */

  function renderCells() {
    el.cells.innerHTML = '';

    state.cells.forEach(function (cell) {
      var box = document.createElement('div');
      box.className = 'write-cell';

      var cv = document.createElement('canvas');
      box.appendChild(cv);
      el.cells.appendChild(box);

      cell.box = box;
      cell.canvas = cv;
      cell.ctx = cv.getContext('2d');
      bindPointer(cell);
    });

    fitCells();
    syncCells();
  }

  // 칸은 스크롤 없이 한 화면에 들어와야 합니다.
  // 가로는 칸 수로 나누고, 세로는 도구 줄까지 빼고 남는 만큼만 씁니다.
  //
  // 한 줄에 다 놓으면 칸이 CELL_MIN 보다 작아지는 경우(영어 네 글자 낱말 × 폰 세로)에는
  // 줄을 나눕니다 — 폰에서 82px 칸에 글자를 쓰는 것보다 두 줄로 크게 쓰는 편이 낫습니다.
  // 태블릿은 한 줄에 여섯 칸까지 들어가므로 낱말이 접히지 않습니다.
  function fitCells() {
    var n = state.cells.length || 1;
    var gap = 10;

    el.cells.style.maxWidth = '';   // 지난번에 접느라 좁혀 둔 폭을 먼저 풀고 잽니다
    var wide = el.cells.clientWidth || (document.documentElement.clientWidth - 32);

    var top = el.cells.getBoundingClientRect().top;
    var below = outerHeight(el.hint) + outerHeight(document.querySelector('.tools')) + 28;
    var tall = window.innerHeight - top - below;

    var perRow = Math.max(1, Math.floor((wide + gap) / (CELL_MIN + gap)));
    var rows = Math.max(1, Math.ceil(n / perRow));
    var cols = Math.ceil(n / rows);          // 줄마다 고르게 나눕니다 (네 글자면 2 + 2)

    var size = Math.floor(Math.min((wide - gap * (cols - 1)) / cols,
                                   (tall - gap * (rows - 1)) / rows,
                                   CELL_MAX));
    if (!(size > 0) || size < CELL_MIN) size = CELL_MIN;

    // 줄을 나눈 만큼만 접히도록 폭을 잡아 둡니다 (칸이 셋이면 2 + 1 로).
    el.cells.style.maxWidth = rows > 1 ? (size * cols + gap * (cols - 1)) + 'px' : '';

    state.cells.forEach(function (cell) {
      // 칸 테두리(css 의 .write-cell) 두께만큼 캔버스가 작습니다.
      cell.size = size - BORDER * 2;
      cell.box.style.width = size + 'px';
      cell.box.style.height = size + 'px';
      cell.canvas.style.width = cell.size + 'px';
      cell.canvas.style.height = cell.size + 'px';
      cell.canvas.width = Math.round(cell.size * dpr);
      cell.canvas.height = Math.round(cell.size * dpr);
      cell.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintCell(cell);
    });
  }

  function outerHeight(node) {
    if (!node || node.hidden) return 0;
    var box = node.getBoundingClientRect();
    var css = window.getComputedStyle(node);
    return box.height + parseFloat(css.marginTop || 0) + parseFloat(css.marginBottom || 0);
  }

  // 지금 쓸 칸에 표시를 옮깁니다.
  function syncCells() {
    state.cells.forEach(function (cell, i) {
      cell.box.classList.toggle('on', i === state.cellIndex && !state.locked);
      cell.box.classList.toggle('done', cell.at >= cell.parts.length);
      paintCell(cell);
    });
  }

  /* ---------- 그리기 ---------- */

  function paintCell(cell) {
    if (!cell.ctx || !cell.size) return;

    var c = cell.ctx;
    var s = cell.size;
    var active = (state.cells[state.cellIndex] === cell) && !state.locked;

    c.clearRect(0, 0, s, s);
    drawGrid(c, s, findSet(state.set).lines);

    // 아직 안 쓴 안내
    cell.parts.forEach(function (part, i) {
      if (i < cell.at) return;                 // 이미 쓴 획은 아이 잉크로 보입니다

      var now = active && i === cell.at;
      strokeLine(c, part.pts, s, s * (cell.thin ? 0.085 : 0.13), now ? '#bcd9ff' : 'rgba(64,50,58,0.13)');
    });

    // 아이가 쓴 것
    cell.ink.forEach(function (pts) { strokeLine(c, pts, s, s * (cell.thin ? 0.07 : 0.085), '#40323a'); });
    if (cell.cur) strokeLine(c, cell.cur, s, s * (cell.thin ? 0.07 : 0.085), '#40323a');

    // 지금 그을 획의 시작점과 번호
    if (active && cell.at < cell.parts.length && cell.parts[cell.at].pts) {
      drawStart(c, cell.parts[cell.at].pts, s, cell.at + 1);
    }
  }

  // 한글·숫자는 가운데 십자, 알파벳은 영어 공책처럼 가로줄(lines)입니다.
  function drawGrid(c, s, lines) {
    c.save();
    c.strokeStyle = 'rgba(94,177,255,0.32)';
    c.lineWidth = 1.5;
    c.setLineDash([6, 8]);
    c.beginPath();
    if (lines) {
      lines.forEach(function (y) { c.moveTo(8, y * s); c.lineTo(s - 8, y * s); });
    } else {
      c.moveTo(s / 2, 8); c.lineTo(s / 2, s - 8);
      c.moveTo(8, s / 2); c.lineTo(s - 8, s / 2);
    }
    c.stroke();
    c.restore();
  }

  function strokeLine(c, pts, s, width, color) {
    if (!pts || !pts.length) return;

    c.save();
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    if (pts.length === 1) {
      c.beginPath();
      c.arc(pts[0][0] * s, pts[0][1] * s, width / 2, 0, Math.PI * 2);
      c.fill();
    } else {
      c.beginPath();
      c.moveTo(pts[0][0] * s, pts[0][1] * s);
      for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0] * s, pts[i][1] * s);
      c.stroke();
    }
    c.restore();
  }

  function drawStart(c, pts, s, no) {
    var x = pts[0][0] * s;
    var y = pts[0][1] * s;
    var r = s * 0.085;

    c.save();
    c.fillStyle = '#5eb1ff';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#fff';
    c.font = '800 ' + Math.round(r * 1.25) + 'px "Nanum Gothic", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(no), x, y);
    c.restore();
  }

  /* ---------- 손가락 ---------- */

  function bindPointer(cell) {
    var cv = cell.canvas;

    cv.addEventListener('pointerdown', function (e) {
      if (state.locked || state.busy) return;
      if (state.cells[state.cellIndex] !== cell) return;

      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      state.drawing = true;
      state.pointerId = e.pointerId;
      cell.cur = [pointAt(cv, e)];
      paintCell(cell);
    });

    cv.addEventListener('pointermove', function (e) {
      if (!state.drawing || e.pointerId !== state.pointerId) return;
      e.preventDefault();
      cell.cur.push(pointAt(cv, e));
      paintCell(cell);
    });

    ['pointerup', 'pointercancel'].forEach(function (type) {
      cv.addEventListener(type, function (e) {
        if (!state.drawing || e.pointerId !== state.pointerId) return;
        state.drawing = false;
        state.pointerId = null;
        endStroke(cell);
      });
    });
  }

  // 손가락 자리를 0~1 비율로 저장합니다 (칸 크기가 바뀌어도 그대로 씁니다).
  function pointAt(cv, e) {
    var box = cv.getBoundingClientRect();
    return [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
  }

  function endStroke(cell) {
    var pts = cell.cur || [];
    cell.cur = null;

    var part = cell.parts[cell.at];
    if (!part) { paintCell(cell); return; }

    // 톡 찍기만 한 것은 획으로 세지 않습니다 — 안내 획이 점(i j 의 점)일 때만 점으로 받습니다.
    if (pts.length < 2) {
      if (!isDot(part.pts)) { paintCell(cell); return; }
      pts = [pts[0], [pts[0][0], pts[0][1] + 0.001]];
    }

    if (check(cell, part, [pts]).ok) {
      cell.ink.push(pts);
      passPart(cell);
      return;
    }

    // 틀려도 지우기만 하고 벌하지 않습니다. 다시 그으면 됩니다.
    paintCell(cell);
    state.firstTry = false;
    state.misses++;
    if (window.SFX) SFX.wrong();
    cell.box.classList.add('shake');
    setTimeout(function () { cell.box.classList.remove('shake'); }, 420);
    el.hint.textContent = '파란 ' + circled(cell.at + 1) + ' 에서 시작해 천천히 그어 보세요';
    if (state.misses >= 2) el.skipBtn.hidden = false;
  }

  // i j 의 점처럼 아주 짧은 안내 획 (칸의 1/10 보다 짧으면)
  function isDot(pts) { return lengthOf(pts) < 0.1; }

  function passPart(cell) {
    cell.at++;
    state.misses = 0;
    el.skipBtn.hidden = true;

    if (cell.at >= cell.parts.length) {
      cell.box.classList.add('done');
      finishCell(cell);
      return;
    }

    if (window.SFX) SFX.tap();
    el.hint.textContent = '이제 ' + circled(cell.at + 1) + ' 획이에요';
    paintCell(cell);
  }

  function finishCell(cell) {
    if (window.SFX) SFX.correct();
    state.cellIndex++;

    if (state.cellIndex < state.cells.length) {
      el.hint.textContent = '다음 글자도 써 볼까요?';
      syncCells();
      return;
    }

    // 글자(낱말)를 다 썼습니다.
    state.locked = true;
    syncCells();
    UI.confettiAt(cell.box);
    el.hint.textContent = '';

    if (state.firstTry) { state.stars++; updateScore(); }

    speakItem();
    setTimeout(nextRound, 1300);
  }

  function clearCell() {
    var cell = state.cells[state.cellIndex];
    if (!cell || state.locked) return;

    cell.ink = [];
    cell.cur = null;
    cell.at = 0;
    state.firstTry = false;
    state.misses = 0;
    el.skipBtn.hidden = true;
    el.hint.textContent = '파란 ① 부터 차례대로 그어 보세요';
    syncCells();
  }

  // 아무리 해도 안 되면 여기서 넘어갑니다 (안내 획을 대신 그어 줍니다).
  function skipPart() {
    var cell = state.cells[state.cellIndex];
    if (!cell || state.locked) return;

    var part = cell.parts[cell.at];
    state.firstTry = false;
    state.misses = 0;
    el.skipBtn.hidden = true;

    if (part && part.pts) cell.ink.push(part.pts.slice());
    cell.at++;

    if (cell.at >= cell.parts.length) {
      cell.box.classList.add('done');
      finishCell(cell);
    } else {
      el.hint.textContent = '이제 ' + circled(cell.at + 1) + ' 획이에요';
      paintCell(cell);
    }
  }

  /* ---------- 얼마나 덮었나 (통과 판정) ----------
   * 눈에 안 보이는 캔버스 두 장에 안내와 아이 획을 각각 그리고 점을 세어 봅니다.
   * 기기 배율(dpr)은 쓰지 않습니다 — 점만 세면 되니 화면 크기 그대로가 빠릅니다. */

  var pads = {};

  function pad(key, s) {
    var p = pads[key];
    if (!p) {
      p = pads[key] = { cv: document.createElement('canvas') };
      p.ctx = p.cv.getContext('2d', { willReadFrequently: true });
    }
    if (p.cv.width !== s) { p.cv.width = s; p.cv.height = s; }
    return p;
  }

  function check(cell, part, inkList) {
    var s = Math.max(80, Math.round(cell.size));
    var a = pad('guide', s);
    var b = pad('ink', s);

    // ① 안내(가느다란 속심)를 아이 획(두툼하게)이 얼마나 덮었나
    paintGuide(a.ctx, s, part, false);
    paintInk(b.ctx, s, inkList, s * 0.24);
    var one = compare(a.ctx, b.ctx, s);
    var covered = one.a ? one.both / one.a : 0;

    // ② 아이 획(가느다랗게)이 안내(넉넉하게) 밖으로 얼마나 나갔나
    paintGuide(a.ctx, s, part, true);
    paintInk(b.ctx, s, inkList, s * 0.05);
    var two = compare(a.ctx, b.ctx, s);
    var spill = two.b ? (two.b - two.both) / two.b : 1;

    return { ok: covered >= OK_COVER && spill <= OK_SPILL, covered: covered, spill: spill };
  }

  function paintGuide(c, s, part, fat) {
    c.clearRect(0, 0, s, s);
    c.fillStyle = '#000';
    c.strokeStyle = '#000';
    c.lineCap = 'round';
    c.lineJoin = 'round';

    c.lineWidth = s * (fat ? 0.34 : 0.05);
    c.beginPath();
    c.moveTo(part.pts[0][0] * s, part.pts[0][1] * s);
    for (var i = 1; i < part.pts.length; i++) c.lineTo(part.pts[i][0] * s, part.pts[i][1] * s);
    c.stroke();
  }

  function paintInk(c, s, list, width) {
    c.clearRect(0, 0, s, s);
    c.fillStyle = '#000';
    c.strokeStyle = '#000';
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    list.forEach(function (pts) {
      if (!pts || !pts.length) return;
      if (pts.length === 1) {
        c.beginPath();
        c.arc(pts[0][0] * s, pts[0][1] * s, width / 2, 0, Math.PI * 2);
        c.fill();
        return;
      }
      c.beginPath();
      c.moveTo(pts[0][0] * s, pts[0][1] * s);
      for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0] * s, pts[i][1] * s);
      c.stroke();
    });
  }

  // 두 그림에서 칠해진 점의 개수와 겹친 개수 (두 칸에 한 번씩만 세어 빠르게)
  function compare(ca, cb, s) {
    var da = ca.getImageData(0, 0, s, s).data;
    var db = cb.getImageData(0, 0, s, s).data;
    var a = 0, b = 0, both = 0;

    for (var y = 0; y < s; y += 2) {
      for (var x = 0; x < s; x += 2) {
        var i = (y * s + x) * 4 + 3;
        var ia = da[i] > 60;
        var ib = db[i] > 60;
        if (ia) a++;
        if (ib) b++;
        if (ia && ib) both++;
      }
    }
    return { a: a, b: b, both: both };
  }

  /* ---------- 어떻게 쓸까 (획순 보여주기) ---------- */

  function showDemo() {
    var cell = state.cells[state.cellIndex];
    if (!cell || state.locked || state.busy) return;

    var part = cell.parts[cell.at];
    if (!part) return;

    state.busy = true;
    el.showBtn.classList.add('on');

    var pts = part.pts;
    var dur = Math.max(700, lengthOf(pts) * 1900);
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();

    function frame(now) {
      var f = Math.min(1, (now - t0) / dur);
      paintCell(cell);
      strokeLine(cell.ctx, upTo(pts, f), cell.size, cell.size * (cell.thin ? 0.075 : 0.11), '#ff8fab');
      if (f < 1) {
        requestAnimationFrame(frame);
      } else {
        state.busy = false;
        el.showBtn.classList.remove('on');
        setTimeout(function () { paintCell(cell); }, 260);
      }
    }
    requestAnimationFrame(frame);
  }

  function lengthOf(pts) {
    var total = 0;
    for (var i = 1; i < pts.length; i++) total += dist(pts[i - 1], pts[i]);
    return total;
  }

  function dist(p, q) {
    var dx = p[0] - q[0];
    var dy = p[1] - q[1];
    return Math.sqrt(dx * dx + dy * dy);
  }

  // 획의 앞쪽 f 만큼만 잘라 냅니다 (0 ~ 1).
  function upTo(pts, f) {
    var total = lengthOf(pts);
    if (!total) return pts.slice();

    var want = total * f;
    var out = [pts[0]];
    var walked = 0;

    for (var i = 1; i < pts.length; i++) {
      var d = dist(pts[i - 1], pts[i]);
      if (walked + d >= want) {
        var k = d ? (want - walked) / d : 0;
        out.push([
          pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k,
          pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k
        ]);
        return out;
      }
      out.push(pts[i]);
      walked += d;
    }
    return out;
  }

  /* ---------- 소리 · 화면 ---------- */

  function speakItem() {
    if (!state.item || !window.TTS || !TTS.supported) return;
    el.soundBtn.classList.add('speaking');
    TTS.speak(state.item.speak, state.item.lang || LANG, {
      onend: function () { el.soundBtn.classList.remove('speaking'); },
      wait: false
    });
    setTimeout(function () { el.soundBtn.classList.remove('speaking'); }, 2500);
  }

  function updateScore() { el.score.textContent = '⭐ ' + state.stars; }

  function updateBar(done) {
    el.bar.style.width = Math.round((done / (state.total || 1)) * 100) + '%';
  }

  function circled(n) {
    var marks = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
    return marks[n - 1] || (n + '번');
  }

  // ← 는 들어온 카드의 묶음 페이지로 돌아갑니다 (한글 · 알파벳 · 단어 쓰기).
  function bindHome() {
    // 수업 낱말 쓰기는 그 수업의 놀이 고르기 화면으로 돌아갑니다.
    var back = CARDS[CARD].back ? CARDS[CARD].href
             : window.Catalog ? Catalog.backHref(CARDS[CARD].href) : 'index.html';

    [el.backBtn, el.startHome, el.endHome].forEach(function (btn) {
      if (!btn) return;
      btn.addEventListener('click', function () {
        if (window.TTS) TTS.cancel();
        window.location.href = back;
      });
    });
  }
})();
