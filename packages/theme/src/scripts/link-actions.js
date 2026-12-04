import { createEffectScope } from './effects/lifecycle.js';

let cleanup;
export function initLinkActions() {
  cleanup?.();
  const scope = createEffectScope('link-actions');
  document.querySelectorAll('[data-link-actions]').forEach((root) => {
    const labels = JSON.parse(root.dataset.labels);
    const href = new URL(root.dataset.href, window.location.href).href;
    const data = { title: root.dataset.title, url: href };
    const copy = root.querySelector('[data-link-copy]');
    const share = root.querySelector('[data-link-share]');
    const status = root.querySelector('[data-link-status]');
    const feedback = document.getElementById(root.dataset.feedbackId);
    let pending = false,
      timer;
    copy.hidden = false;
    try {
      share.hidden =
        typeof navigator.share !== 'function' ||
        (typeof navigator.canShare === 'function' && !navigator.canShare(data));
    } catch {
      share.hidden = true;
    }
    const reset = () => {
      copy.removeAttribute('data-copied');
      copy.title = labels.copy;
      copy.setAttribute('aria-label', labels.copy);
      status.textContent = '';
      feedback.replaceChildren();
      feedback.hidden = true;
    };
    scope.listen(copy, 'click', async () => {
      if (pending) return;
      pending = true;
      scope.clearTimeout(timer);
      reset();
      try {
        await navigator.clipboard.writeText(href);
        if (scope.disposed) return;
        copy.dataset.copied = '';
        copy.title = labels.copied;
        copy.setAttribute('aria-label', labels.copied);
        status.textContent = labels.copied;
        timer = scope.setTimeout(reset, 2000);
      } catch {
        if (scope.disposed) return;
        status.textContent = labels.failed;
        const input = document.createElement('input');
        input.type = 'text';
        input.readOnly = true;
        input.value = href;
        input.setAttribute('aria-label', labels.copy);
        feedback.append(input);
        feedback.hidden = false;
        input.focus();
        input.select();
      } finally {
        pending = false;
      }
    });
    scope.listen(share, 'click', async () => {
      if (pending) return;
      pending = true;
      scope.clearTimeout(timer);
      reset();
      try {
        // Call directly during the click's user activation, without an awaited preflight.
        await navigator.share(data);
      } catch (error) {
        if (!scope.disposed && error?.name !== 'AbortError') {
          status.textContent = labels.shareFailed;
          feedback.textContent = labels.shareFailed;
          feedback.hidden = false;
        }
      } finally {
        pending = false;
      }
    });
    scope.add(() => {
      reset();
      copy.hidden = true;
      share.hidden = true;
    });
  });
  scope.listen(window, 'pagehide', scope.dispose, { once: true });
  scope.listen(document, 'astro:before-swap', scope.dispose, { once: true });
  cleanup = scope.dispose;
  return scope.dispose;
}
