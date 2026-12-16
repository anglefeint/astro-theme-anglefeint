import { createEffectScope } from '../effects/lifecycle.js';

export function initCodeCopy() {
  const scope = createEffectScope('code-copy');
  try {
    mount(scope);
  } catch (error) {
    scope.dispose();
    throw error;
  }
  return scope.dispose;
}

function mount(scope) {
  for (const root of document.querySelectorAll('.ai-prose-body[data-code-copy]')) {
    const labels = JSON.parse(root.dataset.codeCopy);
    for (const code of root.querySelectorAll('pre > code')) {
      mountCopyButton(scope, code, labels);
    }
  }
}

function mountCopyButton(scope, code, labels) {
  const pre = code.parentElement;
  if (pre.parentElement.classList.contains('code-block')) {
    return;
  }
  const wrapper = document.createElement('div');
  wrapper.className = 'code-block';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'code-copy';
  button.dataset.pagefindIgnore = '';
  button.setAttribute('aria-label', labels.copy);
  button.title = labels.copy;
  button.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><g class="copy-icon"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></g><path class="copy-check" d="m5 12 4 4L19 6"/></svg>';
  const status = document.createElement('span');
  status.className = 'code-copy-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.dataset.pagefindIgnore = '';
  pre.before(wrapper);
  wrapper.append(pre, button, status);
  scope.add(() => {
    wrapper.before(pre);
    wrapper.remove();
  });
  listenForCopy(scope, code, labels, { button, status });
}

function listenForCopy(scope, code, labels, { button, status }) {
  let timer;
  scope.listen(button, 'click', async () => {
    if (button.disabled) {
      return;
    }
    scope.clearTimeout(timer);
    button.disabled = true;
    status.textContent = '';
    button.classList.remove('is-copied');
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      if (scope.disposed) {
        return;
      }
      button.classList.add('is-copied');
      status.textContent = labels.copied;
    } catch {
      if (scope.disposed) {
        return;
      }
      status.textContent = labels.failed;
    } finally {
      button.disabled = false;
      timer = scope.setTimeout(() => {
        status.textContent = '';
        button.classList.remove('is-copied');
      }, 2000);
    }
  });
}
