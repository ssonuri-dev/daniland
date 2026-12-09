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
  }
];
