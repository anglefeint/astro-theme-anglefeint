import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Add audio under public/music/.
// Arrays replace the whole playlist; preserve existing tracks when adding one.
export const music = {
  // enabled: true,
  // tracks: [{ title: 'My Song', src: '/music/my-song.mp3' }],
} satisfies NonNullable<ThemeConfigInput['theme']>['music'];
