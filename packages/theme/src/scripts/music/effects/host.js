import { mount } from './matrix.js';

// Effects depend only on the deck's presentation state, never on the audio engine.
export function mountMusicEffect(root) {
  if (!root?.isConnected || root.querySelector('.music-matrix-surface')) {
    return;
  }
  const abort = new AbortController();
  const effect = mount(root);
  root.addEventListener(
    'music:destroy',
    () => {
      abort.abort();
      effect.destroy();
    },
    { once: true }
  );
  function update() {
    return effect.setState({
      playing: root.dataset.status === 'playing',
      visible: !document.hidden,
      collapsed: root.dataset.collapsed === 'true',
    });
  }
  const observer = new MutationObserver(update);
  observer.observe(root, {
    attributes: true,
    attributeFilter: ['data-status', 'data-collapsed'],
  });
  function on(target, name, handler) {
    return target.addEventListener(name, handler, { signal: abort.signal });
  }
  on(document, 'visibilitychange', update);
  on(window, 'pagehide', () =>
    effect.setState({ playing: false, visible: false, collapsed: true })
  );
  on(window, 'pageshow', update);
  abort.signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  update();
}
