/* =========================================================================
 * 다니랜드 - 코디 놀이 (dress.html 이 읽는 데이터)
 *
 * 배경 하나 + 옷(캐릭터) 하나 + 머리 하나 + 소품 여러 개를 겹쳐서 다니를 꾸밉니다. 점수 없는 자유 놀이라
 * 그림책(books.js)처럼 계속 늘어나도 되고, 늘려도 dress.js 는 고칠 필요가 없습니다.
 *
 * 겹치는 순서(아래→위): 배경 → 옷(짧은 커트머리의 기본 다니가 옷을 입은 전신) → 머리 → 소품.
 * 옷 그림의 다니는 일부러 짧은 머리라, 긴 머리·양갈래 같은 머리 그림을 위에 얹으면 그 머리가 됩니다.
 * 머리를 안 고르면(기본) 옷 그림의 커트머리 그대로입니다.
 *
 * ★ 이모지 대체 그림이 없습니다 — 전부 진짜 그림 파일로만 그립니다. 그림이 아직 없는 항목은
 *   이름 글자가 든 빈 칸으로 보입니다 (dress.js 의 artBox() 가 그립니다). 그림을 넣으면 자동으로 바뀝니다.
 *
 * 그림 파일 자리 (모두 dress/ 폴더)
 *   배경 : dress/bg-<scenes 의 id>.jpg        — 정사각형(1:1) 권장. 투명이 필요 없어 jpg 가 훨씬 작습니다.
 *   옷   : dress/costume-<costumes 의 id>.png — 투명 배경, 세로로 긴 비율(3:5) 권장, 발이 아래쪽에 오게
 *   머리 : dress/hair-<hairs 의 id>.png       — 투명 배경, 정사각형(1:1) 권장. 머리카락만(얼굴 없이)
 *   소품 : dress/acc-<accessories 의 id>.png  — 투명 배경, 정사각형(1:1) 권장
 *
 *  scenes      : 배경 목록 — 하나를 고릅니다 { id, name }
 *  costumes    : 옷(캐릭터 전체 모습) 목록 — 하나를 고릅니다 { id, name, noHair }
 *                noHair: true 면 그 옷을 입은 동안 머리 모양을 못 고릅니다 (모자가 든 옷 — 머리 그림이 모자 위에 덮여서). 머리색은 됩니다
 *                사람 캐릭터입니다 (dani.png 는 2026-12-08 부터 다니 얼굴 — 그전엔 강아지). 모든 옷 그림의 다니는 같은 얼굴·같은 자세·
 *                같은 짧은 머리여야 머리·소품이 제자리에 얹힙니다.
 *  hairs       : 머리 목록 — 하나를 고르거나 안 고릅니다 { id, name, x, y, size }
 *  hairColors  : 머리색 목록 — 그림 파일이 따로 없습니다. dress.js 가 옷·머리 그림의 갈색 머리카락 픽셀을 찾아
 *                화면에서 바로 물들입니다(canvas). { id, name, swatch, h, s, lo, hi }
 *                swatch 는 고르는 단추 색, h(0~360)·s(0~1) 는 물들일 색, lo·hi 는 밝기 범위(0~1, 원래 머리의
 *                어두운 곳→lo, 밝은 곳→hi). 첫 번째(갈색)는 그림 그대로라 h·s 가 없습니다.
 *  shoes       : 신발 목록 — 하나를 고릅니다 { id, name }. 그림(dress/shoe-<id>.png)은 다리째 그린 360×360, 신발 바닥이 y=350.
 *                옷 그림에는 다리가 없고 신발 그림이 옷 뒤에 깔립니다. 옷에 shoe(처음 신발) · foot(바닥 y, 없으면 915)를 적고,
 *                발이 없거나 신발이 옷과 한 벌이면 noShoes: true, 긴바지면 cuff(바지 끝 y) (인어·히어로·우주복).
 *  accessories : 소품 목록 — 여러 개를 동시에 걸칠 수 있습니다 { id, name, x, y, size }
 *                x·y 는 무대 기준 위치(%), size 는 무대 너비 대비 크기(%). 그림이 오면 자리를 다시 맞춥니다.
 *                손에 드는 것은 x·y 대신 hand('l'|'r') 와 grip([u, v] — 소품 그림에서 손에 쥐는 곳의 비율)을 적습니다.
 *                그러면 dress.js 가 옷마다의 손 자리(costumes 의 hands — 옷 그림 600×1000 픽셀 [[왼손], [오른손]],
 *                없으면 [[135, 600], [465, 600]])에 맞춰 놓습니다. 팔 모양이 다른 옷을 더하면 hands 를 재어 적으세요.
 *                같은 손 소품은 하나만 — 하나를 고르면 그 손의 다른 소품은 내려놓습니다(dress.js).
 *                머리에 얹는 것은 head: true — 모자 든 옷(noHair)을 입은 동안은 모자와 겹쳐서 안 보이고 고르는 칸도 흐려집니다.
 * ========================================================================= */

window.OUTFITS = {
  scenes: [
    { id: 'castle',  name: '성' },
    { id: 'beach',   name: '바다' },
    { id: 'park',    name: '공원' },
    { id: 'stage',   name: '무대' },
    { id: 'space',   name: '우주' },
    { id: 'rainbow', name: '구름' }
  ],

  costumes: [
    { id: 'princess', name: '공주', shoe: 'pinkflat' },
    { id: 'mermaid',  name: '인어공주', noShoes: true },
    { id: 'fairy',    name: '요정', shoe: 'ballet', foot: 905 },
    { id: 'hero',     name: '슈퍼히어로', noShoes: true },
    { id: 'astro',    name: '우주비행사', noShoes: true },
    { id: 'doctor',   name: '의사', shoe: 'sneakers', foot: 920, cuff: 838 },
    { id: 'witch',    name: '마녀', shoe: 'stripe', foot: 865, noHair: true, hands: [[130, 556], [466, 556]] },   // 모자를 쓴 옷 — 머리 그림이 모자를 덮어서 머리 모양을 못 고릅니다
    { id: 'dancer',   name: '무용수', shoe: 'ballet', foot: 858, hands: [[145, 595], [448, 595]] },
    { id: 'basic',    name: '평상복', shoe: 'sneakers', foot: 950, hands: [[154, 645], [450, 644]] },
    // 드레스·아이돌 옷 — 2026-12-27 다니가 입은 모습을 통째로 새로 그림(Codex). 다리는 없습니다(신발 그림이 다리째 뒤에 깔림)
    { id: 'blue',      name: '하늘색 드레스', shoe: 'glass' },
    { id: 'yellow',    name: '노란 드레스', shoe: 'redjane' },
    { id: 'dot',       name: '물방울 드레스', shoe: 'pinkflat' },
    { id: 'snow',      name: '백설공주', shoe: 'redjane' },
    { id: 'snowflake', name: '눈꽃 드레스', shoe: 'glass' },
    { id: 'ladybug',   name: '무당벌레', shoe: 'redjane' },
    { id: 'green',     name: '초록 드레스', shoe: 'pinkflat' },
    { id: 'rainbow',   name: '무지개 드레스', shoe: 'pinkflat' },
    { id: 'navy',      name: '남색 드레스', shoe: 'glass' },
    // 아이돌 옷 — 머리 장식은 옷에 붙이지 않고 소품(accessories 의 idol 묶음)으로 뺐습니다.
    { id: 'pinkidol',    name: '분홍 아이돌', shoe: 'ballet' },
    { id: 'sailor',      name: '세일러 아이돌', shoe: 'idolboots' },
    { id: 'lavender',    name: '보라 아이돌', shoe: 'idolboots' },
    { id: 'rock',        name: '빨강 체크 아이돌', shoe: 'laceboots' },
    { id: 'yellowidol',  name: '노랑 아이돌', shoe: 'idolboots' },
    { id: 'mint',        name: '민트 아이돌', shoe: 'idolboots' },
    { id: 'pinkblack',   name: '핑크 블랙 아이돌', shoe: 'laceboots' },
    { id: 'angel',       name: '천사 아이돌', shoe: 'idolboots' },
    { id: 'violet',      name: '자주 아이돌', shoe: 'laceboots' },
    { id: 'rainbowidol', name: '무지개 아이돌', shoe: 'idolboots' },
    { id: 'navyidol',    name: '제복 아이돌', shoe: 'idolboots' },
    { id: 'pinkplaid',   name: '분홍 체크 아이돌', shoe: 'laceboots' }
  ],

  hairs: [
    { id: 'long',     name: '긴 생머리', x:  50.2, y:  49.9, size:  55.3 },
    { id: 'wave',     name: '웨이브',   x:  49.7, y:  50.3, size:  56.6 },
    { id: 'twin',     name: '양갈래',   x:  50.1, y:  49.0, size:  51.1 },
    { id: 'pony',     name: '포니테일',  x:  54.0, y:  42.8, size:  42.1 },
    { id: 'braid',    name: '땋은 머리', x:  50.1, y:  49.2, size:  52.8 },
    { id: 'bun',      name: '똥머리',   x:  49.9, y:  39.5, size:  43.1 }
  ],

  hairColors: [
    { id: 'brown',  name: '갈색', swatch: '#6b4226' },                                   // 그림 그대로
    { id: 'black',  name: '검정', swatch: '#2b2328', h: 330, s: 0.08, lo: 0.06, hi: 0.30 },
    { id: 'blonde', name: '금발', swatch: '#f4cf5c', h:  44, s: 0.85, lo: 0.52, hi: 0.86 },
    { id: 'red',    name: '빨강', swatch: '#d9432e', h:   8, s: 0.80, lo: 0.30, hi: 0.58 },
    { id: 'pink',   name: '분홍', swatch: '#ff8fc6', h: 335, s: 0.85, lo: 0.55, hi: 0.84 },
    { id: 'sky',    name: '하늘', swatch: '#6fc3f0', h: 200, s: 0.80, lo: 0.50, hi: 0.82 },
    { id: 'purple', name: '보라', swatch: '#a97be0', h: 272, s: 0.65, lo: 0.42, hi: 0.74 },
    { id: 'mint',   name: '민트', swatch: '#6fd8b8', h: 160, s: 0.60, lo: 0.50, hi: 0.82 }
  ],

  shoes: [
    { id: 'pinkflat',  name: '분홍 구두' },
    { id: 'redjane',   name: '빨간 구두' },
    { id: 'glass',     name: '유리 구두' },
    { id: 'sneakers',  name: '운동화' },
    { id: 'rain',      name: '장화' },
    { id: 'winter',    name: '부츠' },
    { id: 'ballet',    name: '발레 신발' },
    { id: 'stripe',    name: '줄무늬 양말' },
    { id: 'idolboots', name: '별 부츠' },
    { id: 'laceboots', name: '까만 부츠' },
    { id: 'sandals',   name: '샌들' },
    { id: 'bunny',     name: '토끼 신발' }
  ],

  accessories: [
    { id: 'crown',    name: '왕관', head: true,    x:  50.0, y:  32.7, size:  22.0 },
    { id: 'bow',      name: '리본', head: true,    x:  61.3, y:  35.8, size:  10.7 },
    { id: 'glasses',  name: '선글라스',  x:  50.0, y:  47.4, size:  24.5 },
    { id: 'necklace', name: '목걸이',   x:  50.0, y:  58.9, size:  14.5 },
    { id: 'bag',      name: '가방',    hand: 'l', grip: [0.5, 0.06], size:  15.4 },
    { id: 'wand',     name: '요술봉',   hand: 'r', grip: [0.24, 0.88], size:  29.5 },
    { id: 'flower',   name: '꽃다발',   hand: 'l', grip: [0.5, 0.8], size:  17.4 },
    { id: 'balloon',  name: '풍선',    hand: 'r', grip: [0.48, 0.98], size:  24.5 },
    // 아이돌 시트의 머리 장식 — 머리띠·리본은 정수리(y 33.8), 모자는 조금 내려 머리에 씌움(y 36.4)
    { id: 'pinkidol',    name: '하트 리본 머리띠', head: true, x:  50.0, y:  34.5, size:  27.0 },
    { id: 'sailor',      name: '베레모', head: true,       x:  50.0, y:  34.7, size:  34.0 },
    { id: 'lavender',    name: '보라 리본', head: true,     x:  50.0, y:  36.9, size:  31.0 },
    { id: 'rock',        name: '검정 모자', head: true,     x:  50.0, y:  34.6, size:  34.0 },
    { id: 'yellowidol',  name: '노랑 리본', head: true,     x:  50.0, y:  34.3, size:  27.0 },
    { id: 'mint',        name: '꽃 머리띠', head: true,     x:  50.0, y:  36.5, size:  30.0 },
    { id: 'pinkblack',   name: '분홍 리본', head: true,     x:  50.0, y:  36.9, size:  31.0 },
    { id: 'angel',       name: '날개 머리핀', head: true,    x:  50.0, y:  35.1, size:  24.0 },
    { id: 'violet',      name: '장미 머리띠', head: true,    x:  50.0, y:  36.4, size:  31.0 },
    { id: 'rainbowidol', name: '무지개 리본', head: true,    x:  50.0, y:  34.1, size:  27.0 },
    { id: 'navyidol',    name: '제복 모자', head: true,     x:  50.0, y:  34.6, size:  34.0 },
    { id: 'pinkplaid',   name: '검정 리본', head: true,     x:  50.0, y:  34.5, size:  27.0 }
  ]
};
