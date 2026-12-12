import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const ptBr = {
  site: {
    homeTitle: 'Finta Angular',
    hero: 'Escreva seu blog em um mundo cinematográfico. Chuva de código Matrix, noites de neon Cyberpunk, terminais Hacker e interfaces de IA em um tema Astro leve.',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint é um tema Astro de código aberto para blogs pessoais com identidade cinematográfica.',
      what: 'Quatro atmosferas e um único fluxo de publicação: Matrix no início, Cyberpunk na navegação, Hacker na página Sobre e IA na leitura.',
      ethos: [
        'Preserve a atmosfera e mantenha a implementação leve.',
        'Simplifique a escrita e a publicação.',
        'Ative os recursos conforme a necessidade e mantenha a configuração clara.',
        'Desenvolva em público e evolua com o uso real.',
      ],
      now: 'Busca, tags, sumário, cópia de código, visualização de imagens e imagens de compartilhamento estão incluídos. Música e comentários são opcionais.',
      contactLead: 'Dúvidas, ideias ou trabalhos para compartilhar? Visite o projeto no ',
      signature: '> Quatro atmosferas. Suas histórias.',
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
