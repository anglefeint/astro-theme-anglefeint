import { mountMusicDeck } from './deck.js';
import { mountMusicEffect } from './effects/host.js';

// One bundled entry; the audio engine and optional visual remain independent modules.
export function initMusicDeck() {
  const root = document.querySelector('[data-music-deck]');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = 'true';
  if (root.dataset.effect === 'matrix') mountMusicEffect(root);
  document.addEventListener(
    'astro:before-swap',
    () => root.dispatchEvent(new Event('music:destroy')),
    {
      once: true,
    }
  );
  return mountMusicDeck(root).catch(() => {
    root.dataset.ready = 'failed';
    root.dataset.collapsed = 'false';
    root.querySelector('[data-status]').textContent = JSON.parse(root.dataset.labels).error;
  });
}
