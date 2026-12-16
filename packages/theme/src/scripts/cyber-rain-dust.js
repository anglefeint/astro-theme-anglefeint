import { createXorshift } from '../utils/random/index.js';
import { mountCyberDust } from '../effects/cyber-dust/cyber-dust.js';
import { mountCyberRain } from '../effects/cyber-rain/cyber-rain.js';

import { bindCyberAtmosphere } from './cyber-atmosphere-lifecycle.js';

let disposeAtmosphere;
let mountedRoot;
export function initCyberRainAndDust() {
  const rainRoot = document.querySelector('[data-cyber-rain]');
  const dustRoot = document.querySelector('[data-cyber-dust]');
  const root = rainRoot ?? dustRoot;
  if (root && root === mountedRoot) {
    return disposeAtmosphere;
  }
  disposeAtmosphere?.();
  if (!(rainRoot instanceof HTMLElement) && !(dustRoot instanceof HTMLElement)) {
    return;
  }

  function hash(value) {
    let h = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  const seed = (Date.now() ^ Math.floor(performance.now() * 1000) ^ hash(location.pathname)) >>> 0;
  const rand = createXorshift(seed);

  const controllers = [];
  try {
    if (rainRoot instanceof HTMLElement) {
      controllers.push(mountCyberRain(rainRoot, { random: rand }));
    }
    if (dustRoot instanceof HTMLElement) {
      controllers.push(mountCyberDust(dustRoot, { random: rand }));
    }
    const dispose = bindCyberAtmosphere({
      controllers,
      layers: [...document.querySelectorAll('[data-cyber-layer]')],
      spotlights: [...document.querySelectorAll('[data-cyber-spotlight]')],
      host: document.body,
      onDispose: () => {
        mountedRoot = undefined;
        disposeAtmosphere = undefined;
      },
    });
    mountedRoot = root;
    disposeAtmosphere = dispose;
    return disposeAtmosphere;
  } catch (error) {
    controllers.forEach((controller) => controller.dispose());
    throw error;
  }
}
