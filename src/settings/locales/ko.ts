import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const ko = {
  site: {
    homeTitle: '앵글 페인트',
    hero: '블로그를 영화 속 세계로. Matrix의 코드 비, Cyberpunk의 비 내리는 네온 거리, Hacker의 터미널, AI의 미래적인 화면을 하나의 가벼운 Astro 테마에 담았습니다.',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint는 영화 같은 분위기와 뚜렷한 개성을 원하는 개인 블로그를 위한 오픈 소스 Astro 테마입니다.',
      what: '하나의 글쓰기 방식으로 네 가지 분위기를 만듭니다. 홈은 Matrix, 글 목록은 Cyberpunk, About은 Hacker, 본문 읽기는 AI를 담았습니다.',
      ethos: [
        '강렬한 분위기를 유지하면서 구현은 가볍게 만듭니다.',
        '글쓰기와 발행을 간단하게 만듭니다.',
        '필요한 기능만 켜고 설정은 이해하기 쉽게 유지합니다.',
        '공개적으로 개발하고 실제 사용 경험을 바탕으로 개선합니다.',
      ],
      now: '검색, 태그, 목차, 코드 복사, 이미지 미리보기, 공유 이미지 자동 생성이 내장되어 있습니다. 음악과 댓글은 필요할 때 켤 수 있습니다.',
      contactLead: '질문, 제안, 작품 공유는 프로젝트의 다음 페이지를 이용해 주세요: ',
      signature: '> 네 가지 분위기. 당신의 이야기.',
    },
    contact: {
      email: '',
      githubUrl: 'https://github.com/anglefeint/astro-theme-anglefeint',
      githubLabel: 'GitHub',
    },
    labels: {
      contactConnectLead: '',
    },
  },
} satisfies LocaleConfigInput;
