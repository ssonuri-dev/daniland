/* =========================================================================
 * 다니랜드 - 스도쿠 (sudoku.html)
 *
 * 가로줄·세로줄·굵은 네모 안에 같은 것이 두 번 나오지 않게 빈칸을 채웁니다.
 * 판 크기 셋 (SIZES):
 *   4×4 (2×2 네모 넷)  — 다섯 살이 할 수 있는 크기. 동물 그림 또는 숫자 1~4
 *   6×6 (가로 3 × 세로 2 네모 여섯) — 4×4 다음 단계. 그림 또는 숫자
 *   9×9 (3×3 네모 아홉) — 어른 퍼즐 (초2 조카가 가끔 해서 넣었습니다). 숫자만, ✏️ 메모 있음
 * 크기마다 어려움 셋(LEVELS)은 빈칸 수입니다.
 *
 * 판은 매번 새로 만들고, **답이 하나뿐인 판만** 냅니다 (makePuzzle). 답이 둘인 판은
 * 아이가 맞게 넣어도 '틀렸어요' 가 나올 수 있어서입니다 — 빈칸을 하나 뺄 때마다 풀어서
 * 답이 둘이 되면 그 칸은 도로 채웁니다. 그래서 9×9 3단계 는 빈칸이 목표보다 조금
 * 적을 때가 있습니다 (그 판에서 더 뺄 수 없는 것).
 *
 * 넣는 순간 답과 맞춰 봅니다. 틀리면 칸에 넣지 않고, 같은 것이 이미 있는 줄·네모의 그 칸을
 * 빨갛게 반짝여 '여기 벌써 있네' 를 보여 줍니다 (겹치는 것이 없는데 틀린 것이면 말로만).
 * 그 칸에서 틀린 보기는 아래 단추에서 흐려집니다 — 지우지 않고 흐리게 남기는 규칙.
 * 처음부터 겹치는 칸을 밝히지 않는 것은 정한 것입니다 (밝히면 보고 지우기만 하면 됩니다).
 *
 * 별: 실수·힌트 0 이면 ⭐⭐⭐, 둘까지 ⭐⭐, 그 위로 ⭐.
 * 기록: daniland.best.sudoku.<n>.<level> (별 셋 만점), 카드에는 다 채워 본 제일 큰 판
 *       (daniland.best.sudoku, stars 가 칸 수 4·6·9).
 * ========================================================================= */

(function () {
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '스도쿠 박사!'];

  // bw × bh = 굵은 네모 하나의 가로 × 세로 칸 수
  var SIZES = [
    { n: 4, bw: 2, bh: 2, name: '4×4', sub: '쉬운 판',   pics: true },
    { n: 6, bw: 3, bh: 2, name: '6×6', sub: '중간 판',   pics: true },
    { n: 9, bw: 3, bh: 3, name: '9×9', sub: '어른 퍼즐', pics: false }
  ];

  // 크기별 빈칸 수 — 4×4 는 빈칸 12(남은 것 4)까지가 답이 하나인 한계쯤입니다
  var LEVELS = [
    { id: 1, name: UI.levelName(1), blanks: { 4: 4,  6: 10, 9: 36 } },
    { id: 2, name: UI.levelName(2),  blanks: { 4: 7,  6: 16, 9: 46 } },
    { id: 3, name: UI.levelName(3),  blanks: { 4: 10, 6: 22, 9: 56 } }
  ];

  // 그림은 색과 모양이 다 다른 동물로 (과일은 🍎🍓 처럼 빨강이 겹쳤습니다)
  // 그림 판의 그림 — 이모지 대신 낱말 공부와 같은 삽화 (art/study/<이름>.webp, 2026-12-09)
  var PICS = ['dog', 'cat', 'rabbit', 'frog', 'bear', 'pig'];
  var PIC_KO = { dog: '강아지', cat: '고양이', rabbit: '토끼', frog: '개구리', bear: '곰', pig: '돼지' };
  function picImg(name) { return '<img class="sdk-pic" src="art/study/' + name + '.webp" alt="' + PIC_KO[name] + '" draggable="false">'; }

  var BEST_KEY = 'daniland.best.sudoku';
  var SIZE_KEY = 'daniland.sudokuSize';
  var LEVEL_KEY = 'daniland.sudokuLevel';
  var LOOK_KEY = 'daniland.sudokuLook';     // pic / num

  var el = {
    board: document.getElementById('board'),
    pad: document.getElementById('pad'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    label: document.getElementById('questLabel'),
    hintBtn: document.getElementById('hintBtn'),
    memoBtn: document.getElementById('memoBtn'),
    eraseBtn: document.getElementById('eraseBtn'),
    backBtn: document.getElementById('backBtn'),

    startOverlay: document.getElementById('startOverlay'),
    sizeRow: document.getElementById('sizeRow'),
    levelRow: document.getElementById('levelRow'),
    lookRow: document.getElementById('lookRow'),
    startBtn: document.getElementById('startBtn'),
    startHome: document.getElementById('startHome'),

    endOverlay: document.getElementById('endOverlay'),
    endTitle: document.getElementById('endTitle'),
    endStars: document.getElementById('endStars'),
    endText: document.getElementById('endText'),
    againBtn: document.getElementById('againBtn'),
    endLevels: document.getElementById('endLevels'),
    endHome: document.getElementById('endHome')
  };

  var state = {
    size: findSize(parseInt(UI.loadValue(SIZE_KEY), 10)) || SIZES[0],
    level: findLevel(parseInt(UI.loadValue(LEVEL_KEY), 10)) || LEVELS[0],
    look: UI.loadValue(LOOK_KEY) === 'num' ? 'num' : 'pic',
    solution: [],     // 칸마다 답 (1~n)
    grid: [],         // 칸마다 지금 값 (0 = 빈칸)
    given: [],        // 처음부터 있던 칸
    memo: [],         // 칸마다 메모 { 값: true }
    tried: [],        // 칸마다 틀린 보기 { 값: true }
    sel: -1,
    memoOn: false,
    mistakes: 0,
    hints: 0,
    blanks: 0,
    locked: true,
    cells: [],        // 칸 DOM
    keys: []          // 아래 단추 DOM (값 1~n → keys[값-1])
  };

  buildStart();

  el.startBtn.addEventListener('click', function () {
    if (window.SFX) SFX.unlock();
    el.startOverlay.hidden = true;
    startGame();
  });

  el.againBtn.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    startGame();
  });

  el.endLevels.addEventListener('click', function () {
    el.endOverlay.hidden = true;
    buildStart();
    el.startOverlay.hidden = false;
  });

  el.hintBtn.addEventListener('click', giveHint);
  el.memoBtn.addEventListener('click', function () {
    state.memoOn = !state.memoOn;
    el.memoBtn.classList.toggle('on', state.memoOn);
    if (window.SFX) SFX.tap();
    updatePad();
  });
  el.eraseBtn.addEventListener('click', function () {
    var i = state.sel;
    if (state.locked || i < 0 || state.grid[i]) return;
    state.memo[i] = {};
    renderCell(i);
  });

  bindGo(el.backBtn, backHref());
  bindGo(el.startHome, backHref());
  bindGo(el.endHome, 'index.html');

  function bindGo(btn, href) {
    btn.addEventListener('click', function () { window.location.href = href; });
  }

  function backHref() {
    var pages = window.PAGES || [];
    for (var i = 0; i < pages.length; i++) {
      if ((pages[i].href || '').indexOf('sudoku.html') === 0 && pages[i].subject) {
        return Catalog.href(pages[i].subject, pages[i].group);
      }
    }
    return 'index.html';
  }

  function findSize(n) {
    for (var i = 0; i < SIZES.length; i++) if (SIZES[i].n === n) return SIZES[i];
    return null;
  }

  function findLevel(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return null;
  }

  /* ---------- 시작 화면 ---------- */

  function buildStart() {
    el.sizeRow.innerHTML = '';
    SIZES.forEach(function (s) {
      var b = levelBtn(s.name, s.sub, s === state.size);
      b.addEventListener('click', function () {
        state.size = s;
        UI.saveValue(SIZE_KEY, String(s.n));
        buildStart();
      });
      el.sizeRow.appendChild(b);
    });

    el.levelRow.innerHTML = '';
    LEVELS.forEach(function (lv) {
      var best = UI.readBest(BEST_KEY + '.' + state.size.n + '.' + lv.id);
      var sub = '빈칸 ' + lv.blanks[state.size.n] + (best ? ' · ' + stars(best.stars) : '');
      var b = levelBtn(lv.name, sub, lv === state.level);
      b.addEventListener('click', function () {
        state.level = lv;
        UI.saveValue(LEVEL_KEY, String(lv.id));
        buildStart();
      });
      el.levelRow.appendChild(b);
    });

    // 그림/숫자 고르기는 그림이 되는 판에서만 (9×9 는 숫자뿐)
    el.lookRow.hidden = !state.size.pics;
    el.lookRow.innerHTML = '';
    [
      { id: 'pic', name: '<span class="sdk-pic-row">' + PICS.slice(0, 3).map(picImg).join('') + '</span>', sub: '그림' },
      { id: 'num', name: '1 2 3', sub: '숫자' }
    ].forEach(function (o) {
      var b = levelBtn(o.name, o.sub, o.id === state.look);
      b.addEventListener('click', function () {
        state.look = o.id;
        UI.saveValue(LOOK_KEY, o.id);
        buildStart();
      });
      el.lookRow.appendChild(b);
    });
  }

  function levelBtn(name, sub, on) {
    var b = document.createElement('button');
    b.className = 'level-btn' + (on ? ' on' : '');
    b.innerHTML = name + '<span class="lb">' + sub + '</span>';
    return b;
  }

  function stars(k) {
    return k > 0 ? new Array(k + 1).join('⭐') : '';
  }

  function usePics() { return state.size.pics && state.look === 'pic'; }

  // 칸·단추·안내 줄에 넣는 html (그림이면 img, 숫자면 글자) — 이 파일 안에서만 만듭니다
  function symbol(v) {
    return usePics() ? picImg(PICS[v - 1]) : String(v);
  }

  /* ---------- 판 만들기 ----------
   * 칸 번호 i = 줄 × n + 칸. 줄·세로줄·네모마다 쓴 값을 비트로 들고 다니며
   * 빈칸이 제일 적게 남는 칸부터 채웁니다 (그래야 9×9 도 순식간에 풀립니다). */

  function boxOf(i, sz) {
    var r = Math.floor(i / sz.n), c = i % sz.n;
    var perRow = sz.n / sz.bw;
    return Math.floor(r / sz.bh) * perRow + Math.floor(c / sz.bw);
  }

  // grid 를 풀어 답의 개수를 셉니다 (limit 에 닿으면 멈춤). fill 이 참이면 첫 답으로 grid 를 채웁니다.
  function countSolutions(grid, sz, limit, fill, randomize) {
    var n = sz.n, N = n * n;
    var rows = [], cols = [], boxes = [], k;
    for (k = 0; k < n; k++) { rows.push(0); cols.push(0); boxes.push(0); }
    var boxIdx = [];
    for (k = 0; k < N; k++) {
      boxIdx.push(boxOf(k, sz));
      var v = grid[k];
      if (v) {
        var bit = 1 << v;
        rows[Math.floor(k / n)] |= bit; cols[k % n] |= bit; boxes[boxIdx[k]] |= bit;
      }
    }
    var g = grid.slice();
    var count = 0;
    var full = 0;
    for (k = 1; k <= n; k++) full |= 1 << k;

    function rec() {
      // 고를 수 있는 값이 제일 적은 빈칸
      var best = -1, bestMask = 0, bestCount = 99;
      for (var i = 0; i < N; i++) {
        if (g[i]) continue;
        var used = rows[Math.floor(i / n)] | cols[i % n] | boxes[boxIdx[i]];
        var mask = full & ~used;
        var c = popcount(mask);
        if (c < bestCount) { best = i; bestMask = mask; bestCount = c; if (c <= 1) break; }
      }
      if (best < 0) {
        count += 1;
        if (fill && count === 1) for (var q = 0; q < N; q++) grid[q] = g[q];
        return count >= limit;
      }
      if (!bestCount) return false;

      var vals = [];
      for (var v2 = 1; v2 <= n; v2++) if (bestMask & (1 << v2)) vals.push(v2);
      if (randomize) vals = UI.shuffle(vals);

      var r = Math.floor(best / n), cc = best % n, b = boxIdx[best];
      for (var j = 0; j < vals.length; j++) {
        var bit2 = 1 << vals[j];
        g[best] = vals[j];
        rows[r] |= bit2; cols[cc] |= bit2; boxes[b] |= bit2;
        var stop = rec();
        rows[r] &= ~bit2; cols[cc] &= ~bit2; boxes[b] &= ~bit2;
        g[best] = 0;
        if (stop) return true;
      }
      return false;
    }

    rec();
    return count;
  }

  function popcount(x) {
    var c = 0;
    while (x) { x &= x - 1; c++; }
    return c;
  }

  function makePuzzle(sz, blanks) {
    var N = sz.n * sz.n;
    var bestTry = null;

    // 9×9 를 많이 비우면 한 번에 목표까지 못 갈 때가 있어 몇 번 다시 해 보고 제일 많이 비운 판을 씁니다
    for (var attempt = 0; attempt < 6; attempt++) {
      var solution = [];
      for (var i = 0; i < N; i++) solution.push(0);
      countSolutions(solution, sz, 1, true, true);

      var puzzle = solution.slice();
      var order = [];
      for (var k = 0; k < N; k++) order.push(k);
      order = UI.shuffle(order);

      var removed = 0;
      for (var o = 0; o < order.length && removed < blanks; o++) {
        var idx = order[o];
        var keep = puzzle[idx];
        puzzle[idx] = 0;
        if (countSolutions(puzzle, sz, 2, false, false) === 1) removed += 1;
        else puzzle[idx] = keep;
      }

      if (!bestTry || removed > bestTry.removed) bestTry = { solution: solution, puzzle: puzzle, removed: removed };
      if (removed >= blanks) break;
    }
    return bestTry;
  }

  /* ---------- 놀이 진행 ---------- */

  function startGame() {
    var sz = state.size;
    var made = makePuzzle(sz, state.level.blanks[sz.n]);
    var N = sz.n * sz.n;

    state.solution = made.solution;
    state.grid = made.puzzle.slice();
    state.given = made.puzzle.map(function (v) { return v > 0; });
    state.memo = [];
    state.tried = [];
    for (var i = 0; i < N; i++) { state.memo.push({}); state.tried.push({}); }
    state.blanks = made.removed;
    state.sel = -1;
    state.memoOn = false;
    state.mistakes = 0;
    state.hints = 0;
    state.locked = false;

    // 메모는 6×6·9×9 에만 (4×4 는 빈칸마다 넷 중 하나라 필요 없고 단추만 늘어납니다)
    el.memoBtn.hidden = sz.n < 6;
    el.eraseBtn.hidden = sz.n < 6;
    el.memoBtn.classList.remove('on');

    el.label.innerHTML = usePics()
      ? '줄마다, 네모마다 ' + PICS.slice(0, sz.n).map(picImg).join('') + ' 하나씩!'
      : '줄마다, 네모마다 1부터 ' + sz.n + '까지 하나씩!';

    buildBoard();
    buildPad();
    fitBoard();
    updateScore();
  }

  function buildBoard() {
    var sz = state.size, n = sz.n;
    el.board.innerHTML = '';
    el.board.className = 'sdk-board n' + n + (usePics() ? ' pics' : '');
    el.board.style.gridTemplateColumns = 'repeat(' + n + ', 1fr)';
    state.cells = [];

    for (var i = 0; i < n * n; i++) {
      var r = Math.floor(i / n), c = i % n;
      var b = document.createElement('button');
      b.className = 'sdk-cell';
      if ((c + 1) % sz.bw === 0 && c < n - 1) b.classList.add('br');
      if ((r + 1) % sz.bh === 0 && r < n - 1) b.classList.add('bb');
      // 네모를 바둑판처럼 번갈아 살짝 칠해 어디까지가 한 네모인지 보이게
      var perRow = n / sz.bw;
      var bx = boxOf(i, sz);
      if ((Math.floor(bx / perRow) + bx % perRow) % 2 === 1) b.classList.add('alt');
      if (state.given[i]) b.classList.add('given');
      b.addEventListener('click', select.bind(null, i));
      el.board.appendChild(b);
      state.cells.push(b);
      renderCell(i);
    }
  }

  function buildPad() {
    var n = state.size.n;
    el.pad.innerHTML = '';
    el.pad.className = 'sdk-pad n' + n + (usePics() ? ' pics' : '');
    state.keys = [];
    for (var v = 1; v <= n; v++) {
      var b = document.createElement('button');
      b.className = 'sdk-key';
      b.innerHTML = symbol(v);
      b.addEventListener('click', press.bind(null, v));
      el.pad.appendChild(b);
      state.keys.push(b);
    }
    updatePad();
  }

  function renderCell(i) {
    var cell = state.cells[i];
    var v = state.grid[i];
    if (v) {
      cell.innerHTML = symbol(v);
      return;
    }
    var memo = state.memo[i];
    var any = false;
    for (var k in memo) if (memo[k]) { any = true; break; }
    if (!any) { cell.innerHTML = ''; return; }

    var sz = state.size;
    var box = document.createElement('div');
    box.className = 'sdk-memo';
    box.style.gridTemplateColumns = 'repeat(' + sz.bw + ', 1fr)';
    for (var m = 1; m <= sz.n; m++) {
      var s = document.createElement('span');
      s.innerHTML = memo[m] ? symbol(m) : '';
      box.appendChild(s);
    }
    cell.innerHTML = '';
    cell.appendChild(box);
  }

  function select(i) {
    if (state.locked) return;
    state.sel = i;
    if (window.SFX) SFX.tap();
    highlight();
    updatePad();
  }

  // 고른 칸의 줄·세로줄·네모를 옅게, 같은 값은 진하게
  function highlight() {
    var sz = state.size, n = sz.n, s = state.sel;
    var sr = Math.floor(s / n), sc = s % n, sb = s >= 0 ? boxOf(s, sz) : -1;
    var sv = s >= 0 ? state.grid[s] : 0;
    for (var i = 0; i < n * n; i++) {
      var cell = state.cells[i];
      var r = Math.floor(i / n), c = i % n;
      var near = s >= 0 && (r === sr || c === sc || boxOf(i, sz) === sb);
      cell.classList.toggle('sel', i === s);
      cell.classList.toggle('near', near && i !== s);
      cell.classList.toggle('same', !!sv && state.grid[i] === sv && i !== s);
    }
  }

  // 아래 단추: 다 채운 값은 흐리게(더 넣을 데가 없음), 이 칸에서 틀린 값도 흐리게
  function updatePad() {
    var n = state.size.n, counts = [];
    for (var v = 0; v <= n; v++) counts.push(0);
    state.grid.forEach(function (x) { if (x) counts[x] += 1; });
    var tried = state.sel >= 0 ? state.tried[state.sel] : {};
    state.keys.forEach(function (b, k) {
      var val = k + 1;
      b.classList.toggle('full', counts[val] >= n);
      b.classList.toggle('tried', !state.memoOn && !!tried[val]);
      b.classList.toggle('memo', state.memoOn);
    });
  }

  function press(v) {
    if (state.locked) return;
    var i = state.sel;
    if (i < 0) {
      el.label.textContent = '먼저 빈칸을 눌러요';
      if (window.SFX) SFX.tap();
      return;
    }
    if (state.grid[i]) {
      el.label.textContent = state.given[i] ? '여기는 처음부터 있던 칸이에요' : '여기는 벌써 채웠어요';
      return;
    }

    if (state.memoOn) {
      state.memo[i][v] = !state.memo[i][v];
      if (window.SFX) SFX.tap();
      renderCell(i);
      return;
    }

    if (state.tried[i][v]) return;   // 흐려진 보기는 다시 안 셉니다

    if (state.solution[i] === v) place(i, v);
    else miss(i, v);
  }

  function place(i, v) {
    state.grid[i] = v;
    state.memo[i] = {};
    var cell = state.cells[i];
    renderCell(i);
    cell.classList.add('ok');
    setTimeout(function () { cell.classList.remove('ok'); }, 500);
    if (window.SFX) SFX.correct();

    clearMemoAround(i, v);
    celebrateLines(i);
    highlight();
    updatePad();
    updateScore();

    if (filledCount() === state.blanks) finish();
  }

  // 넣은 값은 같은 줄·네모의 메모에서 지워 줍니다 (9×9 에서 손이 덜 갑니다)
  function clearMemoAround(i, v) {
    var sz = state.size, n = sz.n;
    var r = Math.floor(i / n), c = i % n, b = boxOf(i, sz);
    for (var k = 0; k < n * n; k++) {
      if (state.grid[k] || !state.memo[k][v]) continue;
      if (Math.floor(k / n) === r || k % n === c || boxOf(k, sz) === b) {
        state.memo[k][v] = false;
        renderCell(k);
      }
    }
  }

  // 줄·세로줄·네모 하나를 다 채우면 그 칸들이 반짝
  function celebrateLines(i) {
    var sz = state.size, n = sz.n;
    var r = Math.floor(i / n), c = i % n, b = boxOf(i, sz);
    var groups = [[], [], []];
    for (var k = 0; k < n * n; k++) {
      if (Math.floor(k / n) === r) groups[0].push(k);
      if (k % n === c) groups[1].push(k);
      if (boxOf(k, sz) === b) groups[2].push(k);
    }
    groups.forEach(function (g) {
      var done = g.every(function (k) { return state.grid[k]; });
      if (!done) return;
      g.forEach(function (k, j) {
        var cell = state.cells[k];
        setTimeout(function () {
          cell.classList.remove('shine');
          void cell.offsetWidth;
          cell.classList.add('shine');
        }, j * 40);
      });
    });
  }

  function miss(i, v) {
    state.mistakes += 1;
    state.tried[i][v] = true;
    if (window.SFX) SFX.wrong();

    var sz = state.size, n = sz.n;
    var r = Math.floor(i / n), c = i % n, b = boxOf(i, sz);
    var clash = [];
    for (var k = 0; k < n * n; k++) {
      if (state.grid[k] !== v) continue;
      if (Math.floor(k / n) === r || k % n === c || boxOf(k, sz) === b) clash.push(k);
    }

    var cell = state.cells[i];
    cell.classList.remove('bad');
    void cell.offsetWidth;
    cell.classList.add('bad');

    clash.forEach(function (k) {
      var ck = state.cells[k];
      ck.classList.remove('clash');
      void ck.offsetWidth;
      ck.classList.add('clash');
    });

    if (clash.length) {
      var where = Math.floor(clash[0] / n) === r ? '이 가로줄에'
                : clash[0] % n === c ? '이 세로줄에' : '이 네모 안에';
      el.label.innerHTML = where + ' 벌써 ' + symbol(v) + ' 있어요';
    } else {
      el.label.textContent = '여기엔 안 맞아요 — 다른 칸을 먼저 볼까요?';
    }

    updatePad();
    updateScore();
  }

  // 💡 고른 빈칸(없으면 남은 것이 가장 적은 빈칸)에 답을 넣어 줍니다
  function giveHint() {
    if (state.locked) return;
    var i = state.sel;
    if (i < 0 || state.grid[i]) i = easiestBlank();
    if (i < 0) return;
    state.hints += 1;
    state.sel = i;
    place(i, state.solution[i]);
    el.label.innerHTML = '<img class="sdk-pic" src="art/play/hint.webp" alt="">여기는 ' + symbol(state.solution[i]);
  }

  function easiestBlank() {
    var sz = state.size, n = sz.n, best = -1, bestC = 99;
    for (var i = 0; i < n * n; i++) {
      if (state.grid[i]) continue;
      var used = {};
      var r = Math.floor(i / n), c = i % n, b = boxOf(i, sz);
      for (var k = 0; k < n * n; k++) {
        if (!state.grid[k]) continue;
        if (Math.floor(k / n) === r || k % n === c || boxOf(k, sz) === b) used[state.grid[k]] = true;
      }
      var left = n - Object.keys(used).length;
      if (left < bestC) { bestC = left; best = i; }
    }
    return best;
  }

  function filledCount() {
    var c = 0;
    for (var i = 0; i < state.grid.length; i++) if (state.grid[i] && !state.given[i]) c++;
    return c;
  }

  function starCount() {
    var slips = state.mistakes + state.hints;
    return slips === 0 ? 3 : slips <= 2 ? 2 : 1;
  }

  function updateScore() {
    el.bar.style.width = Math.round(filledCount() / Math.max(1, state.blanks) * 100) + '%';
    var slips = state.mistakes + state.hints;
    el.score.textContent = slips ? '✖ ' + slips : '⭐⭐⭐';
  }

  function finish() {
    state.locked = true;
    var sz = state.size;
    var k = starCount();

    UI.saveBest(BEST_KEY + '.' + sz.n + '.' + state.level.id, k, 3);
    UI.saveBest(BEST_KEY, sz.n, 9);   // 카드: 다 채워 본 제일 큰 판

    state.sel = -1;
    highlight();
    UI.confettiAt(el.board);
    if (window.SFX) SFX.finish();

    setTimeout(function () {
      el.endStars.textContent = stars(k);
      el.endTitle.textContent = k === 3 ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '다 채웠어요!';
      var slips = state.mistakes + state.hints;
      el.endText.textContent = sz.name + ' ' + state.level.id + '단계' + ' 판을 ' +
        (slips === 0 ? '한 번도 안 틀리고 채웠어요!'
                     : '다 채웠어요. ' + (state.mistakes ? '틀린 것 ' + state.mistakes + '번' : '') +
                       (state.mistakes && state.hints ? ' · ' : '') +
                       (state.hints ? '힌트 ' + state.hints + '번' : ''));
      el.endOverlay.hidden = false;
    }, 1200);
  }

  /* ---------- 판 크기 ----------
   * 정사각형 판 + 아래 단추 줄이 스크롤 없이 한 화면에 들어오게 맞춥니다. */
  function fitBoard() {
    if (!state.cells.length) return;
    var n = state.size.n;
    var wrapEl = document.querySelector('.wrap');
    var toolsEl = document.querySelector('.sdk-tools');
    var screenH = document.documentElement.clientHeight || window.innerHeight;
    var wrapStyle = getComputedStyle(wrapEl);
    var availW = wrapEl.clientWidth - px(wrapStyle.paddingLeft) - px(wrapStyle.paddingRight);

    // 단추 줄: 폭에 맞춰 한 줄 또는 두 줄
    var gap = 8;
    var perRow = n;
    var key = Math.floor((availW - gap * (perRow - 1)) / perRow);
    if (key < 64 && n > 4) { perRow = Math.ceil(n / 2); key = Math.floor((availW - gap * (perRow - 1)) / perRow); }
    key = Math.max(44, Math.min(key, 84));
    var rowsOfKeys = Math.ceil(n / perRow);
    el.pad.style.setProperty('--key', key + 'px');
    el.pad.style.gridTemplateColumns = 'repeat(' + perRow + ', ' + key + 'px)';

    var top = el.board.getBoundingClientRect().top;
    var padH = rowsOfKeys * key + (rowsOfKeys - 1) * gap + 12;
    var toolsH = toolsEl && !toolsEl.hidden ? toolsEl.offsetHeight + 10 : 0;
    var availH = screenH - top - padH - toolsH - px(wrapStyle.paddingBottom) - 10;

    var size = Math.floor(Math.max(220, Math.min(availW, availH, 600)));
    el.board.style.width = size + 'px';
    el.board.style.height = size + 'px';
    el.board.style.setProperty('--cell', (size / n) + 'px');
  }

  function px(v) {
    var x = parseFloat(v);
    return isNaN(x) ? 0 : x;
  }

  window.addEventListener('resize', fitBoard);
  window.addEventListener('orientationchange', function () { setTimeout(fitBoard, 200); });

  // 컴퓨터에서는 숫자 키·화살표·지우기로도 (9×9 를 하는 어른용)
  document.addEventListener('keydown', function (e) {
    if (state.locked) return;
    var n = state.size.n;
    var d = parseInt(e.key, 10);
    if (d >= 1 && d <= n) { press(d); e.preventDefault(); return; }
    var step = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step !== undefined) {
      var s = state.sel < 0 ? 0 : state.sel;
      if (step === -1 && s % n === 0) return;
      if (step === 1 && s % n === n - 1) return;
      var t = state.sel < 0 ? 0 : s + step;
      if (t < 0 || t >= n * n) return;
      select(t);
      e.preventDefault();
    }
  });
})();
