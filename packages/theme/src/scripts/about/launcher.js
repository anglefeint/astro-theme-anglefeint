export function toolFocusTarget(tool) {
  return document.querySelector('.about-launcher:not([hidden])') ?? tool;
}

// The same navigation owns the actions at both sizes. Only its presentation changes.
export function initAboutLauncher() {
  const button = document.querySelector('.about-launcher');
  const tools = document.getElementById('about-tools');
  if (!button || !tools?.showPopover) {
    return;
  }

  const mobile = window.matchMedia('(max-width: 900px)');
  const listeners = new AbortController();
  const { signal } = listeners;

  const end = bindDrag(button, signal);

  function sync() {
    end();
    button.hidden = !mobile.matches;
    if (mobile.matches) {
      tools.setAttribute('popover', 'auto');
    } else {
      tools.removeAttribute('popover');
    }
  }
  sync();
  mobile.addEventListener('change', sync, { signal });

  // Close before the dialog captures its return focus.
  tools.addEventListener(
    'click',
    (event) => {
      if (!tools.matches(':popover-open') || !event.target.closest('.hacker-folder')) {
        return;
      }
      tools.hidePopover();
      button.focus({ preventScroll: true });
    },
    { capture: true, signal }
  );

  return () => {
    listeners.abort();
    end();
    button.hidden = true;
    tools.removeAttribute('popover');
  };
}

function bindDrag(button, signal) {
  let drag;
  let moved = false;

  function end() {
    drag = undefined;
    button.removeAttribute('data-dragging');
    button.style.removeProperty('--launcher-x');
  }

  button.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary || event.button !== 0) {
        return;
      }
      moved = false;
      const rect = button.getBoundingClientRect();
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: rect.left,
        top: rect.top,
      };
      button.setPointerCapture(event.pointerId);
    },
    { signal }
  );

  button.addEventListener(
    'pointermove',
    (event) => {
      if (drag?.id !== event.pointerId) {
        return;
      }
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 7) {
        return;
      }
      moved = true;
      button.setAttribute('data-dragging', '');
      button.style.setProperty('--launcher-x', drag.left + dx + 'px');
      button.style.setProperty(
        '--launcher-y',
        ((drag.top + dy) / window.innerHeight) * 100 + 'dvh'
      );
      button.toggleAttribute('data-left', event.clientX < window.innerWidth / 2);
    },
    { signal }
  );

  button.addEventListener(
    'lostpointercapture',
    (event) => {
      if (drag?.id === event.pointerId) {
        end();
      }
    },
    { signal }
  );
  button.addEventListener(
    'click',
    (event) => {
      // A pointer release after dragging still fires click. Keep keyboard clicks usable.
      if (moved && event.detail) {
        event.preventDefault();
      }
      moved = false;
    },
    { signal }
  );

  return end;
}
