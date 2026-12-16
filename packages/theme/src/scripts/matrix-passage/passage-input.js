import { passageProgress } from './timeline.js';
export function bindLook(
  state,
  { container, overlay, canvas, inline, staticMotion },
  { clock, travel, signal, close }
) {
  const { clockNow, progressAt } = clock;
  const { origin } = travel;
  const { look } = state;
  const surface = container ?? overlay;

  function canLook() {
    return (
      !state.closed &&
      !state.userPaused &&
      progressAt(clockNow()) >= 1 &&
      overlay.dataset.playback === 'idle'
    );
  }
  function hitReturn(x, y) {
    const bounds = canvas.getBoundingClientRect();
    return state.draw.returnHit(
      1,
      look,
      (x - bounds.left) / bounds.width,
      (y - bounds.top) / bounds.height
    );
  }
  function updateLook() {
    overlay.dataset.looking = `${look.yaw.toFixed(3)},${look.pitch.toFixed(3)}`;
    if (staticMotion()) {
      state.draw(progressAt(clockNow()), clockNow() / 1000, look);
    }
  }
  bindPointer(surface, look, { signal, canLook, hitReturn, updateLook, close });
  const keyboardSurface = inline ? (container.closest('.home-signal-monitor') ?? surface) : surface;

  bindKeyboard(keyboardSurface, state, { signal, canLook, close, updateLook });
  surface.addEventListener(
    'contextmenu',
    (event) => {
      if (state.travel?.to === origin && progressAt(clockNow()) > origin) {
        event.preventDefault();
        return;
      }
      if (canLook()) {
        event.preventDefault();
        close.reverse();
      }
    },
    { signal }
  );
}
export function mountDoor(state, { mode, container, overlay }, { signal, beginTravel }) {
  const points = state.draw.doorRegion(passageProgress(mode, 0));
  const left = Math.min(...points.map(([x]) => x)),
    right = Math.max(...points.map(([x]) => x));
  const top = Math.min(...points.map(([, y]) => y)),
    bottom = Math.max(...points.map(([, y]) => y));
  state.door = document.createElement('button');
  state.door.type = 'button';
  state.door.className = 'passage-door-hit';
  state.door.setAttribute('aria-label', container.dataset.doorLabel || 'Open door');
  state.door.style.cssText = `left:${left * 100}%;top:${top * 100}%;width:${(right - left) * 100}%;height:${(bottom - top) * 100}%;`;
  state.door.style.clipPath = `polygon(${points.map(([x, y]) => `${((x - left) / (right - left)) * 100}% ${((y - top) / (bottom - top)) * 100}%`).join(',')})`;
  state.door.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button === 0) {
        event.preventDefault();
      }
    },
    { signal }
  );
  state.door.addEventListener(
    'click',
    () => {
      if (state.closed || state.userPaused || state.door.disabled) {
        return;
      }
      try {
        state.draw.reveal();
        container.dispatchEvent(new Event('passage-door-opened', { bubbles: true }));
        state.door.disabled = true;
        state.door.style.pointerEvents = 'none';
        state.door.style.opacity = '0';
        beginTravel(1);
      } catch {
        // The closed corridor remains available if preparation fails.
      }
    },
    { signal }
  );
  overlay.append(state.door);
}

function bindPointer(surface, look, { signal, canLook, hitReturn, updateLook, close }) {
  let drag,
    suppressClick = false;

  surface.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || !canLook()) {
        return;
      }
      if (event.target instanceof Element && event.target.closest('button')) {
        return;
      }
      event.preventDefault();
      suppressClick = false;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        yaw: look.yaw,
        pitch: look.pitch,
        moved: false,
      };
      surface.setPointerCapture(event.pointerId);
    },
    { signal }
  );
  surface.addEventListener(
    'pointermove',
    (event) => {
      if (!canLook()) {
        surface.style.cursor = '';
        return;
      }
      if (drag?.id === event.pointerId) {
        const dx = event.clientX - drag.x,
          dy = event.clientY - drag.y;
        drag.moved ||= Math.hypot(dx, dy) > 4;
        if (drag.moved) {
          const sensitivity = (Math.PI * 2) / Math.max(180, surface.clientWidth);
          look.yaw = drag.yaw - dx * sensitivity;
          look.pitch = Math.max(-0.7, Math.min(0.7, drag.pitch - dy * sensitivity));
          surface.style.cursor = 'grabbing';
          updateLook();
        }
      } else {
        surface.style.cursor = hitReturn(event.clientX, event.clientY) ? 'pointer' : 'grab';
      }
    },
    { signal }
  );

  function endDrag(event) {
    if (drag?.id !== event.pointerId) {
      return;
    }
    suppressClick = drag.moved;
    drag = undefined;
    if (surface.hasPointerCapture(event.pointerId)) {
      surface.releasePointerCapture(event.pointerId);
    }
    surface.style.cursor = canLook() ? 'grab' : '';
  }
  surface.addEventListener('pointerup', endDrag, { signal });
  surface.addEventListener('pointercancel', endDrag, { signal });
  surface.addEventListener(
    'click',
    (event) => {
      if (suppressClick) {
        suppressClick = false;
        event.preventDefault();
        return;
      }
      if (canLook() && hitReturn(event.clientX, event.clientY)) {
        event.preventDefault();
        close.reverse();
      }
    },
    { signal }
  );
}

function bindKeyboard(keyboardSurface, state, { signal, canLook, close, updateLook }) {
  const { look } = state;
  keyboardSurface.addEventListener(
    'keydown',
    (event) => {
      if (!canLook()) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        look.yaw -= Math.PI / 12;
      } else if (event.key === 'ArrowRight') {
        look.yaw += Math.PI / 12;
      } else if (event.key === 'ArrowUp') {
        look.pitch = Math.max(-0.7, look.pitch - 0.1);
      } else if (event.key === 'ArrowDown') {
        look.pitch = Math.min(0.7, look.pitch + 0.1);
      } else if (event.key === 'Home') {
        look.yaw = 0;
        look.pitch = 0;
      } else if (event.key === 'Enter' && state.draw.returnHit(1, look, 0.5, 0.5)) {
        close.reverse();
      } else {
        return;
      }
      event.preventDefault();
      updateLook();
    },
    { signal }
  );
}
