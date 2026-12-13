// Keep the same mounted panels, selection and Atlas position across layouts.
export function mountPanes(root, signal, initialMobilePane) {
  const mobile = matchMedia('(max-width: 720px)');
  function show(pane) {
    if (pane) root.dataset.pane = pane;
    else delete root.dataset.pane;
    for (const button of root.querySelectorAll(
      'button[data-pane], [data-console-action="files"], [data-console-action="graph"]'
    )) {
      button.setAttribute(
        'aria-pressed',
        String((button.dataset.pane || button.dataset.consoleAction) === pane)
      );
    }
    if (pane === 'files')
      root
        .querySelector('[data-file-id][aria-pressed="true"]')
        ?.scrollIntoView?.({ block: 'nearest' });
  }
  function mobileShow(pane) {
    if (mobile.matches) show(pane);
  }
  function reset() {
    show(mobile.matches ? 'files' : '');
  }
  if (mobile.matches) show(initialMobilePane);
  else reset();
  mobile.addEventListener?.('change', reset, { signal });
  return {
    show,
    mobileShow,
    reset,
    invoke(action) {
      if (action === 'help' || action === 'search') {
        mobileShow('terminal');
        return false;
      }
      if (action === 'random') return false;
      show(!mobile.matches && root.dataset.pane === action ? '' : action);
      return true;
    },
  };
}
