import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Shared header/footer links. Example: { label: 'GitHub', icon: 'github', href: 'https://github.com/yourname' }
export const social = { links: [] } satisfies NonNullable<ThemeConfigInput['social']>;
