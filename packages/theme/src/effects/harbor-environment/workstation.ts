import { createClock } from './clock';
import { createPlayer, decode, step } from './player';

const frames = import.meta.glob<string>(
  '../../assets/theme/backgrounds/harbor/workstation/{sky,water,screens}/*.webp',
  { eager: true, query: '?url', import: 'default' }
);
const layers = ['sky', 'water', 'screens'];

async function load(index: number) {
  const id = String(index + 1).padStart(2, '0');
  try {
    return await Promise.all(
      layers.map((name) =>
        decode(
          frames[`../../assets/theme/backgrounds/harbor/workstation/${name}/${name}-${id}.webp`]
        )
      )
    );
  } catch {
    return null;
  }
}

export function createWorkstation(scene: HTMLElement) {
  const targets = layers.map((name) => scene.querySelector<HTMLElement>('.' + name)!);
  const player = createPlayer(
    scene,
    load,
    (current, next) =>
      targets.map((target, i) => {
        target.replaceChildren(current[i], next[i]);
        return next[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: step, fill: 'both' });
      }),
    () => targets.forEach((target) => target.replaceChildren())
  );
  return createClock(player);
}
