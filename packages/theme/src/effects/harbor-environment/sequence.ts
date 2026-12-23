import { createPlayer, mountPair } from './player';

const step = 1200;
const sources = import.meta.glob<string>(
  [
    '../../assets/theme/backgrounds/harbor/sky/lamp-{on,off}/v5/sky-*.webp',
    '../../assets/theme/backgrounds/harbor/water/lamp-on/v5/water-*.webp',
    '../../assets/theme/backgrounds/harbor/water/lamp-off/v3/water-*.webp',
  ],
  { eager: true, query: '?url', import: 'default' }
);
type Light = 'on' | 'off';

// The far shore moves 6 source pixels per step. Skew adds 7 at the near edge.
const drift = (direction: number) =>
  `translateX(${(direction * 6 * 100) / 1664}%) skewX(${direction * 1.31}deg)`;
const timing: KeyframeAnimationOptions = { duration: step, fill: 'both', easing: 'linear' };

function animateWater(current: HTMLImageElement, next: HTMLImageElement, masked: boolean) {
  if (!masked) return [next.animate([{ opacity: 0 }, { opacity: 1 }], timing)];
  return [
    current.animate([{ transform: drift(0) }, { transform: drift(1) }], timing),
    next.animate(
      [
        { opacity: 0, transform: drift(-1) },
        { opacity: 1, transform: drift(0) },
      ],
      timing
    ),
  ];
}

function frameSources(light: Light, index: number) {
  const number = String(index + 1).padStart(2, '0');
  const root = '../../assets/theme/backgrounds/harbor';
  const waterVersion = light === 'on' ? 'v5' : 'v3';
  const skyPath = `sky/lamp-${light}/v5`;
  const waterPath = `water/lamp-${light}/${waterVersion}`;
  return [
    sources[`${root}/${skyPath}/sky-${number}.webp`],
    sources[`${root}/${waterPath}/water-${number}.webp`],
  ];
}

export function createLayer(scene: HTMLElement, light: Light) {
  const target = scene.querySelector<HTMLElement>(`[data-light="${light}"]`)!;
  const sky = target.querySelector<HTMLElement>('.harbor-sky')!;
  const water = target.querySelector<HTMLElement>('.harbor-water')!;

  const masked = CSS.supports('mask-image', 'url("")');
  return createPlayer(
    target,
    step,
    (index) => frameSources(light, index),
    ([skyA, waterA], [skyB, waterB]) => {
      if (masked && !water.style.maskImage) water.style.maskImage = `url("${waterA.src}")`;
      mountPair(sky, skyA, skyB);
      mountPair(water, waterA, waterB);
      const fade = skyB.animate([{ opacity: 0 }, { opacity: 1 }], timing);
      return [fade, ...animateWater(waterA, waterB, masked)];
    },
    () => {
      sky.replaceChildren();
      water.replaceChildren();
      water.style.removeProperty('mask-image');
    }
  );
}
