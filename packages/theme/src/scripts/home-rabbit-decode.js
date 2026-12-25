import { shuffle } from '../utils/random/index.js';
import { mountWhiteRabbit } from '../effects/white-rabbit/white-rabbit.js';

// Homepage policy: shuffled modes, article/archive triggers and one resize listener.
export function initHomeRabbitDecode() {
  const root = document.querySelector('.home-post-list');
  if (!root) {
    return;
  }
  const listeners = new AbortController();
  const rows = [
    ...document.querySelectorAll(
      '.home-post-record[data-decode], .home-archive-command[data-decode]'
    ),
  ];
  const modes = shuffle(['scatter', 'rain', 'rebuild', 'scan']);
  const controls = rows
    .map((row, index) => {
      row.dataset.decode = modes[index % modes.length];
      return mountWhiteRabbit(row, row.querySelector('[data-white-rabbit]'), {
        mode: row.dataset.decode,
      });
    })
    .filter(Boolean);
  function resume() {
    controls.forEach((control) => control.resume());
  }
  const controller = {
    resume,
    pause() {
      controls.forEach((control) => control.pause());
    },
    dispose() {
      listeners.abort();
      controls.forEach((control) => control.dispose());
      controls.length = 0;
    },
  };
  window.addEventListener('resize', () => controls.forEach((control) => control.reset()), {
    signal: listeners.signal,
  });
  return controller;
}
