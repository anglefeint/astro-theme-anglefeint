import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const zhHant = {
  site: {
    homeTitle: '角度佯攻',
    hero: '把你的部落格寫進電影裡。Matrix 的程式碼雨、Cyberpunk 的霓虹雨夜、Hacker 終端與 AI 介面，盡在一個輕量的 Astro 主題。',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint 是開源的 Astro 主題，為個人部落格帶來電影感與鮮明個性。',
      what: '四種氛圍，一套發布流程：首頁是 Matrix，文章列表是 Cyberpunk，關於頁是 Hacker，閱讀介面是 AI。',
      ethos: [
        '保留鮮明氛圍，讓實作保持輕量。',
        '讓寫作與發布簡單直接。',
        '需要時才開啟選用功能，讓設定清楚易懂。',
        '公開開發，根據實際使用經驗持續改善。',
      ],
      now: '內建搜尋、標籤、文章目錄、程式碼複製、圖片預覽與自動分享圖。音樂與留言可依需要啟用。',
      contactLead: '有問題、建議或作品想分享？歡迎前往專案的 ',
      signature: '> 四種氛圍，你的故事。',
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
