import { createClock, type Playback } from './clock';
import { createPlayer, mountPair } from './player';

const step = 800;
const frames = import.meta.glob<string>(
  '../../assets/theme/backgrounds/harbor/workstation/{sky,water,screens}/*.webp',
  { eager: true, query: '?url', import: 'default' }
);
const layers = ['sky', 'water', 'screens'];

function frameSources(index: number) {
  const id = String(index + 1).padStart(2, '0');
  return layers.map(
    (name) => frames[`../../assets/theme/backgrounds/harbor/workstation/${name}/${name}-${id}.webp`]
  );
}

export function createWorkstation(scene: HTMLElement, playback: Playback) {
  const targets = layers.map((name) => scene.querySelector<HTMLElement>('.' + name)!);
  const player = createPlayer(
    scene,
    step,
    frameSources,
    (current, next) =>
      targets.map((target, i) => {
        mountPair(target, current[i], next[i]);
        return next[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: step, fill: 'both' });
      }),
    () => targets.forEach((target) => target.replaceChildren())
  );
  return createClock(playback, player);
}
