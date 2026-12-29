import { bindRoomAtmosphere } from '../../scripts/cyber-atmosphere-lifecycle.js';
import { createAmbientClock } from './ambient';
import { createMeteors } from './meteors';

// Viewport coordinates keep a few lights and rocks visible around the feed even on tall screens.
const stars = [
  [29, 52],
  [13, 71],
  [24, 10],
  [32, 18],
  [46, 13],
  [53, 24],
  [67, 10],
  [79, 17],
  [86, 36],
  [94, 13],
  [97, 46],
  [90, 69],
  [84, 56],
  [28, 28],
  [88, 16],
  [98, 24],
  [94, 32],
  [82, 22],
  [73, 19],
  [91, 12],
  [97, 57],
  [31, 68],
];

export function mountSpace(sky: HTMLElement) {
  return bindRoomAtmosphere(() => {
    const layer = document.createElement('div');
    layer.className = 'space-particles';
    const meteors = createMeteors(layer);
    const ambient = createAmbientClock(sky, layer);

    function resume() {
      if (!layer.parentNode) {
        populate(layer);
        sky.append(layer);
      }
      sky.classList.add('space-active');
      ambient.resume();
      meteors.resume();
    }

    function pause() {
      meteors.pause();
      ambient.pause();
      sky.classList.remove('space-active');
    }

    function dispose() {
      pause();
      layer.remove();
    }

    return { controllers: [{ resume, pause, dispose }] };
  });
}

function populate(layer: HTMLElement) {
  for (const [index, [x, y]] of stars.entries()) {
    const star = particle('space-star', x, y);
    star.style.animationDuration = 2.1 + (index % 5) * 0.7 + 's';
    star.style.animationDelay = -index * 2.17 + 's';
    layer.append(star);
  }
}

function particle(name: string, x: number, y: number) {
  const node = document.createElement('span');
  node.className = name;
  node.style.left = x + '%';
  node.style.top = y + '%';
  return node;
}
