import { createMusicSession } from './session.js';
import { createDeckView } from './deck-view.js';
import { bindDeckPlacement } from './placement.js';
import { bindMusicDrawer } from './drawer.js';

export async function mountMusicDeck(root, options = {}) {
  const tracks = JSON.parse(root.dataset.tracks);
  const labels = JSON.parse(root.dataset.labels);
  const narrowScreen = window.matchMedia(root.dataset.compactQuery);
  const initialCollapse = root.dataset.initiallyCollapsed;
  const deck = {
    collapsed: initialCollapse === 'true',
    restore(collapsed) {
      this.collapsed = (narrowScreen.matches && initialCollapse !== 'false') || collapsed;
    },
  };
  const view = createDeckView(root, tracks, labels);
  let state;
  function renderCollapse() {
    view.render(state, deck.collapsed);
  }
  const session = createMusicSession(
    tracks,
    (next) => {
      state = next;
      renderCollapse();
    },
    { ...options, presentation: deck }
  );
  const { signal, persist, destroy } = session;
  function on(target, event, handler) {
    target.addEventListener(event, handler, { signal });
  }
  function minimize() {
    if (!deck.collapsed) {
      deck.collapsed = true;
      renderCollapse();
      persist();
    }
  }
  const actions = { on, persist, renderCollapse, signal };
  bindDeckPlacement(root, signal, minimize);
  bindControls(root, deck, session, actions);
  bindMusicDrawer(root, narrowScreen, deck, actions);
  on(narrowScreen, 'change', (event) => {
    if (event.matches && initialCollapse !== 'false') {
      minimize();
    }
  });
  for (const button of root.querySelectorAll('button')) {
    button.disabled = false;
  }
  on(root, 'music:destroy', destroy);
  return destroy;
}

function bindControls(root, deck, session, { on, persist, renderCollapse }) {
  let queueOpen = false;
  function q(selector) {
    return root.querySelector(selector);
  }
  const expand = q('[data-action="expand"]');
  const playlist = q('.music-deck__playlist');

  const seek = q('[data-seek]');
  const volume = q('[data-volume]');

  on(root, 'click', (event) => {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }
    const action = button.dataset.action;
    if (action === 'expand') {
      deck.collapsed = !deck.collapsed;
      renderCollapse();
      persist();
    } else if (action === 'queue') {
      queueOpen = !queueOpen;
      playlist.dataset.expanded = String(queueOpen);
      q('#music-deck-queue').hidden = !queueOpen;
      button.setAttribute('aria-expanded', String(queueOpen));
      q('[data-queue-label]').textContent = queueOpen ? 'HIDE' : 'SHOW';
    } else if (action === 'mute') {
      session.toggleMute();
    } else if (action === 'play') {
      session.togglePlay();
    } else if (action === 'prev' || action === 'next') {
      session.skip(action === 'prev' ? -1 : 1);
    } else if (button.hasAttribute('data-track')) {
      session.playTrack(Number(button.dataset.track));
    }
  });
  on(seek, 'input', () => session.seek(Number(seek.value)));
  on(volume, 'input', () => session.setVolume(Number(volume.value)));
  on(root, 'keydown', (event) => {
    if (event.key === 'Escape' && !deck.collapsed && !root.dataset.drawer) {
      deck.collapsed = true;
      renderCollapse();
      expand.focus();
      persist();
    }
  });
}
