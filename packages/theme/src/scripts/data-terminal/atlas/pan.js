// Pan the oversized map, including from a node; a drag must not activate that node.
export function mountAtlasPan(viewport, { signal, label }) {
  viewport.tabIndex = 0;
  viewport.setAttribute('aria-label', label);
  let drag,
    suppressClick = false;
  viewport.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || event.isPrimary === false) {
        return;
      }
      suppressClick = false;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: viewport.scrollLeft || 0,
        top: viewport.scrollTop || 0,
        moved: false,
      };
    },
    { signal }
  );
  viewport.addEventListener(
    'pointermove',
    (event) => {
      if (!drag || drag.id !== event.pointerId) {
        return;
      }
      const x = event.clientX - drag.x,
        y = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(x, y) < 5) {
        return;
      }
      if (!drag.moved) {
        drag.moved = true;
        viewport.setPointerCapture?.(drag.id);
        viewport.setAttribute('data-panning', '');
      }
      event.preventDefault();
      viewport.scrollLeft = drag.left - x;
      viewport.scrollTop = drag.top - y;
    },
    { signal }
  );
  function finish(event) {
    if (!drag || drag.id !== event.pointerId) {
      return;
    }
    suppressClick = drag.moved && event.type !== 'pointercancel';
    const id = drag.id;
    drag = undefined;
    viewport.removeAttribute('data-panning');
    if (viewport.hasPointerCapture?.(id)) {
      viewport.releasePointerCapture(id);
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, finish, { signal });
  }
  viewport.addEventListener(
    'click',
    (event) => {
      if (!suppressClick) {
        return;
      }
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    },
    { signal, capture: true }
  );
  viewport.addEventListener('keydown', moveWithKeyboard, { signal });
}

function moveWithKeyboard(event) {
  const viewport = event.currentTarget;
  if (event.target !== viewport) {
    return;
  }
  const moves = {
    ArrowLeft: [-60, 0],
    ArrowRight: [60, 0],
    ArrowUp: [0, -60],
    ArrowDown: [0, 60],
  };
  if (!moves[event.key]) {
    return;
  }
  event.preventDefault();
  viewport.scrollLeft = (viewport.scrollLeft || 0) + moves[event.key][0];
  viewport.scrollTop += moves[event.key][1];
}
