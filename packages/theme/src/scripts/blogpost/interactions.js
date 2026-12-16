import { createEffectScope } from '../effects/lifecycle.js';
import { mountPointerGlow } from './pointer-glow.js';
function mount(prefersReducedMotion, scope, replay) {
  scope.add(mountPointerGlow(document.querySelector('.ai-mouse-glow')));

  document
    .querySelectorAll('.ai-prose-body a[href]:not([data-section-link])')
    .forEach(function (a) {
      if (a.dataset.aiLinkPreviewBound === 'true') {
        return;
      }
      var href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#')) {
        return;
      }
      a.dataset.aiLinkPreviewBound = 'true';
      a.classList.add('ai-link-preview');
      try {
        a.setAttribute(
          'data-preview',
          href.startsWith('http') ? new URL(href, location.origin).hostname : href
        );
      } catch (_err) {
        a.setAttribute('data-preview', href);
      }
    });

  const regen = document.querySelector('.ai-regenerate');
  const article = document.querySelector('.ai-article');
  const scan = document.querySelector('.ai-load-scan');
  if (regen && article) {
    if (regen.dataset.aiRegenerateBound === 'true') {
      return;
    }
    regen.dataset.aiRegenerateBound = 'true';
    scope.add(() => {
      delete regen.dataset.aiRegenerateBound;
      regen.disabled = false;
      regen.classList.remove('ai-regenerating');
      article.classList.remove('ai-regenerate-flash');
    });
    scope.listen(regen, 'click', function () {
      regen.disabled = true;
      regen.classList.add('ai-regenerating');
      article.classList.add('ai-regenerate-flash');
      if (scan) {
        scan.style.animation = 'none';
        scan.offsetHeight;
        scan.style.animation = 'ai-scan 0.8s ease-out forwards';
        scan.style.top = '0';
        scan.style.opacity = '1';
      }
      const playback = replay?.();
      scope.setTimeout(
        async () => {
          article.classList.remove('ai-regenerate-flash');
          await playback;
          if (scope.disposed) {
            return;
          }
          regen.classList.remove('ai-regenerating');
          regen.disabled = false;
        },
        prefersReducedMotion ? 120 : 1200
      );
    });
  }
}

export function initPostInteractions(prefersReducedMotion, replay) {
  const scope = createEffectScope('interactions');
  try {
    mount(prefersReducedMotion, scope, replay);
  } catch (error) {
    scope.dispose();
    throw error;
  }
  return scope.dispose;
}
