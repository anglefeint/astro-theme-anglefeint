import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const zh = {
  site: {
    homeTitle: '角度佯攻',
    hero: '把你的博客写进电影里。Matrix 的代码雨、Cyberpunk 的霓虹雨夜、Hacker 的终端与 AI 的未来界面，一个轻量的 Astro 主题。',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint 是一个开源 Astro 主题，为希望个人博客拥有电影感与鲜明个性的人而设计。',
      what: '四种氛围，一套写作方式：首页是 Matrix，文章列表是 Cyberpunk，About 是 Hacker，正文阅读是 AI。',
      ethos: [
        '保留鲜明的视觉氛围，让实现保持轻量。',
        '让写作与发布简单直接。',
        '可选功能按需开启，配置清楚易懂。',
        '开放开发，用真实使用反馈持续改进。',
      ],
      now: '主题已内置搜索、标签、文章目录、代码复制、图片预览和自动分享图。音乐与评论可按需要开启。',
      contactLead: '问题、建议或作品分享，欢迎前往项目的 ',
      signature: '> 四种氛围，你的故事。',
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
