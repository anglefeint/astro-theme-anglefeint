import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const en = {
  site: {
    homeTitle: 'AngleFeint',
    hero: 'Write your blog into a cinematic world. Matrix code rain, Cyberpunk neon nights, Hacker terminals and AI interfaces — one lightweight Astro theme.',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint is an open-source Astro theme for personal blogs with a cinematic identity.',
      what: 'Four atmospheres, one publishing workflow: Matrix on the homepage, Cyberpunk for browsing, Hacker on About and AI for reading articles.',
      ethos: [
        'Keep the atmosphere vivid and the implementation lightweight.',
        'Make writing and publishing straightforward.',
        'Keep optional features optional and configuration understandable.',
        'Build in the open and improve through real use.',
      ],
      now: 'Search, tags, article contents, code copying, image previews and automatic share images are built in. Music and comments can be enabled when you need them.',
      contactLead: 'Questions, ideas or something to share? Visit the project on ',
      signature: '> Four atmospheres. Your stories.',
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
