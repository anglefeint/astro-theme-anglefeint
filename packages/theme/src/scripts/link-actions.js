import { createEffectScope } from './effects/lifecycle.js';
import { shareLinkOrFallback } from './link-sharing.js';
import { createShareMenu } from './share-menu.js';
import { decorateFragmentShareMenu } from './fragments/share-menu.js';

let cleanup;
export function initLinkActions({ createMenu = createShareMenu } = {}) {
  cleanup?.();
  const scope = createEffectScope('link-actions');
  const menu = createMenu();
  scope.add(menu.dispose);
  try {
    for (const root of document.querySelectorAll('[data-link-actions]')) {
      mountLinkActions(root, scope, menu);
    }
  } catch (error) {
    scope.dispose();
    throw error;
  }
  scope.listen(window, 'pagehide', scope.dispose, { once: true });
  scope.listen(document, 'astro:before-swap', scope.dispose, { once: true });
  cleanup = scope.dispose;
  return scope.dispose;
}

function mountLinkActions(root, scope, menu) {
  const decorate =
    root.dataset.shareMenuSkin === 'fragments' ? decorateFragmentShareMenu : undefined;
  const labels = JSON.parse(root.dataset.labels);
  const platforms = root.dataset.sharePlatforms
    ? JSON.parse(root.dataset.sharePlatforms)
    : undefined;
  const href = new URL(root.dataset.href, window.location.href).href;
  const data = { title: root.dataset.title, url: href };
  const copy = root.querySelector('[data-link-copy]');
  const share = root.querySelector('[data-link-share]');
  const status = root.querySelector('[data-link-status]');
  const feedback = document.getElementById(root.dataset.feedbackId);
  let pending = false,
    timer;
  share.hidden = false;
  copy.hidden = false;
  function reset() {
    resetFeedback({ copy, share, status, feedback }, labels);
  }
  async function copyLink(button) {
    try {
      await navigator.clipboard.writeText(href);
      if (scope.disposed) {
        return;
      }
      button.dataset.copied = '';
      button.title = labels.copied;
      button.setAttribute('aria-label', labels.copied);
      status.textContent = labels.copied;
      timer = scope.setTimeout(reset, 2000);
    } catch {
      if (scope.disposed) {
        return;
      }
      status.textContent = labels.failed;
      offerManualCopy(feedback, href, labels.copy);
    }
  }
  async function perform(action) {
    if (pending) {
      return;
    }
    pending = true;
    scope.clearTimeout(timer);
    reset();
    try {
      await action();
    } catch (error) {
      if (!scope.disposed && error?.name !== 'AbortError') {
        status.textContent = labels.shareFailed;
        feedback.textContent = labels.shareFailed;
        feedback.hidden = false;
      }
    } finally {
      pending = false;
    }
  }
  scope.listen(copy, 'click', () => {
    menu.close();
    return perform(() => copyLink(copy));
  });
  scope.listen(share, 'click', () =>
    perform(() =>
      shareLinkOrFallback(data, {
        navigator,
        fallback: () => menu.open(share, data, labels, platforms, decorate),
      })
    )
  );
  scope.add(() => {
    reset();
    copy.hidden = true;
    share.hidden = true;
  });
}

function resetFeedback({ copy, share, status, feedback }, labels) {
  for (const [button, label] of [
    [copy, labels.copy],
    [share, labels.share],
  ]) {
    button.removeAttribute('data-copied');
    button.title = label;
    button.setAttribute('aria-label', label);
  }
  status.textContent = '';
  feedback.replaceChildren();
  feedback.hidden = true;
}

function offerManualCopy(feedback, href, label) {
  const input = document.createElement('input');
  input.type = 'text';
  input.readOnly = true;
  input.value = href;
  input.setAttribute('aria-label', label);
  feedback.append(input);
  feedback.hidden = false;
  input.focus();
  input.select();
}
