import { createEffectScope } from './effects/lifecycle.js';
import { createShareTargets } from './link-sharing.js';

// One lazy, body-level surface per page owner, independent of routes or card count.
export function createShareMenu() {
  let panel, trigger, openScope;
  const close = (restoreFocus = false) => {
    const previous = trigger;
    trigger = undefined;
    openScope?.dispose();
    openScope = undefined;
    panel?.remove();
    panel = undefined;
    previous?.removeAttribute('aria-expanded');
    previous?.removeAttribute('aria-controls');
    if (restoreFocus && previous?.isConnected) previous.focus({ preventScroll: true });
  };
  return {
    close,
    dispose: close,
    open(button, data, labels, platforms, decorate) {
      if (trigger === button) {
        close(true);
        return;
      }
      close();
      trigger = button;
      panel = document.createElement('div');
      panel.id = 'link-share-menu';
      panel.className = 'link-share-menu';
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', labels.share);
      panel.setAttribute('data-pagefind-ignore', '');
      const targets = createShareTargets(data, labels, platforms);
      const links = targets.map(({ label, href, external }) => {
        const link = document.createElement('a');
        link.textContent = label;
        link.href = href;
        if (external) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.setAttribute('aria-label', `${label} (${labels.newTab})`);
        }
        panel.append(link);
        return link;
      });
      const { align = 'end' } = decorate?.(panel, links, targets) ?? {};
      const accent = window.getComputedStyle(button).getPropertyValue('--link-action-hover');
      if (accent.trim()) panel.style.setProperty('--link-share-accent', accent);
      document.body.append(panel);
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('aria-controls', panel.id);
      const anchor = button.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      const clamp = (value, size, limit) => Math.max(8, Math.min(value, limit - size - 8));
      const top =
        anchor.bottom + 8 + box.height > window.innerHeight
          ? anchor.top - box.height - 8
          : anchor.bottom + 8;
      const left =
        align === 'center'
          ? (anchor.left + anchor.right - box.width) / 2
          : anchor.right - box.width;
      panel.style.left = `${clamp(left, box.width, window.innerWidth)}px`;
      panel.style.top = `${clamp(top, box.height, window.innerHeight)}px`;
      openScope = createEffectScope('share-menu');
      openScope.listen(panel, 'click', (event) => {
        // Let the ordinary link's default navigation run before removing its node.
        const link = event.target instanceof Element ? event.target.closest('a') : null;
        if (links.includes(link)) openScope.setTimeout(() => close(true), 0);
      });
      openScope.listen(document, 'click', (event) => {
        if (!panel.contains(event.target) && !trigger.contains(event.target)) close();
      });
      openScope.listen(document, 'focusin', (event) => {
        if (!panel.contains(event.target) && !trigger.contains(event.target)) close();
      });
      openScope.listen(document, 'keydown', (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          close(true);
          return;
        }
        const current = links.indexOf(document.activeElement);
        if (current < 0) return;
        let next;
        if (event.key === 'ArrowDown') next = (current + 1) % links.length;
        else if (event.key === 'ArrowUp') next = (current + links.length - 1) % links.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = links.length - 1;
        if (next !== undefined) {
          event.preventDefault();
          links[next].focus();
        }
      });
      openScope.listen(window, 'resize', () => close());
      openScope.listen(
        document,
        'scroll',
        (event) => {
          if (!panel.contains(event.target)) close();
        },
        { capture: true, passive: true }
      );
      links[0].focus({ preventScroll: true });
    },
  };
}
