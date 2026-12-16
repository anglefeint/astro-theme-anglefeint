export function mount(root) {
  const abort = new AbortController();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const surface = document.createElement('div');
  surface.className = 'music-matrix-surface';
  surface.setAttribute('aria-hidden', 'true');
  surface.innerHTML =
    '<div class="music-matrix-reflection"></div><div class="music-matrix-ripple"></div>';
  root.append(surface);
  const reflection = surface.firstElementChild;
  const ripple = surface.lastElementChild;
  let state = { playing: false, visible: true };
  let frame = 0;
  let animation;
  let position = { x: 0, y: 0 };
  function on(target, name, handler) {
    return target.addEventListener(name, handler, { signal: abort.signal });
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    animation?.cancel();
    root.removeAttribute('data-matrix-hover');
  }
  on(root, 'pointermove', (event) => {
    if (!state.visible || reduced.matches || !fine.matches || event.pointerType === 'touch') {
      return;
    }
    position = { x: event.clientX, y: event.clientY };
    if (!frame) {
      frame = requestAnimationFrame(() => {
        const rect = root.getBoundingClientRect();
        if (root.dataset.matrixHover !== 'true') {
          root.dataset.matrixHover = 'true';
        }
        reflection.style.transform = `translate(${position.x - rect.left - 110}px, ${position.y - rect.top - 75}px)`;
        frame = 0;
      });
    }
  });
  on(root, 'pointerleave', stop);
  on(root, 'click', (event) => {
    const button = event.target.closest('[data-action="play"]');
    if (!button || button.disabled || !state.visible || reduced.matches || state.playing) {
      return;
    }
    animation = playRipple(root, button, ripple, animation);
  });
  function refresh() {
    const playing = String(state.playing && state.visible && !reduced.matches);
    if (root.dataset.matrixPlaying !== playing) {
      root.dataset.matrixPlaying = playing;
    }
    if (!state.visible || reduced.matches) {
      stop();
    }
  }
  on(reduced, 'change', refresh);
  on(fine, 'change', () => {
    if (!fine.matches) {
      stop();
    }
  });
  on(window, 'blur', stop);
  return {
    setState(next) {
      state = next;
      refresh();
    },
    destroy() {
      stop();
      abort.abort();
      surface.remove();
      root.removeAttribute('data-matrix-playing');
    },
  };
}

function playRipple(root, button, ripple, animation) {
  const rect = root.getBoundingClientRect();
  const target = button.getBoundingClientRect();
  const x = target.left + target.width / 2 - rect.left;
  const y = target.top + target.height / 2 - rect.top;
  ripple.style.left = `${x - 80}px`;
  ripple.style.top = `${y - 80}px`;
  animation?.cancel();
  return ripple.animate(
    [
      { transform: 'scale(0.1)', opacity: 0 },
      { transform: 'scale(0.5)', opacity: 0.7, offset: 0.15 },
      { transform: `scale(${Math.hypot(rect.width, rect.height) / 75})`, opacity: 0 },
    ],
    { duration: 1100, easing: 'cubic-bezier(.16,.65,.3,1)' }
  );
}
