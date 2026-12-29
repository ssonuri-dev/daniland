/* =========================================================================
 * 다니랜드 - 홈 화면
 * 과목(영어 · 수학 · 한글 · 놀이)을 큰 카드로 보여 줍니다.
 * 카드를 누르면 그 과목의 수업 목록(subject.html)으로 갑니다.
 * ========================================================================= */

(function () {
  var motionButton = document.getElementById('sceneMotion');
  var banner = motionButton.closest('.home-hero');
  motionButton.hidden = false;
  motionButton.addEventListener('click', function () {
    var paused = banner.classList.toggle('scene-paused');
    motionButton.textContent = paused ? '▶' : 'Ⅱ';
    motionButton.setAttribute('aria-label', paused ? '배너 움직임 재생' : '배너 움직임 멈춤');
  });

  document.getElementById('setBtn').addEventListener('click', function () { VoicePicker.open(); });

  var host = document.getElementById('subjects');
  var list = Catalog.subjects();

  if (!list.length) {
    host.innerHTML = '<p class="notice">아직 등록된 수업이 없어요. js/data.js 에 수업을 추가해 주세요.</p>';
    return;
  }

  var grid = document.createElement('div');
  grid.className = 'subject-grid';
  list.forEach(function (subject) { grid.appendChild(makeCard(subject)); });
  host.appendChild(grid);

  function makeCard(subject) {
    var a = document.createElement('a');
    a.className = 'subject-card';
    a.href = Catalog.href(subject.name);

    add(a, subject.art ? 'icon subject-art art-' + subject.art : 'icon', subject.art ? '' : subject.icon);
    add(a, 'name', subject.name);

    return a;
  }

  function add(parent, className, text) {
    var d = document.createElement('div');
    d.className = className;
    d.textContent = text;
    parent.appendChild(d);
  }

})();
