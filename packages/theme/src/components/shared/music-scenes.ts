import matrix from '../../styles/music-scenes/matrix.css?url&no-inline';
import cyber from '../../styles/music-scenes/cyber.css?url&no-inline';
import harbor from '../../styles/music-scenes/harbor.css?url&no-inline';
import starcraft from '../../styles/music-scenes/starcraft.css?url&no-inline';
import workstation from '../../styles/music-scenes/workstation.css?url&no-inline';
import hacker from '../../styles/music-scenes/hacker.css?url&no-inline';
import ai from '../../styles/music-scenes/ai.css?url&no-inline';

export const musicSceneStyles = {
  base: undefined,
  matrix,
  cyber,
  harbor,
  starcraft,
  workstation,
  hacker,
  ai,
};

export type MusicScene = keyof typeof musicSceneStyles;

// The parent shell owns scene identity; URLs and audio track moods do not select it.
export function resolveMusicScene(bodyClass: string): MusicScene {
  const classes = new Set(bodyClass.split(/\s+/));
  if (classes.has('page-home')) return 'matrix';
  if (classes.has('starcraft-page')) return 'starcraft';
  if (classes.has('cyber-page')) return 'cyber';
  if (classes.has('hacker-page')) return 'hacker';
  if (classes.has('ai-page')) return 'ai';
  return 'base';
}
