// Keep the same mounted panels, selection and Atlas position across layouts.
export function mountPanes(root, signal, initialPane, navigate) {
  const mobile = matchMedia('(max-width: 720px)');
  function show(pane) {
    if (pane) {
      root.dataset.pane = pane;
    } else {
      delete root.dataset.pane;
    }
    for (const button of root.querySelectorAll(
      'button[data-pane], [data-console-action="files"], [data-console-action="graph"]'
    )) {
      button.setAttribute(
        'aria-pressed',
        String((button.dataset.pane || button.dataset.consoleAction) === pane)
      );
    }
    if (pane === 'files') {
      root
        .querySelector('[data-file-id][aria-pressed="true"]')
        ?.scrollIntoView?.({ block: 'nearest' });
    }
  }
  let active = initialPane;
  function restore(pane) {
    active = pane;
    show(mobile.matches ? active : '');
  }
  function select(pane) {
    if (mobile.matches) {
      navigate(pane);
    } else {
      show(pane);
    }
  }
  function reset() {
    select(mobile.matches ? 'files' : '');
  }
  restore(active);
  mobile.addEventListener?.('change', () => restore(active), { signal });
  return {
    get mobile() {
      return mobile.matches;
    },
    select,
    sync(pane) {
      active = pane;
      if (mobile.matches && root.dataset.pane !== pane) {
        show(pane);
      }
    },
    restore,
    reset,
    invoke(action) {
      if (action === 'help' || action === 'search') {
        if (mobile.matches) {
          navigate('terminal');
        }
        return false;
      }
      if (action === 'random') {
        return false;
      }
      select(!mobile.matches && root.dataset.pane === action ? '' : action);
      return true;
    },
  };
}
