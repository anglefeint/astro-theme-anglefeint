import { createEffectScope } from './effects/lifecycle.js';
import { createShareTargets } from './link-sharing.js';

// One lazy, body-level surface per page owner, independent of routes or card count.
export function createShareMenu() {
  let panel, trigger, openScope;
  function close(restoreFocus = false) {
    const previous = trigger;
    trigger = undefined;
    openScope?.dispose();
    openScope = undefined;
    panel?.remove();
    panel = undefined;
    previous?.removeAttribute('aria-expanded');
    previous?.removeAttribute('aria-controls');
    if (restoreFocus && previous?.isConnected) {
      previous.focus({ preventScroll: true });
    }
  }

  return {
    close,
    dispose: close,
    open(button, data, labels, ...presentation) {
      const [platforms, decorate] = presentation;
      show(button, data, { labels, platforms, decorate });
    },
  };
  function show(button, data, { labels, platforms, decorate }) {
    if (trigger === button) {
      close(true);
      return;
    }
    close();
    trigger = button;
    panel = createPanel(labels.share);
    const targets = createShareTargets(data, labels, platforms);
    const links = appendLinks(panel, targets, labels.newTab);
    const { align = 'end' } = decorate?.(panel, links, targets) ?? {};
    const accent = window.getComputedStyle(button).getPropertyValue('--link-action-hover');
    if (accent.trim()) {
      panel.style.setProperty('--link-share-accent', accent);
    }
    document.body.append(panel);
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-controls', panel.id);
    positionPanel(panel, button, align);
    openScope = createEffectScope('share-menu');
    listenForDismissal(openScope, { panel, trigger, links }, close);
    links[0].focus({ preventScroll: true });
  }
}

function createPanel(label) {
  const panel = document.createElement('div');
  panel.id = 'link-share-menu';
  panel.className = 'link-share-menu';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', label);
  panel.setAttribute('data-pagefind-ignore', '');
  return panel;
}

function appendLinks(panel, targets, newTab) {
  return targets.map(({ label, href, external }) => {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = href;
    if (external) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `${label} (${newTab})`);
    }
    panel.append(link);
    return link;
  });
}

function clamp(value, size, limit) {
  return Math.max(8, Math.min(value, limit - size - 8));
}

function positionPanel(panel, button, align) {
  const anchor = button.getBoundingClientRect();
  const box = panel.getBoundingClientRect();
  const top =
    anchor.bottom + 8 + box.height > window.innerHeight
      ? anchor.top - box.height - 8
      : anchor.bottom + 8;
  const left =
    align === 'center' ? (anchor.left + anchor.right - box.width) / 2 : anchor.right - box.width;
  panel.style.left = `${clamp(left, box.width, window.innerWidth)}px`;
  panel.style.top = `${clamp(top, box.height, window.innerHeight)}px`;
}

function listenForDismissal(openScope, { panel, trigger, links }, close) {
  function closeOutside(event) {
    if (!panel.contains(event.target) && !trigger.contains(event.target)) {
      close();
    }
  }
  openScope.listen(panel, 'click', (event) => {
    // Let the ordinary link's default navigation run before removing its node.
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (links.includes(link)) {
      openScope.setTimeout(() => close(true), 0);
    }
  });
  openScope.listen(document, 'click', closeOutside);
  openScope.listen(document, 'focusin', closeOutside);
  openScope.listen(document, 'keydown', (event) => handleKey(event, links, close));
  openScope.listen(window, 'resize', () => close());
  openScope.listen(
    document,
    'scroll',
    (event) => {
      if (!panel.contains(event.target)) {
        close();
      }
    },
    { capture: true, passive: true }
  );
}

function handleKey(event, links, close) {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    close(true);
    return;
  }
  const current = links.indexOf(document.activeElement);
  if (current < 0) {
    return;
  }
  let next;
  if (event.key === 'ArrowDown') {
    next = (current + 1) % links.length;
  } else if (event.key === 'ArrowUp') {
    next = (current + links.length - 1) % links.length;
  } else if (event.key === 'Home') {
    next = 0;
  } else if (event.key === 'End') {
    next = links.length - 1;
  }
  if (next !== undefined) {
    event.preventDefault();
    links[next].focus();
  }
}
