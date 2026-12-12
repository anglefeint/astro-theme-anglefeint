import type { LocaleConfigInput } from '@anglefeint/astro-theme/config';

// Optional overrides for this language. Package defaults provide missing copy.
// Decoder cards: messages.decoderPage.readings. AI export context: aiReadableContent.
export const de = {
  site: {
    homeTitle: 'Winkelfinte',
    hero: 'Dein Blog in einer filmischen Welt: Matrix-Coderegen, Cyberpunk-Neonnächte, Hacker-Terminals und KI-Oberflächen in einem schlanken Astro-Theme.',
  },
  about: {
    metaLine: '',
    sections: {
      who: 'Anglefeint ist ein quelloffenes Astro-Theme für persönliche Blogs mit filmischer Identität.',
      what: 'Vier Atmosphären, ein Veröffentlichungsablauf: Matrix auf der Startseite, Cyberpunk beim Stöbern, Hacker im Profil und KI beim Lesen.',
      ethos: [
        'Eine lebendige Atmosphäre mit schlanker Umsetzung verbinden.',
        'Schreiben und Veröffentlichen einfach machen.',
        'Optionale Funktionen bei Bedarf aktivieren und Einstellungen verständlich halten.',
        'Offen entwickeln und aus der tatsächlichen Nutzung lernen.',
      ],
      now: 'Suche, Tags, Inhaltsverzeichnis, Code-Kopieren, Bildvorschau und automatisch erzeugte Vorschaubilder sind integriert. Musik und Kommentare lassen sich bei Bedarf aktivieren.',
      contactLead: 'Fragen, Ideen oder eigene Projekte? Besuche das Projekt auf ',
      signature: '> Vier Atmosphären. Deine Geschichten.',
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
