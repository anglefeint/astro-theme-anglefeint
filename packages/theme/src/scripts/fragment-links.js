import { FRAGMENT_ID } from '../utils/fragments';
import { createEffectScope } from './effects/lifecycle.js';

// Transport a one-hop guard across documents, even with storage disabled.
// It is removed immediately and never included in copied links.
const JUMP_PARAM = '_fragment_jump';
let currentCleanup;

export function initFragmentLinks() {
  currentCleanup?.();
  const root = document.querySelector('[data-fragments][data-fragment-index]');
  if (!(root instanceof HTMLElement)) {
    return;
  }
  const scope = createEffectScope('fragment-links');
  const labels = JSON.parse(root.dataset.fragmentLinkLabels);
  const feed = new URL(root.dataset.fragmentRoot, window.location.href);
  const indexURL = new URL(root.dataset.fragmentIndex, window.location.href);
  if (feed.origin !== window.location.origin || indexURL.origin !== feed.origin) {
    return;
  }
  const currentPage = Number(root.dataset.fragmentPage);
  const status = root.querySelector('[data-fragment-link-status]');

  let arrivalId = consumeArrival();
  const loadIndex = createIndexLoader(scope, indexURL);
  let sequence = 0,
    lastHref;
  function cardFor(id) {
    return root.querySelector(`[data-fragment-id="${id}"]`);
  }
  async function resolveHash() {
    if (scope.disposed || lastHref === window.location.href) {
      return;
    }
    lastHref = window.location.href;
    const token = ++sequence;
    status.hidden = true;
    status.textContent = '';
    const id = hashId(window.location.hash);

    const arrived = arrivalId === id;
    arrivalId = null;
    if (!id) {
      return;
    }
    const card = cardFor(id);
    if (card) {
      locate(card);
      return;
    }
    if (arrived) {
      message(status, labels.indexError);
      return;
    }
    try {
      const index = await loadIndex();
      if (scope.disposed || token !== sequence) {
        return;
      }

      followLink({ feed, currentPage, labels, status }, index, id);
    } catch {
      if (!scope.disposed && token === sequence) {
        message(status, labels.indexError);
      }
    }
  }
  scope.listen(root, 'click', (event) => {
    const link = localLink(event);
    if (!link) {
      return;
    }
    const id = hashId(link.hash);
    if (!id || !cardFor(id)) {
      return;
    }
    event.preventDefault();
    // Keep the current list page; opening/copying the actual href remains stable.
    if (window.location.hash !== link.hash) {
      window.history.pushState(null, '', link.hash);
    }
    lastHref = undefined;
    void resolveHash();
  });
  scope.listen(window, 'hashchange', resolveHash);
  scope.listen(window, 'popstate', resolveHash);
  scope.listen(window, 'pagehide', scope.dispose, { once: true });
  currentCleanup = scope.dispose;
  void resolveHash();
  return scope.dispose;
}

function consumeArrival() {
  const arrivalURL = new URL(window.location.href);
  const arrivalId = arrivalURL.searchParams.get(JUMP_PARAM);
  if (arrivalURL.searchParams.has(JUMP_PARAM)) {
    arrivalURL.searchParams.delete(JUMP_PARAM);
    window.history.replaceState(window.history.state, '', arrivalURL);
  }

  return arrivalId;
}

function hashId(hash) {
  if (!hash.startsWith('#')) {
    return;
  }
  const id = hash.slice(1);
  return FRAGMENT_ID.test(id) ? id : undefined;
}

function localLink(event) {
  if (!(event.target instanceof Element)) {
    return;
  }
  const link = event.target.closest('[data-fragment-link]');
  if (
    !(link instanceof HTMLAnchorElement) ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.target ||
    link.hasAttribute('download')
  ) {
    return;
  }

  return link;
}

function message(status, value) {
  status.hidden = false;
  status.textContent = value;
  status.scrollIntoView({ block: 'nearest' });
}

function locate(card) {
  card.focus({ preventScroll: true });
  card.scrollIntoView({ block: 'start' });
}

function followLink({ feed, currentPage, labels, status }, index, id) {
  if (!Object.hasOwn(index.pages, id)) {
    message(status, labels.missing);
    return;
  }
  const page = index.pages[id];
  if (!Number.isSafeInteger(page) || page < 1 || page > index.totalPages || page === currentPage) {
    message(status, labels.indexError);
    return;
  }
  const target = new URL(page === 1 ? './' : `${page}/`, feed);
  target.search = window.location.search;
  target.searchParams.set(JUMP_PARAM, id);
  target.hash = id;
  window.location.replace(target.href);
}

function createIndexLoader(scope, indexURL) {
  let indexPromise;
  return function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetchIndex(scope, indexURL).catch((error) => {
        indexPromise = undefined;
        throw error;
      });
    }
    return indexPromise;
  };
}

async function fetchIndex(scope, indexURL) {
  const request = new AbortController();
  function abort() {
    request.abort();
  }
  scope.signal.addEventListener('abort', abort, { once: true });
  const timeout = scope.setTimeout(abort, 10000);

  try {
    const response = await fetch(indexURL.href, { signal: request.signal, cache: 'force-cache' });
    if (!response.ok) {
      throw new Error('Fragment index unavailable.');
    }
    const data = await response.json();
    if (
      data?.version !== 1 ||
      !Number.isSafeInteger(data.totalPages) ||
      data.totalPages < 1 ||
      !data.pages ||
      typeof data.pages !== 'object' ||
      Array.isArray(data.pages)
    ) {
      throw new Error('Invalid fragment index.');
    }
    return data;
  } finally {
    scope.clearTimeout(timeout);
    scope.signal.removeEventListener('abort', abort);
  }
}
