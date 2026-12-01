/* =========================================================================
 * 다니랜드 - 따라 말하기 문장 (speak.html 만 읽습니다)
 *
 * 묶음 하나가 객체 하나, 문장 하나가 { emoji, en, ko } 하나입니다.
 *   emoji : 문장 옆 그림 (없어도 됩니다)
 *   en    : 원어민 목소리로 읽고, 아이가 따라 말한 것과 낱말마다 견줄 영어 문장
 *   ko    : 우리말 뜻 (화면에만 보입니다)
 *
 * 문장을 더하려면 items 에 한 줄을 적으면 됩니다. 묶음을 새로 만들어도 화면이 알아서 칩을 늘립니다.
 * 받아쓰기가 숫자를 '5' 처럼 적어도 'five' 와 같게 보니(js/speak-engine.js) 숫자는 글자로 적어 주세요.
 * 맞힌 기록은 문장 글(en)로 기억하므로, en 을 고치면 그 문장은 새 문장이 됩니다.
 * ========================================================================= */
window.SPEAK_SETS = [
  {
    id: 'hello', name: '인사', icon: '👋',
    items: [
      { emoji: '👋', en: 'Hello!',                    ko: '안녕하세요!' },
      { emoji: '🌞', en: 'Good morning.',             ko: '좋은 아침이에요.' },
      { emoji: '🙂', en: 'How are you?',              ko: '어떻게 지내요?' },
      { emoji: '😊', en: "I'm fine, thank you.",      ko: '잘 지내요, 고마워요.' },
      { emoji: '🤝', en: 'Nice to meet you.',         ko: '만나서 반가워요.' },
      { emoji: '🙏', en: 'Thank you.',                ko: '고마워요.' },
      { emoji: '😢', en: "I'm sorry.",                ko: '미안해요.' },
      { emoji: '🌙', en: 'Good night.',               ko: '잘 자요.' },
      { emoji: '👋', en: 'See you tomorrow.',         ko: '내일 만나요.' }
    ]
  },
  {
    // 집에서 날마다 쓰는 아주 쉬운 말 — 두세 낱말
    id: 'home', name: '집에서', icon: '🏠',
    items: [
      { emoji: '⏰', en: 'Wake up!',                  ko: '일어나!' },
      { emoji: '👕', en: 'Get dressed.',              ko: '옷 입어.' },
      { emoji: '👟', en: 'Put on your shoes.',        ko: '신발 신어.' },
      { emoji: '🏃', en: 'Hurry up!',                 ko: '서둘러!' },
      { emoji: '🚶', en: "Let's go!",                 ko: '가자!' },
      { emoji: '🏠', en: "I'm home!",                 ko: '다녀왔어요!' },
      { emoji: '🧼', en: 'Wash your hands.',          ko: '손 씻어요.' },
      { emoji: '🍚', en: "Let's eat!",                ko: '밥 먹자!' },
      { emoji: '😋', en: "It's yummy!",               ko: '맛있어요!' },
      { emoji: '🥄', en: 'More, please.',             ko: '더 주세요.' },
      { emoji: '🍚', en: 'Three more bites.',         ko: '밥 세 숟갈 더 먹어.' },
      { emoji: '🪑', en: 'Sit down, please.',         ko: '앉아 주세요.' },
      { emoji: '🍽️', en: "I'm full.",                 ko: '배불러요.' },
      { emoji: '💧', en: 'Water, please.',            ko: '물 주세요.' },
      { emoji: '🙋', en: 'Help me, please.',          ko: '도와주세요.' },
      { emoji: '✋', en: 'Wait a minute.',            ko: '잠깐만.' },
      { emoji: '⚠️', en: 'Be careful!',               ko: '조심해!' },
      { emoji: '👍', en: 'Good job!',                 ko: '잘했어!' },
      { emoji: '👉', en: 'Come here.',                ko: '이리 와.' },
      { emoji: '🧸', en: "Let's play!",               ko: '같이 놀자!' },
      { emoji: '🧺', en: 'Clean up, please.',         ko: '정리해요.' },
      { emoji: '💡', en: 'Turn on the light.',        ko: '불 켜 주세요.' },
      { emoji: '🚪', en: 'Open the door.',            ko: '문 열어 주세요.' },
      { emoji: '🪥', en: 'Brush your teeth.',         ko: '이 닦아요.' },
      { emoji: '🚿', en: "It's time for a shower.",   ko: '샤워할 시간이야.' },
      { emoji: '🛁', en: 'Bath time!',                ko: '목욕할 시간이에요!' },
      { emoji: '🛏️', en: 'Time for bed.',             ko: '잘 시간이에요.' }
    ]
  },
  {
    // 할머니 섬 여행(trip.html) — 수업 책 Grandma's Island 의 문장
    id: 'island', name: '할머니 섬', icon: '🏝️',
    items: [
      { emoji: '👵', en: 'Hello, Grandma!',            ko: '안녕하세요, 할머니!' },
      { emoji: '🗺️', en: 'How do you get there?',      ko: '거기에 어떻게 가요?' },
      { emoji: '🚌', en: 'We go by bus.',              ko: '우리는 버스로 가요.' },
      { emoji: '⛵', en: 'We go by boat.',             ko: '우리는 배로 가요.' },
      { emoji: '✈️', en: 'We go by plane.',            ko: '우리는 비행기로 가요.' },
      { emoji: '🥤', en: 'Are you thirsty?',           ko: '목마르니?' },
      { emoji: '🙋', en: 'Yes, I am.',                 ko: '네, 목말라요.' },
      { emoji: '🧃', en: 'Have a drink.',              ko: '마실 것 좀 마셔.' },
      { emoji: '🏠', en: 'Time to go home!',           ko: '집에 갈 시간이에요!' }
    ]
  },
  {
    // 탈것 타기(ride.html) — on / in · off / out of
    id: 'ride', name: '탈것 타기', icon: '🚏',
    items: [
      { emoji: '🚌', en: 'Get on the bus.',            ko: '버스에 타요.' },
      { emoji: '🚗', en: 'Get in the car.',            ko: '차에 타요.' },
      { emoji: '🚆', en: 'Get on the train.',          ko: '기차에 타요.' },
      { emoji: '🚕', en: 'Get in the taxi.',           ko: '택시에 타요.' },
      { emoji: '🚌', en: 'Get off the bus.',           ko: '버스에서 내려요.' },
      { emoji: '🚗', en: 'Get out of the car.',        ko: '차에서 내려요.' }
    ]
  },
  {
    id: 'me', name: '나는요', icon: '🙋',
    items: [
      { emoji: '👧', en: 'My name is Dani.',           ko: '내 이름은 다니예요.' },
      { emoji: '🖐️', en: 'I am five years old.',       ko: '나는 다섯 살이에요.' },
      { emoji: '🍎', en: 'I like apples.',             ko: '나는 사과를 좋아해요.' },
      { emoji: '🐶', en: 'I like dogs.',               ko: '나는 강아지가 좋아요.' },
      { emoji: '🤸', en: 'I can jump.',                ko: '나는 뛸 수 있어요.' },
      { emoji: '😋', en: "I'm hungry.",                ko: '배고파요.' },
      { emoji: '😴', en: "I'm sleepy.",                ko: '졸려요.' },
      { emoji: '💖', en: 'I love you, Mom.',           ko: '엄마, 사랑해요.' }
    ]
  }
];
