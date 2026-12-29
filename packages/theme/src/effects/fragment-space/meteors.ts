export function createMeteors(layer: HTMLElement) {
  let timer: number | undefined;

  let remaining = 1800 + Math.random() * 1200;
  let due = 0;

  function schedule(delay: number) {
    due = performance.now() + delay;
    timer = window.setTimeout(() => {
      launchMeteor(layer);
      schedule(12000 + Math.random() * 16000);
    }, delay);
  }

  function resume() {
    if (timer !== undefined) {
      return;
    }

    schedule(remaining);
  }

  function pause() {
    if (timer === undefined) {
      return;
    }
    remaining = Math.max(0, due - performance.now());
    window.clearTimeout(timer);
    timer = undefined;
    layer.querySelector('.space-meteor')?.remove();
  }

  return { resume, pause };
}

function launchMeteor(layer: HTMLElement) {
  const roll = Math.random();
  const towardPlanet = roll >= 0.5 && roll < 0.8;
  const crossing = roll >= 0.8;
  const start = towardPlanet ? between(48, 56) : between(93, 98);
  const end = roll < 0.5 ? between(59, 68) : between(9, 19);
  const meteor = document.createElement('span');
  meteor.className = 'space-meteor';
  meteor.style.left = start + '%';
  meteor.style.top = between(14, 21) + '%';

  // Aim in viewport coordinates so wide screens keep the long streak above the deck.
  const dx = (window.innerWidth * (start - end)) / 100;
  const dy = (window.innerHeight * between(12, 23)) / 100;
  meteor.style.rotate = Math.atan2(dy, -dx) + 'rad';
  meteor.style.setProperty('--travel', Math.hypot(dx, dy) + 'px');
  meteor.style.setProperty('--tail', (crossing ? between(14, 19) : between(8, 13)) + 'vw');
  meteor.style.setProperty('--peak', String(between(0.72, 1)));
  meteor.style.animationDuration = (crossing ? between(1.6, 2.1) : between(0.95, 1.45)) + 's';
  meteor.addEventListener('animationend', () => meteor.remove(), { once: true });
  layer.append(meteor);
}

function between(min: number, max: number) {
  return min + Math.random() * (max - min);
}
