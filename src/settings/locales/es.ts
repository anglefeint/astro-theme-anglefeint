import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const es = {
  site: {
    homeTitle: 'Finta Angular',
    hero: 'Dale a tu blog una atmósfera de cine. La lluvia de código de Matrix, las noches de neón de Cyberpunk, las terminales Hacker y las interfaces de IA, en un tema ligero de Astro.',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint es un tema de Astro de código abierto para blogs personales con identidad cinematográfica.',
      what: 'Cuatro ambientes y una sola forma de publicar: Matrix en el inicio, Cyberpunk en la lista de artículos, Hacker en About e IA en la lectura.',
      ethos: [
        'Mantener una estética marcada y una implementación ligera.',
        'Facilitar la escritura y la publicación.',
        'Activar solo lo necesario y mantener una configuración comprensible.',
        'Desarrollar en abierto y mejorar con el uso real.',
      ],
      now: 'Incluye búsqueda, etiquetas, índice del artículo, copia de código, vista ampliada de imágenes e imágenes para compartir generadas automáticamente. La música y los comentarios se activan cuando los necesitas.',
      contactLead: '¿Preguntas, ideas o algo que compartir? Visita el proyecto en ',
      signature: '> Cuatro ambientes. Tus historias.',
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
