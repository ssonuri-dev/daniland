/* =========================================================================
 * 다니랜드 - 몸 이름의 부위 데이터 (body.html · wordquiz.html 이 같이 읽습니다)
 *
 * 몸 이름(js/body.js)이 쓰던 PARTS 를 그대로 옮긴 것입니다. 단어 퀴즈(js/wordquiz.js)가
 * word · ko 를 읽어 '몸 이름' 낱말 문제를 냅니다 (icon 은 🎒 어깨·🧣 목처럼 빗댄 그림이라 퀴즈에서는 글자 문제로만).
 * ========================================================================= */

/* -------------------------------------------------------------------------
 * 몸의 열세 곳
 *   word  : 영어 이름 (한 개일 때)
 *   many  : 둘일 때의 이름 (eye → eyes, foot → feet). 없으면 하나뿐인 곳입니다.
 *   boxes : 누를 수 있는 칸 [왼쪽, 위, 너비, 높이] (그림 기준 %) — 눈·귀·손처럼 둘인 곳은 두 칸입니다.
 *           머리카락은 양갈래 둘도 칸. 첫 칸은 이름을 보여 줄 때 그 부위를 크게 오려 보이는 자리이기도 합니다(js/body.js zoomTo).
 *   hint  : '무엇을 할까' 에서 내는 말 (이름을 말하지 않습니다)
 *   use   : 맞혔을 때 읽어 주는, 이름이 든 문장
 * ---------------------------------------------------------------------- */
window.BODY_PARTS = [
  { id: 'hair', word: 'hair', ko: '머리카락', icon: '💇',
    hint: 'I brush this every morning.', use: 'I brush my hair.',
    boxes: [[24, 8, 52, 20.5], [14, 12, 10, 24], [76, 12, 10, 24]] },

  { id: 'eye', word: 'eye', many: 'eyes', ko: '눈', icon: '👁️',
    hint: 'I see with these.', use: 'I see with my eyes.',
    boxes: [[36.5, 28.5, 9, 6], [54.5, 28.5, 9, 6]] },

  { id: 'ear', word: 'ear', many: 'ears', ko: '귀', icon: '👂',
    hint: 'I hear with these.', use: 'I hear with my ears.',
    boxes: [[27, 30.5, 9.5, 7.5], [63.5, 30.5, 9.5, 7.5]] },

  { id: 'nose', word: 'nose', ko: '코', icon: '👃',
    hint: 'I smell flowers with this.', use: 'I smell with my nose.',
    boxes: [[45.5, 28.5, 9, 7]] },

  { id: 'mouth', word: 'mouth', ko: '입', icon: '👄',
    hint: 'I eat and talk with this.', use: 'I eat with my mouth.',
    boxes: [[40, 35.5, 20, 4.5]] },

  { id: 'neck', word: 'neck', ko: '목', icon: '🧣',
    hint: 'My scarf goes around this.', use: 'My scarf goes around my neck.',
    boxes: [[45, 40, 10, 3.5]] },

  { id: 'shoulder', word: 'shoulder', many: 'shoulders', ko: '어깨', icon: '🎒',
    hint: 'My bag hangs on these.', use: 'My bag is on my shoulders.',
    boxes: [[30, 43.5, 13, 6.5], [57, 43.5, 13, 6.5]] },

  { id: 'arm', word: 'arm', many: 'arms', ko: '팔', icon: '💪',
    hint: 'I hug you with these.', use: 'I hug you with my arms.',
    boxes: [[25, 50, 11, 11], [64, 50, 11, 11]] },

  { id: 'tummy', word: 'tummy', ko: '배', icon: '😋',
    hint: 'This is full after lunch.', use: 'My tummy is full.',
    boxes: [[36, 50, 28, 12.5]] },

  { id: 'hand', word: 'hand', many: 'hands', ko: '손', icon: '✋',
    hint: 'I clap with these.', use: 'I clap my hands.',
    boxes: [[17, 61, 14, 8], [69, 61, 14, 8]] },

  { id: 'knee', word: 'knee', many: 'knees', ko: '무릎', icon: '🧎',
    hint: 'I bend these when I sit down.', use: 'I bend my knees.',
    boxes: [[37, 76, 13, 4.5], [50, 76, 13, 4.5]] },

  // 다리는 반바지 아래(허벅지)와 무릎 아래(정강이) 두 군데씩 — 무릎 칸을 피해 갈라 두었습니다.
  // 칸은 art/body/dani.webp(2026-12-09 그림)에서 잰 것 — 그림을 바꾸면 칸을 그림 위에 겹쳐 그려 다시 재세요.
  { id: 'leg', word: 'leg', many: 'legs', ko: '다리', icon: '🦵',
    hint: 'I run with these.', use: 'I run with my legs.',
    boxes: [[37, 70.5, 13, 5.5], [50, 70.5, 13, 5.5], [37, 80.5, 13, 6.5], [50, 80.5, 13, 6.5]] },

  { id: 'foot', word: 'foot', many: 'feet', ko: '발', icon: '🦶',
    hint: 'I wear socks and shoes on these.', use: 'I wear shoes on my feet.',
    boxes: [[36, 87, 14, 11], [50, 87, 14, 11]] }
];
