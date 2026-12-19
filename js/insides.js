/* =========================================================================
 * 다니랜드 - 우리 몸 (insides.html)
 *
 * 몸 속을 들여다보는 과학 화면입니다. 그림은 Codex 그림(sci/insides/, 2026-12-19 — 옛 캔버스 몸이 허접하다는 사용자 말)입니다:
 * 몸 속이 비치는 창이 있는 다니(dani.webp) 위에 기관 열둘(ORGANS)·뼈 여섯(BONES)을 제자리(바탕 그림 픽셀 P)에 얹고,
 * 핏줄·음식 덩어리·피 알갱이만 캔버스로 그립니다. 몸 단위는 그림 높이 1(가운데 0, 가로 ±0.3)이고 cam 이 화면에 맞춥니다.
 * 그림은 앞에서 본 모습이라 **몸의 왼쪽이 화면 오른쪽**입니다 — 심장·위가 화면 오른쪽에 있는 게 맞습니다.
 * 기관 그림의 파란 핏줄은 어두운 빨강으로 칠해 넣었습니다(아래 피 색깔 규칙).
 *
 * 놀이 5가지 (시작 화면에서 고릅니다)
 *   look  : 몸 속 구경  - 기관/뼈(아래 단추)를 누르면 이름·하는 일을 읽어 줍니다. 허파는 숨 쉬고 심장은 뜁니다 (점수 없음, 👀 n/m)
 *   place : 제자리 찾기 - 오른쪽(폰은 오른쪽 위) 칸의 그림을 끌어 몸 속 제자리에 넣습니다. 몸 위를 톡 눌러도 됩니다(손이 서툴러도).
 *                         틀리면 칸으로 돌아가고 두 번 틀리면 제자리가 흐리게 반짝입니다. ⭐ = 한 번에 넣은 개수
 *   food  : 음식의 여행 - 고른 음식이 입에서 똥까지 갑니다. 곳마다 단추를 눌러 직접 씹고·삼키고·섞습니다 (점수 없음, 🍽️ n/4)
 *   heart : 심장과 피  - 잘 때·쉴 때·달릴 때 심장이 진짜 빠르기(1분에 몇 번)로 뛰고, 피가 허파와 온몸을 돕니다.
 *                         '내가 심장' 은 누를 때만 피가 밀려 나갑니다 (점수 없음)
 *   quiz  : 퀴즈       - 보기 넉 장 (QUIZ, 첫 보기가 정답). 맞히면 그 기관에 이름표가 붙습니다 — 미리 붙이면 답이 보여서요.
 *
 * 피 색깔: 산소가 많은 피는 밝은 빨강, 산소를 나눠 준 피는 어두운 빨강입니다. **파랗게 그리지 마세요** —
 * 진짜 피는 늘 빨갛고, 그것을 퀴즈로도 묻습니다.
 *
 * 기록 키는 daniland.best.insides(카드의 ⭐)·daniland.best.insides.quiz·.place(기관 제자리)·.bones(뼈 제자리),
 * 마지막 놀이·음식·기관/뼈는 daniland.insidesAct · daniland.insidesFood · daniland.insidesSet, 끝까지 먹어 본 음식은 daniland.insides.ate.
 * ========================================================================= */

(function () {
  var LANG = 'ko-KR';
  var QUIZ_ROUNDS = 10;
  var PRAISE = ['참 잘했어요!', '멋져요!', '최고예요!', '대단해요!', '꼬마 과학자!'];

  var BEST_KEY = 'daniland.best.insides';
  var ACT_KEY = 'daniland.insidesAct';
  var FOOD_KEY = 'daniland.insidesFood';
  var ATE_KEY = 'daniland.insides.ate';
  var SET_KEY = 'daniland.insidesSet';

  var ACTS = [
    { id: 'look',  name: '몸 속 구경',  art: 'art/mode/insides-look.webp', desc: '눌러서 무슨 일을 하는지 알아봐요' },
    { id: 'place', name: '제자리 찾기', art: 'art/mode/insides-place.webp', desc: '그림을 끌어서 몸 속 제자리에 넣어요' },
    { id: 'food',  name: '음식의 여행', art: 'art/korean/food.webp', desc: '먹은 음식이 입에서 똥이 될 때까지 따라가요' },
    { id: 'heart', name: '심장과 피',   art: 'art/english/body.webp', desc: '심장이 쿵쿵 뛰면 피가 온몸을 돌아요' },
    { id: 'quiz',  name: '퀴즈',        art: 'art/english/quiz.webp', desc: '우리 몸에 대해 물어봐요' }
  ];

  // 음식 — c 는 씹은 덩어리 색, nutri 는 작은창자에서 읽는 말(그 음식에서 나오는 영양분)
  var FOODS = [
    { id: 'rice', name: '밥', icon: '🍚', art: 'art/study/rice.webp', c: '#f3ecd9',
      chew: ' 밥을 오래 씹으면 단맛이 나요. 침이 밥을 녹이기 시작해서요.',
      nutri: '밥에서는 힘을 내는 영양분이 나와요. 그래서 밥을 먹으면 뛰어놀 힘이 생겨요.' },
    { id: 'apple', name: '사과', icon: '🍎', art: 'art/study/apple.webp', c: '#f2d98a', chew: '',
      nutri: '사과에서는 몸을 튼튼하게 하는 비타민이 나와요. 껍질 같은 섬유질은 녹지 않고 큰창자로 가서 똥을 부드럽게 해 줘요.' },
    { id: 'egg', name: '달걀', icon: '🥚', art: 'art/study/egg.webp', c: '#f6d35a', chew: '',
      nutri: '달걀에서는 몸을 자라게 하는 단백질이 나와요. 키가 크고 근육이 생겨요.' },
    { id: 'carrot', name: '당근', icon: '🥕', art: 'sci/float/carrot.webp', c: '#f39a3a', chew: '',
      nutri: '당근에서는 눈을 건강하게 하는 비타민 A 가 되는 영양분이 나와요.' }
  ];

  // 음식이 지나가는 곳 — seg 는 아래 ROUTE 의 이름, taps 가 있으면 그만큼 눌러야 하고 없으면 dur 초 동안 흘러갑니다
  var STEPS = [
    { id: 'mouth', name: '입', seg: 'mouth', focus: 'mouth', taps: 4, btn: '😋 꼭꼭 씹기',
      title: '👄 입 — 꼭꼭 씹어요',
      text: '이로 음식을 잘게 부숴요. 침이 나와서 촉촉하게 만들어요.',
      done: '잘게 부서졌어요!' },
    { id: 'eso', name: '식도', seg: 'eso', focus: 'eso', dur: 2.4, btn: '😮 꿀꺽',
      title: '식도 — 꿀꺽 내려가요',
      text: '삼키면 식도라는 길로 내려가요. 식도가 꾹꾹 밀어 내려 줘요.',
      doing: '꾹꾹 밀어 내려요',
      done: '식도가 밀어 주니까 물구나무를 서서 삼켜도 음식이 위로 가요.' },
    { id: 'stomach', name: '위', seg: 'stomach', focus: 'stomach', taps: 3, btn: '🤲 조물조물',
      title: '위 — 조물조물 섞어요',
      text: '위는 주머니예요. 조물조물 움직이며 시큼한 위액과 섞어요.',
      doing: '죽처럼 되어 가요',
      done: '죽처럼 됐어요! 위에서는 몇 시간쯤 머물러요.' },
    { id: 'small', name: '작은창자', seg: 'small', focus: 'small', dur: 6, btn: '✨ 쏙쏙',
      title: '작은창자 — 영양분을 빨아들여요',
      text: '구불구불 아주 긴 길이에요. 어른은 몇 미터나 돼서 접혀 있어요. 몸에 좋은 영양분을 쏙쏙 빨아들여 피로 보내요.',
      doing: '✨ 영양분이 피로 쏙쏙',
      done: '' },
    { id: 'large', name: '큰창자', seg: 'large', focus: 'large', dur: 4.5, btn: '💧 쭈욱',
      title: '큰창자 — 물을 빨아들여요',
      text: '남은 것에서 물을 빨아들여요. 그러면 점점 단단해져요.',
      doing: '💧 물을 쭈욱',
      done: '단단해져서 똥이 됐어요!' },
    { id: 'out', name: '똥', seg: 'out', focus: 'out', dur: 1.8, btn: '🚽 뿡!',
      title: '💩 똥 — 밖으로 나가요',
      text: '다 쓰고 남은 것은 똥이 되어 항문으로 나와요.',
      doing: '뿡! 💩',
      done: '먹은 것이 똥이 되어 나오기까지 하루쯤, 길면 이삼일 걸려요.' }
  ];

  // 심장과 피 — bpm·br 은 다섯 살 아이의 보통 빠르기(1분에 몇 번)입니다
  var MODES = [
    { id: 'rest',  name: '😌 쉴 때',   bpm: 95,  br: 24, title: '😌 쉴 때',
      text: '심장은 내 주먹만 해요. 쉬지 않고 쿵쿵 뛰면서 피를 온몸으로 보내요. 가슴 가운데에서 조금 왼쪽에 손을 대 보세요!' },
    { id: 'sleep', name: '😴 잘 때',   bpm: 75,  br: 20, title: '😴 잘 때',
      text: '잘 때는 몸이 쉬어서 심장도 숨도 천천히 해요. 그래도 멈추지는 않아요.' },
    { id: 'run',   name: '🏃 달릴 때', bpm: 160, br: 45, title: '🏃 달릴 때',
      text: '뛰면 근육이 산소를 많이 달라고 해요. 그래서 심장이 빨리 뛰고 숨도 헉헉 빨라져요.' },
    { id: 'pump',  name: '✋ 내가 심장', bpm: 0, br: 24, title: '✋ 내가 심장',
      text: '심장을 꾹꾹 눌러 보세요! 누를 때마다 피가 밀려 나가요. 안 누르면 피가 멈춰요 — 그래서 심장은 하루 종일 쉬지 않아요.' }
  ];

  // 퀴즈 — 첫 보기가 정답, o 는 맞힌 뒤 이름표를 붙일 곳
  var QUIZ = [
    { q: '이로 꼭꼭 씹어서 음식을 잘게 부수는 곳은?', choices: ['입', '위', '작은창자', '큰창자'], o: 'mouth',
      why: '입에서 이가 음식을 부수고 침이 촉촉하게 해요.' },
    { q: '입과 위를 잇는 길은?', choices: ['식도', '작은창자', '큰창자', '핏줄'], o: 'eso',
      why: '식도예요. 음식을 꾹꾹 밀어서 위로 내려보내요.' },
    { q: '음식을 위액과 섞어서 죽처럼 만드는 주머니는?', choices: ['위', '입', '심장', '허파'], o: 'stomach',
      why: '위가 조물조물 움직여서 죽처럼 만들어요.' },
    { q: '영양분을 빨아들이는 구불구불 아주 긴 길은?', choices: ['작은창자', '식도', '위', '심장'], o: 'small',
      why: '작은창자예요. 길어서 몸 속에 접혀 들어가 있어요.' },
    { q: '남은 물을 빨아들여 똥을 단단하게 만드는 곳은?', choices: ['큰창자', '위', '식도', '입'], o: 'large',
      why: '큰창자가 물을 빨아들여서 똥이 단단해져요.' },
    { q: '물구나무를 서서 삼켜도 음식이 위로 갈까요?', choices: ['네, 식도가 밀어 줘요', '아니요, 입으로 나와요', '아니요, 목에 멈춰요', '머리로 가요'], o: 'eso',
      why: '식도가 꾹꾹 밀어 내려서 거꾸로 있어도 위로 가요.' },
    { q: '밥을 오래 씹으면 어떤 맛이 날까요?', choices: ['단맛', '짠맛', '신맛', '쓴맛'], o: 'mouth',
      why: '침이 밥을 녹여서 단맛이 나요.' },
    { q: '먹은 것이 똥이 되어 나오기까지 얼마나 걸릴까요?', choices: ['하루쯤', '1분', '10분', '1년'], o: 'large',
      why: '하루쯤, 길면 이삼일 걸려요.' },
    { q: '작은창자가 빨아들인 영양분은 어디로 갈까요?', choices: ['피', '허파', '똥', '침'], o: 'small',
      why: '영양분은 피를 타고 온몸으로 가요.' },
    { q: '피를 온몸으로 밀어 보내는 펌프는?', choices: ['심장', '위', '허파', '큰창자'], o: 'heart',
      why: '심장이 쿵쿵 뛰면서 피를 밀어 보내요.' },
    { q: '심장은 얼마만 할까요?', choices: ['내 주먹만 해요', '수박만 해요', '콩알만 해요', '내 머리만 해요'], o: 'heart',
      why: '심장은 내 주먹만 해요. 몸이 크면 심장도 같이 커요.' },
    { q: '달리기를 하면 심장은 어떻게 될까요?', choices: ['더 빨리 뛰어요', '멈춰요', '더 느려져요', '그대로예요'], o: 'heart',
      why: '근육이 산소를 많이 달라고 해서 심장이 빨리 뛰어요.' },
    { q: '잘 때 심장은 어떻게 될까요?', choices: ['천천히 뛰어요', '멈춰요', '아주 빨리 뛰어요', '아침까지 쉬어요'], o: 'heart',
      why: '잘 때도 심장은 천천히 계속 뛰어요.' },
    { q: '피가 산소를 받아 오는 곳은?', choices: ['허파', '위', '큰창자', '입'], o: 'lungs',
      why: '숨을 들이쉬면 허파에서 피가 산소를 받아요.' },
    { q: '산소를 나눠 주고 돌아오는 피는 무슨 색일까요?', choices: ['어두운 빨간색', '파란색', '초록색', '노란색'], o: 'vessels',
      why: '그림에서 파랗게 그리기도 하지만 진짜 피는 늘 빨개요. 산소가 적으면 어두운 빨간색이에요.' },
    { q: '피가 지나가는 길을 무엇이라고 할까요?', choices: ['핏줄', '식도', '창자', '허파'], o: 'vessels',
      why: '핏줄이 온몸 구석구석까지 뻗어 있어요.' },
    { q: '달리면 숨은 어떻게 될까요?', choices: ['빨라져요', '멈춰요', '느려져요', '그대로예요'], o: 'lungs',
      why: '산소가 많이 필요해서 숨을 헉헉 빨리 쉬어요.' },
    { q: '생각하고 기억하는 곳은?', choices: ['뇌', '심장', '위', '간'], o: 'brain',
      why: '뇌가 생각하고 기억해요. 몸 곳곳에 움직이라고 알려 줘요.' },
    { q: '피를 걸러서 오줌을 만드는 곳은?', choices: ['콩팥', '방광', '위', '허파'], o: 'kidneys',
      why: '콩팥이 피를 깨끗하게 걸러서 오줌을 만들어요.' },
    { q: '오줌을 모아 두는 주머니는?', choices: ['방광', '위', '쓸개', '심장'], o: 'bladder',
      why: '방광에 오줌이 모여요. 가득 차면 쉬가 마려워요.' },
    { q: '몸 속에서 가장 큰 기관은?', choices: ['간', '심장', '콩팥', '이자'], o: 'liver',
      why: '간이 몸 속에서 가장 커요.' },
    { q: '콩팥은 몇 개일까요?', choices: ['두 개', '한 개', '세 개', '열 개'], o: 'kidneys',
      why: '콩팥은 등 쪽에 두 개 있어요.' },
    { q: '쓸개즙을 만드는 곳은?', choices: ['간', '쓸개', '위', '이자'], o: 'liver',
      why: '간이 만들고 쓸개는 모아 두기만 해요.' },
    { q: '뇌를 지켜 주는 뼈는?', choices: ['머리뼈', '갈비뼈', '등뼈', '다리뼈'], o: 'skull',
      why: '단단한 머리뼈가 뇌를 감싸서 지켜요.' },
    { q: '심장과 허파를 지켜 주는 뼈는?', choices: ['갈비뼈', '머리뼈', '골반', '팔뼈'], o: 'ribs',
      why: '갈비뼈가 새장처럼 심장과 허파를 지켜요.' },
    { q: '몸에서 가장 긴 뼈는?', choices: ['넓적다리뼈', '팔뼈', '갈비뼈', '등뼈'], o: 'leg',
      why: '다리 위쪽의 넓적다리뼈가 가장 길어요.' },
    { q: '숨을 들이쉬면 허파는 어떻게 될까요?', choices: ['부풀어요', '작아져요', '그대로예요', '멈춰요'], o: 'lungs',
      why: '숨을 들이쉬면 허파가 풍선처럼 부풀어요.' }
  ];

  var el = {
    stage: document.getElementById('stage'),
    canvas: document.getElementById('canvas'),
    say: document.getElementById('say'),
    steps: document.getElementById('steps'),
    ctrl: document.getElementById('ctrl'),
    story: document.getElementById('story'),
    storyTitle: document.getElementById('storyTitle'),
    storyText: document.getElementById('storyText'),
    nextBtn: document.getElementById('nextBtn'),
    label: document.getElementById('questLabel'),
    speakBtn: document.getElementById('speakBtn'),
    cards: document.getElementById('cards'),
    bar: document.getElementById('bar'),
    score: document.getElementById('score'),
    backBtn: document.getElementById('backBtn'),
    voiceBtn: document.getElementById('voiceBtn'),

    startOverlay: document.getElementById('startOverlay'),
    modeRow: document.getElementById('modeRow'),
    modeDesc: document.getElementById('modeDesc'),
    kindHint: document.getElementById('kindHint'),
    kindRow: document.getElementById('kindRow'),
    startBtn: document.getElementById('startBtn'),
    startHome: document.getElementById('startHome'),

    endOverlay: document.getElementById('endOverlay'),
    endTitle: document.getElementById('endTitle'),
    endStars: document.getElementById('endStars'),
    endText: document.getElementById('endText'),
    againBtn: document.getElementById('againBtn'),
    endModes: document.getElementById('endModes'),
    endHome: document.getElementById('endHome')
  };

  var ctx = el.canvas.getContext('2d');

  /* ---------- 상태 ---------- */

  var state = {
    act: UI.loadValue(ACT_KEY) || 'look',
    food: UI.loadValue(FOOD_KEY) || 'rice',
    view: 'idle',          // 지금 그리는 화면 — idle·food·heart·quiz
    playing: false,
    round: 0,
    stars: 0,
    firstTry: true,
    locked: false,
    deck: [],
    prompt: '',
    reveal: null,          // 퀴즈에서 맞힌 뒤 이름표를 붙일 곳
    quizBones: false,      // 이 퀴즈 문제는 뼈 그림으로
    set: UI.loadValue(SET_KEY) === 'bones' ? 'bones' : 'organs',   // 구경·제자리 찾기에서 보는 것 — 기관/뼈
    ate: loadList(ATE_KEY)
  };

  if (!findById(ACTS, state.act)) state.act = 'look';
  if (!findById(FOODS, state.food)) state.food = 'rice';

  function findById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function loadList(key) {
    try {
      var v = JSON.parse(UI.loadValue(key) || '[]');
      return (v && v.length) ? v : [];
    } catch (e) { return []; }
  }

  function markAte(id) {
    if (state.ate.indexOf(id) >= 0) return;
    state.ate.push(id);
    UI.saveValue(ATE_KEY, JSON.stringify(state.ate));
  }

  /* ---------- 그림 자리 ---------- */

  // 그림은 전부 Codex 그림(sci/insides/)입니다. 바탕은 몸 속이 비치는 창이 있는 다니(dani.webp, 1200×2000)이고
  // 기관·뼈 그림을 그 위 제자리에 얹습니다. 자리는 **바탕 그림의 픽셀**로 적습니다(P) — 그림을 바꾸면 다시 재세요.
  // 몸 단위는 그림 높이가 1, 가운데가 0 입니다(가로는 -0.3 ~ 0.3).
  var BASE_W = 1200, BASE_H = 2000;
  function P(x, y) { return [(x - BASE_W / 2) / BASE_H, y / BASE_H]; }
  function PX(v) { return v / BASE_H; }

  var IMG = {};
  function img(name) { return imgSrc('sci/insides/' + name + '.webp'); }
  function imgSrc(src) {
    if (!IMG[src]) { var im = new Image(); im.src = src; IMG[src] = im; }
    var m = IMG[src];
    return (m.complete && m.naturalWidth) ? m : null;
  }

  // 기관 — 그리는 차례대로(뒤에 있는 것부터). at 은 그림 가운데, h 는 높이(픽셀), size 는 [가로, 세로]를 억지로 맞출 때
  var ORGANS = [
    { id: 'large',    name: '큰창자',   at: [598, 1190], h: 290,
      text: '남은 물을 빨아들여서 똥을 만들어요.' },
    { id: 'small',    name: '작은창자', at: [598, 1205], h: 180,
      text: '아주 길고 구불구불해요. 영양분을 빨아들여요.' },
    { id: 'kidneys',  name: '콩팥',     at: [598, 1150], h: 135,
      text: '등 쪽에 두 개 있어요. 피를 깨끗하게 걸러서 오줌을 만들어요.' },
    { id: 'bladder',  name: '방광',     at: [598, 1298], h: 82,
      text: '오줌을 모아 두는 주머니예요. 가득 차면 쉬가 마려워요.' },
    { id: 'pancreas', name: '이자',     at: [640, 1090], h: 58,
      text: '음식을 녹이는 즙을 만들어요. 피 속 당도 알맞게 맞춰요.' },
    { id: 'liver',    name: '간',       at: [548, 1015], h: 140,
      text: '몸 속에서 가장 큰 기관이에요. 영양분을 모아 두고, 몸에 나쁜 것을 걸러 내요.' },
    { id: 'gall',     name: '쓸개',     at: [512, 1085], h: 58,
      text: '간이 만든 쓸개즙을 모아 두는 작은 주머니예요. 기름진 음식이 오면 내보내요.' },
    { id: 'stomach',  name: '위',       at: [668, 1020], h: 130,
      text: '음식을 위액과 섞어서 죽처럼 만들어요.' },
    { id: 'eso',      name: '식도',     at: [606, 800], size: [32, 330],
      text: '입과 위를 잇는 길이에요. 음식을 꾹꾹 밀어 내려요.' },
    { id: 'lungs',    name: '허파',     at: [598, 880], h: 230,
      text: '숨을 들이쉬면 풍선처럼 부풀어요. 공기 속 산소를 피에 넣어 줘요.' },
    { id: 'heart',    name: '심장',     at: [625, 925], h: 110,
      text: '쿵쿵 뛰면서 피를 온몸으로 보내요. 내 주먹만 해요.' },
    { id: 'brain',    name: '뇌',       at: [600, 245], h: 200,
      text: "생각하고 기억하는 곳이에요. 몸 곳곳에 '움직여!' 하고 알려 줘요." }
  ];

  // 뼈 — pair 면 왼쪽 것을 적고 오른쪽은 뒤집어 그립니다(rot 는 라디안, 아래로 뻗은 그림을 돌림)
  var BONES = [
    { id: 'spine',  name: '등뼈',   at: [598, 1040], h: 520,
      text: '작은 뼈가 줄줄이 이어져 있어서 몸을 굽혔다 펼 수 있어요.' },
    { id: 'pelvis', name: '골반',   at: [598, 1300], h: 170,
      text: '엉덩이에 있는 큰 뼈예요. 몸통과 다리를 이어 줘요.' },
    { id: 'ribs',   name: '갈비뼈', at: [598, 905], h: 300,
      text: '새장처럼 심장과 허파를 지켜요.' },
    { id: 'arm',    name: '팔뼈',   at: [292, 960], h: 485, rot: 0.42, pair: true,
      text: '팔꿈치에서 접혀요. 근육이 당겨서 팔을 움직여요.' },
    { id: 'leg',    name: '다리뼈', at: [507, 1600], size: [160, 780], pair: true,
      text: '넓적다리뼈는 몸에서 가장 긴 뼈예요. 무릎에서 접혀요.' },
    { id: 'skull',  name: '머리뼈', at: [600, 400], h: 460,
      text: '단단한 뼈가 뇌를 감싸서 지켜요.' }
  ];

  function partOf(id) { return findById(ORGANS, id) || findById(BONES, id); }
  function isBone(id) { return !!findById(BONES, id); }

  // 그림 크기(픽셀) — 그림이 아직 안 왔으면 높이만으로 어림
  function partSize(p) {
    if (p.size) return p.size;
    var im = img(p.id);
    var ratio = im ? im.naturalWidth / im.naturalHeight : 1;
    return [p.h * ratio, p.h];
  }

  // 한 부위의 그림 자리들 — 짝이면 둘 (몸 단위 가운데·크기·돌림·뒤집기)
  function spots(p) {
    var sz = partSize(p), c = P(p.at[0], p.at[1]);
    var one = { x: c[0], y: c[1], w: PX(sz[0]), h: PX(sz[1]), rot: p.rot || 0, flip: false };
    if (!p.pair) return [one];
    return [one, { x: -c[0], y: c[1], w: one.w, h: one.h, rot: -(p.rot || 0), flip: true }];
  }

  /* ---------- 길 (몸 단위) ---------- */

  function mkPath(pts) {
    var L = [0];
    for (var i = 1; i < pts.length; i++) {
      L.push(L[i - 1] + Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2)));
    }
    return { p: pts, L: L, len: L[L.length - 1] };
  }

  function at(path, s) {
    var p = path.p, L = path.L;
    if (s <= 0) return p[0];
    if (s >= path.len) return p[p.length - 1];
    for (var i = 1; i < p.length; i++) {
      if (L[i] >= s) {
        var k = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
        return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k];
      }
    }
    return p[p.length - 1];
  }

  function atF(path, f) { return at(path, f * path.len); }

  // 길의 일부(f0~f1)만 점으로 — 식도가 조이는 자리처럼 조금만 칠할 때
  function subPts(path, f0, f1) {
    var out = [], n = 10;
    for (var i = 0; i <= n; i++) out.push(atF(path, f0 + (f1 - f0) * i / n));
    return out;
  }

  // 옆으로 d 만큼 비킨 길 — 동맥과 정맥을 나란히 그립니다
  function offsetPts(pts, d) {
    return pts.map(function (q, i) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
      return [q[0] - dy / l * d, q[1] + dx / l * d];
    });
  }

  // 그림 칸 안의 비율(u, v: 0~1)을 몸 단위로 — 기관 그림 위를 지나는 길을 그림에 맞춰 적습니다
  function inBox(id, uv) {
    var p = partOf(id), sz = partSize(p);
    return uv.map(function (q) { return P(p.at[0] + (q[0] - 0.5) * sz[0], p.at[1] + (q[1] - 0.5) * sz[1]); });
  }

  // 작은창자 — 그림 칸 안을 다섯 줄로 구불구불
  function smallUV() {
    var pts = [[0.62, 0.02], [0.8, 0.1]];
    var rows = [0.16, 0.33, 0.5, 0.67, 0.84], dir = -1;
    rows.forEach(function (y) {
      var a = (dir < 0) ? 0.86 : 0.14, b = (dir < 0) ? 0.14 : 0.86;
      for (var k = 0; k <= 6; k++) pts.push([a + (b - a) * k / 6, y]);
      dir = -dir;
    });
    pts.push([0.05, 0.9]);
    return pts;
  }

  // 길은 그림이 오기 전엔 크기를 모르므로 처음 쓸 때 만듭니다
  var ROUTE = null;
  function route() {
    if (ROUTE && ROUTE.ready) return ROUTE;
    var ready = !!(img('stomach') && img('small') && img('large'));
    var M = MOUTH;
    ROUTE = {
      ready: ready,
      mouth:   mkPath([P(M[0], M[1] - 10), P(M[0], M[1] + 25)]),
      eso:     mkPath(inBox('eso', [[0.5, 0.02], [0.5, 0.3], [0.5, 0.65], [0.6, 0.98]])
                 .concat(inBox('stomach', [[0.52, 0.06]]))),
      stomach: mkPath(inBox('stomach', [[0.52, 0.06], [0.62, 0.3], [0.78, 0.5], [0.7, 0.8], [0.45, 0.85], [0.22, 0.8], [0.06, 0.72]])),
      small:   mkPath(inBox('small', smallUV())),
      large:   mkPath(inBox('large', [[0.12, 0.74], [0.11, 0.45], [0.13, 0.16], [0.3, 0.09], [0.5, 0.09], [0.7, 0.09],
                                      [0.87, 0.14], [0.89, 0.4], [0.86, 0.62], [0.68, 0.72], [0.58, 0.86], [0.56, 0.98]])),
      out:     null
    };
    var end = ROUTE.large.p[ROUTE.large.p.length - 1];
    ROUTE.out = mkPath([end, [end[0], end[1] + PX(160)]]);
    return ROUTE;
  }

  var MOUTH = [600, 542];          // 바탕 그림의 입 가운데 (픽셀)

  // 핏줄 — 심장에서 나가는 길(가운데 선, 바탕 그림 픽셀). 동맥과 정맥은 이 선 양옆으로 나란히 그립니다.
  // lung 이 true 면 허파로 가는 길(나갈 때 어두운 피, 돌아올 때 밝은 피), 아니면 온몸(반대)
  var BRANCHES = [
    { id: 'lungL', lung: true, px: [[612, 880], [570, 850], [530, 840], [505, 870]] },
    { id: 'lungR', lung: true, px: [[640, 880], [670, 850], [690, 840], [700, 870]] },
    { id: 'head', px: [[618, 870], [606, 780], [598, 690], [596, 600], [600, 470], [600, 300]] },
    { id: 'armL', px: [[612, 875], [540, 790], [440, 760], [385, 780], [320, 930], [255, 1060], [215, 1120]] },
    { id: 'armR', px: [[640, 875], [680, 790], [760, 760], [815, 780], [880, 930], [945, 1060], [985, 1120]] },
    { id: 'belly', px: [[628, 950], [622, 1040], [610, 1130], [585, 1200]] },
    { id: 'legL', px: [[620, 950], [612, 1060], [600, 1180], [540, 1260], [515, 1450], [508, 1650], [505, 1860]] },
    { id: 'legR', px: [[636, 950], [630, 1060], [620, 1180], [660, 1260], [684, 1450], [690, 1650], [692, 1860]] }
  ];

  var VESSEL_GAP = 0.0045;
  BRANCHES.forEach(function (b) {
    b.pts = b.px.map(function (q) { return P(q[0], q[1]); });
    b.out = mkPath(offsetPts(b.pts, -VESSEL_GAP));
    b.back = mkPath(offsetPts(b.pts, VESSEL_GAP).slice().reverse());
  });

  var RED = '#e8303f';       // 산소가 많은 피
  var DARK = '#7d1f3c';      // 산소를 나눠 준 피 (파랗지 않습니다)

  /* ---------- 캔버스 ---------- */

  var W = 0, H = 0, dpr = 1;
  var pageEl = document.querySelector('.sci-page');

  function fit() {
    if (pageEl) pageEl.style.height = (document.documentElement.clientHeight || window.innerHeight) + 'px';
    var w = el.stage.clientWidth, h = el.stage.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w; H = h;
    el.canvas.width = Math.round(w * dpr);
    el.canvas.height = Math.round(h * dpr);
    el.canvas.style.width = w + 'px';
    el.canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // 무엇을 얼마나 보여 줄지(몸 단위 y0~y1, 가로 반폭 hw) — 화면이 바뀌면 스르르 따라갑니다
  var cam = { y0: 0, y1: 1, hw: 0.31, cx: 0 };
  var CAM_BODY  = { y0: -0.01, y1: 1.01, hw: 0.31 };   // 온몸 (뼈·심장과 피)
  var CAM_INSIDE = { y0: 0.065, y1: 0.69, hw: 0.2 };   // 뇌~배 (기관)
  var CAM_GUT   = { y0: 0.24, y1: 0.72, hw: 0.18 };    // 입~배 (음식의 여행)

  function camGoal() {
    if (state.view === 'heart') return CAM_BODY;
    if (state.view === 'food') return CAM_GUT;
    if (state.view === 'quiz') return (state.quizBones ? CAM_BODY : CAM_INSIDE);
    if (state.view === 'look' || state.view === 'place') return (state.set === 'bones') ? CAM_BODY : CAM_INSIDE;
    return CAM_INSIDE;
  }

  function frameFor(w, h) {
    var span = cam.y1 - cam.y0;
    var room = (state.view === 'place' && w > h * 1.15) ? 0.62 : 0.94;   // 넓은 화면의 제자리 찾기는 오른쪽에 그림 칸
    var s = Math.min(h * 0.96 / span, w * room / (cam.hw * 2));
    var cx = (room < 0.9) ? w * 0.36 : w / 2;
    return { s: s, cx: cx, cy: h / 2 - ((cam.y0 + cam.y1) / 2) * s, w: w, h: h };
  }

  function X(f, x) { return f.cx + x * f.s; }
  function Y(f, y) { return f.cy + y * f.s; }

  function linePts(c, f, pts) {
    c.beginPath();
    pts.forEach(function (q, i) {
      if (i) c.lineTo(X(f, q[0]), Y(f, q[1]));
      else c.moveTo(X(f, q[0]), Y(f, q[1]));
    });
  }

  // 관 하나 — 테두리 색으로 조금 굵게, 그 위에 속 색
  function tube(c, f, pts, width, fill, edge) {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    linePts(c, f, pts);
    c.strokeStyle = edge;
    c.lineWidth = width * f.s + Math.max(2, f.s * 0.004);
    c.stroke();
    c.strokeStyle = fill;
    c.lineWidth = width * f.s;
    c.stroke();
  }

  function hexRgb(h) {
    return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)];
  }

  function mix(a, b, t) {
    var A = hexRgb(a), B = hexRgb(b);
    t = Math.max(0, Math.min(1, t));
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }

  function emoji(c, ch, x, y, px) {
    c.save();
    c.font = Math.round(px) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#000';
    c.fillText(ch, x, y);
    c.restore();
  }

  /* =========================================================================
   * 그림
   * ========================================================================= */

  function drawBackground(c, w, h) {
    var bg = img(w > h ? 'bg-wide' : 'bg-tall');
    if (!bg) {
      c.fillStyle = '#e6f6ec';
      c.fillRect(0, 0, w, h);
      return;
    }
    var k = Math.max(w / bg.naturalWidth, h / bg.naturalHeight);
    var dw = bg.naturalWidth * k, dh = bg.naturalHeight * k;
    c.drawImage(bg, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  function drawBase(c, f) {
    var b = img('dani');
    if (!b) return;
    c.drawImage(b, X(f, -0.3), Y(f, 0), 0.6 * f.s, f.s);
  }

  // 그림 한 장 — o: { alpha, glow, sx, sy(부풀기), dx, dy(옮김, 몸 단위) }
  function drawSpot(c, f, im, sp, o) {
    o = o || {};
    var w = sp.w * f.s * (o.sx || 1), h = sp.h * f.s * (o.sy || 1);
    c.save();
    c.globalAlpha *= (o.alpha == null ? 1 : o.alpha);
    c.translate(X(f, sp.x + (o.dx || 0)), Y(f, sp.y + (o.dy || 0)));
    if (sp.rot) c.rotate(sp.rot);
    if (sp.flip) c.scale(-1, 1);
    if (o.glow) { c.shadowColor = '#ffd23f'; c.shadowBlur = Math.max(14, f.s * 0.03); }
    c.drawImage(im, -w / 2, -h / 2, w, h);
    c.restore();
  }

  function drawPart(c, f, p, o) {
    var im = img(p.id);
    if (!im) return;
    spots(p).forEach(function (sp) { drawSpot(c, f, im, sp, o); });
  }

  // 기관 모두 — look(id) 이 그 기관의 모양새를 돌려줍니다 (없으면 그대로)
  function drawOrgans(c, f, look) {
    ORGANS.forEach(function (p) { drawPart(c, f, p, look ? look(p.id) : null); });
  }

  function drawBones(c, f, look) {
    BONES.forEach(function (p) { drawPart(c, f, p, look ? look(p.id) : null); });
  }

  // 입 — 씹을 때만 그림 위에 벌린 입을 덧그립니다 (open 0~1)
  function drawMouth(c, f, open, glow) {
    var s = f.s, m = P(MOUTH[0], MOUTH[1]), x = X(f, m[0]), y = Y(f, m[1]);
    var rx = PX(46) * s, ry = PX(14 + 30 * open) * s;
    c.save();
    // 그림의 입을 살색으로 덮고
    c.fillStyle = '#fbd9c8';
    c.beginPath(); c.ellipse(x, y, PX(62) * s, PX(48) * s, 0, 0, Math.PI * 2); c.fill();
    if (glow) { c.shadowColor = '#ffd23f'; c.shadowBlur = 16; }
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = '#9c2f3a'; c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = '#6b3a32'; c.lineWidth = Math.max(1.5, PX(5) * s); c.stroke();
    c.save();
    c.clip();
    c.fillStyle = '#fff';
    c.fillRect(x - rx, y - ry, rx * 2, PX(9) * s);
    c.fillStyle = '#ef7d8a';
    c.beginPath(); c.ellipse(x, y + ry * 0.7, rx * 0.6, ry * 0.5, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    c.restore();
  }

  function drawVessels(c, f, a) {
    c.save();
    c.globalAlpha *= a;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    var w = Math.max(1.5, 0.006 * f.s);
    BRANCHES.forEach(function (b) {
      linePts(c, f, b.back.p);
      c.strokeStyle = b.lung ? RED : DARK; c.lineWidth = w; c.stroke();
      linePts(c, f, b.out.p);
      c.strokeStyle = b.lung ? DARK : RED; c.lineWidth = w; c.stroke();
    });
    c.restore();
  }

  // 이름표 — 부위에서 선을 그어 흰 상자에 이름. 몸 밖 왼쪽·오른쪽 가운데 가까운 쪽으로 냅니다
  var LABEL_AT = {
    mouth:   { a: [646, 538],  n: '입' },
    out:     { a: [600, 1420], n: '항문' },
    vessels: { a: [300, 930],  n: '핏줄' }
  };

  function labelAnchor(id) {
    var L = LABEL_AT[id];
    if (L) return { a: P(L.a[0], L.a[1]), n: L.n };
    var p = partOf(id);
    if (!p) return null;
    var sp = spots(p)[0];
    return { a: [sp.x, sp.y], n: p.name };
  }

  function drawLabel(c, f, id) {
    var L = labelAnchor(id);
    if (!L) return;
    var px = Math.max(14, Math.min(22, f.s * 0.024));
    c.save();
    c.font = '800 ' + px + 'px "Nanum Gothic", sans-serif';
    var tw = c.measureText(L.n).width + px * 1.2, th = px * 1.8;
    var side = (L.a[0] < -0.005) ? -1 : 1;
    if (id === 'brain' || id === 'skull' || id === 'spine' || id === 'lungs') side = -1;
    var ax = X(f, L.a[0]), ay = Y(f, L.a[1]);
    var tx = X(f, side * 0.17), ty = ay;
    tx = Math.max(tw / 2 + 6, Math.min(f.w - tw / 2 - 6, tx));
    ty = Math.max(th / 2 + 6, Math.min(f.h - th / 2 - 6, ty));
    c.strokeStyle = '#40323a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(tx, ty); c.stroke();
    c.fillStyle = '#40323a';
    c.beginPath(); c.arc(ax, ay, 4, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
    c.strokeStyle = '#ffb347'; c.lineWidth = 2.5;
    roundRect(c, tx - tw / 2, ty - th / 2, tw, th, th / 2);
    c.fill(); c.stroke();
    c.fillStyle = '#40323a';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(L.n, tx, ty + 1);
    c.restore();
  }

  // 누른 자리에 있는 부위 — 그림 칸 안 타원으로 보고, 겹치면 작은 것이 먼저 (작은 기관이 큰 기관에 묻히지 않게)
  function hitPart(list, f, x, y, only) {
    var best = null, bestArea = Infinity;
    list.forEach(function (p) {
      if (only && only.indexOf(p.id) < 0) return;
      spots(p).forEach(function (sp) {
        var dx = (x - X(f, sp.x)) / f.s, dy = (y - Y(f, sp.y)) / f.s;
        var cs = Math.cos(-sp.rot), sn = Math.sin(-sp.rot);
        var u = dx * cs - dy * sn, v = dx * sn + dy * cs;
        var rx = sp.w * 0.5, ry = sp.h * 0.5;
        var pad = Math.min(14, f.s * 0.008) / f.s;   // 손가락 여유 (작게 그릴 때는 줄임 — 옆 기관을 먹지 않게)
        if ((u * u) / Math.pow(rx + pad, 2) + (v * v) / Math.pow(ry + pad, 2) > 1) return;
        var area = sp.w * sp.h;
        if (area < bestArea) { bestArea = area; best = p; }
      });
    });
    return best;
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /* =========================================================================
   * 🍽️ 음식의 여행
   * ========================================================================= */

  var trip = {
    step: 0,
    phase: 'wait',        // wait(누르기 기다림) · doing(흘러가는 중) · done(다 함)
    taps: 0,
    f: 0, fGoal: 0, speed: 0.6,
    mush: 0,              // 위에서 죽이 된 정도 (0~1)
    dry: 0,               // 큰창자에서 물이 빠진 정도 (0~1)
    chew: 0,              // 입에서 씹은 정도 (0~1)
    jaw: 0,               // 입 벌림 (씹을 때 오르내림)
    squish: 0,
    fx: [],               // 영양분 반짝이 · 물방울
    fxClock: 0,
    gone: false
  };

  function foodNow() { return findById(FOODS, state.food) || FOODS[0]; }

  function startFood() {
    state.view = 'food';
    el.steps.hidden = false;
    el.story.hidden = false;
    el.ctrl.hidden = true;
    el.cards.hidden = true;
    el.nextBtn.hidden = false;    // 심장과 피에서 숨겼을 수 있습니다
    el.stage.classList.remove('small');
    buildSteps();
    updateScore();
    setTimeout(fit, 0);
    showStep(0);
  }

  function buildSteps() {
    el.steps.innerHTML = '';
    STEPS.forEach(function (s, i) {
      var b = document.createElement('button');
      b.className = 'step-chip';
      b.innerHTML = '<span class="sc-art">' + (i + 1) + '</span><span class="sc-name">' + s.name + '</span>';
      b.addEventListener('click', function () {
        if (!state.playing || state.view !== 'food') return;
        if (window.SFX) SFX.tap();
        showStep(i);
      });
      el.steps.appendChild(b);
    });
  }

  function showStep(i) {
    var st = STEPS[i];
    trip.step = i;
    trip.phase = 'wait';
    trip.taps = 0;
    trip.f = 0; trip.fGoal = 0;
    trip.fx = [];
    trip.gone = false;
    // 앞 걸음에서 일어난 일은 이미 된 것으로 (띠에서 건너뛰어도 모습이 맞게)
    trip.chew = (i > 0) ? 1 : 0;
    trip.mush = (i > 2) ? 1 : 0;
    trip.dry = (i > 4) ? 1 : 0;

    Array.prototype.forEach.call(el.steps.children, function (c, k) {
      c.classList.toggle('on', k === i);
      c.classList.toggle('done', k < i);
    });

    var food = foodNow();
    el.storyTitle.textContent = st.title;
    el.storyText.textContent = st.text;
    setButton();
    el.bar.style.width = Math.round((i / STEPS.length) * 100) + '%';
    setLabel(food.icon + ' ' + food.name + '의 여행 · ' + st.name + ' (' + (i + 1) + '/' + STEPS.length + ')');
    hideSay();
    state.prompt = st.title.replace(/^[^가-힣]+/, '') + '. ' + st.text;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    speak(state.prompt);
  }

  function setButton() {
    var st = STEPS[trip.step];
    var last = (trip.step === STEPS.length - 1);
    if (trip.phase === 'done') el.nextBtn.textContent = last ? '끝 🎉' : '다음 ▶';
    else if (st.taps) el.nextBtn.textContent = st.btn + (trip.taps ? ' (' + trip.taps + '/' + st.taps + ')' : '');
    else el.nextBtn.textContent = st.btn;
    el.nextBtn.disabled = (trip.phase === 'doing');
    el.nextBtn.style.opacity = (trip.phase === 'doing') ? 0.5 : '';
  }

  // 해 보기 — 단추를 누르거나 그림을 누르면
  function foodAction() {
    if (!state.playing || state.view !== 'food') return;
    var st = STEPS[trip.step];
    if (trip.phase === 'doing') return;
    if (trip.phase === 'done') {
      if (window.SFX) SFX.tap();
      if (trip.step >= STEPS.length - 1) return finishFood();
      return showStep(trip.step + 1);
    }

    if (st.taps) {
      trip.taps += 1;
      if (st.id === 'mouth') {
        if (window.SFX) SFX.pop();
        trip.jaw = 1;
        trip.chew = trip.taps / st.taps;
        if (trip.taps >= st.taps) return stepDone();
      } else {
        if (window.SFX) SFX.smash(trip.taps);
        trip.squish = 1;
        trip.mush = trip.taps / st.taps;
        trip.fGoal = Math.min(0.55, trip.taps * 0.2);
        trip.speed = 0.8;
        if (trip.taps >= st.taps) {
          trip.phase = 'doing';
          trip.fGoal = 1;
          trip.speed = 1 / 1.6;
          showSay(st.doing);
        }
      }
      setButton();
      return;
    }

    if (window.SFX) SFX.tap();
    trip.phase = 'doing';
    trip.fGoal = 1;
    trip.speed = 1 / st.dur;
    if (st.id === 'out' && window.SFX) SFX.thud();
    showSay(st.doing);
    setButton();
  }

  function stepDone() {
    var st = STEPS[trip.step];
    var food = foodNow();
    trip.phase = 'done';
    if (window.SFX) SFX.correct();
    var line = st.done;
    if (st.id === 'mouth') line += food.chew;
    if (st.id === 'small') line = food.nutri;
    el.storyText.textContent = line;
    el.bar.style.width = Math.round(((trip.step + 1) / STEPS.length) * 100) + '%';
    var chip = el.steps.children[trip.step];
    if (chip) chip.classList.add('done');
    setButton();
    hideSay();
    state.prompt = line;
    speak(line);
  }

  function finishFood() {
    var food = foodNow();
    state.playing = false;
    markAte(food.id);
    updateScore();
    if (window.SFX) SFX.finish();
    if (window.TTS) TTS.cancel();
    el.endTitle.textContent = food.name + '의 여행 끝!';
    el.endStars.textContent = '';
    var line = '입 → 식도 → 위 → 작은창자 → 큰창자 → 똥. 다른 음식도 먹어 볼까요?';
    el.endText.textContent = line + ' (🍽️ ' + state.ate.length + '/' + FOODS.length + ')';
    el.endOverlay.hidden = false;
    speak('입, 식도, 위, 작은창자, 큰창자를 지나 똥이 됐어요. 다른 음식도 먹어 볼까요?');
  }

  function tripTick(dt) {
    var st = STEPS[trip.step];
    trip.jaw = Math.max(0, trip.jaw - dt * 3.5);
    trip.squish = Math.max(0, trip.squish - dt * 2.2);
    if (trip.f < trip.fGoal) trip.f = Math.min(trip.fGoal, trip.f + trip.speed * dt);
    if (st.id === 'large' && trip.phase === 'doing') trip.dry = trip.f;

    // 반짝이 · 물방울
    if (trip.phase === 'doing' && (st.id === 'small' || st.id === 'large')) {
      trip.fxClock += dt;
      while (trip.fxClock > 0.11) {
        trip.fxClock -= 0.11;
        var p = atF(route()[st.seg], trip.f);
        var ang = Math.random() * Math.PI * 2;
        trip.fx.push({ x: p[0], y: p[1], vx: Math.cos(ang) * 0.03, vy: Math.sin(ang) * 0.03 - 0.01,
                       life: 0, max: 1.1, kind: (st.id === 'small') ? 'nut' : 'water' });
      }
    }
    trip.fx = trip.fx.filter(function (q) {
      q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;
      return q.life < q.max;
    });

    if (trip.phase === 'doing' && trip.f >= 1) {
      if (st.id === 'out') trip.gone = true;
      stepDone();
    }
  }

  function drawTrip(c, f) {
    var st = STEPS[trip.step];
    var food = foodNow();
    var s = f.s;

    var R = route();
    var GUT = ['eso', 'stomach', 'small', 'large'];
    var focus = (st.focus === 'out') ? 'large' : st.focus;
    drawOrgans(c, f, function (id) {
      var sq = (id === 'stomach') ? 1 + 0.08 * trip.squish : 1;
      if (id === focus) return { glow: true, sx: sq, sy: sq };
      if (id === 'brain') return { alpha: 0 };
      return { alpha: GUT.indexOf(id) >= 0 ? 0.7 : 0.3 };
    });

    // 식도가 조이는 자리 — 덩어리 바로 뒤가 꾹
    if (st.id === 'eso' && trip.phase === 'doing') {
      var f0 = Math.max(0, trip.f - 0.14), f1 = Math.max(0, trip.f - 0.05);
      if (f1 > f0) tube(c, f, subPts(R.eso, f0, f1), PX(14), '#c7605a', '#a8463f');
    }

    if (st.id === 'mouth') drawMouth(c, f, 0.35 + 0.65 * trip.jaw, true);

    // 덩어리
    var pos = atF(R[st.seg], trip.f);
    var bx = X(f, pos[0]), by = Y(f, pos[1]);
    if (st.id === 'mouth') {
      // 씹을수록 그림이 작아지고 부스러기가 늘어납니다
      // 음식 그림(art) — 씹을수록 작아집니다
      var fim = imgSrc(food.art), fsz = 0.05 * s * (1 - 0.65 * trip.chew);
      if (trip.chew < 1 && fim) c.drawImage(fim, bx - fsz / 2, by + 0.004 * s - fsz / 2, fsz, fsz);
      var n = Math.round(trip.chew * 9);
      c.fillStyle = food.c;
      c.strokeStyle = 'rgba(80,60,40,0.35)';
      for (var i = 0; i < n; i++) {
        var a = i * 2.4 + 0.5, rr = (0.006 + (i % 3) * 0.004) * s;
        c.beginPath();
        c.arc(bx + Math.cos(a) * rr, by + Math.sin(a) * rr * 0.6, Math.max(2, 0.003 * s), 0, Math.PI * 2);
        c.fill(); c.stroke();
      }
      if (trip.chew > 0) {
        c.fillStyle = 'rgba(120,190,255,0.7)';
        for (var k = 0; k < 3; k++) {
          c.beginPath();
          c.arc(bx + (k - 1) * 0.01 * s, by + 0.014 * s + Math.sin(clock * 4 + k) * 0.002 * s, Math.max(1.5, 0.002 * s), 0, Math.PI * 2);
          c.fill();
        }
      }
    } else if (st.id === 'out' || (st.id === 'large' && trip.phase === 'done')) {
      if (!(st.id === 'out' && trip.gone)) emoji(c, '💩', bx, by, 0.035 * s);
    } else {
      var col = mix(food.c, '#d9b46a', trip.mush * 0.6);
      col = trip.dry > 0 ? mixRgb(col, '#8a5a2b', trip.dry) : col;
      var rad = (st.id === 'small' ? 0.0045 : st.id === 'large' ? 0.0068 - 0.001 * trip.dry : 0.0075) * s;
      if (st.id === 'stomach') rad *= (1 + 0.15 * trip.squish);
      c.beginPath();
      c.ellipse(bx, by, rad * (st.id === 'eso' ? 0.8 : 1), rad * (st.id === 'eso' ? 1.25 : 1), 0, 0, Math.PI * 2);
      c.fillStyle = col; c.fill();
      c.strokeStyle = 'rgba(80,50,30,0.45)'; c.lineWidth = Math.max(1, 0.002 * s); c.stroke();
      if (st.id === 'stomach' && trip.taps > 0 && trip.phase !== 'done') {
        // 위액 거품
        c.fillStyle = 'rgba(190,230,120,0.75)';
        for (var b = 0; b < 4; b++) {
          var ba = clock * 2 + b * 1.6;
          c.beginPath();
          c.arc(bx + Math.cos(ba) * rad * 1.6, by + Math.sin(ba) * rad * 1.2, Math.max(1.5, 0.004 * s), 0, Math.PI * 2);
          c.fill();
        }
      }
    }

    trip.fx.forEach(function (q) {
      var k = 1 - q.life / q.max;
      c.globalAlpha = k;
      if (q.kind === 'nut') {
        c.fillStyle = '#ffcf33';
        c.shadowColor = '#ffe680'; c.shadowBlur = 8;
        c.beginPath(); c.arc(X(f, q.x), Y(f, q.y), Math.max(2, 0.0035 * s), 0, Math.PI * 2); c.fill();
        c.shadowBlur = 0;
      } else {
        c.fillStyle = '#5fb4ff';
        var x = X(f, q.x), y = Y(f, q.y), r = Math.max(2, 0.0035 * s);
        c.beginPath();
        c.moveTo(x, y - r * 1.8);
        c.quadraticCurveTo(x + r * 1.2, y, x, y + r);
        c.quadraticCurveTo(x - r * 1.2, y, x, y - r * 1.8);
        c.fill();
      }
      c.globalAlpha = 1;
    });

    drawLabel(c, f, st.focus);
  }

  function mixRgb(rgb, hex, t) {
    var m = /rgb\((\d+),(\d+),(\d+)\)/.exec(rgb);
    if (!m) return mix(rgb, hex, t);
    var B = hexRgb(hex);
    t = Math.max(0, Math.min(1, t));
    return 'rgb(' + Math.round(+m[1] + (B[0] - m[1]) * t) + ',' + Math.round(+m[2] + (B[1] - m[2]) * t) + ',' +
           Math.round(+m[3] + (B[2] - m[3]) * t) + ')';
  }

  /* =========================================================================
   * ❤️ 심장과 피
   * ========================================================================= */

  var blood = {
    mode: 'rest',
    lastBeat: -10,
    nextBeat: 0,
    breath: 0,
    taps: [],
    dots: [],
    tried: [],
    warned: false
  };

  var LUNGS = BRANCHES.filter(function (b) { return b.lung; });
  var BODY = BRANCHES.filter(function (b) { return !b.lung; });

  // 피 알갱이 — 허파 한 바퀴, 온몸 한 바퀴를 번갈아 돕니다
  function makeDots() {
    blood.dots = [];
    for (var i = 0; i < 70; i++) {
      var lung = (i % 2 === 0);
      var br = lung ? LUNGS[i % LUNGS.length] : BODY[Math.floor(Math.random() * BODY.length)];
      var leg = (Math.random() < 0.5) ? 'out' : 'back';
      blood.dots.push({ br: br, leg: leg, s: Math.random() * br[leg].len });
    }
  }

  function dotColor(d) {
    // 허파로 가는 피와 온몸에서 돌아오는 피는 어둡고, 그 반대는 밝습니다
    var dark = d.br.lung ? (d.leg === 'out') : (d.leg === 'back');
    return dark ? DARK : RED;
  }

  function startHeart() {
    state.view = 'heart';
    el.steps.hidden = true;
    el.story.hidden = false;
    el.ctrl.hidden = false;
    el.cards.hidden = true;
    el.stage.classList.remove('small');
    blood.tried = [];
    if (!blood.dots.length) makeDots();
    buildModes();
    setTimeout(fit, 0);
    setMode('rest');
  }

  function buildModes() {
    el.ctrl.innerHTML = '';
    MODES.forEach(function (m) {
      var b = document.createElement('button');
      b.className = 'chip';
      b.textContent = m.name;
      b.setAttribute('data-mode', m.id);
      b.addEventListener('click', function () {
        if (window.SFX) SFX.tap();
        setMode(m.id);
      });
      el.ctrl.appendChild(b);
    });
  }

  function setMode(id) {
    var m = findById(MODES, id);
    blood.mode = id;
    blood.warned = false;
    blood.taps = [];
    if (blood.tried.indexOf(id) < 0) blood.tried.push(id);
    el.bar.style.width = Math.round((blood.tried.length / MODES.length) * 100) + '%';
    Array.prototype.forEach.call(el.ctrl.children, function (b) {
      b.classList.toggle('on', b.getAttribute('data-mode') === id);
    });
    el.storyTitle.textContent = m.title;
    el.storyText.textContent = m.text;
    // '내가 심장' 에서만 이야기 판의 단추가 '꾹!' 이 됩니다
    el.nextBtn.hidden = (id !== 'pump');
    el.nextBtn.disabled = false;
    el.nextBtn.style.opacity = '';
    el.nextBtn.textContent = '💗 꾹!';
    if (id === 'pump') blood.lastBeat = clock - 10;
    else blood.nextBeat = clock + 0.2;
    setLabel('❤️ 심장과 피 · ' + m.name);
    updateHeartSay();
    updateScore();
    state.prompt = m.title.replace(/^[^가-힣]+/, '') + '. ' + m.text;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    speak(state.prompt);
  }

  function pumpBeat() {
    if (!state.playing || state.view !== 'heart' || blood.mode !== 'pump') return;
    blood.lastBeat = clock;
    blood.taps.push(clock);
    if (blood.taps.length > 5) blood.taps.shift();
    if (window.SFX) SFX.thud();
    blood.warned = false;
    updateHeartSay();
    updateScore();
  }

  function pumpBpm() {
    var t = blood.taps;
    if (t.length < 2 || clock - t[t.length - 1] > 2.5) return 0;
    return Math.round(60 / ((t[t.length - 1] - t[0]) / (t.length - 1)));
  }

  function updateHeartSay() {
    var m = findById(MODES, blood.mode);
    if (blood.mode === 'pump') {
      var bpm = pumpBpm();
      if (clock - blood.lastBeat > 2.5) showSay(blood.taps.length ? '피가 멈췄어요! 심장을 꾹 눌러요' : '심장을 꾹 눌러 보세요', true);
      else showSay(bpm ? ('💗 지금 빠르기: 1분에 ' + bpm + '번') : '💗 쿵! 한 번 더!');
      return;
    }
    showSay('❤️ 1분에 ' + m.bpm + '번쯤 · 🌬️ 숨 ' + m.br + '번쯤');
  }

  var heartSayClock = 0;

  function bloodTick(dt) {
    var m = findById(MODES, blood.mode);
    if (blood.mode !== 'pump' && clock >= blood.nextBeat) {
      blood.lastBeat = clock;
      blood.nextBeat = clock + 60 / m.bpm;
    }
    var since = clock - blood.lastBeat;
    var pulse = Math.exp(-since * 6);
    var flow = (blood.mode === 'pump')
      ? (1.5 * pulse + 0.4 * Math.exp(-since * 1.2))
      : (0.35 + 1.1 * pulse) * (0.6 + 0.4 * m.bpm / 95);
    var v = 0.16 * flow;

    blood.breath += dt * (m.br / 60) * Math.PI * 2;

    blood.dots.forEach(function (d) {
      d.s += v * dt;
      var path = d.br[d.leg];
      if (d.s < path.len) return;
      d.s -= path.len;
      if (d.leg === 'out') { d.leg = 'back'; return; }
      // 심장으로 돌아왔으면 다음 바퀴 — 허파였으면 온몸으로, 온몸이었으면 허파로
      d.br = d.br.lung ? BODY[Math.floor(Math.random() * BODY.length)] : LUNGS[Math.floor(Math.random() * LUNGS.length)];
      d.leg = 'out';
      d.s = Math.min(d.s, d.br.out.len * 0.5);
    });

    // '내가 심장' 의 말풍선은 손을 떼면 바뀌어야 해서 가끔 다시 씁니다
    heartSayClock += dt;
    if (blood.mode === 'pump' && heartSayClock > 0.4) {
      heartSayClock = 0;
      var stopped = clock - blood.lastBeat > 2.5;
      if (stopped && !blood.warned && blood.taps.length) {
        blood.warned = true;
        if (window.SFX) SFX.wrong();
      }
      updateHeartSay();
    }
    return pulse;
  }

  function drawBlood(c, f, pulse) {
    var s = f.s;
    var breath = (1 - Math.cos(blood.breath)) / 2;
    drawOrgans(c, f, function (id) {
      if (id === 'lungs') return { sx: 1 + 0.06 * breath, sy: 1 + 0.05 * breath };
      if (id === 'heart') return { alpha: 0 };     // 심장은 피 알갱이 위에 따로
      return { alpha: 0.22 };
    });
    drawVessels(c, f, 0.55);
    var r = Math.max(2, 0.0062 * s);
    blood.dots.forEach(function (d) {
      var p = at(d.br[d.leg], d.s);
      c.fillStyle = dotColor(d);
      c.beginPath(); c.arc(X(f, p[0]), Y(f, p[1]), r, 0, Math.PI * 2); c.fill();
    });
    var sq = 1 - 0.12 * pulse;
    drawPart(c, f, findById(ORGANS, 'heart'), { sx: sq, sy: sq, glow: blood.mode === 'pump' && clock - blood.lastBeat > 2.5 });
    drawLabel(c, f, 'heart');
    drawLabel(c, f, 'lungs');
    drawLegend(c, f);
  }

  // 피 색 알림 — 아래 왼쪽 구석
  function drawLegend(c, f) {
    var px = Math.max(12, Math.min(16, f.s * 0.024));
    c.save();
    c.font = '700 ' + px + 'px "Nanum Gothic", sans-serif';
    var lines = [[RED, '산소가 많은 피'], [DARK, '산소를 나눠 준 피']];
    var w = 0;
    lines.forEach(function (L) { w = Math.max(w, c.measureText(L[1]).width); });
    var bw = w + px * 2.6, bh = px * 3.6, x = 10, y = f.h - bh - 10;
    c.fillStyle = 'rgba(255,255,255,0.85)';
    roundRect(c, x, y, bw, bh, 12);
    c.fill();
    c.textBaseline = 'middle';
    lines.forEach(function (L, i) {
      var ly = y + px * (1.1 + i * 1.5);
      c.fillStyle = L[0];
      c.beginPath(); c.arc(x + px * 0.9, ly, px * 0.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#40323a';
      c.fillText(L[1], x + px * 1.7, ly);
    });
    c.restore();
  }

  /* =========================================================================
   * ❓ 퀴즈
   * ========================================================================= */

  function askQuiz(q) {
    state.view = 'quiz';
    state.reveal = null;
    el.steps.hidden = true;
    el.story.hidden = true;
    el.ctrl.hidden = true;
    el.cards.hidden = false;
    el.stage.classList.add('small');
    el.cards.className = 'cards sci-cards ans-cards';
    el.cards.innerHTML = '';
    hideSay();

    state.quizBones = isBone(q.o);
    var options = q.choices.map(function (c, i) { return { text: c, right: (i === 0) }; });
    UI.shuffle(options);

    options.forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'choice';
      b.innerHTML = '<div class="text">' + o.text + '</div>';
      b.addEventListener('click', function () {
        if (state.locked || b.classList.contains('dim')) return;
        if (!o.right) return quizMissed(b);
        quizCorrect(b, q);
      });
      el.cards.appendChild(b);
    });

    setLabel(q.q + ' (' + (state.round + 1) + '/' + state.deck.length + ')');
    setTimeout(fit, 0);
    beginQuestion(q.q);
  }

  function quizCorrect(card, q) {
    state.locked = true;
    state.reveal = q.o;
    if (window.SFX) SFX.correct();
    card.classList.add('correct');
    UI.addMark(card, '⭕');
    UI.confettiAt(card);
    if (state.firstTry) { state.stars += 1; updateScore(); }
    state.round += 1;
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    setLabel(q.why);
    state.prompt = q.why;
    el.speakBtn.hidden = true;
    speak(q.why, function () { setTimeout(nextRound, 500); });
  }

  function quizMissed(card) {
    state.firstTry = false;
    if (window.SFX) SFX.wrong();
    card.classList.add('wrong');
    setTimeout(function () {
      card.classList.remove('wrong');
      card.classList.add('dim');
      UI.addMark(card, '❌');
    }, 400);
    speak('아니에요. 다시 골라 봐요.', function () {
      setTimeout(function () { speak(state.prompt); }, 150);
    });
  }

  function drawQuiz(c, f) {
    var o = state.reveal;
    var breath = (1 - Math.cos(clock * 2.4)) / 2;
    var beat = 1 - 0.1 * Math.exp(-((clock % 0.63) * 6));
    if (state.quizBones) {
      drawBones(c, f, function (id) {
        return { glow: id === o, alpha: (!o || id === o) ? (id === 'skull' ? 0.85 : 1) : 0.45 };
      });
    } else {
      var gut = (o === 'out') ? 'large' : o;
      drawOrgans(c, f, function (id) {
        var k = (id === 'lungs') ? { sx: 1 + 0.05 * breath, sy: 1 + 0.04 * breath } : (id === 'heart') ? { sx: beat, sy: beat } : {};
        k.glow = (id === gut);
        k.alpha = (!gut || gut === 'vessels' || gut === 'mouth' || id === gut) ? 1 : 0.45;
        return k;
      });
      if (o === 'vessels') drawVessels(c, f, 0.9);
      if (o === 'mouth') drawMouth(c, f, 0.6, true);
    }
    if (o) drawLabel(c, f, o);
  }

  /* =========================================================================
   * 👀 몸 속 구경 · 🧩 제자리 찾기 — 기관/뼈 (아래 단추 줄로 바꿈)
   * ========================================================================= */

  function setList() { return (state.set === 'bones') ? BONES : ORGANS; }

  // 받침이 있으면 a(을·이), 없으면 b(를·가)
  function josa(word, a, b) {
    var code = word.charCodeAt(word.length - 1) - 0xac00;
    return word + ((code >= 0 && code % 28) ? a : b);
  }

  function buildSetCtrl(onChange) {
    el.ctrl.innerHTML = '';
    [['organs', '기관'], ['bones', '뼈']].forEach(function (k) {
      var b = document.createElement('button');
      b.className = 'chip' + (state.set === k[0] ? ' on' : '');
      b.textContent = k[1];
      b.addEventListener('click', function () {
        if (state.set === k[0]) return;
        if (window.SFX) SFX.tap();
        state.set = k[0];
        UI.saveValue(SET_KEY, k[0]);
        Array.prototype.forEach.call(el.ctrl.children, function (x) { x.classList.toggle('on', x === b); });
        onChange();
      });
      el.ctrl.appendChild(b);
    });
  }

  // 구경·제자리 찾기는 아래 이야기 판 대신 위 안내 줄에 적습니다 — 그림 칸을 크게 쓰려고
  function sayPart(p) {
    setLabel(p.name + ' — ' + p.text);
    state.prompt = p.name + '. ' + p.text;
  }

  /* ---------- 👀 몸 속 구경 ---------- */

  var look = { seen: { organs: [], bones: [] }, sel: null, selAt: 0 };

  function startLook() {
    state.view = 'look';
    el.steps.hidden = true;
    el.story.hidden = true;
    el.cards.hidden = true;
    el.ctrl.hidden = false;
    el.stage.classList.remove('small');
    look.seen = { organs: [], bones: [] };
    buildSetCtrl(resetLook);
    resetLook();
    setTimeout(fit, 0);
  }

  function resetLook() {
    look.sel = null;
    el.story.hidden = true;
    if (window.TTS) TTS.cancel();
    setLabel(findById(ACTS, 'look').desc);
    state.prompt = findById(ACTS, 'look').desc;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    lookProgress();
  }

  function lookProgress() {
    el.bar.style.width = Math.round((look.seen[state.set].length / setList().length) * 100) + '%';
    updateScore();
  }

  function lookTap(x, y) {
    var p = hitPart(setList(), frameFor(W, H), x, y);
    if (!p) return;
    if (window.SFX) SFX.pop();
    look.sel = p.id;
    look.selAt = clock;
    var seen = look.seen[state.set];
    var fresh = seen.indexOf(p.id) < 0;
    if (fresh) seen.push(p.id);
    sayPart(p);
    speak(state.prompt);
    lookProgress();
    if (fresh && seen.length === setList().length && window.SFX) setTimeout(function () { SFX.finish(); }, 300);
  }

  function lookTick() {}

  function drawLook(c, f) {
    var sel = look.sel, t = clock - look.selAt;
    var breath = (1 - Math.cos(t * 2.2)) / 2;               // 허파: 고르면 숨을 쉽니다
    var beat = 1 - 0.12 * Math.exp(-((t % 0.65) * 7));      // 심장: 고르면 쿵쿵
    var style = function (id) {
      var k = { alpha: (!sel || id === sel) ? 1 : 0.4, glow: id === sel };
      if (id === 'skull') k.alpha *= 0.88;
      if (id === sel && id === 'lungs') { k.sx = 1 + 0.09 * breath; k.sy = 1 + 0.07 * breath; }
      if (id === sel && id === 'heart') { k.sx = beat; k.sy = beat; }
      return k;
    };
    if (state.set === 'bones') drawBones(c, f, style);
    else drawOrgans(c, f, style);
    if (sel) drawLabel(c, f, sel);
  }

  /* ---------- 🧩 제자리 찾기 ---------- */

  var place = { queue: [], cur: null, done: [], misses: 0, drag: null, hint: false, wait: false, flash: null, flashAt: 0, total: 0 };

  function startPlace() {
    state.view = 'place';
    el.steps.hidden = true;
    el.story.hidden = true;
    el.cards.hidden = true;
    el.ctrl.hidden = false;
    el.stage.classList.remove('small');
    buildSetCtrl(resetPlace);
    resetPlace();
    setTimeout(fit, 0);
  }

  function resetPlace() {
    if (window.TTS) TTS.cancel();
    place.queue = UI.shuffle(setList().map(function (p) { return p.id; }));
    place.total = place.queue.length;
    place.done = [];
    place.flash = null;
    place.drag = null;
    state.stars = 0;
    el.story.hidden = true;
    nextPiece();
  }

  function nextPiece() {
    if (state.view !== 'place') return;
    place.wait = false;
    place.drag = null;
    if (!place.queue.length) return finishPlace();
    place.cur = partOf(place.queue.shift());
    place.misses = 0;
    place.hint = false;
    var n = place.done.length + 1;
    var line = josa(place.cur.name, '을', '를') + ' 몸 속 제자리에 넣어요';
    setLabel(line + ' (' + n + '/' + place.total + ')');
    el.bar.style.width = Math.round((place.done.length / place.total) * 100) + '%';
    updateScore();
    state.prompt = line;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    speak(line);
  }

  // 기다리는 조각이 놓이는 칸 — 넓은 화면은 몸 오른쪽, 좁은 화면은 오른쪽 위 구석
  function trayBox(f) {
    if (f.w > f.h * 1.15) {
      var bw = Math.min(f.w * 0.26, 240);
      return { x: f.w * 0.83, y: f.h * 0.45, w: bw, h: bw };
    }
    var s = Math.min(f.w * 0.3, 130);
    return { x: f.w - s / 2 - 10, y: s / 2 + 10, w: s, h: s };
  }

  function inTray(f, x, y) {
    var t = trayBox(f);
    return Math.abs(x - t.x) <= t.w / 2 + 10 && Math.abs(y - t.y) <= t.h / 2 + 10;
  }

  function placeDown(x, y, e) {
    if (!state.playing || !place.cur || place.wait) return;
    var f = frameFor(W, H);
    if (inTray(f, x, y)) {
      place.drag = { x: x, y: y };
      if (window.SFX) SFX.tap();
      if (e && el.canvas.setPointerCapture) { try { el.canvas.setPointerCapture(e.pointerId); } catch (err) {} }
      e.preventDefault();
      return;
    }
    // 손이 서툴러도 되게 — 몸 위를 톡 누르면 그 자리에 넣어 봅니다
    dropAt(x, y);
  }

  function dragLift(f) { return Math.min(40, f.s * 0.03); }   // 손가락에 가리지 않게 조금 위에

  window.addEventListener('pointermove', function (e) {
    if (!place.drag) return;
    var r = el.canvas.getBoundingClientRect();
    place.drag.x = e.clientX - r.left;
    place.drag.y = e.clientY - r.top;
  });

  function endDrag(e) {
    if (!place.drag) return;
    var f = frameFor(W, H);
    var d = place.drag;
    place.drag = null;
    if (inTray(f, d.x, d.y)) return;          // 칸 안에서 놓으면 그대로
    dropAt(d.x, d.y - dragLift(f));
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', function () { place.drag = null; });

  function dropAt(x, y) {
    var f = frameFor(W, H), p = place.cur;
    var ok = !!hitPart([p], f, x, y);
    if (!ok) {
      var tol = Math.max(44, f.s * 0.035);
      spots(p).forEach(function (sp) {
        if (Math.hypot(x - X(f, sp.x), y - Y(f, sp.y)) < tol) ok = true;
      });
    }
    if (ok) return placeRight(p);
    place.misses += 1;
    if (place.misses >= 2) place.hint = true;
    if (window.SFX) SFX.wrong();
    speak('아니에요. 다시 넣어 봐요.');
  }

  function placeRight(p) {
    place.wait = true;
    place.done.push(p.id);
    if (place.misses === 0) state.stars += 1;
    place.flash = p.id;
    place.flashAt = clock;
    if (window.SFX) SFX.correct();
    updateScore();
    el.bar.style.width = Math.round((place.done.length / place.total) * 100) + '%';
    sayPart(p);
    speak(state.prompt, function () { setTimeout(nextPiece, 400); });
  }

  function finishPlace() {
    state.playing = false;
    state.locked = true;
    var total = place.total;
    var key = BEST_KEY + (state.set === 'bones' ? '.bones' : '.place');
    UI.saveBest(key, state.stars, total);
    UI.scienceStars(el.endStars, state.stars, total);
    el.endTitle.textContent = (state.stars === total) ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '잘했어요!';
    el.endText.textContent = total + '개 중에 ' + state.stars + '개를 한 번에 넣었어요!';
    el.bar.style.width = '100%';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  function drawPlace(c, f) {
    var list = setList();
    var style = function (id) {
      if (place.done.indexOf(id) < 0) return { alpha: 0 };
      var k = { alpha: id === 'skull' ? 0.88 : 1 };
      if (id === place.flash && clock - place.flashAt < 2.5) k.glow = true;
      return k;
    };
    if (state.set === 'bones') drawBones(c, f, style);
    else drawOrgans(c, f, style);

    var p = place.cur;
    if (!p || !state.playing) return;
    var im = img(p.id);

    // 두 번 틀리면 제자리를 흐리게 반짝여 알려 줍니다
    if (place.hint && im && !place.wait) {
      var a = 0.25 + 0.2 * Math.sin(clock * 5);
      drawPart(c, f, p, { alpha: a, glow: true });
    }
    if (place.wait) return;

    var t = trayBox(f);
    if (!place.drag) {
      c.save();
      c.shadowColor = 'rgba(40,30,40,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 3;
      c.fillStyle = 'rgba(255,255,255,0.94)';
      roundRect(c, t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, 18);
      c.fill();
      c.restore();
      c.save();
      c.strokeStyle = '#ffb347'; c.lineWidth = 3;
      roundRect(c, t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, 18);
      c.stroke();
      c.restore();
    }
    if (!im) return;
    var sp = spots(p)[0];
    if (place.drag) {
      // 끌 때는 몸에 들어갈 크기 그대로 (너무 작으면 조금 키움)
      var k = Math.max(1, 46 / (Math.max(sp.w, sp.h) * f.s));
      var dx = (place.drag.x - f.cx) / f.s - sp.x, dy = (place.drag.y - dragLift(f) - f.cy) / f.s - sp.y;
      drawSpot(c, f, im, sp, { dx: dx, dy: dy, sx: k, sy: k });
      if (p.pair) {
        // 짝(팔·다리)은 한 쪽만 들고 다닙니다
      }
    } else {
      var fitK = Math.min(t.w * 0.78 / im.naturalWidth, t.h * 0.78 / im.naturalHeight);
      var w = im.naturalWidth * fitK, h = im.naturalHeight * fitK;
      var bob = Math.sin(clock * 2.5) * 3;
      c.drawImage(im, t.x - w / 2, t.y - h / 2 + bob, w, h);
    }
  }

  /* ---------- 놀이 진행 ---------- */

  function startGame() {
    state.playing = true;
    state.round = 0;
    state.stars = 0;
    state.locked = false;
    state.prompt = '';
    state.reveal = null;
    el.bar.style.width = '0%';
    el.speakBtn.hidden = true;
    el.cards.innerHTML = '';
    if (window.TTS) TTS.cancel();

    if (state.act === 'food') return startFood();
    if (state.act === 'heart') return startHeart();
    if (state.act === 'look') return startLook();
    if (state.act === 'place') return startPlace();

    state.deck = UI.shuffle(QUIZ.slice()).slice(0, QUIZ_ROUNDS);
    updateScore();
    nextRound();
  }

  function nextRound() {
    if (state.round >= state.deck.length) return finish();
    state.firstTry = true;
    state.locked = false;
    el.bar.style.width = Math.round((state.round / state.deck.length) * 100) + '%';
    askQuiz(state.deck[state.round]);
  }

  function finish() {
    state.locked = true;
    state.playing = false;
    el.bar.style.width = '100%';
    var total = state.deck.length;
    UI.saveBest(BEST_KEY + '.quiz', state.stars, total);
    UI.saveBest(BEST_KEY, state.stars, total);
    UI.scienceStars(el.endStars, state.stars, total);
    el.endTitle.textContent = (state.stars === total)
      ? PRAISE[Math.floor(Math.random() * PRAISE.length)]
      : '잘했어요!';
    el.endText.textContent = total + '개 중에 ' + state.stars + '개를 한 번에 맞혔어요!';
    el.endOverlay.hidden = false;
    if (window.SFX) SFX.finish();
  }

  function beginQuestion(spoken) {
    state.prompt = spoken;
    el.speakBtn.hidden = !(window.TTS && TTS.supported);
    setTimeout(function () { speak(state.prompt); }, 300);
  }

  function setLabel(text) { el.label.textContent = text; }

  function showSay(text, warn) {
    el.say.textContent = text;
    el.say.classList.toggle('warn', !!warn);
    el.say.hidden = false;
  }

  function hideSay() { el.say.hidden = true; }

  function updateScore() {
    if (state.act === 'food') el.score.textContent = '🍽️ ' + state.ate.length + '/' + FOODS.length;
    else if (state.act === 'heart') {
      var m = findById(MODES, blood.mode);
      var bpm = (blood.mode === 'pump') ? pumpBpm() : m.bpm;
      el.score.textContent = '❤️ ' + (bpm || '—');
    } else if (state.act === 'look') {
      el.score.textContent = '👀 ' + look.seen[state.set].length + '/' + setList().length;
    } else el.score.textContent = '⭐ ' + state.stars;
  }

  /* ---------- 그리기 고리 ---------- */

  var clock = 0, last = 0;

  function frame(now) {
    requestAnimationFrame(frame);   // 맨 앞에서 예약 — 한 장 그리다 탈이 나도 멈추지 않게
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    clock += dt;

    var g = camGoal();
    var k = Math.min(1, dt * 3);
    cam.y0 += (g.y0 - cam.y0) * k;
    cam.y1 += (g.y1 - cam.y1) * k;
    cam.hw += (g.hw - cam.hw) * k;
    if (state.view === 'look') lookTick(dt);

    var pulse = 0;
    if (state.view === 'food') tripTick(dt);
    if (state.view === 'heart') pulse = bloodTick(dt);

    if (!W) return;
    var f = frameFor(W, H);
    drawBackground(ctx, W, H);
    drawBase(ctx, f);
    if (state.view === 'food') drawTrip(ctx, f);
    else if (state.view === 'heart') drawBlood(ctx, f, pulse);
    else if (state.view === 'look') drawLook(ctx, f);
    else if (state.view === 'place') drawPlace(ctx, f);
    else drawQuiz(ctx, f);
  }

  /* ---------- 누르기 ---------- */

  el.nextBtn.addEventListener('click', function () {
    if (state.view === 'food') foodAction();
    else if (state.view === 'heart') pumpBeat();
  });

  el.stage.addEventListener('pointerdown', function (e) {
    if (!state.playing) return;
    if (state.view === 'look' || state.view === 'place') {
      var r = el.canvas.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      if (state.view === 'look') lookTap(x, y);
      else placeDown(x, y, e);
      return;
    }
    if (state.view === 'food') {
      if (trip.phase !== 'done') foodAction();
    } else if (state.view === 'heart' && blood.mode === 'pump') {
      e.preventDefault();
      pumpBeat();
    }
  });

  /* ---------- 시작 화면 ---------- */

  if (!window.TTS || !TTS.supported) el.voiceBtn.hidden = true;

  function buildModeRow() {
    el.modeRow.innerHTML = '';
    ACTS.forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + ((a.id === state.act) ? ' on' : '');
      b.innerHTML = '<img class="mode-art" src="' + a.art + '" alt="">' +
                    '<span class="mn">' + a.name + '</span>' +
                    '<span class="mb">' + bestText(a.id) + '</span>';
      b.addEventListener('click', function () {
        state.act = a.id;
        UI.saveValue(ACT_KEY, a.id);
        Array.prototype.forEach.call(el.modeRow.children, function (x) { x.classList.toggle('on', x === b); });
        showAct();
      });
      el.modeRow.appendChild(b);
    });
    showAct();
  }

  function buildKindRow() {
    el.kindRow.innerHTML = '';
    FOODS.forEach(function (fd) {
      var b = document.createElement('button');
      b.className = 'mode-btn' + ((fd.id === state.food) ? ' on' : '');
      b.innerHTML = '<img class="mode-art" src="' + fd.art + '" alt="">' +
                    '<span class="mn">' + fd.name + '</span>' +
                    '<span class="mb">' + (state.ate.indexOf(fd.id) >= 0 ? '✓' : '') + '</span>';
      b.addEventListener('click', function () {
        state.food = fd.id;
        UI.saveValue(FOOD_KEY, fd.id);
        Array.prototype.forEach.call(el.kindRow.children, function (x) { x.classList.toggle('on', x === b); });
      });
      el.kindRow.appendChild(b);
    });
  }

  function bestText(act) {
    if (act === 'food') return state.ate.length ? ('🍽️ ' + state.ate.length + '/' + FOODS.length) : '';
    if (act === 'heart' || act === 'look') return '';
    var best = UI.readBest(BEST_KEY + '.' + act);
    return best ? ('⭐ ' + best.stars + '/' + best.total) : '';
  }

  function showAct() {
    var a = findById(ACTS, state.act);
    if (a) el.modeDesc.textContent = a.desc;
    var food = (state.act === 'food');
    el.kindHint.hidden = !food;
    el.kindRow.hidden = !food;
  }

  buildModeRow();
  buildKindRow();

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

  // '다른 놀이 고르기' 는 시작 화면으로 — 다른 음식을 바로 고를 수 있게
  el.endModes.addEventListener('click', function () {
    if (window.TTS) TTS.cancel();
    el.endOverlay.hidden = true;
    buildModeRow();
    buildKindRow();
    el.startOverlay.hidden = false;
  });

  el.speakBtn.addEventListener('click', function () { speak(state.prompt); });

  el.voiceBtn.addEventListener('click', function () {
    VoicePicker.open({ lang: LANG, sample: function () { return state.prompt || '우리 몸을 들여다봐요.'; } });
  });

  var back = Catalog.backHref('insides.html');
  bindGo(el.backBtn, back);
  bindGo(el.startHome, back);
  bindGo(el.endHome, 'index.html');

  function bindGo(btn, href) {
    btn.addEventListener('click', function () {
      if (window.TTS) TTS.cancel();
      window.location.href = href;
    });
  }

  /* ---------- 소리 ---------- */

  var speakSeq = 0;

  function speak(text, then) {
    var seq = ++speakSeq;
    var called = false;
    function once() {
      if (called) return;
      called = true;
      if (seq !== speakSeq) return;
      el.speakBtn.classList.remove('speaking');
      if (then) then();
    }
    if (!text || !window.TTS || !TTS.supported) {
      setTimeout(once, Math.min(16000, 900 + (text || '').length * 110));
      return;
    }
    el.speakBtn.classList.add('speaking');
    TTS.speak(text, LANG, { onend: once, wait: !!then });
    setTimeout(once, TTS.holdMs ? TTS.holdMs(text, 1000 + text.length * 200) : 1000 + text.length * 200);
  }

  /* ---------- 시작 ---------- */

  window.addEventListener('resize', fit);
  // 이야기 판·단추 줄이 나타나고 사라지면 그림 칸 높이가 바뀝니다 — 그때마다 다시 잽니다
  if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(el.stage);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 200); });

  fit();
  el.story.hidden = true;
  el.steps.hidden = true;
  updateScore();
  setLabel('몸 속을 들여다봐요');
  // 그림을 미리 받아 둡니다 (처음 그릴 때 빈 몸이 보이지 않게)
  ['dani', 'bg-wide', 'bg-tall'].concat(ORGANS.map(function (p) { return p.id; }), BONES.map(function (p) { return p.id; })).forEach(img);
  requestAnimationFrame(frame);
})();
