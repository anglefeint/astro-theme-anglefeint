import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const ru = {
  site: {
    homeTitle: 'Угловой финт',
    hero: 'Превратите блог в кинематографичный мир: дождь кода Matrix, неоновые ночи Cyberpunk, терминалы Hacker и интерфейсы ИИ в одной лёгкой теме Astro.',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint — открытая тема Astro для личных блогов с кинематографичным характером.',
      what: 'Четыре атмосферы, один процесс публикации: Matrix на главной, Cyberpunk в списках, Hacker на странице автора и ИИ в статьях.',
      ethos: [
        'Сохранять выразительную атмосферу и лёгкую реализацию.',
        'Делать написание и публикацию простыми.',
        'Включать дополнительные функции по необходимости и сохранять понятные настройки.',
        'Разрабатывать открыто и улучшать на основе реального использования.',
      ],
      now: 'Встроены поиск, теги, оглавление, копирование кода, просмотр изображений и автоматические изображения для ссылок. Музыка и комментарии включаются по желанию.',
      contactLead:
        'Есть вопросы, идеи или работы, которыми хочется поделиться? Откройте проект на ',
      signature: '> Четыре атмосферы. Ваши истории.',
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
