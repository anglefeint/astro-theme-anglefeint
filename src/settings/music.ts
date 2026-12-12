import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Audio files live in public/music/; URLs start with /music/. Arrays replace the default playlist.
export const music = {
  enabled: true,
  tracks: [
    {
      title: 'And never come back',
      artist: 'Soft and Furious',
      src: '/music/soft-and-furious-and-never-come-back.mp3',
    },
    {
      title: 'Horizon Ending',
      artist: 'Soft and Furious',
      src: '/music/soft-and-furious-horizon-ending.mp3',
    },
    {
      title: 'Game On',
      artist: 'Soft and Furious',
      src: '/music/soft-and-furious-game-on.mp3',
    },
    { title: 'Noctara', artist: 'Meninjau_', src: '/music/meninjau-noctara.mp3' },
    {
      title: 'Contracté•e par site internet',
      artist: 'chien•ne errant•e',
      src: '/music/chienne-errante-contractee-par-site-internet.mp3',
    },
    { title: 'Tranquility', artist: 'Onys', src: '/music/onys-tranquility.mp3' },
    {
      title: 'Electronic Chill',
      artist: 'Pro Tunes - Copyright Safe Music',
      src: '/music/pro-tunes-electronic-chill.mp3',
    },
    {
      title: 'Electronic Outlaw',
      artist: 'Zane Little',
      src: '/music/zane-little-electronic-outlaw.mp3',
    },
  ],
} satisfies NonNullable<ThemeConfigInput['theme']>['music'];
