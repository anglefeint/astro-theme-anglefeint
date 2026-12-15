import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Links shown by the shared site header/footer.
export const social = {
  links: [
    { label: 'X', iconSrc: '/icons/x.svg', href: 'https://x.com/anglefeint' },
    { label: 'Mastodon', icon: 'mastodon', href: 'https://mastodon.social/@anglefeint' },
    { label: 'GitHub', icon: 'github', href: 'https://github.com/anglefeint' },
  ],
} satisfies NonNullable<ThemeConfigInput['social']>;

// Shared by the About contact sections. An empty email hides the mail link.
const email = 'anglefeint@gmail.com';
export const aboutContact = {
  contact: {
    email,
    githubUrl: 'https://github.com/anglefeint/astro-theme-anglefeint',
    githubLabel: 'GitHub',
  },
  labels: {
    contactEmailLead: '',
    contactEmailLabel: email,
    contactConnectLead: email.trim() ? ' · ' : '',
  },
};
