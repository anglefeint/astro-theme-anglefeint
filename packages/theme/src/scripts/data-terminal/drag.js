// Geometry belongs to the floating window, independently of record and tab state.
export function createWindowDrag({
  root,
  viewer,
  handle,
  signal,
  viewport = window,
  topBoundary = () => root.querySelector('.dt-header')?.getBoundingClientRect().bottom || 0,
}) {
  let position;
  const pointer = { drag: undefined };
  function allowed() {
    return (
      !root.hasAttribute('data-source-minimized') && !root.hasAttribute('data-source-maximized')
    );
  }
  function place(x, y) {
    const rect = viewer.getBoundingClientRect();
    const top = Math.max(8, topBoundary() + 8);
    const width = viewport.innerWidth,
      height = viewport.innerHeight;
    position = {
      x: Math.max(8, Math.min(x, Math.max(8, width - rect.width - 8))),
      y: Math.max(top, Math.min(y, Math.max(top, height - rect.height - 8))),
    };
    viewer.style.setProperty('--dt-window-x', `${position.x}px`);
    viewer.style.setProperty('--dt-window-y', `${position.y}px`);
    viewer.setAttribute('data-positioned', '');
  }
  function cancel() {
    const id = pointer.drag?.id;
    pointer.drag = undefined;
    viewer?.removeAttribute('data-dragging');
    if (id !== undefined && handle?.hasPointerCapture?.(id)) {
      handle.releasePointerCapture(id);
    }
  }
  function on(node, name, handler) {
    return node?.addEventListener(name, handler, { signal });
  }
  bindPointerDrag(on, { handle, viewer }, { allowed, place, cancel }, pointer);
  on(handle, 'keydown', (event) => {
    if (event.target !== handle || !allowed()) {
      return;
    }
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ];
    if (!delta) {
      return;
    }
    event.preventDefault();
    const rect = viewer.getBoundingClientRect(),
      step = event.shiftKey ? 50 : 10;
    place(rect.left + delta[0] * step, rect.top + delta[1] * step);
  });
  function clamp() {
    if (position && !viewer.hidden && allowed()) {
      place(position.x, position.y);
    }
  }
  on(viewport, 'resize', clamp);
  signal.addEventListener('abort', cancel, { once: true });
  return {
    cancel,
    clamp,
    setPosition: place,
    dispose() {
      cancel();
      viewer?.removeAttribute('data-positioned');
      viewer?.style.removeProperty('--dt-window-x');
      viewer?.style.removeProperty('--dt-window-y');
    },
  };
}

function bindPointerDrag(on, { handle, viewer }, { allowed, place, cancel }, pointer) {
  on(handle, 'pointerdown', (event) => {
    if (
      event.button !== 0 ||
      !allowed() ||
      event.target.closest('button,a,input,textarea,select')
    ) {
      return;
    }
    const rect = viewer.getBoundingClientRect();
    pointer.drag = {
      id: event.pointerId,
      x: rect.left,
      y: rect.top,
      pointerX: event.clientX,
      pointerY: event.clientY,
    };
    viewer.setAttribute('data-dragging', '');
    handle.focus({ preventScroll: true });
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  on(handle, 'pointermove', (event) => {
    const { drag } = pointer;
    if (!drag || drag.id !== event.pointerId) {
      return;
    }
    place(drag.x + event.clientX - drag.pointerX, drag.y + event.clientY - drag.pointerY);
  });
  on(handle, 'pointerup', cancel);
  on(handle, 'pointercancel', cancel);
  on(handle, 'lostpointercapture', cancel);
}
