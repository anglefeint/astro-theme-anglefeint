import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Add audio under public/music/. Example track: { title: 'My Song', src: '/music/my-song.mp3' }
// Arrays replace the whole playlist; preserve existing tracks when adding one.
export const music = { enabled: false, tracks: [] } satisfies NonNullable<
  ThemeConfigInput['theme']
>['music'];
