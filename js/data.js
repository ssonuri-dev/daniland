/* =========================================================================
 * 다니랜드 - 레슨 데이터
 *
 * 새 수업을 추가하려면 아래 LESSONS 배열에 객체 하나만 더 넣으면 됩니다.
 * 홈 화면 카드와 게임은 이 데이터를 보고 자동으로 만들어집니다.
 *
 *  id      : 다른 레슨과 겹치지 않는 영문 이름 (주소와 기록 저장에 쓰임)
 *  subject : 어느 과목에 넣을지 (아래 SUBJECTS 의 name 과 똑같이)
 *  group   : 그 과목 안의 어느 묶음에 넣을지 (SUBJECTS 의 groups 에 적은 name 과 똑같이)
 *  title   : 카드에 보일 제목
 *  icon    : 카드 아이콘 이모지
 *  lang    : 읽어줄 언어 ('en-US' 영어 / 'ko-KR' 한국어)
 *  modes   : (없어도 됩니다) 이 수업에서 할 수 있는 놀이만 골라 적습니다.
 *            'listen' 듣고 찾기 · 'word' 글자 찾기 · 'memory' 짝 맞추기 (모두 그림이 필요)
 *            'sound'  듣고 단어 찾기 · 'order' 순서 맞추기 (그림 없이 소리와 글자로)
 *            안 적으면 그림이 있는 수업은 듣고 찾기·글자 찾기, 그림이 없으면 뒤의 것을 씁니다.
 *            (짝 맞추기는 2026-12-09 수업에서 뺐습니다 — 적으면 아직 돌기는 합니다)
 *  wordKo  : (없어도 됩니다) true 면 모든 놀이에서 word 대신 우리말(ko)을 보여 주고
 *            우리말로 읽어 줍니다. 국기처럼 '그림을 보고 우리말 이름을 익히는' 수업에 씁니다.
 *            word 에 적은 영어 이름은 데이터에 남고 화면에만 안 나옵니다.
 *  cycle   : (없어도 됩니다) 요일·달처럼 끝나면 처음으로 돌아가는 차례일 때 true.
 *            '순서 맞추기' 가 아무 자리에서나 시작합니다 (금 · 토 · 일 · 월 …).
 *            1, 2, 3 처럼 되돌아가지 않는 말에는 적지 않습니다.
 *  items   : 문제 목록
 *      emoji : 화면에 보여줄 그림 (이모지). 여러 개 반복해도 됩니다.
 *              요일처럼 그림으로 나타내기 어려운 말은 비워 둡니다.
 *      word  : 소리로 읽어줄 말 (lang 언어로 발음됩니다)
 *      ko    : 정답을 맞췄을 때 보여줄 우리말 뜻
 * ========================================================================= */

/* =========================================================================
 * 과목 — 홈 화면에 큰 카드로 나오는 다섯 가지
 *
 * 여기 적힌 순서대로 홈에 놓입니다.
 * 아래 수업/학습 카드의 subject 에 이 name 을 똑같이 적으면 그 과목에 들어갑니다.
 * (SUBJECTS 에 없는 이름을 쓰면 맨 뒤에 과목이 하나 새로 생깁니다)
 *
 * groups : (없어도 됩니다) 카드가 많은 과목은 한 층 더 나눕니다 — 과목 카드를 누르면 먼저
 *          이 묶음 카드들이 나오고, 묶음을 누르면 그 안의 카드가 나옵니다.
 *          카드의 group 에 이 name 을 똑같이 적으면 그 묶음에 들어갑니다.
 *          groups 가 없는 과목(세계 · 놀이)은 지금처럼 카드가 바로 나옵니다.
 *          (groups 에 없는 이름을 group 에 쓰면 맨 뒤에 묶음이 새로 생기고,
 *           groups 가 있는 과목에서 group 을 안 적은 카드는 '그 밖에' 묶음으로 갑니다)
 * ========================================================================= */

window.SUBJECTS = [
  { name: '영어', art: 'english', icon: '🔤', desc: '듣고 찾고 짝 맞춰요',
    groups: [
      { name: '단어 공부', icon: '📖', art: 'art/english/vocabulary.webp', desc: '그림을 보고 낱말을 익혀요' },
      { name: '책 읽기',   icon: '📚', art: 'art/english/reading.webp', desc: '그림책을 읽어요' },
      { name: '문장·놀이', icon: '🎮', art: 'art/english/sentences.webp', desc: '배운 문장으로 놀아요' },
      { name: '파닉스',    icon: '🔤', art: 'art/english/phonics.webp', desc: '글자 소리를 들어요' }
    ] },
  { name: '수학', art: 'math', icon: '🔢', desc: '세고 더해요',
    groups: [
      { name: '세기·비교',          icon: '🔢', art: 'art/math/g-count.webp', desc: '세어 보고 견줘요' },
      { name: '덧셈·뺄셈',          icon: '➕', art: 'art/math/g-calc.webp', desc: '더하고 빼요' },
      { name: '곱셈·나눗셈',        icon: '✖️', art: 'art/math/times.webp', desc: '묶어 세고 나눠요' },
      { name: '수 순서·백 판',      icon: '💯', art: 'art/math/g-order.webp', desc: '수의 차례와 자리' },
      { name: '모양',               icon: '🔺', art: 'art/math/g-shape.webp', desc: '세모·네모·상자·쌓기나무' },
      { name: '재고 견주기',        icon: '📏', art: 'art/math/g-measure.webp', desc: '길이·무게·들이를 견줘요' },
      { name: '시계',               icon: '🕒', art: 'art/math/g-clock.webp', desc: '몇 시인지 읽어요' }
    ] },
  { name: '한글', art: 'korean', icon: '🇰🇷', desc: '글자를 익혀요',
    groups: [
      { name: '낱말 공부',        art: 'art/korean/g-words.webp', icon: '📖', desc: '그림을 보고 낱말을 익혀요' },
      { name: '글자 쓰기·만들기', art: 'art/korean/g-letters.webp', icon: '✏️', desc: '획을 긋고 자모를 붙여요' }
    ] },
  { name: '세계', art: 'world', icon: '🌍', desc: '나라를 만나요' },
  { name: '우주', art: 'space', icon: '🪐', desc: '별과 행성을 봐요' },
  { name: '과학', art: 'science', icon: '🔬', desc: '해 보고 알아봐요',
    groups: [
      { name: '힘과 에너지', icon: '⚡', art: 'art/science/g-force.webp', desc: '전기·자석·빛·소리' },
      { name: '물질',       icon: '🧪', art: 'art/science/g-matter.webp', desc: '뜨고 가라앉고, 녹고 얼고' },
      { name: '생명',       icon: '🌱', art: 'art/science/g-life.webp', desc: '자라고 살아가요' },
      { name: '지구',       icon: '🌋', art: 'art/science/g-earth.webp', desc: '땅이 흔들리고 불을 뿜어요' }
    ] },
  { name: '사회', art: 'society', icon: '🏘️', desc: '우리 동네·일·문화' },
  { name: '놀이', art: 'play', icon: '🎨', desc: '자유롭게 놀아요' }
];


window.LESSONS = [
  {
    id: 'en-fruits',
    art: 'art/english/fruits.webp',
    subject: '영어',
    group: '단어 공부',
    title: '과일',
    icon: '🍎',
    lang: 'en-US',
    items: [
      { emoji: '🍎', word: 'apple',      ko: '사과' },
      { emoji: '🍌', word: 'banana',     ko: '바나나' },
      { emoji: '🍇', word: 'grapes',     ko: '포도' },
      { emoji: '🍓', word: 'strawberry', ko: '딸기' },
      { emoji: '🍉', word: 'watermelon', ko: '수박' },
      { emoji: '🍊', word: 'orange',     ko: '오렌지' },
      { emoji: '🍑', word: 'peach',      ko: '복숭아' },
      { emoji: '🍍', word: 'pineapple',  ko: '파인애플' },
      { emoji: '🍐', word: 'pear',       ko: '배' },
      { emoji: '🥝', word: 'kiwi',       ko: '키위' },
      { emoji: '🍒', word: 'cherry',     ko: '체리' },
      { emoji: '🥭', word: 'mango',      ko: '망고' },
      { emoji: '🍋', word: 'lemon',      ko: '레몬' },
      { emoji: '🫐', word: 'blueberry',  ko: '블루베리' },
      { emoji: '🍈', word: 'melon',      ko: '멜론' },
      { emoji: '🥥', word: 'coconut',    ko: '코코넛' }
    ]
  },

  {
    id: 'en-animals',
    art: 'art/english/animals.webp',
    subject: '영어',
    group: '단어 공부',
    title: '동물',
    icon: '🐶',
    lang: 'en-US',
    items: [
      { emoji: '🐶', word: 'dog',      ko: '개' },
      { emoji: '🐱', word: 'cat',      ko: '고양이' },
      { emoji: '🐰', word: 'rabbit',   ko: '토끼' },
      { emoji: '🐻', word: 'bear',     ko: '곰' },
      { emoji: '🐯', word: 'tiger',    ko: '호랑이' },
      { emoji: '🐘', word: 'elephant', ko: '코끼리' },
      { emoji: '🐸', word: 'frog',     ko: '개구리' },
      { emoji: '🐵', word: 'monkey',   ko: '원숭이' },
      { emoji: '🐷', word: 'pig',      ko: '돼지' },
      { emoji: '🐔', word: 'chicken',  ko: '닭' },
      { emoji: '🦁', word: 'lion',     ko: '사자' },
      { emoji: '🦒', word: 'giraffe',  ko: '기린' },
      { emoji: '🦓', word: 'zebra',    ko: '얼룩말' },
      { emoji: '🐴', word: 'horse',    ko: '말' },
      { emoji: '🐮', word: 'cow',      ko: '소' },
      { emoji: '🐑', word: 'sheep',    ko: '양' },
      { emoji: '🦆', word: 'duck',     ko: '오리' },
      { emoji: '🦉', word: 'owl',      ko: '부엉이' },
      { emoji: '🐧', word: 'penguin',  ko: '펭귄' },
      { emoji: '🐟', word: 'fish',     ko: '물고기' },
      { emoji: '🐢', word: 'turtle',   ko: '거북이' },
      { emoji: '🐍', word: 'snake',    ko: '뱀' },
      { emoji: '🐝', word: 'bee',      ko: '벌' },
      { emoji: '🦋', word: 'butterfly', ko: '나비' },
      { emoji: '🐌', word: 'snail',    ko: '달팽이' },
      { emoji: '🦊', word: 'fox',      ko: '여우' },
      { emoji: '🐺', word: 'wolf',     ko: '늑대' },
      { emoji: '🐨', word: 'koala',    ko: '코알라' },
      { emoji: '🐼', word: 'panda',    ko: '판다' },
      { emoji: '🦘', word: 'kangaroo', ko: '캥거루' },
      { emoji: '🐥', word: 'chick', src: 'art/study/chick.webp', ko: '병아리' },
      { emoji: '🕊️', word: 'seagull', src: 'art/study/seagull.webp', ko: '갈매기' },
      { emoji: '🐸', word: 'tadpole', src: 'art/study/tadpole.webp', ko: '올챙이' }
    ]
  },

  {
    id: 'en-colors',
    art: 'art/english/colors.webp',
    subject: '영어',
    group: '단어 공부',
    title: '색깔',
    icon: '🌈',
    lang: 'en-US',
    items: [
      { emoji: '🟥', word: 'red',    ko: '빨강' },
      { emoji: '🟦', word: 'blue',   ko: '파랑' },
      { emoji: '🟨', word: 'yellow', ko: '노랑' },
      { emoji: '🟩', word: 'green',  ko: '초록' },
      { emoji: '🟧', word: 'orange', ko: '주황' },
      { emoji: '🟪', word: 'purple', ko: '보라' },
      { emoji: '🟫', word: 'brown',  ko: '갈색' },
      { emoji: '⬛', word: 'black',  ko: '검정' },
      { emoji: '⬜', word: 'white',  ko: '하양' },
      { emoji: '🩷', word: 'pink',   ko: '분홍' }
    ]
  },

  {
    id: 'en-numbers',
    art: 'art/english/numbers.webp',
    subject: '영어',
    group: '단어 공부',
    title: '숫자 세기',
    icon: '1️⃣',
    lang: 'en-US',
    items: [
      { emoji: '🍭',                     word: 'one',   ko: '하나' },
      { emoji: '🍭🍭',                   word: 'two',   ko: '둘' },
      { emoji: '🍭🍭🍭',                 word: 'three', ko: '셋' },
      { emoji: '🍭🍭🍭🍭',               word: 'four',  ko: '넷' },
      { emoji: '🍭🍭🍭🍭🍭',             word: 'five',  ko: '다섯' },
      { emoji: '🍭🍭🍭🍭🍭🍭',           word: 'six',   ko: '여섯' },
      { emoji: '🍭🍭🍭🍭🍭🍭🍭',         word: 'seven', ko: '일곱' },
      { emoji: '🍭🍭🍭🍭🍭🍭🍭🍭',       word: 'eight', ko: '여덟' },
      { emoji: '🍭🍭🍭🍭🍭🍭🍭🍭🍭',     word: 'nine',  ko: '아홉' },
      { emoji: '🍭🍭🍭🍭🍭🍭🍭🍭🍭🍭',   word: 'ten',   ko: '열' }
    ]
  },

  {
    id: 'en-jobs',
    art: 'art/english/jobs.webp',
    subject: '영어',
    group: '단어 공부',
    title: '직업과 일터',
    icon: '👮',
    lang: 'en-US',
    items: [
      { emoji: '👮',   word: 'police officer', ko: '경찰관' },
      { emoji: '🧑‍🚒', word: 'fire fighter',   ko: '소방관' },
      { emoji: '👩‍🏫', word: 'teacher',        ko: '선생님' },
      { emoji: '🧑‍🔬', word: 'scientist',      ko: '과학자' },
      { emoji: '🧑‍⚕️', word: 'doctor',         ko: '의사' },
      { emoji: '⚽',   word: 'soccer player',  ko: '축구 선수' },
      { emoji: '🚓',   word: 'police station', ko: '경찰서' },
      { emoji: '🚒',   word: 'fire station',   ko: '소방서' },
      { emoji: '🏞️',   word: 'park',           ko: '공원' },
      { emoji: '🏥',   word: 'hospital',       ko: '병원' },
      { emoji: '🚒', word: 'fire truck', src: 'art/study/fire-truck.webp', ko: '소방차' },
      { emoji: '🚓', word: 'police car', src: 'art/study/police-car.webp', ko: '경찰차' }
    ]
  },

  {
    id: 'en-weather',
    art: 'art/english/weather.webp',
    subject: '영어',
    group: '단어 공부',
    title: '날씨',
    icon: '⛅',
    lang: 'en-US',
    items: [
      { emoji: '☀️',  word: 'sunny',   ko: '맑음' },
      { emoji: '🌧️',  word: 'rainy',   ko: '비' },
      { emoji: '☁️',  word: 'cloudy',  ko: '흐림' },
      { emoji: '❄️',  word: 'snowy',   ko: '눈' },
      { emoji: '🌬️',  word: 'windy',   ko: '바람' },
      { emoji: '🌈',  word: 'rainbow', ko: '무지개' },
      { emoji: '🥵',  word: 'hot',     ko: '더워요' },
      { emoji: '🥶',  word: 'cold',    ko: '추워요' }
    ]
  },

  {
    id: 'en-days',
    art: 'art/english/days.webp',
    subject: '영어',
    group: '단어 공부',
    title: '요일',
    icon: '📅',
    lang: 'en-US',

    // 요일은 그림으로 보여줄 수 없어서, 소리와 글자로만 하는 놀이를 씁니다.
    modes: ['sound', 'order'],

    // 일요일 다음은 다시 월요일 — 순서 맞추기가 아무 요일에서나 시작합니다.
    cycle: true,

    // 순서 맞추기는 여기 적힌 차례대로 놓게 됩니다.
    items: [
      { word: 'Monday',    ko: '월요일' },
      { word: 'Tuesday',   ko: '화요일' },
      { word: 'Wednesday', ko: '수요일' },
      { word: 'Thursday',  ko: '목요일' },
      { word: 'Friday',    ko: '금요일' },
      { word: 'Saturday',  ko: '토요일' },
      { word: 'Sunday',    ko: '일요일' }
    ]
  },

  {
    id: 'en-transport',
    art: 'art/english/transport.webp',
    subject: '영어',
    group: '단어 공부',
    title: '탈것',
    icon: '🚌',
    lang: 'en-US',
    items: [
      { emoji: '🚂', word: 'train',      ko: '기차' },
      { emoji: '🚌', word: 'bus',        ko: '버스' },
      { emoji: '✈️', word: 'plane',      ko: '비행기' },
      { emoji: '🚗', word: 'car',        ko: '자동차' },
      { emoji: '⛵', word: 'boat',       ko: '보트' },
      { emoji: '🚢', word: 'ship',       ko: '배' },
      { emoji: '🚕', word: 'taxi',       ko: '택시' },
      { emoji: '🚇', word: 'subway',     ko: '지하철' },
      { emoji: '🚁', word: 'helicopter', ko: '헬리콥터' },
      { emoji: '🚲', word: 'bike',       ko: '자전거' },
      { emoji: '🏍️', word: 'motorcycle', ko: '오토바이' },
      { emoji: '🚚', word: 'truck',      ko: '트럭' },
      { emoji: '🛴', word: 'scooter',    ko: '킥보드' },
      { emoji: '🚀', word: 'rocket',     ko: '로켓' },
      { emoji: '🚜', word: 'tractor', src: 'art/study/tractor.webp', ko: '트랙터' }
    ]
  },

  {
    id: 'en-feelings',
    art: 'art/english/feelings.webp',
    subject: '영어',
    group: '단어 공부',
    title: '기분',
    icon: '😊',
    lang: 'en-US',
    items: [
      { emoji: '😀', word: 'happy',     ko: '기뻐요' },
      { emoji: '😢', word: 'sad',       ko: '슬퍼요' },
      { emoji: '😠', word: 'angry',     ko: '화나요' },
      { emoji: '😨', word: 'scared',    ko: '무서워요' },
      { emoji: '😲', word: 'surprised', ko: '놀랐어요' },
      { emoji: '😴', word: 'sleepy',    ko: '졸려요' },
      { emoji: '😩', word: 'tired',     ko: '피곤해요' },
      { emoji: '🤤', word: 'hungry',    ko: '배고파요' },
      { emoji: '🥵', word: 'thirsty',   ko: '목말라요' },
      { emoji: '🤒', word: 'sick',      ko: '아파요' },
      { emoji: '🤩', word: 'excited',   ko: '신나요' },
      { emoji: '😳', word: 'shy',       ko: '부끄러워요' }
    ]
  },

  {
    id: 'en-food',
    art: 'art/english/food.webp',
    subject: '영어',
    group: '단어 공부',
    title: '음식',
    icon: '🍕',
    lang: 'en-US',
    items: [
      { emoji: '🍚', word: 'rice',      src: 'art/study/rice.webp', ko: '밥' },
      { emoji: '🍲', word: 'soup',      src: 'art/study/soup.webp', ko: '국' },
      { emoji: '🍞', word: 'bread',     src: 'art/study/bread.webp', ko: '빵' },
      { emoji: '🍜', word: 'noodles',   src: 'art/study/ramen.webp', ko: '국수' },
      { emoji: '🥟', word: 'dumpling',  src: 'art/study/dumpling.webp', ko: '만두' },
      { emoji: '🥚', word: 'egg',       src: 'art/study/egg.webp', ko: '달걀' },
      { emoji: '🥛', word: 'milk',      src: 'art/study/milk.webp', ko: '우유' },
      { emoji: '🍖', word: 'meat',      src: 'art/study/meat.webp', ko: '고기' },
      { emoji: '🧀', word: 'cheese',    src: 'art/study/cheese.webp', ko: '치즈' },
      { emoji: '🍕', word: 'pizza',     src: 'art/study/pizza.webp', ko: '피자' },
      { emoji: '🍰', word: 'cake',      src: 'art/study/cake.webp', ko: '케이크' },
      { emoji: '🍪', word: 'cookie',    src: 'art/study/cookie.webp', ko: '쿠키' },
      { emoji: '🍦', word: 'ice cream', src: 'art/study/ice-cream.webp', ko: '아이스크림' },
      { emoji: '🍬', word: 'candy',     src: 'art/study/candy.webp', ko: '사탕' },
      { emoji: '🧃', word: 'juice',     src: 'art/study/juice.webp', ko: '주스' },
      { emoji: '💧', word: 'water',     src: 'art/study/water.webp', ko: '물' },
      { emoji: '🍩', word: 'donut', src: 'art/study/donut.webp', ko: '도넛' },
      { emoji: '🧁', word: 'cupcake', src: 'art/study/cupcake.webp', ko: '컵케이크' },
      { emoji: '🥪', word: 'sandwich', src: 'art/study/sandwich.webp', ko: '샌드위치' }
    ]
  },

  {
    id: 'en-family',
    art: 'art/english/family.webp',
    subject: '영어',
    group: '단어 공부',
    title: '가족',
    icon: '👪',
    lang: 'en-US',
    items: [
      { emoji: '👩', word: 'mom',     src: 'art/study/mom.webp', ko: '엄마' },
      { emoji: '👨', word: 'dad',     src: 'art/study/dad.webp', ko: '아빠' },
      { emoji: '👵', word: 'grandma', src: 'art/study/grandma.webp', ko: '할머니' },
      { emoji: '👴', word: 'grandpa', src: 'art/study/grandpa.webp', ko: '할아버지' },
      { emoji: '👧', word: 'sister',  src: 'art/study/big-sister.webp', ko: '언니' },
      { emoji: '👦', word: 'brother', src: 'art/study/big-brother.webp', ko: '오빠' },
      { emoji: '👶', word: 'baby',    src: 'art/study/baby.webp', ko: '아기' },
      { emoji: '👪', word: 'family',  src: 'art/study/family.webp', ko: '가족' }
    ]
  },

  {
    id: 'en-clothes',
    art: 'art/english/clothes.webp',
    subject: '영어',
    group: '단어 공부',
    title: '옷과 물건',
    icon: '👕',
    lang: 'en-US',
    items: [
      { emoji: '👕', word: 'shirt',    src: 'art/study/shirt.webp', ko: '윗옷' },
      { emoji: '👖', word: 'pants',    src: 'art/study/pants.webp', ko: '바지' },
      { emoji: '👗', word: 'skirt',    src: 'art/study/skirt.webp', ko: '치마' },
      { emoji: '🧦', word: 'socks',    src: 'art/study/socks.webp', ko: '양말' },
      { emoji: '👟', word: 'shoes',    src: 'art/study/shoes.webp', ko: '신발' },
      { emoji: '🧢', word: 'cap',      src: 'art/study/cap.webp', ko: '모자' },
      { emoji: '🧤', word: 'gloves',   src: 'art/study/gloves.webp', ko: '장갑' },
      { emoji: '🧣', word: 'scarf',    src: 'art/study/scarf.webp', ko: '목도리' },
      { emoji: '👓', word: 'glasses',  src: 'art/study/glasses.webp', ko: '안경' },
      { emoji: '🎒', word: 'bag',      src: 'art/study/bag.webp', ko: '가방' },
      { emoji: '☂️', word: 'umbrella', src: 'art/study/umbrella.webp', ko: '우산' },
      { emoji: '💍', word: 'ring',     src: 'art/study/ring.webp', ko: '반지' },
      { emoji: '⛑️', word: 'helmet', src: 'art/study/helmet.webp', ko: '헬멧' }
    ]
  },

  {
    id: 'en-home',
    art: 'art/english/home.webp',
    subject: '영어',
    group: '단어 공부',
    title: '집 안',
    icon: '🛋️',
    lang: 'en-US',
    items: [
      { emoji: '🚪', word: 'door',       src: 'art/study/door.webp', ko: '문' },
      { emoji: '🪟', word: 'window',     src: 'art/study/window.webp', ko: '창문' },
      { emoji: '🪑', word: 'chair',      src: 'art/study/chair.webp', ko: '의자' },
      { emoji: '🛏️', word: 'bed',        src: 'art/study/bed.webp', ko: '침대' },
      { emoji: '🛋️', word: 'sofa',       src: 'art/study/sofa.webp', ko: '소파' },
      { emoji: '⏰', word: 'clock',      src: 'art/study/clock.webp', ko: '시계' },
      { emoji: '📺', word: 'TV',         src: 'art/study/tv.webp', ko: '텔레비전' },
      { emoji: '📱', word: 'phone',      src: 'art/study/phone.webp', ko: '전화' },
      { emoji: '💡', word: 'lamp',       src: 'art/study/lamp.webp', ko: '전등' },
      { emoji: '🪞', word: 'mirror',     src: 'art/study/mirror.webp', ko: '거울' },
      { emoji: '🧼', word: 'soap',       src: 'art/study/soap.webp', ko: '비누' },
      { emoji: '🪥', word: 'toothbrush', src: 'art/study/toothbrush.webp', ko: '칫솔' },
      { emoji: '🛁', word: 'bathtub',    src: 'art/study/bathtub.webp', ko: '욕조' },
      { emoji: '🪑', word: 'table', src: 'art/study/table.webp', ko: '탁자' },
      { emoji: '🧖', word: 'towel', src: 'art/study/towel.webp', ko: '수건' }
    ]
  },

  {
    id: 'en-school',
    art: 'art/english/school.webp',
    subject: '영어',
    group: '단어 공부',
    title: '유치원 물건',
    icon: '✏️',
    lang: 'en-US',
    items: [
      { emoji: '✏️', word: 'pencil',     src: 'art/study/pencil.webp', ko: '연필' },
      { emoji: '🖍️', word: 'crayon',     src: 'art/study/crayon.webp', ko: '크레용' },
      { emoji: '🖌️', word: 'paintbrush', src: 'art/study/brush.webp', ko: '붓' },
      { emoji: '🎨', word: 'paint',      src: 'art/study/paint.webp', ko: '물감' },
      { emoji: '✂️', word: 'scissors',   src: 'art/study/scissors.webp', ko: '가위' },
      { emoji: '📏', word: 'ruler',      src: 'art/study/ruler.webp', ko: '자' },
      { emoji: '📓', word: 'notebook',   src: 'art/study/notebook.webp', ko: '공책' },
      { emoji: '📕', word: 'book',       src: 'art/study/book.webp', ko: '책' },
      { emoji: '📄', word: 'paper',      src: 'art/study/paper.webp', ko: '종이' },
      { emoji: '🧴', word: 'glue',       src: 'art/study/glue.webp', ko: '풀' },
      { emoji: '⚽', word: 'ball',       src: 'art/study/ball.webp', ko: '공' }
    ]
  },

  {
    id: 'en-veggies',
    art: 'art/english/veggies.webp',
    subject: '영어',
    group: '단어 공부',
    title: '채소',
    icon: '🥕',
    lang: 'en-US',
    items: [
      { emoji: '🥕', word: 'carrot',      src: 'art/study/carrot.webp', ko: '당근' },
      { emoji: '🥔', word: 'potato',      src: 'art/study/potato.webp', ko: '감자' },
      { emoji: '🧅', word: 'onion',       src: 'art/study/onion.webp', ko: '양파' },
      { emoji: '🌽', word: 'corn',        src: 'art/study/corn.webp', ko: '옥수수' },
      { emoji: '🥦', word: 'broccoli',    src: 'art/study/broccoli.webp', ko: '브로콜리' },
      { emoji: '🥒', word: 'cucumber',    src: 'art/study/cucumber.webp', ko: '오이' },
      { emoji: '🍅', word: 'tomato',      src: 'art/study/tomato.webp', ko: '토마토' },
      { emoji: '🎃', word: 'pumpkin',     src: 'art/study/pumpkin.webp', ko: '호박' },
      { emoji: '🥬', word: 'cabbage',     src: 'art/study/cabbage.webp', ko: '양배추' },
      { emoji: '🍄', word: 'mushroom',    src: 'art/study/mushroom.webp', ko: '버섯' },
      { emoji: '🫑', word: 'bell pepper', src: 'art/study/bell-pepper.webp', ko: '파프리카' },
      { emoji: '🧄', word: 'garlic',      src: 'art/study/garlic.webp', ko: '마늘' },
      { emoji: '🌿', word: 'spinach',     src: 'art/study/spinach.webp', ko: '시금치' },
      { emoji: '🫛', word: 'peas',        src: 'art/study/peas.webp', ko: '완두콩' }
    ]
  },

  {
    id: 'en-actions',
    art: 'art/english/actions.webp',
    subject: '영어',
    group: '단어 공부',
    title: '동작',
    icon: '🏃',
    lang: 'en-US',
    items: [
      { emoji: '🏃', word: 'run',   src: 'art/study/run.webp', ko: '달려요' },
      { emoji: '🚶', word: 'walk',  src: 'art/study/walk.webp', ko: '걸어요' },
      { emoji: '🦘', word: 'jump',     src: 'art/study/jump.webp', ko: '깡충 뛰어요' },
      { emoji: '🏊', word: 'swim',  src: 'art/study/swim.webp', ko: '헤엄쳐요' },
      { emoji: '🍽️', word: 'eat',   src: 'art/study/eat.webp', ko: '먹어요' },
      { emoji: '🥤', word: 'drink', src: 'art/study/drink.webp', ko: '마셔요' },
      { emoji: '🛌', word: 'sleep', src: 'art/study/sleep.webp', ko: '자요' },
      { emoji: '🎤', word: 'sing',  src: 'art/study/sing.webp', ko: '노래해요' },
      { emoji: '💃', word: 'dance', src: 'art/study/dance.webp', ko: '춤춰요' },
      { emoji: '📖', word: 'read',  src: 'art/study/read.webp', ko: '읽어요' },
      { emoji: '📝', word: 'write', src: 'art/study/write.webp', ko: '써요' },
      { emoji: '🖍️', word: 'draw',  src: 'art/study/draw.webp', ko: '그려요' },
      { emoji: '👏', word: 'clap',  src: 'art/study/clap.webp', ko: '손뼉 쳐요' },
      { emoji: '🧗', word: 'climb', src: 'art/study/climb.webp', ko: '올라가요' },
      { emoji: '😆', word: 'laugh', src: 'art/study/laugh.webp', ko: '웃어요' },
      { emoji: '😭', word: 'cry',   src: 'art/study/cry.webp', ko: '울어요' }
    ]
  },

  {
    id: 'en-opposites',
    art: 'art/english/opposites.webp',
    subject: '영어',
    group: '단어 공부',
    title: '반대말',
    icon: '↕️',
    lang: 'en-US',
    items: [
      { emoji: '🐘', word: 'big',    src: 'art/study/big.webp', ko: '커요' },
      { emoji: '🐭', word: 'small',  src: 'art/study/small.webp', ko: '작아요' },
      { emoji: '🐍', word: 'long',   src: 'art/study/long.webp', ko: '길어요' },
      { emoji: '📌', word: 'short',  src: 'art/study/short.webp', ko: '짧아요' },
      { emoji: '🐇', word: 'fast',   src: 'art/study/fast.webp', ko: '빨라요' },
      { emoji: '🐢', word: 'slow',   src: 'art/study/slow.webp', ko: '느려요' },
      { emoji: '⬆️', word: 'up',     src: 'art/study/up.webp', ko: '위로' },
      { emoji: '⬇️', word: 'down',   src: 'art/study/down.webp', ko: '아래로' },
      { emoji: '📂', word: 'open',   src: 'art/study/open.webp', ko: '열려 있어요' },
      { emoji: '📁', word: 'closed', src: 'art/study/closed.webp', ko: '닫혀 있어요' },
      { emoji: '🥛', word: 'full',   src: 'art/study/full.webp', ko: '가득해요' },
      { emoji: '🫙', word: 'empty',  src: 'art/study/empty.webp', ko: '비어 있어요' }
    ]
  },

  {
    id: 'en-sea',
    art: 'art/english/sea.webp',
    subject: '영어',
    group: '단어 공부',
    title: '바다 생물',
    icon: '🐳',
    lang: 'en-US',
    items: [
      { emoji: '🐙', word: 'octopus',   src: 'art/study/octopus.webp', ko: '문어' },
      { emoji: '🦀', word: 'crab',      src: 'art/study/crab.webp', ko: '게' },
      { emoji: '🐳', word: 'whale',     src: 'art/study/whale.webp', ko: '고래' },
      { emoji: '🦈', word: 'shark',     src: 'art/study/shark.webp', ko: '상어' },
      { emoji: '🐬', word: 'dolphin',   src: 'art/study/dolphin.webp', ko: '돌고래' },
      { emoji: '⭐', word: 'starfish',  src: 'art/study/starfish.webp', ko: '불가사리' },
      { emoji: '🪼', word: 'jellyfish', src: 'art/study/jellyfish.webp', ko: '해파리' },
      { emoji: '🦭', word: 'seal',      src: 'art/study/seal.webp', ko: '물범' },
      { emoji: '🦐', word: 'shrimp',    src: 'art/study/shrimp.webp', ko: '새우' },
      { emoji: '🐴', word: 'seahorse',  src: 'art/study/seahorse.webp', ko: '해마' },
      { emoji: '🦑', word: 'squid',     src: 'art/study/squid.webp', ko: '오징어' },
      { emoji: '🐚', word: 'clam',      src: 'art/study/clam.webp', ko: '조개' },
      { emoji: '🌿', word: 'seaweed', src: 'art/study/seaweed.webp', ko: '해초' },
      { emoji: '🐡', word: 'pufferfish', src: 'art/study/pufferfish.webp', ko: '복어' },
      { emoji: '🐠', word: 'clownfish', src: 'art/study/clownfish.webp', ko: '흰동가리' }
    ]
  },

  {
    id: 'en-bugs',
    art: 'art/english/bugs.webp',
    subject: '영어',
    group: '단어 공부',
    title: '벌레',
    icon: '🐞',
    lang: 'en-US',
    items: [
      { emoji: '🐜', word: 'ant',         src: 'art/study/ant.webp', ko: '개미' },
      { emoji: '🐞', word: 'ladybug',     src: 'art/study/ladybug.webp', ko: '무당벌레' },
      { emoji: '🪰', word: 'dragonfly',   src: 'art/study/dragonfly.webp', ko: '잠자리' },
      { emoji: '🦗', word: 'grasshopper', src: 'art/study/grasshopper.webp', ko: '메뚜기' },
      { emoji: '🪲', word: 'beetle',      src: 'art/study/beetle.webp', ko: '딱정벌레' },
      { emoji: '🕷️', word: 'spider',      src: 'art/study/spider.webp', ko: '거미' },
      { emoji: '🐛', word: 'caterpillar', src: 'art/study/caterpillar.webp', ko: '애벌레' },
      { emoji: '✨', word: 'firefly',     src: 'art/study/firefly.webp', ko: '반딧불이' },
      { emoji: '🦟', word: 'mosquito',    src: 'art/study/mosquito.webp', ko: '모기' },
      { emoji: '🪱', word: 'worm',        src: 'art/study/worm.webp', ko: '지렁이' }
    ]
  },

  {
    id: 'en-nature',
    art: 'art/english/nature.webp',
    subject: '영어',
    group: '단어 공부',
    title: '자연',
    icon: '🌳',
    lang: 'en-US',
    items: [
      { emoji: '☀️', word: 'sun', src: 'art/study/sun.webp', ko: '해' },
      { emoji: '🌙', word: 'moon', src: 'art/study/moon.webp', ko: '달' },
      { emoji: '⭐', word: 'star', src: 'art/study/star.webp', ko: '별' },
      { emoji: '☁️', word: 'cloud', src: 'art/study/cloud.webp', ko: '구름' },
      { emoji: '❄️', word: 'snowflake', src: 'art/study/snowflake.webp', ko: '눈송이' },
      { emoji: '🌍', word: 'earth', src: 'art/study/earth.webp', ko: '지구' },
      { emoji: '⛰️', word: 'mountain', src: 'art/study/mountain.webp', ko: '산' },
      { emoji: '🌊', word: 'sea', src: 'art/study/sea.webp', ko: '바다' },
      { emoji: '🌳', word: 'tree', src: 'art/study/tree.webp', ko: '나무' },
      { emoji: '🌸', word: 'flower', src: 'art/study/flower.webp', ko: '꽃' },
      { emoji: '🌿', word: 'grass', src: 'art/study/grass.webp', ko: '풀' },
      { emoji: '🌵', word: 'cactus', src: 'art/study/cactus.webp', ko: '선인장' },
      { emoji: '🪨', word: 'rock', src: 'art/study/stone.webp', ko: '바위' },
      { emoji: '🔥', word: 'fire', src: 'art/study/fire.webp', ko: '불' }
    ]
  },

  {
    id: 'en-magic',
    art: 'art/english/magic.webp',
    subject: '영어',
    group: '단어 공부',
    title: '공주와 마법',
    icon: '👸',
    lang: 'en-US',
    items: [
      { emoji: '👸', word: 'princess', src: 'art/study/princess.webp', ko: '공주' },
      { emoji: '👑', word: 'queen', src: 'art/study/queen.webp', ko: '여왕' },
      { emoji: '🧜', word: 'mermaid', src: 'art/study/mermaid.webp', ko: '인어' },
      { emoji: '🧚', word: 'fairy', src: 'art/study/fairy.webp', ko: '요정' },
      { emoji: '🧙', word: 'witch', src: 'art/study/witch.webp', ko: '마녀' },
      { emoji: '🦸', word: 'superhero', src: 'art/study/superhero.webp', ko: '슈퍼히어로' },
      { emoji: '👩‍🚀', word: 'astronaut', src: 'art/study/astronaut.webp', ko: '우주비행사' },
      { emoji: '🐉', word: 'dragon', src: 'art/study/dragon.webp', ko: '용' },
      { emoji: '👻', word: 'ghost', src: 'art/study/ghost.webp', ko: '유령' },
      { emoji: '👾', word: 'monster', src: 'art/study/monster.webp', ko: '괴물' },
      { emoji: '👑', word: 'crown', src: 'art/study/crown.webp', ko: '왕관' },
      { emoji: '🪄', word: 'magic wand', src: 'art/study/magic-wand.webp', ko: '요술봉' }
    ]
  },

  {
    id: 'en-toys',
    art: 'art/english/toys.webp',
    subject: '영어',
    group: '단어 공부',
    title: '장난감',
    icon: '🧸',
    lang: 'en-US',
    items: [
      { emoji: '🎈', word: 'balloon', src: 'art/study/balloon.webp', ko: '풍선' },
      { emoji: '🪁', word: 'kite', src: 'art/study/kite.webp', ko: '연' },
      { emoji: '🪀', word: 'yo-yo', src: 'art/study/yoyo.webp', ko: '요요' },
      { emoji: '🧸', word: 'teddy bear', src: 'art/study/teddy-bear.webp', ko: '곰 인형' },
      { emoji: '🥁', word: 'drum', src: 'art/study/drum.webp', ko: '북' },
      { emoji: '🎶', word: 'xylophone', src: 'art/study/xylophone.webp', ko: '실로폰' },
      { emoji: '🔮', word: 'marble', src: 'art/study/marble.webp', ko: '구슬' },
      { emoji: '🛟', word: 'swim ring', src: 'art/study/swim-ring.webp', ko: '튜브' },
      { emoji: '🐷', word: 'piggy bank', src: 'art/study/piggy-bank.webp', ko: '저금통' }
    ]
  },

  {
    id: 'en-things',
    art: 'art/english/things.webp',
    subject: '영어',
    group: '단어 공부',
    title: '생활 도구',
    icon: '🔑',
    lang: 'en-US',
    items: [
      { emoji: '🔑', word: 'key', src: 'art/study/key.webp', ko: '열쇠' },
      { emoji: '🪙', word: 'coin', src: 'art/study/coin.webp', ko: '동전' },
      { emoji: '🥄', word: 'spoon', src: 'art/study/spoon.webp', ko: '숟가락' },
      { emoji: '🥢', word: 'chopsticks', src: 'art/study/chopsticks.webp', ko: '젓가락' },
      { emoji: '🍾', word: 'bottle', src: 'art/study/bottle.webp', ko: '병' },
      { emoji: '🧺', word: 'basket', src: 'art/study/basket.webp', ko: '바구니' },
      { emoji: '🔋', word: 'battery', src: 'art/study/battery.webp', ko: '건전지' },
      { emoji: '💡', word: 'light bulb', src: 'art/study/light-bulb.webp', ko: '전구' },
      { emoji: '🔦', word: 'flashlight', src: 'art/study/flashlight.webp', ko: '손전등' },
      { emoji: '🧲', word: 'magnet', src: 'art/study/magnet.webp', ko: '자석' },
      { emoji: '🧭', word: 'compass', src: 'art/study/compass.webp', ko: '나침반' },
      { emoji: '🔩', word: 'nail', src: 'art/study/nail.webp', ko: '못' },
      { emoji: '🧽', word: 'sponge', src: 'art/study/sponge.webp', ko: '스펀지' },
      { emoji: '⏰', word: 'alarm clock', src: 'art/study/alarm-clock.webp', ko: '자명종' },
      { emoji: '✉️', word: 'letter', src: 'art/study/letter.webp', ko: '편지' },
      { emoji: '📅', word: 'calendar', src: 'art/study/calendar.webp', ko: '달력' }
    ]
  },

  {
    id: 'en-christmas',
    art: 'art/english/christmas.webp',
    subject: '영어',
    group: '단어 공부',
    title: '크리스마스',
    icon: '🎄',
    lang: 'en-US',
    items: [
      { emoji: '🎄', word: 'Christmas tree', src: 'art/study/christmas-tree.webp', ko: '크리스마스트리' },
      { emoji: '⛄', word: 'snowman', src: 'art/study/snowman.webp', ko: '눈사람' },
      { emoji: '🦌', word: 'reindeer', src: 'art/study/reindeer.webp', ko: '순록' },
      { emoji: '🍭', word: 'candy cane', src: 'art/study/candy-cane.webp', ko: '지팡이 사탕' },
      { emoji: '🎁', word: 'present', src: 'art/study/present.webp', ko: '선물' },
      { emoji: '🧦', word: 'stocking', src: 'art/study/stocking.webp', ko: '크리스마스 양말' },
      { emoji: '🔔', word: 'bell', src: 'art/study/bell.webp', ko: '종' },
      { emoji: '🧤', word: 'mitten', src: 'art/study/mitten.webp', ko: '벙어리장갑' },
      { emoji: '🎀', word: 'bow', src: 'art/study/bow.webp', ko: '리본' },
      { emoji: '🌲', word: 'pine cone', src: 'art/study/pine-cone.webp', ko: '솔방울' },
      { emoji: '🏠', word: 'gingerbread house', src: 'art/study/gingerbread-house.webp', ko: '과자 집' },
      { emoji: '🧊', word: 'igloo', src: 'art/study/igloo.webp', ko: '이글루' }
    ]
  },

  {
    id: 'en-hospital',
    art: 'art/english/hospital.webp',
    subject: '영어',
    group: '단어 공부',
    title: '병원',
    icon: '🩺',
    lang: 'en-US',
    items: [
      { emoji: '💊', word: 'medicine', src: 'art/study/medicine.webp', ko: '약' },
      { emoji: '🩹', word: 'bandage', src: 'art/study/bandage.webp', ko: '반창고' },
      { emoji: '🌡️', word: 'thermometer', src: 'art/study/thermometer.webp', ko: '체온계' },
      { emoji: '🩺', word: 'stethoscope', src: 'art/study/stethoscope.webp', ko: '청진기' },
      { emoji: '💉', word: 'shot', src: 'art/study/shot.webp', ko: '주사' },
      { emoji: '🦷', word: 'tooth', src: 'art/study/tooth.webp', ko: '이' },
      { emoji: '🚑', word: 'ambulance', src: 'art/study/ambulance.webp', ko: '구급차' }
    ]
  },

  {
    id: 'ko-fruits',
    art: 'art/korean/fruits.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '과일 이름',
    icon: '🍓',
    lang: 'ko-KR',
    items: [
      { emoji: '🍎', word: '사과', src: 'art/study/apple.webp',     ko: '사과' },
      { emoji: '🍌', word: '바나나', src: 'art/study/banana.webp',   ko: '바나나' },
      { emoji: '🍇', word: '포도', src: 'art/study/grapes.webp',     ko: '포도' },
      { emoji: '🍓', word: '딸기', src: 'art/study/strawberry.webp',     ko: '딸기' },
      { emoji: '🍉', word: '수박', src: 'art/study/watermelon.webp',     ko: '수박' },
      { emoji: '🍑', word: '복숭아', src: 'art/study/peach.webp',   ko: '복숭아' },
      { emoji: '🍍', word: '파인애플', src: 'art/study/pineapple.webp', ko: '파인애플' },
      { emoji: '🍐', word: '배', src: 'art/study/pear.webp',       ko: '배' },
      { emoji: '🍊', word: '오렌지', src: 'art/study/orange.webp',   ko: '오렌지' },
      { emoji: '🥝', word: '키위', src: 'art/study/kiwi.webp',     ko: '키위' },
      { emoji: '🍒', word: '체리', src: 'art/study/cherry.webp',     ko: '체리' },
      { emoji: '🥭', word: '망고', src: 'art/study/mango.webp',     ko: '망고' },
      { emoji: '🍋', word: '레몬', src: 'art/study/lemon.webp',     ko: '레몬' },
      { emoji: '🫐', word: '블루베리', src: 'art/study/blueberry.webp', ko: '블루베리' },
      { emoji: '🍈', word: '멜론', src: 'art/study/melon.webp',     ko: '멜론' },
      { emoji: '🥥', word: '코코넛', src: 'art/study/coconut.webp',   ko: '코코넛' }
    ]
  },

  {
    id: 'ko-vehicles',
    art: 'art/korean/vehicles.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '탈것',
    icon: '🚗',
    lang: 'ko-KR',
    items: [
      { emoji: '🚗', word: '자동차', src: 'art/study/car.webp',   ko: '자동차' },
      { emoji: '🚌', word: '버스', src: 'art/study/bus.webp',     ko: '버스' },
      { emoji: '🚕', word: '택시', src: 'art/study/taxi.webp',     ko: '택시' },
      { emoji: '🚂', word: '기차', src: 'art/study/train.webp',     ko: '기차' },
      { emoji: '🚇', word: '지하철', src: 'art/study/subway.webp',   ko: '지하철' },
      { emoji: '✈️', word: '비행기', src: 'art/study/plane.webp',   ko: '비행기' },
      { emoji: '🚁', word: '헬기', src: 'art/study/helicopter.webp',     ko: '헬기' },
      { emoji: '🚢', word: '배', src: 'art/study/ship.webp',       ko: '배' },
      { emoji: '🚲', word: '자전거', src: 'art/study/bike.webp',   ko: '자전거' },
      { emoji: '🛴', word: '킥보드', src: 'art/study/scooter.webp',   ko: '킥보드' },
      { emoji: '🏍️', word: '오토바이', src: 'art/study/motorcycle.webp', ko: '오토바이' },
      { emoji: '🚒', word: '소방차', src: 'art/study/fire-truck.webp',   ko: '소방차' },
      { emoji: '🚑', word: '구급차', src: 'art/study/ambulance.webp',   ko: '구급차' },
      { emoji: '🚓', word: '경찰차', src: 'art/study/police-car.webp',   ko: '경찰차' },
      { emoji: '🚜', word: '트랙터', src: 'art/study/tractor.webp',   ko: '트랙터' },
      { emoji: '🚀', word: '로켓', src: 'art/study/rocket.webp',     ko: '로켓' }
    ]
  },

  {
    id: 'ko-body',
    art: 'art/korean/body.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '우리 몸',
    icon: '👀',
    lang: 'ko-KR',
    items: [
      { emoji: '👁️', word: '눈', src: 'art/study/eye.webp',   ko: '눈' },
      { emoji: '👃', word: '코', src: 'art/study/nose.webp',   ko: '코' },
      { emoji: '👄', word: '입', src: 'art/study/mouth.webp',   ko: '입' },
      { emoji: '👂', word: '귀', src: 'art/study/ear.webp',   ko: '귀' },
      { emoji: '🦷', word: '이', src: 'art/study/tooth.webp',   ko: '이' },
      { emoji: '👅', word: '혀', src: 'art/study/tongue.webp',   ko: '혀' },
      { emoji: '✋', word: '손', src: 'art/study/hand.webp',   ko: '손' },
      { emoji: '🦶', word: '발', src: 'art/study/foot.webp',   ko: '발' },
      { emoji: '💪', word: '팔', src: 'art/study/arm.webp',   ko: '팔' },
      { emoji: '🦵', word: '다리', src: 'art/study/leg.webp', ko: '다리' },
      { emoji: '🧠', word: '뇌', src: 'art/study/brain.webp',   ko: '뇌' },
      { emoji: '🫀', word: '심장', src: 'art/study/heart.webp', ko: '심장' }
    ]
  },

  {
    id: 'ko-family',
    art: 'art/korean/family.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '가족',
    icon: '👨‍👩‍👧',
    lang: 'ko-KR',
    items: [
      { emoji: '👩',      word: '엄마', src: 'art/study/mom.webp',     ko: '엄마' },
      { emoji: '👨',      word: '아빠', src: 'art/study/dad.webp',     ko: '아빠' },
      { emoji: '👵',      word: '할머니', src: 'art/study/grandma.webp',   ko: '할머니' },
      { emoji: '👴',      word: '할아버지', src: 'art/study/grandpa.webp', ko: '할아버지' },
      { emoji: '👧',      word: '언니', src: 'art/study/big-sister.webp',     ko: '언니' },
      { emoji: '👦',      word: '오빠', src: 'art/study/big-brother.webp',     ko: '오빠' },
      { emoji: '👶',      word: '아기', src: 'art/study/baby.webp',     ko: '아기' },
      { emoji: '👨‍👩‍👧', word: '가족', src: 'art/study/family.webp',     ko: '가족' }
    ]
  },

  {
    id: 'ko-food',
    art: 'art/korean/food.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '음식',
    icon: '🍚',
    lang: 'ko-KR',
    items: [
      { emoji: '🍚', word: '밥', src: 'art/study/rice.webp',         ko: '밥' },
      { emoji: '🍲', word: '국', src: 'art/study/soup.webp',         ko: '국' },
      { emoji: '🍞', word: '빵', src: 'art/study/bread.webp',         ko: '빵' },
      { emoji: '🍜', word: '라면', src: 'art/study/ramen.webp',       ko: '라면' },
      { emoji: '🍙', word: '김밥', src: 'art/study/gimbap.webp',       ko: '김밥' },
      { emoji: '🥟', word: '만두', src: 'art/study/dumpling.webp',       ko: '만두' },
      { emoji: '🥚', word: '달걀', src: 'art/study/egg.webp',       ko: '달걀' },
      { emoji: '🥛', word: '우유', src: 'art/study/milk.webp',       ko: '우유' },
      { emoji: '🍖', word: '고기', src: 'art/study/meat.webp',       ko: '고기' },
      { emoji: '🧀', word: '치즈', src: 'art/study/cheese.webp',       ko: '치즈' },
      { emoji: '🍕', word: '피자', src: 'art/study/pizza.webp',       ko: '피자' },
      { emoji: '🍰', word: '케이크', src: 'art/study/cake.webp',     ko: '케이크' },
      { emoji: '🍦', word: '아이스크림', src: 'art/study/ice-cream.webp', ko: '아이스크림' },
      { emoji: '🍬', word: '사탕', src: 'art/study/candy.webp',       ko: '사탕' },
      { emoji: '🍪', word: '과자', src: 'art/study/snack.webp',       ko: '과자' },
      { emoji: '🧃', word: '주스', src: 'art/study/juice.webp',       ko: '주스' }
    ]
  },

  {
    id: 'ko-nature',
    art: 'art/korean/nature.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '자연과 하늘',
    icon: '🌳',
    lang: 'ko-KR',
    items: [
      { emoji: '🌳', word: '나무', src: 'art/study/tree.webp',   ko: '나무' },
      { emoji: '🌸', word: '꽃', src: 'art/study/flower.webp',     ko: '꽃' },
      { emoji: '🌿', word: '풀', src: 'art/study/grass.webp',     ko: '풀' },
      { emoji: '⛰️', word: '산', src: 'art/study/mountain.webp',     ko: '산' },
      { emoji: '🌊', word: '바다', src: 'art/study/sea.webp',   ko: '바다' },
      { emoji: '🪨', word: '돌', src: 'art/study/stone.webp',     ko: '돌' },
      { emoji: '💧', word: '물', src: 'art/study/water.webp',     ko: '물' },
      { emoji: '🔥', word: '불', src: 'art/study/fire.webp',     ko: '불' },
      { emoji: '☀️', word: '해', src: 'art/study/sunny.webp',     ko: '해' },
      { emoji: '🌙', word: '달', src: 'art/study/moon.webp',     ko: '달' },
      { emoji: '⭐', word: '별', src: 'art/study/star.webp',     ko: '별' },
      { emoji: '☁️', word: '구름', src: 'art/study/cloudy.webp',   ko: '구름' },
      { emoji: '🌧️', word: '비', src: 'art/study/rainy.webp',     ko: '비' },
      { emoji: '❄️', word: '눈', src: 'art/study/snowy.webp',     ko: '눈' },
      { emoji: '🌈', word: '무지개', src: 'art/study/rainbow.webp', ko: '무지개' },
      { emoji: '🌬️', word: '바람', src: 'art/study/windy.webp',   ko: '바람' }
    ]
  },

  {
    id: 'ko-clothes',
    art: 'art/korean/clothes.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '옷과 물건',
    icon: '👕',
    lang: 'ko-KR',
    items: [
      { emoji: '👕', word: '옷', src: 'art/study/shirt.webp',     ko: '옷' },
      { emoji: '👖', word: '바지', src: 'art/study/pants.webp',   ko: '바지' },
      { emoji: '👗', word: '치마', src: 'art/study/skirt.webp',   ko: '치마' },
      { emoji: '🧦', word: '양말', src: 'art/study/socks.webp',   ko: '양말' },
      { emoji: '👟', word: '신발', src: 'art/study/shoes.webp',   ko: '신발' },
      { emoji: '🧢', word: '모자', src: 'art/study/cap.webp',   ko: '모자' },
      { emoji: '🧤', word: '장갑', src: 'art/study/gloves.webp',   ko: '장갑' },
      { emoji: '🧣', word: '목도리', src: 'art/study/scarf.webp', ko: '목도리' },
      { emoji: '👓', word: '안경', src: 'art/study/glasses.webp',   ko: '안경' },
      { emoji: '☂️', word: '우산', src: 'art/study/umbrella.webp',   ko: '우산' },
      { emoji: '🎒', word: '가방', src: 'art/study/bag.webp',   ko: '가방' },
      { emoji: '💍', word: '반지', src: 'art/study/ring.webp',   ko: '반지' }
    ]
  },

  {
    id: 'ko-house',
    art: 'art/korean/house.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '집 안',
    icon: '🏠',
    lang: 'ko-KR',
    items: [
      { emoji: '🏠', word: '집', src: 'art/study/house.webp',       ko: '집' },
      { emoji: '🚪', word: '문', src: 'art/study/door.webp',       ko: '문' },
      { emoji: '🪟', word: '창문', src: 'art/study/window.webp',     ko: '창문' },
      { emoji: '🪑', word: '의자', src: 'art/study/chair.webp',     ko: '의자' },
      { emoji: '🛏️', word: '침대', src: 'art/study/bed.webp',     ko: '침대' },
      { emoji: '🛋️', word: '소파', src: 'art/study/sofa.webp',     ko: '소파' },
      { emoji: '⏰', word: '시계', src: 'art/study/clock.webp',     ko: '시계' },
      { emoji: '📺', word: '텔레비전', src: 'art/study/tv.webp', ko: '텔레비전' },
      { emoji: '📞', word: '전화', src: 'art/study/phone.webp',     ko: '전화' },
      { emoji: '💡', word: '전등', src: 'art/study/lamp.webp',     ko: '전등' },
      { emoji: '🪞', word: '거울', src: 'art/study/mirror.webp',     ko: '거울' },
      { emoji: '🧼', word: '비누', src: 'art/study/soap.webp',     ko: '비누' },
      { emoji: '🪥', word: '칫솔', src: 'art/study/toothbrush.webp',     ko: '칫솔' },
      { emoji: '🛁', word: '욕조', src: 'art/study/bathtub.webp',     ko: '욕조' }
    ]
  },

  {
    id: 'ko-school',
    art: 'art/korean/school.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '유치원 물건',
    icon: '🎒',
    lang: 'ko-KR',
    items: [
      { emoji: '✏️', word: '연필', src: 'art/study/pencil.webp',   ko: '연필' },
      { emoji: '🖍️', word: '크레용', src: 'art/study/crayon.webp', ko: '크레용' },
      { emoji: '🖌️', word: '붓', src: 'art/study/brush.webp',     ko: '붓' },
      { emoji: '🎨', word: '물감', src: 'art/study/paint.webp',   ko: '물감' },
      { emoji: '✂️', word: '가위', src: 'art/study/scissors.webp',   ko: '가위' },
      { emoji: '📏', word: '자', src: 'art/study/ruler.webp',     ko: '자' },
      { emoji: '📓', word: '공책', src: 'art/study/notebook.webp',   ko: '공책' },
      { emoji: '📚', word: '책', src: 'art/study/book.webp',     ko: '책' },
      { emoji: '📄', word: '종이', src: 'art/study/paper.webp',   ko: '종이' },
      { emoji: '🧴', word: '풀', src: 'art/study/glue.webp',     ko: '풀' },
      { emoji: '🎵', word: '노래', src: 'art/study/song.webp',   ko: '노래' },
      { emoji: '⚽', word: '공', src: 'art/study/ball.webp',     ko: '공' }
    ]
  },

  {
    id: 'ko-feeling',
    art: 'art/korean/feeling.webp',
    subject: '한글',
    group: '낱말 공부',
    title: '기분',
    icon: '😊',
    lang: 'ko-KR',
    items: [
      { emoji: '😀', word: '기뻐요', src: 'art/study/happy.webp',     ko: '기뻐요' },
      { emoji: '😢', word: '슬퍼요', src: 'art/study/sad.webp',     ko: '슬퍼요' },
      { emoji: '😠', word: '화나요', src: 'art/study/angry.webp',     ko: '화나요' },
      { emoji: '😲', word: '놀랐어요', src: 'art/study/surprised.webp',   ko: '놀랐어요' },
      { emoji: '😨', word: '무서워요', src: 'art/study/scared.webp',   ko: '무서워요' },
      { emoji: '😴', word: '졸려요', src: 'art/study/sleepy.webp',     ko: '졸려요' },
      { emoji: '🤒', word: '아파요', src: 'art/study/sick.webp',     ko: '아파요' },
      { emoji: '😋', word: '맛있어요', src: 'art/study/yummy.webp',   ko: '맛있어요' },
      { emoji: '🥰', word: '좋아요', src: 'art/study/love.webp',     ko: '좋아요' },
      { emoji: '😅', word: '부끄러워요', src: 'art/study/shy.webp', ko: '부끄러워요' }
    ]
  },

  {
    id: 'world-flags',
    subject: '세계',
    title: '국기',
    icon: '🚩',
    lang: 'en-US',           // word 에 적힌 영어 이름의 언어 (wordKo 때문에 지금은 화면에 안 나옵니다)
    wordKo: true,            // 세 놀이 모두 우리말 나라 이름으로
    items: [
      /* 아시아 47 */
      { emoji: '🇦🇫', word: 'Afghanistan',              ko: '아프가니스탄' },
      { emoji: '🇦🇲', word: 'Armenia',                  ko: '아르메니아' },
      { emoji: '🇦🇿', word: 'Azerbaijan',               ko: '아제르바이잔' },
      { emoji: '🇧🇭', word: 'Bahrain',                  ko: '바레인' },
      { emoji: '🇧🇩', word: 'Bangladesh',               ko: '방글라데시' },
      { emoji: '🇧🇹', word: 'Bhutan',                   ko: '부탄' },
      { emoji: '🇧🇳', word: 'Brunei',                   ko: '브루나이' },
      { emoji: '🇰🇭', word: 'Cambodia',                 ko: '캄보디아' },
      { emoji: '🇨🇳', word: 'China',                    ko: '중국' },
      { emoji: '🇨🇾', word: 'Cyprus',                   ko: '키프로스' },
      { emoji: '🇬🇪', word: 'Georgia',                  ko: '조지아' },
      { emoji: '🇮🇳', word: 'India',                    ko: '인도' },
      { emoji: '🇮🇩', word: 'Indonesia',                ko: '인도네시아' },
      { emoji: '🇮🇷', word: 'Iran',                     ko: '이란' },
      { emoji: '🇮🇶', word: 'Iraq',                     ko: '이라크' },
      { emoji: '🇮🇱', word: 'Israel',                   ko: '이스라엘' },
      { emoji: '🇯🇵', word: 'Japan',                    ko: '일본' },
      { emoji: '🇯🇴', word: 'Jordan',                   ko: '요르단' },
      { emoji: '🇰🇿', word: 'Kazakhstan',               ko: '카자흐스탄' },
      { emoji: '🇰🇼', word: 'Kuwait',                   ko: '쿠웨이트' },
      { emoji: '🇰🇬', word: 'Kyrgyzstan',               ko: '키르기스스탄' },
      { emoji: '🇱🇦', word: 'Laos',                     ko: '라오스' },
      { emoji: '🇱🇧', word: 'Lebanon',                  ko: '레바논' },
      { emoji: '🇲🇾', word: 'Malaysia',                 ko: '말레이시아' },
      { emoji: '🇲🇻', word: 'the Maldives',             ko: '몰디브' },
      { emoji: '🇲🇳', word: 'Mongolia',                 ko: '몽골' },
      { emoji: '🇲🇲', word: 'Myanmar',                  ko: '미얀마' },
      { emoji: '🇳🇵', word: 'Nepal',                    ko: '네팔' },
      { emoji: '🇰🇵', word: 'North Korea',              ko: '북한' },
      { emoji: '🇴🇲', word: 'Oman',                     ko: '오만' },
      { emoji: '🇵🇰', word: 'Pakistan',                 ko: '파키스탄' },
      { emoji: '🇵🇭', word: 'the Philippines',          ko: '필리핀' },
      { emoji: '🇶🇦', word: 'Qatar',                    ko: '카타르' },
      { emoji: '🇸🇦', word: 'Saudi Arabia',             ko: '사우디아라비아' },
      { emoji: '🇸🇬', word: 'Singapore',                ko: '싱가포르' },
      { emoji: '🇰🇷', word: 'South Korea',              ko: '대한민국' },
      { emoji: '🇱🇰', word: 'Sri Lanka',                ko: '스리랑카' },
      { emoji: '🇸🇾', word: 'Syria',                    ko: '시리아' },
      { emoji: '🇹🇯', word: 'Tajikistan',               ko: '타지키스탄' },
      { emoji: '🇹🇭', word: 'Thailand',                 ko: '태국' },
      { emoji: '🇹🇱', word: 'Timor-Leste',              ko: '동티모르' },
      { emoji: '🇹🇷', word: 'Turkiye',                  ko: '튀르키예' },
      { emoji: '🇹🇲', word: 'Turkmenistan',             ko: '투르크메니스탄' },
      { emoji: '🇦🇪', word: 'the United Arab Emirates', ko: '아랍에미리트' },
      { emoji: '🇺🇿', word: 'Uzbekistan',               ko: '우즈베키스탄' },
      { emoji: '🇻🇳', word: 'Vietnam',                  ko: '베트남' },
      { emoji: '🇾🇪', word: 'Yemen',                    ko: '예멘' },

      /* 유럽 43 */
      { emoji: '🇦🇱', word: 'Albania',                ko: '알바니아' },
      { emoji: '🇦🇩', word: 'Andorra',                ko: '안도라' },
      { emoji: '🇦🇹', word: 'Austria',                ko: '오스트리아' },
      { emoji: '🇧🇾', word: 'Belarus',                ko: '벨라루스' },
      { emoji: '🇧🇪', word: 'Belgium',                ko: '벨기에' },
      { emoji: '🇧🇦', word: 'Bosnia and Herzegovina', ko: '보스니아 헤르체고비나' },
      { emoji: '🇧🇬', word: 'Bulgaria',               ko: '불가리아' },
      { emoji: '🇭🇷', word: 'Croatia',                ko: '크로아티아' },
      { emoji: '🇨🇿', word: 'Czechia',                ko: '체코' },
      { emoji: '🇩🇰', word: 'Denmark',                ko: '덴마크' },
      { emoji: '🇪🇪', word: 'Estonia',                ko: '에스토니아' },
      { emoji: '🇫🇮', word: 'Finland',                ko: '핀란드' },
      { emoji: '🇫🇷', word: 'France',                 ko: '프랑스' },
      { emoji: '🇩🇪', word: 'Germany',                ko: '독일' },
      { emoji: '🇬🇷', word: 'Greece',                 ko: '그리스' },
      { emoji: '🇭🇺', word: 'Hungary',                ko: '헝가리' },
      { emoji: '🇮🇸', word: 'Iceland',                ko: '아이슬란드' },
      { emoji: '🇮🇪', word: 'Ireland',                ko: '아일랜드' },
      { emoji: '🇮🇹', word: 'Italy',                  ko: '이탈리아' },
      { emoji: '🇱🇻', word: 'Latvia',                 ko: '라트비아' },
      { emoji: '🇱🇮', word: 'Liechtenstein',          ko: '리히텐슈타인' },
      { emoji: '🇱🇹', word: 'Lithuania',              ko: '리투아니아' },
      { emoji: '🇱🇺', word: 'Luxembourg',             ko: '룩셈부르크' },
      { emoji: '🇲🇹', word: 'Malta',                  ko: '몰타' },
      { emoji: '🇲🇩', word: 'Moldova',                ko: '몰도바' },
      { emoji: '🇲🇨', word: 'Monaco',                 ko: '모나코' },
      { emoji: '🇲🇪', word: 'Montenegro',             ko: '몬테네그로' },
      { emoji: '🇳🇱', word: 'the Netherlands',        ko: '네덜란드' },
      { emoji: '🇲🇰', word: 'North Macedonia',        ko: '북마케도니아' },
      { emoji: '🇳🇴', word: 'Norway',                 ko: '노르웨이' },
      { emoji: '🇵🇱', word: 'Poland',                 ko: '폴란드' },
      { emoji: '🇵🇹', word: 'Portugal',               ko: '포르투갈' },
      { emoji: '🇷🇴', word: 'Romania',                ko: '루마니아' },
      { emoji: '🇷🇺', word: 'Russia',                 ko: '러시아' },
      { emoji: '🇸🇲', word: 'San Marino',             ko: '산마리노' },
      { emoji: '🇷🇸', word: 'Serbia',                 ko: '세르비아' },
      { emoji: '🇸🇰', word: 'Slovakia',               ko: '슬로바키아' },
      { emoji: '🇸🇮', word: 'Slovenia',               ko: '슬로베니아' },
      { emoji: '🇪🇸', word: 'Spain',                  ko: '스페인' },
      { emoji: '🇸🇪', word: 'Sweden',                 ko: '스웨덴' },
      { emoji: '🇨🇭', word: 'Switzerland',            ko: '스위스' },
      { emoji: '🇺🇦', word: 'Ukraine',                ko: '우크라이나' },
      { emoji: '🇬🇧', word: 'the United Kingdom',     ko: '영국' },

      /* 아프리카 54 */
      { emoji: '🇩🇿', word: 'Algeria',                      ko: '알제리' },
      { emoji: '🇦🇴', word: 'Angola',                       ko: '앙골라' },
      { emoji: '🇧🇯', word: 'Benin',                        ko: '베냉' },
      { emoji: '🇧🇼', word: 'Botswana',                     ko: '보츠와나' },
      { emoji: '🇧🇫', word: 'Burkina Faso',                 ko: '부르키나파소' },
      { emoji: '🇧🇮', word: 'Burundi',                      ko: '부룬디' },
      { emoji: '🇨🇻', word: 'Cabo Verde',                   ko: '카보베르데' },
      { emoji: '🇨🇲', word: 'Cameroon',                     ko: '카메룬' },
      { emoji: '🇨🇫', word: 'the Central African Republic', ko: '중앙아프리카공화국' },
      { emoji: '🇹🇩', word: 'Chad',                         ko: '차드' },
      { emoji: '🇰🇲', word: 'the Comoros',                  ko: '코모로' },
      { emoji: '🇨🇬', word: 'the Republic of the Congo',    ko: '콩고공화국' },
      { emoji: '🇨🇩', word: 'DR Congo',                     ko: '콩고민주공화국' },
      { emoji: '🇨🇮', word: 'Ivory Coast',                  ko: '코트디부아르' },
      { emoji: '🇩🇯', word: 'Djibouti',                     ko: '지부티' },
      { emoji: '🇪🇬', word: 'Egypt',                        ko: '이집트' },
      { emoji: '🇬🇶', word: 'Equatorial Guinea',            ko: '적도기니' },
      { emoji: '🇪🇷', word: 'Eritrea',                      ko: '에리트레아' },
      { emoji: '🇸🇿', word: 'Eswatini',                     ko: '에스와티니' },
      { emoji: '🇪🇹', word: 'Ethiopia',                     ko: '에티오피아' },
      { emoji: '🇬🇦', word: 'Gabon',                        ko: '가봉' },
      { emoji: '🇬🇲', word: 'the Gambia',                   ko: '감비아' },
      { emoji: '🇬🇭', word: 'Ghana',                        ko: '가나' },
      { emoji: '🇬🇳', word: 'Guinea',                       ko: '기니' },
      { emoji: '🇬🇼', word: 'Guinea-Bissau',                ko: '기니비사우' },
      { emoji: '🇰🇪', word: 'Kenya',                        ko: '케냐' },
      { emoji: '🇱🇸', word: 'Lesotho',                      ko: '레소토' },
      { emoji: '🇱🇷', word: 'Liberia',                      ko: '라이베리아' },
      { emoji: '🇱🇾', word: 'Libya',                        ko: '리비아' },
      { emoji: '🇲🇬', word: 'Madagascar',                   ko: '마다가스카르' },
      { emoji: '🇲🇼', word: 'Malawi',                       ko: '말라위' },
      { emoji: '🇲🇱', word: 'Mali',                         ko: '말리' },
      { emoji: '🇲🇷', word: 'Mauritania',                   ko: '모리타니' },
      { emoji: '🇲🇺', word: 'Mauritius',                    ko: '모리셔스' },
      { emoji: '🇲🇦', word: 'Morocco',                      ko: '모로코' },
      { emoji: '🇲🇿', word: 'Mozambique',                   ko: '모잠비크' },
      { emoji: '🇳🇦', word: 'Namibia',                      ko: '나미비아' },
      { emoji: '🇳🇪', word: 'Niger',                        ko: '니제르' },
      { emoji: '🇳🇬', word: 'Nigeria',                      ko: '나이지리아' },
      { emoji: '🇷🇼', word: 'Rwanda',                       ko: '르완다' },
      { emoji: '🇸🇹', word: 'Sao Tome and Principe',        ko: '상투메 프린시페' },
      { emoji: '🇸🇳', word: 'Senegal',                      ko: '세네갈' },
      { emoji: '🇸🇨', word: 'the Seychelles',               ko: '세이셸' },
      { emoji: '🇸🇱', word: 'Sierra Leone',                 ko: '시에라리온' },
      { emoji: '🇸🇴', word: 'Somalia',                      ko: '소말리아' },
      { emoji: '🇿🇦', word: 'South Africa',                 ko: '남아프리카공화국' },
      { emoji: '🇸🇸', word: 'South Sudan',                  ko: '남수단' },
      { emoji: '🇸🇩', word: 'Sudan',                        ko: '수단' },
      { emoji: '🇹🇿', word: 'Tanzania',                     ko: '탄자니아' },
      { emoji: '🇹🇬', word: 'Togo',                         ko: '토고' },
      { emoji: '🇹🇳', word: 'Tunisia',                      ko: '튀니지' },
      { emoji: '🇺🇬', word: 'Uganda',                       ko: '우간다' },
      { emoji: '🇿🇲', word: 'Zambia',                       ko: '잠비아' },
      { emoji: '🇿🇼', word: 'Zimbabwe',                     ko: '짐바브웨' },

      /* 아메리카 35 */
      { emoji: '🇦🇬', word: 'Antigua and Barbuda',              ko: '앤티가 바부다' },
      { emoji: '🇦🇷', word: 'Argentina',                        ko: '아르헨티나' },
      { emoji: '🇧🇸', word: 'the Bahamas',                      ko: '바하마' },
      { emoji: '🇧🇧', word: 'Barbados',                         ko: '바베이도스' },
      { emoji: '🇧🇿', word: 'Belize',                           ko: '벨리즈' },
      { emoji: '🇧🇴', word: 'Bolivia',                          ko: '볼리비아' },
      { emoji: '🇧🇷', word: 'Brazil',                           ko: '브라질' },
      { emoji: '🇨🇦', word: 'Canada',                           ko: '캐나다' },
      { emoji: '🇨🇱', word: 'Chile',                            ko: '칠레' },
      { emoji: '🇨🇴', word: 'Colombia',                         ko: '콜롬비아' },
      { emoji: '🇨🇷', word: 'Costa Rica',                       ko: '코스타리카' },
      { emoji: '🇨🇺', word: 'Cuba',                             ko: '쿠바' },
      { emoji: '🇩🇲', word: 'Dominica',                         ko: '도미니카연방' },
      { emoji: '🇩🇴', word: 'the Dominican Republic',           ko: '도미니카공화국' },
      { emoji: '🇪🇨', word: 'Ecuador',                          ko: '에콰도르' },
      { emoji: '🇸🇻', word: 'El Salvador',                      ko: '엘살바도르' },
      { emoji: '🇬🇩', word: 'Grenada',                          ko: '그레나다' },
      { emoji: '🇬🇹', word: 'Guatemala',                        ko: '과테말라' },
      { emoji: '🇬🇾', word: 'Guyana',                           ko: '가이아나' },
      { emoji: '🇭🇹', word: 'Haiti',                            ko: '아이티' },
      { emoji: '🇭🇳', word: 'Honduras',                         ko: '온두라스' },
      { emoji: '🇯🇲', word: 'Jamaica',                          ko: '자메이카' },
      { emoji: '🇲🇽', word: 'Mexico',                           ko: '멕시코' },
      { emoji: '🇳🇮', word: 'Nicaragua',                        ko: '니카라과' },
      { emoji: '🇵🇦', word: 'Panama',                           ko: '파나마' },
      { emoji: '🇵🇾', word: 'Paraguay',                         ko: '파라과이' },
      { emoji: '🇵🇪', word: 'Peru',                             ko: '페루' },
      { emoji: '🇰🇳', word: 'Saint Kitts and Nevis',            ko: '세인트키츠 네비스' },
      { emoji: '🇱🇨', word: 'Saint Lucia',                      ko: '세인트루시아' },
      { emoji: '🇻🇨', word: 'Saint Vincent and the Grenadines', ko: '세인트빈센트 그레나딘' },
      { emoji: '🇸🇷', word: 'Suriname',                         ko: '수리남' },
      { emoji: '🇹🇹', word: 'Trinidad and Tobago',              ko: '트리니다드 토바고' },
      { emoji: '🇺🇸', word: 'the United States',                ko: '미국' },
      { emoji: '🇺🇾', word: 'Uruguay',                          ko: '우루과이' },
      { emoji: '🇻🇪', word: 'Venezuela',                        ko: '베네수엘라' },

      /* 오세아니아 14 */
      { emoji: '🇦🇺', word: 'Australia',            ko: '호주' },
      { emoji: '🇫🇯', word: 'Fiji',                 ko: '피지' },
      { emoji: '🇰🇮', word: 'Kiribati',             ko: '키리바시' },
      { emoji: '🇲🇭', word: 'the Marshall Islands', ko: '마셜제도' },
      { emoji: '🇫🇲', word: 'Micronesia',           ko: '미크로네시아' },
      { emoji: '🇳🇷', word: 'Nauru',                ko: '나우루' },
      { emoji: '🇳🇿', word: 'New Zealand',          ko: '뉴질랜드' },
      { emoji: '🇵🇼', word: 'Palau',                ko: '팔라우' },
      { emoji: '🇵🇬', word: 'Papua New Guinea',     ko: '파푸아뉴기니' },
      { emoji: '🇼🇸', word: 'Samoa',                ko: '사모아' },
      { emoji: '🇸🇧', word: 'the Solomon Islands',  ko: '솔로몬제도' },
      { emoji: '🇹🇴', word: 'Tonga',                ko: '통가' },
      { emoji: '🇹🇻', word: 'Tuvalu',               ko: '투발루' },
      { emoji: '🇻🇺', word: 'Vanuatu',              ko: '바누아투' }
    ]
  }
];


/* =========================================================================
 * 수업 데이터를 쓰지 않고 따로 만든 카드
 *
 * 위 수업들과 똑같이 과목 페이지에 나옵니다.
 * 수업 카드와 같은 층이므로 '무엇을 배우나' 를 제목으로 씁니다.
 *
 *  subject : 어느 과목에 넣을지
 *  meta    : 카드 아래 한 줄 설명
 *  href    : 눌렀을 때 갈 주소
 *  bestKey : 최고 기록을 저장해 둔 이름 (없으면 ⭐ 를 안 보여줍니다)
 *  bestUnit: 최고 기록을 '3/5' 가 아니라 '3단계' 처럼 보여 주고 싶을 때의 단위
 *  books   : true 면 이 카드 대신 js/books.js 의 책마다 카드가 한 장씩 나옵니다
 *            (표지 이모지 · 영어 제목 · 우리말 제목, 누르면 book.html?book=<id>). 영어 그림책 카드가 씁니다.
 *  top     : true 면 묶음(group) 안이 아니라 과목 페이지의 **묶음 카드 옆**에 바로 놓입니다
 *            (groups 가 있는 과목에서만 뜻이 있습니다). 어느 묶음에도 안 어울리는 카드에 씁니다 — 알파벳 쓰기.
 * ========================================================================= */

window.PAGES = [
  {
    subject: '영어',
    group: '문장·놀이',
    title: '마을 지도',
    icon: '🗺️',
    meta: '마을 시설 이름을 익혀요',
    art: 'art/english/menu-town.webp',
    href: 'town.html',
    bestKey: 'daniland.best.town'
  },

  {
    subject: '영어',
    group: '문장·놀이',
    title: '할머니 섬 여행',
    icon: '🏝️',
    meta: '탈것을 골라 할머니 섬에 가요',
    art: 'art/english/menu-trip.webp',
    href: 'trip.html',
    bestKey: 'daniland.best.trip'
  },

  {
    subject: '영어',
    group: '문장·놀이',
    title: '탈것 타기',
    icon: '🚏',
    meta: 'get on 일까 get in 일까',
    href: 'ride.html',
    art: 'art/english/menu-ride.webp',
    bestKey: 'daniland.best.ride'
  },

  {
    subject: '영어',
    group: '문장·놀이',
    title: '아이스크림 주문',
    icon: '🍦',
    meta: '영어로 주문을 듣고 만들어요',
    href: 'order.html',
    art: 'art/english/menu-order.webp',
    bestKey: 'daniland.best.order'
  },

  // 낱말은 위 '단어 공부' 수업들에서 그대로 읽어 옵니다 (js/wordquiz.js) — 수업에 낱말을 더하면 퀴즈도 늡니다.
  {
    subject: '영어',
    group: '문장·놀이',
    title: '단어 퀴즈',
    icon: '🧠',
    meta: '배운 낱말이 섞여 나와요',
    href: 'wordquiz.html',
    art: 'art/english/menu-wordquiz.webp',
    bestKey: 'daniland.best.wordquiz'
  },

  // 문장은 js/speak-sentences.js 에 — 받아쓰기(Web Speech API)로 낱말마다 견줍니다. 안드로이드 크롬 + 인터넷이 있어야 해요.
  {
    subject: '영어',
    group: '문장·놀이',
    title: '따라 말하기',
    icon: '🎤',
    meta: '듣고 따라 말하면 낱말마다 맞았나 봐요',
    href: 'speak.html',
    art: 'art/english/menu-speak.webp',
    bestKey: 'daniland.best.speak'
  },

  {
    subject: '영어',
    group: '책 읽기',
    title: '영어 그림책',
    icon: '📚',
    meta: '읽어 주는 책 · 내가 만드는 책',
    href: 'book.html',
    books: true          // 이 카드 한 장이 아니라, js/books.js 의 책마다 카드 한 장씩 펼쳐집니다
  },

  {
    subject: '세계',
    title: '세계 지도',
    icon: '🗺️',
    meta: '나라 이름과 그곳에 있는 것',
    art: 'art/world.webp',
    href: 'world.html',
    bestKey: 'daniland.best.world'
  },

  {
    subject: '세계',
    title: '유럽',
    icon: '🇪🇺',
    meta: '지도에서 나라 열여덟 곳 찾기 · 나라 이야기 · 국기',
    art: 'art/europe.webp',
    href: 'europe.html',
    bestKey: 'daniland.best.europe'
  },

  {
    subject: '세계',
    title: '스웨덴',
    icon: '🇸🇪',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-sweden.webp',
    href: 'country.html?country=sweden',
    bestKey: 'daniland.best.sweden'
  },

  {
    subject: '세계',
    title: '그리스',
    icon: '🇬🇷',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-greece.webp',
    href: 'country.html?country=greece',
    bestKey: 'daniland.best.greece'
  },

  {
    subject: '세계',
    title: '독일',
    icon: '🇩🇪',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-germany.webp',
    href: 'country.html?country=germany',
    bestKey: 'daniland.best.germany'
  },

  {
    subject: '세계',
    title: '프랑스',
    icon: '🇫🇷',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-france.webp',
    href: 'country.html?country=france',
    bestKey: 'daniland.best.france'
  },

  {
    subject: '세계',
    title: '노르웨이',
    icon: '🇳🇴',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-norway.webp',
    href: 'country.html?country=norway',
    bestKey: 'daniland.best.norway'
  },

  {
    subject: '세계',
    title: '스페인',
    icon: '🇪🇸',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-spain.webp',
    href: 'country.html?country=spain',
    bestKey: 'daniland.best.spain'
  },

  {
    subject: '세계',
    title: '덴마크',
    icon: '🇩🇰',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-denmark.webp',
    href: 'country.html?country=denmark',
    bestKey: 'daniland.best.denmark'
  },

  {
    subject: '세계',
    title: '일본',
    icon: '🇯🇵',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-japan.webp',
    href: 'country.html?country=japan',
    bestKey: 'daniland.best.japan'
  },

  {
    subject: '세계',
    title: '미국',
    icon: '🇺🇸',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-usa.webp',
    href: 'country.html?country=usa',
    bestKey: 'daniland.best.usa'
  },

  {
    subject: '세계',
    title: '멕시코',
    icon: '🇲🇽',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-mexico.webp',
    href: 'country.html?country=mexico',
    bestKey: 'daniland.best.mexico'
  },

  {
    subject: '세계',
    title: '이탈리아',
    icon: '🇮🇹',
    meta: '알아보기 · 무엇이 있을까 · 퀴즈',
    art: 'art/country-italy.webp',
    href: 'country.html?country=italy',
    bestKey: 'daniland.best.italy'
  },

  /* 우주 — 까만 화면에 태양계를 3D 로 그리고, 행성을 누르면 planet.html 로 넘어갑니다.
     행성 하나하나는 PAGES 에 안 적습니다 — 태양계 화면이 곧 목록이라서요. */
  {
    subject: '우주',
    title: '태양계',
    icon: '🪐',
    meta: '3D 우주 구경 · 행성 찾기 · 퀴즈',
    art: 'art/space/card-solar.webp',
    href: 'space.html',
    bestKey: 'daniland.best.space'
  },

  {
    subject: '우주',
    title: '별의 일생',
    icon: '⭐',
    meta: '별 키우기 · 순서 맞추기 · 퀴즈',
    art: 'art/space/card-star.webp',
    href: 'star.html',
    bestKey: 'daniland.best.star'
  },

  {
    subject: '우주',
    title: '낮과 밤·계절',
    icon: '🌍',
    meta: '자전·공전 이야기 · 돌려 보기 · 퀴즈 · 다른 행성',
    art: 'art/space/card-earth.webp',
    href: 'earth.html',
    bestKey: 'daniland.best.earth'
  },

  {
    subject: '우주',
    title: '우주 쓰레기',
    icon: '🛰️',
    meta: '지구 둘레 구경하기 · 그물로 청소하기 · 퀴즈 · 피하기',
    art: 'art/space/card-debris.webp',
    href: 'debris.html',
    bestKey: 'daniland.best.debris'
  },

  {
    subject: '우주',
    title: '대기권',
    icon: '🌤️',
    meta: '땅에서 우주까지 올라가 보기 · 왜 불탈까 · 어디에 있을까',
    art: 'art/space/card-atmos.webp',
    href: 'atmosphere.html',
    bestKey: 'daniland.best.air'
  },

  {
    subject: '우주',
    title: '로켓 만들기',
    icon: '🔧',
    meta: '단·연료통·엔진을 골라 쏘아 올리기 · 어떻게 날까 · 로켓 속',
    art: 'art/space/card-rocket-build.webp',
    href: 'rocket.html',
    bestKey: 'daniland.best.rocket'
  },

  {
    subject: '우주',
    title: '로켓 쏘기',
    icon: '🚀',
    meta: '옆으로 쏘면 떨어질까 돌까 · 임무',
    art: 'art/space/card-rocket.webp',
    href: 'orbit.html',
    bestKey: 'daniland.best.orbit'
  },

  {
    subject: '우주',
    title: '행성에서 점프',
    icon: '🦘',
    meta: '달·화성·목성에서 폴짝 · 저울 숫자 · 퀴즈',
    art: 'art/space/card-jump.webp',
    href: 'jump.html',
    bestKey: 'daniland.best.jump'
  },

  {
    subject: '우주',
    title: '달',
    icon: '🌙',
    meta: '달의 모양 (오늘 달부터) · 일식·월식 · 퀴즈',
    art: 'art/space/card-moon.webp',
    href: 'moon.html',
    bestKey: 'daniland.best.moon'
  },

  {
    subject: '우주',
    title: '별자리',
    icon: '✨',
    meta: '별 잇기 · 오늘 밤 서울 하늘 · 퀴즈',
    art: 'art/space/card-constellation.webp',
    href: 'constellation.html',
    bestKey: 'daniland.best.sky'
  },

  {
    subject: '우주',
    title: '우주정거장의 하루',
    icon: '👩‍🚀',
    meta: '먹고 자고 씻기 구경 · 둥둥 놀이 · 퀴즈',
    art: 'art/space/card-iss.webp',
    href: 'iss.html',
    bestKey: 'daniland.best.iss'
  },

  /* 과학 — 직접 해 보고 결과를 보는 밝은 화면들 (2026-11-23, 자석·그림자와 빛·물의 세 모습은 2026-12-01). 일곱 장이 되어 2026-12-01 묶음 셋으로 나눔. */
  {
    subject: '과학',
    group: '힘과 에너지',
    title: '전기 회로',
    icon: '💡',
    meta: '전선을 이어 불 켜기 · 한 줄과 갈래 · 통할까 안 통할까 · 마음대로',
    art: 'art/science/circuit.webp',
    href: 'circuit.html',
    bestKey: 'daniland.best.circuit'
  },

  {
    subject: '과학',
    group: '물질',
    title: '뜰까 가라앉을까',
    icon: '🛟',
    meta: '맞혀 보기 · 소금물 달걀 · 찰흙 배',
    art: 'art/science/float.webp',
    href: 'float.html',
    bestKey: 'daniland.best.float'
  },

  {
    subject: '과학',
    group: '생명',
    title: '한살이',
    icon: '🐛',
    meta: '나비·개구리·닭·강낭콩·잠자리가 자라는 차례',
    art: 'art/science/life.webp',
    href: 'life.html',
    bestKey: 'daniland.best.life'
  },

  {
    subject: '과학',
    group: '생명',
    title: '우리 몸',
    icon: '🫀',
    meta: '몸 속 구경 · 제자리 찾기 · 음식의 여행 · 심장과 피 · 퀴즈',
    art: 'art/science/insides.webp',
    href: 'insides.html',
    bestKey: 'daniland.best.insides'
  },

  {
    subject: '과학',
    group: '생명',
    title: '먹이사슬',
    icon: '🐸',
    meta: '누가 누구를 먹을까 · 하나가 사라지면? · 다니의 들판 · 퀴즈',
    art: 'art/science/food.webp',
    href: 'food.html',
    bestKey: 'daniland.best.food'
  },

  {
    subject: '과학',
    group: '힘과 에너지',
    title: '자석',
    icon: '🧲',
    meta: '붙을까 안 붙을까 · N극과 S극 · 철가루와 나침반',
    art: 'art/science/magnet.webp',
    href: 'magnet.html',
    bestKey: 'daniland.best.magnet'
  },

  {
    subject: '과학',
    group: '힘과 에너지',
    title: '그림자와 빛',
    icon: '🔦',
    meta: '그림자 크기 · 빛이 통할까 · 해 그림자',
    art: 'art/science/shadow.webp',
    href: 'shadow.html',
    bestKey: 'daniland.best.shadow'
  },

  {
    subject: '과학',
    group: '힘과 에너지',
    title: '소리',
    icon: '🥁',
    meta: '떨려야 소리가 나요 · 물병 실로폰 · 무엇을 타고 갈까 · 퀴즈',
    art: 'art/science/sound.webp',
    href: 'sound.html',
    bestKey: 'daniland.best.sound'
  },

  {
    subject: '과학',
    group: '물질',
    title: '물의 세 모습',
    icon: '💧',
    meta: '얼음·물·수증기 데우고 식히기 · 빨래 말리기 · 퀴즈',
    art: 'art/science/water.webp',
    href: 'water.html',
    bestKey: 'daniland.best.water'
  },

  {
    subject: '과학',
    group: '지구',
    title: '지진과 화산',
    icon: '🌋',
    meta: '땅속 탐험 · 지진 만들기 · 화산 터뜨리기 · 쓰나미 · 퀴즈',
    art: 'art/science/quake.webp',
    href: 'quake.html',
    bestKey: 'daniland.best.quake'
  },

  {
    subject: '과학',
    group: '지구',
    title: '물의 순환',
    icon: '🌧️',
    meta: '방울이 여행 (바다 → 하늘 → 땅 → 바다) · 작은 하늘 실험 · 퀴즈',
    art: 'art/science/cycle.webp',
    href: 'cycle.html',
    bestKey: 'daniland.best.cycle'
  },

  {
    subject: '과학',
    group: '지구',
    title: '바다 탐험',
    icon: '🐋',
    meta: '잠수함 타고 바다에서 가장 깊은 곳까지 · 퀴즈',
    art: 'art/science/sea.webp',
    href: 'sea.html',
    bestKey: 'daniland.best.sea'
  },

  // 사회 (2026-12-08) — 카드 넷 모두 다니가 주인공 (js/dani.js), 뼈대는 js/playkit.js
  {
    subject: '사회',
    title: '다니의 안전 대장',
    icon: '🛡️',
    meta: '할머니 댁 가는 길 — 신호등·낯선 사람·불·지진 · 퀴즈',
    art: 'art/safety.webp',
    href: 'safety.html',
    bestKey: 'daniland.best.safety'
  },
  {
    subject: '사회',
    title: '다니의 시장 보기',
    icon: '🛒',
    meta: '심부름 쪽지 들고 가게 넷 — 100원으로 · 모아서 내기 · 거스름돈 · 퀴즈',
    art: 'art/shop.webp',
    href: 'shop.html',
    bestKey: 'daniland.best.shop'
  },
  {
    subject: '사회',
    title: '다니의 직업 체험',
    icon: '👷',
    meta: '소방관 · 의사 · 요리사 · 경찰관 · 퀴즈',
    art: 'art/job.webp',
    href: 'job.html',
    bestKey: 'daniland.best.job'
  },
  {
    subject: '사회',
    title: '다니의 명절',
    icon: '🎍',
    meta: '설날 아침 · 송편 빚기 · 윷놀이 · 퀴즈',
    href: 'holiday.html',
    art: 'art/holiday.webp',
    bestKey: 'daniland.best.holiday'
  },

  {
    subject: '한글',
    group: '글자 쓰기·만들기',
    title: '글자 쓰기',
    art: 'art/korean/write.webp',
    icon: '✏️',
    meta: '획순대로 따라 써요',
    href: 'write.html',
    bestKey: 'daniland.best.write'
  },

  // 같은 글자 쓰기 화면을 영어 과목에서도 엽니다 — ?lang=en 이면 알파벳 묶음만 보이고
  // ← 가 영어로 돌아갑니다. 위 한글 카드보다 뒤에 있어야 합니다 (Catalog.backHref 가 앞에서부터 찾음).
  // 어느 묶음에도 안 어울려서(낱말도 문장도 아님) 묶음 카드 옆에 바로 둡니다 (top).
  {
    subject: '영어',
    top: true,
    title: '알파벳 쓰기',
    icon: '✏️',
    meta: 'A 부터 z 까지 획순대로 따라 써요',
    href: 'write.html?lang=en',
    art: 'art/english/writing.webp',
    bestKey: 'daniland.best.write.en'
  },

  // 알파벳 26개의 글자 소리 — 진짜 소리 파일(sounds/phonics/, CC0)을 쓰는 첫 화면입니다 (js/phonics.js 머리 주석).
  {
    subject: '영어',
    group: '파닉스',
    title: '글자 소리',
    icon: '🔤',
    meta: '글자를 누르면 소리가 나요',
    art: 'art/english/phonics.webp',
    href: 'phonics.html'   // 점수 없는 둘러보기라 bestKey 없음 — 들어 본 글자는 daniland.phonics.heard
  },

  // 몸의 부위는 '어디인지' 가 곧 뜻이라 낱말 카드에 안 담깁니다 — 마을 지도처럼
  // 그림 한 장 위에 단추를 얹었습니다 (js/body.js 머리 주석).
  {
    subject: '영어',
    group: '단어 공부',
    title: '몸 이름',
    icon: '🧍',
    meta: '13개',   // 다른 낱말 수업 카드처럼 낱말 수 — js/body-parts.js 의 BODY_PARTS 수 (부위를 더하면 같이 고치세요)
    href: 'body.html',
    art: 'art/english/body.webp',
    bestKey: 'daniland.best.body'
  },

  // 같은 화면의 세 번째 카드 — 영어 수업의 낱말을 소문자 획으로 씁니다.
  // 위 '알파벳 쓰기' 카드보다 뒤에 있어야 합니다 (Catalog.backHref 가 href 앞머리로 앞에서부터 찾음).
  // '단어 쓰기' 카드는 2026-12-09 없앴습니다 — 낱말 수업마다의 '낱말 쓰기' 놀이가 됨 (game.js · write.js ?lesson=).

  {
    subject: '한글',
    group: '글자 쓰기·만들기',
    title: '글자 만들기',
    art: 'art/korean/make.webp',
    icon: '🧩',
    meta: '자음과 모음을 붙여요',
    href: 'make.html',
    bestKey: 'daniland.best.make'
  },

  {
    subject: '수학',
    group: '세기·비교',
    title: '세어 보기',
    icon: '🔢',
    meta: '그림을 세어요',
    href: 'numbers.html?act=count',
    art: 'art/math/count.webp',
    bestKey: 'daniland.best.numbers.count'
  },
  {
    subject: '수학',
    group: '세기·비교',
    title: '같은 개수 찾기',
    icon: '🍎',
    meta: '숫자만큼 찾아요',
    href: 'numbers.html?act=group',
    art: 'art/math/group.webp',
    bestKey: 'daniland.best.numbers.group'
  },
  {
    subject: '수학',
    group: '세기·비교',
    title: '더 많은 것',
    icon: '⚖️',
    meta: '어느 쪽이 많을까',
    href: 'numbers.html?act=more',
    art: 'art/math/more.webp',
    bestKey: 'daniland.best.numbers.more'
  },
  {
    subject: '수학',
    group: '덧셈·뺄셈',
    title: '가르기·모으기',
    icon: '🍬',
    meta: '7은 3과 몇?',
    href: 'numbers.html?act=bond',
    art: 'art/math/bond.webp',
    bestKey: 'daniland.best.numbers.bond'
  },
  {
    subject: '수학',
    group: '덧셈·뺄셈',
    title: '더하기',
    icon: '➕',
    meta: '모두 몇 개?',
    href: 'numbers.html?act=plus',
    art: 'art/math/plus.webp',
    bestKey: 'daniland.best.numbers.plus'
  },
  {
    subject: '수학',
    group: '덧셈·뺄셈',
    title: '빼기',
    icon: '➖',
    meta: '몇 개 남았을까',
    href: 'numbers.html?act=minus',
    art: 'art/math/minus.webp',
    bestKey: 'daniland.best.numbers.minus'
  },
  {
    subject: '수학',
    group: '곱셈·나눗셈',
    title: '곱하기',
    icon: '✖️',
    meta: '몇 개씩 몇 묶음',
    href: 'numbers.html?act=times',
    art: 'art/math/times.webp',
    bestKey: 'daniland.best.numbers.times'
  },
  {
    subject: '수학',
    group: '곱셈·나눗셈',
    title: '나누기',
    icon: '➗',
    meta: '똑같이 나누면 몇 개씩',
    href: 'numbers.html?act=divide',
    bestKey: 'daniland.best.numbers.divide'
  },
  {
    subject: '수학',
    group: '수 순서·백 판',
    title: '수 순서',
    icon: '🪜',
    meta: '빠진 수를 찾아요',
    href: 'numbers.html?act=order',
    art: 'art/math/order.webp',
    bestKey: 'daniland.best.numbers.order'
  },
  {
    subject: '수학',
    top: true,                       // 수가 아니라 그림의 규칙이라 '수 순서·백 판' 에서 빼 묶음 카드 옆에 (2026-12-10 사용자)
    title: '패턴 잇기',
    icon: '🔁',
    meta: '다음에 올 그림은?',
    href: 'numbers.html?act=pattern',
    art: 'art/math/pattern.webp',
    bestKey: 'daniland.best.numbers.pattern'
  },
  {
    subject: '수학',
    group: '수 순서·백 판',
    title: '백 판 놀이',
    icon: '💯',
    meta: '100까지 뛰어 세요',
    href: 'hundred.html',
    art: 'art/math/hundred.webp',
    bestKey: 'daniland.best.hundred'
  },

  // 시계 공부 — 네 장이 clock.html 한 화면을 ?act= 로 나눠 씁니다 (js/clock.js 맨 위 주석).
  {
    subject: '수학',
    group: '시계',
    title: '시계 읽기',
    icon: '🕒',
    meta: '몇 시일까?',
    href: 'clock.html?act=read',
    art: 'art/math/clock-read.webp',
    bestKey: 'daniland.best.clock.read'
  },
  {
    subject: '수학',
    group: '시계',
    title: '바늘 맞추기',
    icon: '👆',
    meta: '바늘을 돌려요',
    href: 'clock.html?act=set',
    art: 'art/math/clock-set.webp',
    bestKey: 'daniland.best.clock.set'
  },
  {
    subject: '수학',
    group: '시계',
    title: '디지털 짝',
    icon: '📟',
    meta: '4:30 은 어떤 시계?',
    href: 'clock.html?act=digital',
    art: 'art/math/clock-digital.webp',
    bestKey: 'daniland.best.clock.digital'
  },
  {
    subject: '수학',
    group: '시계',
    title: '하루 일과',
    icon: '🌞',
    meta: '몇 시에 무엇을 할까',
    href: 'clock.html?act=routine',
    art: 'art/math/clock-routine.webp',
    bestKey: 'daniland.best.clock.routine'
  },

  // 모양 — 석 장이 shape.html 한 화면을 ?act= 로 나눠 씁니다 (js/shape.js 맨 위 주석).
  {
    subject: '수학',
    group: '모양',
    title: '평면 모양',
    icon: '🔺',
    meta: '세모를 찾아요',
    href: 'shape.html?act=flat',
    art: 'art/math/shape-flat.webp',
    bestKey: 'daniland.best.shape.flat'
  },
  {
    subject: '수학',
    group: '모양',
    title: '입체 모양',
    icon: '📦',
    meta: '상자·둥근기둥·공',
    href: 'shape.html?act=solid',
    art: 'art/math/shape-solid.webp',
    bestKey: 'daniland.best.shape.solid'
  },
  {
    subject: '수학',
    group: '모양',
    title: '쌓기나무',
    icon: '🧱',
    meta: '모두 몇 개일까?',
    href: 'shape.html?act=stack',
    art: 'art/math/shape-stack.webp',
    bestKey: 'daniland.best.shape.stack'
  },

  // 재고 견주기 — 넉 장이 measure.html 한 화면을 ?act= 로 나눠 씁니다 (js/measure.js 맨 위 주석).
  {
    subject: '수학',
    group: '재고 견주기',
    title: '길이 견주기',
    icon: '🎀',
    meta: '어느 끈이 길까?',
    href: 'measure.html?act=long',
    art: 'art/math/measure-long.webp',
    bestKey: 'daniland.best.measure.long'
  },
  {
    subject: '수학',
    group: '재고 견주기',
    title: '무게 견주기',
    icon: '🐘',
    meta: '시소가 내려간 쪽은?',
    href: 'measure.html?act=heavy',
    art: 'art/math/measure-heavy.webp',
    bestKey: 'daniland.best.measure.heavy'
  },
  {
    subject: '수학',
    group: '재고 견주기',
    title: '들이 견주기',
    icon: '🥛',
    meta: '물이 더 많이 들어갈까?',
    href: 'measure.html?act=fill',
    art: 'art/math/measure-fill.webp',
    bestKey: 'daniland.best.measure.fill'
  },
  {
    subject: '수학',
    group: '재고 견주기',
    title: '자로 재기',
    icon: '📏',
    meta: '몇 cm 일까?',
    href: 'measure.html?act=ruler',
    art: 'art/math/measure-ruler.webp',
    bestKey: 'daniland.best.measure.ruler'
  },

  {
    subject: '놀이',
    title: '그림 그리기',
    icon: '🎨',
    meta: '자유롭게 그려요',
    art: 'art/play/draw.webp',
    href: 'draw.html'
  },

  {
    subject: '놀이',
    title: '실로폰',
    icon: '🎹',
    meta: '도레미를 쳐요',
    art: 'art/play/xylo.webp',
    href: 'xylo.html'
  },

  {
    subject: '놀이',
    title: '풍선 터뜨리기',
    icon: '🎈',
    meta: '올라오는 풍선을 눌러요',
    art: 'art/play/balloon.webp',
    href: 'balloon.html',
    bestKey: 'daniland.best.balloon.level',
    bestUnit: '단계'
  },

  {
    subject: '놀이',
    title: '부수기',
    icon: '👾',
    meta: '말랑한 괴물을 쳐서 뽁! 터뜨려요',
    art: 'art/play/smash.webp',
    href: 'smash.html',
    bestKey: 'daniland.best.smash.level',
    bestUnit: '단계'
  },

  {
    subject: '놀이',
    title: '미로 찾기',
    icon: '🧭',
    meta: '길을 그어 간식까지 가요',
    art: 'art/play/maze.webp',
    href: 'maze.html',
    bestKey: 'daniland.best.maze',   // 한 번에 찾은 것 중 제일 큰 판 (칸 수)
    bestUnit: '칸 미로'
  },

  {
    subject: '놀이',
    title: '스도쿠',
    icon: '🔢',
    meta: '줄마다 네모마다 하나씩 채워요 · 4×4부터 어른 9×9까지',
    art: 'art/play/sudoku.webp',
    href: 'sudoku.html',
    bestKey: 'daniland.best.sudoku',   // 다 채워 본 제일 큰 판 (칸 수 4·6·9)
    bestUnit: '칸 판'
  },

  {
    subject: '놀이',
    title: '장애물 피하기',
    icon: '🏃',
    meta: '좌우로 피하며 깃발까지 달려요',
    art: 'art/play/dodge.webp',
    href: 'dodge.html',
    bestKey: 'daniland.best.dodge.m',   // 제일 멀리 간 거리 (순위표 1등)
    bestUnit: 'm'
  },

  {
    subject: '놀이',
    title: '구름 점프',
    icon: '☁️',
    meta: '구름을 밟고 높이높이 올라가요',
    art: 'art/play/cloud.webp',
    href: 'cloud.html',
    bestKey: 'daniland.best.cloud',   // 제일 높이 간 m (순위표 1등)
    bestUnit: 'm'
  },

  {
    subject: '놀이',
    title: '수수께끼',
    icon: '🤔',
    meta: '수수께끼·넌센스 퀴즈를 풀어요',
    art: 'art/play/riddle.webp',
    href: 'riddle.html',   // 문제는 js/riddles.js 에 있습니다
    bestKey: 'daniland.best.riddle'
  },

  {
    subject: '놀이',
    title: '코디 놀이',
    icon: '👗',
    meta: '배경·옷·소품을 골라 자유롭게 꾸며요',
    art: 'art/play/dress.webp',
    href: 'dress.html'   // 옷·배경·소품은 js/outfits.js 에 있습니다. 점수 없는 자유 놀이라 bestKey 없음
  },

  {
    subject: '놀이',
    title: '트리 꾸미기',
    icon: '🎄',
    meta: '장식을 끌어서 트리에 달아요',
    art: 'art/play/tree.webp',
    href: 'tree.html'   // 점수 없는 자유 놀이라 bestKey 없음 — 단 장식은 daniland.tree 에 남습니다
  },

  {
    subject: '놀이',
    title: '다니 마을',
    icon: '🏘️',
    meta: '가게에서 번 돈으로 집과 아파트를 지어요',
    art: 'art/play/village.webp',
    href: 'village.html',
    bestKey: 'daniland.best.village',   // 사는 이웃 수 — 지은 것은 daniland.village, 돈은 daniland.purse
    bestUnit: '명'
  },

  {
    subject: '놀이',
    title: '붕어빵 가게',
    icon: '🐟',
    meta: '붕어빵을 구워서 팔아요',
    art: 'art/play/bungeo.webp',
    href: 'bungeo.html',
    bestKey: 'daniland.best.bungeo'   // 하루에 웃으며 간 손님 수 /8 — 돈·틀 칸·초코는 daniland.bungeo
  },

  {
    subject: '놀이',
    title: '아이스크림 가게',
    icon: '🍦',
    meta: '손님이 말한 대로 쌓아요',
    art: 'art/play/icecream.webp',
    href: 'icecream.html',
    bestKey: 'daniland.best.icecream'   // 하루에 안 틀리고 만든 손님 수 /6 — 돈·산 맛과 토핑은 daniland.icecream
  },

  {
    subject: '놀이',
    title: '다니의 채소 가게',
    icon: '🥕',
    meta: '밭에서 키운 것을 세어서 팔아요',
    art: 'art/play/market.webp',
    href: 'market.html',
    town: 'market',   // 다니 마을에 밭이 생기면 가게도 생김 (village.js)
    bestKey: 'daniland.best.market'   // 하루에 한 번에 맞게 담은 손님 수 /6 — 내놓은 작물은 daniland.market
  },

  {
    subject: '놀이',
    title: '다니의 카페',
    icon: '🥤',
    meta: '음료를 따라서 만들어요',
    art: 'art/play/cafe.webp',
    href: 'cafe.html',
    town: 'cafe',   // 다니 마을에 이 건물이 생겨야 카드가 보임 (이웃 셋 — village.js)
    bestKey: 'daniland.best.cafe'   // 하루에 안 틀리고 만든 손님 수 /6 — 산 음료는 daniland.cafe
  },

  {
    subject: '놀이',
    title: '다니의 케이크 가게',
    icon: '🎂',
    meta: '마음껏 꾸며서 생일잔치를 열어요',
    art: 'art/play/cake.webp',
    href: 'cake.html',
    town: 'cake'   // 이웃 다섯이면 생김. 점수 없는 놀이라 bestKey 없음 — 만든 케이크는 daniland.cakes
  },

  {
    subject: '놀이',
    title: '다니의 유치원',
    icon: '🏫',
    meta: '다니가 선생님이 되어 친구들을 돌봐요',
    art: 'art/play/kinder.webp',
    href: 'kinder.html',
    town: 'school'   // 마을에 유치원을 지어야 보임. 점수 없는 놀이라 bestKey 없음
  },

  {
    subject: '놀이',
    title: '낚시',
    icon: '🎣',
    meta: '배를 몰고 바늘을 내려 물고기를 잡아요',
    art: 'art/play/fish.webp',
    href: 'fish.html',
    bestKey: 'daniland.best.fish.level',
    bestUnit: '단계'
  },

  {
    subject: '놀이',
    title: '폭탄 던지기',
    icon: '💣',
    meta: '당겨서 던져요',
    art: 'art/play/bomb.webp',
    href: 'bomb.html',
    bestKey: 'daniland.best.bomb.level',
    bestUnit: '단계'
  },

  {
    subject: '놀이',
    title: '활쏘기',
    icon: '🏹',
    meta: '오르락내리락 사과를 화살로 맞혀요',
    art: 'art/play/archery.webp',
    href: 'archery.html',
    bestKey: 'daniland.best.archery.level',
    bestUnit: '단계'
  },

  {
    subject: '놀이',
    title: '다니 로또',
    icon: '🎱',
    meta: '공 여섯 개를 골라 추첨기를 돌려요',
    art: 'art/play/lotto.webp',
    href: 'lotto.html'   // 별이 아니라 등수라 bestKey 없음 — 당첨 기록은 화면 안의 📒 기록장에 있습니다
  }
];
