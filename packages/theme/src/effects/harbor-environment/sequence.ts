import { createPlayer, decode, step } from './player';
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

async function loadFrame(light: Light, index: number) {
  const number = String(index + 1).padStart(2, '0');
  const root = '../../assets/theme/backgrounds/harbor';
  const waterVersion = light === 'on' ? 'v5' : 'v3';
  const skyPath = `sky/lamp-${light}/v5`;
  const waterPath = `water/lamp-${light}/${waterVersion}`;
  try {
    const [sky, water] = await Promise.all([
      decode(sources[`${root}/${skyPath}/sky-${number}.webp`]),
      decode(sources[`${root}/${waterPath}/water-${number}.webp`]),
    ]);
    return { sky, water };
  } catch {
    return null;
  }
}

export function createLayer(scene: HTMLElement, light: Light) {
  const target = scene.querySelector<HTMLElement>(`[data-light="${light}"]`)!;
  const sky = target.querySelector<HTMLElement>('.harbor-sky')!;
  const water = target.querySelector<HTMLElement>('.harbor-water')!;

  const masked = CSS.supports('mask-image', 'url("")');
  return createPlayer(
    target,
    (index) => loadFrame(light, index),
    (a, b) => {
      if (masked && !water.style.maskImage) water.style.maskImage = `url("${a.water.src}")`;
      sky.replaceChildren(a.sky, b.sky);
      water.replaceChildren(a.water, b.water);
      const fade = b.sky.animate([{ opacity: 0 }, { opacity: 1 }], timing);
      return [fade, ...animateWater(a.water, b.water, masked)];
    },
    () => {
      sky.replaceChildren();
      water.replaceChildren();
      water.style.removeProperty('mask-image');
    }
  );
}
