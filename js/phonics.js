/* =========================================================================
 * 다니랜드 - 글자 소리 (phonics.html) — 영어 '파닉스' 묶음
 *
 * 알파벳 26개를 누르면 그 글자의 소리(진짜 소리 파일)를 두 번 들려주고,
 * 예시 낱말을 브라우저 목소리로 읽어 줍니다. 점수 없는 둘러보기 놀이입니다.
 *
 * 소리 파일은 sounds/phonics/<글자>.wav — openlettersounds(Purple Computer, CC0)의
 * 미국 영어 marin 목소리 그대로입니다 (출처: sounds/phonics/CREDITS.md).
 * 다니랜드에서 처음 쓰는 오디오 파일입니다 (나머지 소리는 모두 TTS·WebAudio).
 *   - 모음은 짧은 소리(A = apple 의 /æ/), C·G 는 딱딱한 소리(cat·goat),
 *     Q 는 /kw/, X 는 /ks/ (낱말 끝 소리라 fox 의 끝 글자에 색을 칠함).
 *   - 파열음에 '어' 를 붙이지 않은 소리입니다 (b 이지 '버' 가 아님).
 *
 * 낱말 그림은 art/study/<art>.webp (igloo·octopus·queen·van·yoyo 는 2026-12-16 Codex 로 더함).
 * 낱말은 그 글자의 소리로 시작해야 합니다 — 글자 이름과 소리가 다른 낱말(ice, orange 등)은 쓰지 마세요.
 * ========================================================================= */
(function () {
  'use strict';

  // at: 색을 칠할 글자 자리 (없으면 0 — 첫 글자)
  var LETTERS = [
    { l: 'a', word: 'apple',    art: 'apple' },
    { l: 'b', word: 'ball',     art: 'ball' },
    { l: 'c', word: 'cat',      art: 'cat' },
    { l: 'd', word: 'dog',      art: 'dog' },
    { l: 'e', word: 'egg',      art: 'egg' },
    { l: 'f', word: 'fish',     art: 'fish' },
    { l: 'g', word: 'grapes',   art: 'grapes' },
    { l: 'h', word: 'horse',    art: 'horse' },
    { l: 'i', word: 'igloo',    art: 'igloo' },
    { l: 'j', word: 'juice',    art: 'juice' },
    { l: 'k', word: 'kite',     art: 'kite' },
    { l: 'l', word: 'lion',     art: 'lion' },
    { l: 'm', word: 'moon',     art: 'moon' },
    { l: 'n', word: 'nose',     art: 'nose' },
    { l: 'o', word: 'octopus',  art: 'octopus' },
    { l: 'p', word: 'pig',      art: 'pig' },
    { l: 'q', word: 'queen',    art: 'queen' },
    { l: 'r', word: 'rabbit',   art: 'rabbit' },
    { l: 's', word: 'snake',    art: 'snake' },
    { l: 't', word: 'tiger',    art: 'tiger' },
    { l: 'u', word: 'umbrella', art: 'umbrella' },
    { l: 'v', word: 'van',      art: 'van' },
    { l: 'w', word: 'wolf',     art: 'wolf' },
    { l: 'x', word: 'fox',      art: 'fox', at: 2 },
    { l: 'y', word: 'yo-yo',    art: 'yoyo' },
    { l: 'z', word: 'zebra',    art: 'zebra' }
  ];
  var HEARD_KEY = 'daniland.phonics.heard';
  var GAP = 320;        // 글자 소리 두 번 사이 (ms)
  var WORD_GAP = 420;   // 둘째 소리와 낱말 사이

  var el = {
    back: document.getElementById('backBtn'),
    panel: document.getElementById('panel'),
    big: document.getElementById('bigLetter'),
    pic: document.getElementById('pic'),
    word: document.getElementById('word'),
    speak: document.getElementById('speakBtn'),
    grid: document.getElementById('grid')
  };

  var heard = load();
  var cur = null;
  var seq = 0;          // 누를 때마다 올라감 — 앞 글자의 남은 소리·낱말을 끊는 표식
  var playing = null;
  var cache = {};
  var btns = {};

  function load() {
    try { var v = JSON.parse(localStorage.getItem(HEARD_KEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(HEARD_KEY, JSON.stringify(heard)); } catch (e) { /* 무시 */ }
  }

  function audioOf(l) {
    if (!cache[l]) { cache[l] = new Audio('sounds/phonics/' + l + '.wav'); cache[l].preload = 'auto'; }
    return cache[l];
  }

  function stop() {
    seq++;
    if (playing) { try { playing.pause(); playing.currentTime = 0; } catch (e) { /* 무시 */ } }
    playing = null;
    if (window.TTS && TTS.cancel) TTS.cancel();
  }

  // 소리 파일 한 번 — 끝나면(또는 못 틀면 잠시 뒤) then
  function playOnce(l, my, then) {
    var a = audioOf(l), done = false;
    function next() { if (done) return; done = true; a.onended = null; if (my === seq) then(); }
    playing = a;
    try { a.currentTime = 0; } catch (e) { /* 무시 */ }
    a.onended = next;
    var p = a.play();
    if (p && p.catch) p.catch(function () { setTimeout(next, 500); });
    setTimeout(next, 2000);   // ended 가 안 오는 기기 대비
  }

  function sayAll(item) {
    stop();
    var my = seq;
    el.panel.classList.remove('pop'); void el.panel.offsetWidth; el.panel.classList.add('pop');
    playOnce(item.l, my, function () {
      setTimeout(function () {
        if (my !== seq) return;
        playOnce(item.l, my, function () {
          setTimeout(function () {
            if (my !== seq) return;
            if (window.TTS && TTS.supported) TTS.speak(item.word.replace('-', ''), 'en-US', { wait: false });
          }, WORD_GAP);
        });
      }, GAP);
    });
  }

  function show(item) {
    cur = item;
    el.big.innerHTML = '<span class="up">' + item.l.toUpperCase() + '</span><span class="lo">' + item.l + '</span>';
    el.pic.src = 'art/study/' + item.art + '.webp';
    el.pic.alt = item.word;
    var at = item.at || 0, w = item.word;
    el.word.innerHTML = esc(w.slice(0, at)) + '<b>' + esc(w.charAt(at)) + '</b>' + esc(w.slice(at + 1));
    el.panel.hidden = false;
    for (var k in btns) btns[k].classList.toggle('on', k === item.l);
  }

  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function pick(item) {
    unlock();
    show(item);
    sayAll(item);
    if (heard.indexOf(item.l) < 0) { heard.push(item.l); save(); btns[item.l].classList.add('heard'); }
  }

  var unlocked = false;
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (window.TTS && TTS.unlock) TTS.unlock();
  }

  LETTERS.forEach(function (item) {
    var b = document.createElement('button');
    b.className = 'ph-key' + (heard.indexOf(item.l) >= 0 ? ' heard' : '');
    b.innerHTML = '<span class="up">' + item.l.toUpperCase() + '</span><span class="lo">' + item.l + '</span>';
    b.setAttribute('aria-label', item.l.toUpperCase());
    b.addEventListener('click', function () { pick(item); });
    btns[item.l] = b;
    el.grid.appendChild(b);
  });

  function replay(e) {
    if (e) e.stopPropagation();
    if (cur) { unlock(); sayAll(cur); }
  }
  el.panel.addEventListener('click', replay);
  el.panel.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); replay(); } });
  el.speak.addEventListener('click', replay);
  el.back.addEventListener('click', function () { stop(); window.location.href = Catalog.backHref('phonics.html'); });
  window.addEventListener('pagehide', stop);

  // 처음엔 A 를 보여 주기만 합니다 (소리는 누르고 나서 — 모바일은 누르기 전엔 소리가 안 남)
  show(LETTERS[0]);
})();
