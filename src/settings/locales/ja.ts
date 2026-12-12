import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const ja = {
  site: {
    homeTitle: 'アングルフェイント',
    hero: 'あなたのブログに、映画のような世界を。Matrix のコードの雨、Cyberpunk のネオンに染まる雨の夜、Hacker の端末、AI の未来的な画面を、軽量な Astro テーマに。',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint は、映画のような雰囲気と個性を持つ個人ブログのための、オープンソースの Astro テーマです。',
      what: '4 つの雰囲気を、ひとつの投稿フローで。ホームは Matrix、記事一覧は Cyberpunk、About は Hacker、記事本文は AI をイメージしています。',
      ethos: [
        '鮮明な世界観を保ちながら、実装は軽量に。',
        '執筆と公開をシンプルに。',
        '必要な機能だけを有効にし、設定はわかりやすく。',
        'オープンに開発し、実際の利用から改善する。',
      ],
      now: '検索、タグ、目次、コードのコピー、画像プレビュー、共有画像の自動生成を備えています。音楽とコメントは必要に応じて有効にできます。',
      contactLead: '質問、提案、作品の紹介は、プロジェクトのこちらのページへ：',
      signature: '> 4 つの世界観。あなたの物語。',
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
