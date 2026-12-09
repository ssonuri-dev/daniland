/* =========================================================================
 * 다니랜드 - 영어 그림책 (책장)
 *
 * 책 한 권이 객체 하나입니다. 전집처럼 계속 늘어납니다 — 책을 더하려면
 *   1) 여기에 객체 하나
 *   2) 그림 폴더 books/<id>/ 에 장마다 그림 한 장 (p1.webp, p2.webp …, 정사각형 통그림)
 *   3) 책장 표지 art/books/<id>.webp (세로 2:3, 위쪽 1/4 은 빈 하늘 — 제목 판이 얹힘, 그림에 글자 없음)
 * 화면(book.html · js/book.js)과 책장(subject.html)은 고칠 필요가 없습니다.
 *
 * 2026-12-09 다시 짰습니다 — '내가 만들래요'(빈칸 고르기)를 없애고 읽는 책만 (사용자).
 * 장마다 이야기에 맞는 통그림이라, 다니가 장면 속에서 움직이고 이야기를 자유롭게 쓸 수 있습니다.
 * 옛 책 둘(다니 공주의 모험·소원)의 장소·인물 그림은 새 책 그림을 그릴 때 참고 그림으로 썼습니다.
 *
 *  id        : 주소(book.html?book=<id>)와 그림 폴더 이름
 *  title     : 영어 제목 (표지 제목 판)      titleKo : 우리말 제목 (책장 선반·시작 화면)
 *  coverBook : 책장 표지
 *  pages     : [{ img, text, ko }]
 *              img  — books/<id>/<img>.webp
 *              text — 영어 글. *낱말* 은 이 책에서 익힐 낱말(분홍 밑줄, 누르면 읽어 줌)
 *              ko   — 우리말 뜻 ('뜻' 단추로 켜고 끔)
 *
 * 글은 5~6살 그림책 수준으로 — 한 장에 한두 문장, 같은 문형을 되풀이합니다.
 * ========================================================================= */

window.BOOKS = [
  {
    id: 'crown',
    title: 'Princess Dani and the Lost Crown',
    titleKo: '잃어버린 왕관',
    coverBook: 'art/books/crown.webp',
    pages: [
      { img: 'p1',
        text: 'Whoosh! The wind blows. Princess Dani\'s *crown* flies away!',
        ko: '휙! 바람이 불어요. 다니 공주의 왕관이 날아가요!' },
      { img: 'p2',
        text: 'Dani asks the bunny, "Did you see my crown?" "No. Go to the *forest*!"',
        ko: '다니가 토끼에게 물어요. "내 왕관 봤니?" "아니. 숲에 가 봐!"' },
      { img: 'p3',
        text: 'Dani asks the dragon, "Did you see my crown?" Sniff, sniff. "Go to the *sea*!"',
        ko: '다니가 용에게 물어요. "내 왕관 봤니?" 킁킁. "바다에 가 봐!"' },
      { img: 'p4',
        text: 'Dani sails on the sea. Something shines! Is it the crown? No, it is a *shell*.',
        ko: '다니가 배를 타고 가요. 뭔가 반짝여요! 왕관일까요? 아니, 조개예요.' },
      { img: 'p5',
        text: 'Dani asks the giant, "Did you see my crown?" Up, up, up! "Look! A *rainbow*!"',
        ko: '다니가 거인에게 물어요. "내 왕관 봤니?" 높이, 높이! "저기 봐! 무지개야!"' },
      { img: 'p6',
        text: 'Dani flies up to the rainbow. There it is! The crown is on the rainbow!',
        ko: '다니가 무지개까지 날아가요. 저기 있다! 왕관이 무지개에 걸려 있어요!' },
      { img: 'p7',
        text: 'Dani is home with her crown. "Thank you, my *friends*!" The end.',
        ko: '다니가 왕관을 쓰고 집에 왔어요. "고마워, 친구들아!" 끝.' }
    ]
  },

  {
    id: 'sleep',
    title: "Dani Can't Sleep",
    titleKo: '잠이 안 와요',
    coverBook: 'art/books/sleep.webp',
    pages: [
      { img: 'p1',
        text: "It is night. Dani is in bed. But she can't *sleep*!",
        ko: '밤이에요. 다니는 침대에 누웠어요. 그런데 잠이 안 와요!' },
      { img: 'p2',
        text: 'The kitten brings warm *milk*. Gulp, gulp. Is Dani sleepy? No! Not sleepy!',
        ko: '고양이가 따뜻한 우유를 가져와요. 꿀꺽꿀꺽. 다니가 졸릴까요? 아니요! 안 졸려요!' },
      { img: 'p3',
        text: 'The puppy brings a *cookie*. Crunch, crunch. Is Dani sleepy? No! Not sleepy!',
        ko: '강아지가 쿠키를 가져와요. 바삭바삭. 다니가 졸릴까요? 아니요! 안 졸려요!' },
      { img: 'p4',
        text: 'Tap, tap! A kind *witch* is at the window. "Let\'s fly to the moon!"',
        ko: '톡톡! 착한 마녀가 창문 밖에 있어요. "달까지 날아가자!"' },
      { img: 'p5',
        text: 'Dani gets in a *rocket*. Three, two, one... Zoom!',
        ko: '다니가 로켓에 타요. 셋, 둘, 하나… 슝!' },
      { img: 'p6',
        text: 'The *moon* yawns. "Good night, Dani. Time to sleep."',
        ko: '달님이 하품을 해요. "잘 자, 다니야. 이제 잘 시간이야."' },
      { img: 'p7',
        text: 'Dani is back in bed. Yawn... *Good night*! The end.',
        ko: '다니가 침대로 돌아왔어요. 하아암… 잘 자요! 끝.' }
    ]
  },

  {
    id: 'sea',
    title: 'Dani and the Mermaid Party',
    titleKo: '바닷속 생일잔치',
    coverBook: 'art/books/sea.webp',
    pages: [
      { img: 'p1',
        text: 'Look! A *letter* in a bottle. "Come to my birthday party! Love, Shelly the mermaid"',
        ko: '저것 봐! 병 속에 편지가 있어요. "내 생일잔치에 와! 인어 셸리가"' },
      { img: 'p2',
        text: 'Sparkle! Dani has a mermaid *tail*! Splash!',
        ko: '반짝! 다니에게 인어 꼬리가 생겼어요! 첨벙!' },
      { img: 'p3',
        text: '"Hello, *fish*! Where is the party?" "Ask the turtle!"',
        ko: '"안녕, 물고기들아! 잔치가 어디야?" "거북에게 물어봐!"' },
      { img: 'p4',
        text: '"Hello, *turtle*! Where is the party?" "Ask the octopus!"',
        ko: '"안녕, 거북아! 잔치가 어디야?" "문어에게 물어봐!"' },
      { img: 'p5',
        text: '"Hello, *octopus*! Where is the party?" "Follow the *bubbles*!"',
        ko: '"안녕, 문어야! 잔치가 어디야?" "거품을 따라가!"' },
      { img: 'p6',
        text: '"Happy *birthday*, Shelly!" Dani gives her a shiny shell.',
        ko: '"생일 축하해, 셸리!" 다니가 반짝이는 조개를 선물해요.' },
      { img: 'p7',
        text: 'Everyone sings and dances. What a happy party! The end.',
        ko: '모두 노래하고 춤춰요. 정말 즐거운 잔치예요! 끝.' }
    ]
  }
];
