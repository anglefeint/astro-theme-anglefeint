import { createLifetime } from './lifetime.js';
export function initAboutReadingUi(runtimeConfig, prefersReducedMotion) {
  const lifetime = createLifetime();
  const { signal } = lifetime;
  var progress = document.querySelector('.hacker-progress');
  const backTop = document.querySelector('.hacker-back-to-top');
  let frame = 0;
  let lastProgress;
  let backTopVisible;
  var toast = document.querySelector('.hacker-toast');
  var articlePanel = document.querySelector('.about-shell > .prose');
  function positionToast() {
    if (toast && articlePanel) {
      toast.style.setProperty(
        '--about-right',
        Math.ceil(articlePanel.getBoundingClientRect().right) + 'px'
      );
    }
  }
  if (toast && articlePanel) {
    positionToast();
    window.addEventListener('resize', positionToast, { passive: true, signal });
    lifetime.observe(new ResizeObserver(positionToast)).observe(articlePanel);
  }
  var fallbackToasts = {
    p30: 'context parsed',
    p60: 'inference stable',
    p90: 'output finalized',
  };
  var toastMessages =
    runtimeConfig.effects && runtimeConfig.effects.scrollToasts
      ? runtimeConfig.effects.scrollToasts
      : fallbackToasts;
  var stageSeen = { p30: false, p60: false, p90: false };
  var toastTimer = 0;
  var hasScrolled = false;

  function showToast(msg) {
    if (!toast) return;
    positionToast();
    toast.textContent = '> ' + msg;
    toast.classList.add('visible');
    lifetime.clearTimeout(toastTimer);
    toastTimer = lifetime.timeout(function () {
      toast.classList.remove('visible');
    }, 1800);
  }

  if (progress) {
    function onScroll() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      var p = scrollHeight > 0 ? Math.min(1, scrollTop / scrollHeight) : 1;
      if (lastProgress !== p) {
        progress.style.setProperty('--read-progress', String(p));
        lastProgress = p;
      }
      const visible = scrollTop > 400;
      if (backTop && backTopVisible !== visible) {
        backTop.classList.toggle('visible', visible);
        backTopVisible = visible;
      }
      if (!hasScrolled && scrollTop > 6) hasScrolled = true;
      if (!hasScrolled) return;
      if (!stageSeen.p30 && p >= 0.3) {
        stageSeen.p30 = true;
        showToast(toastMessages.p30 || fallbackToasts.p30);
      }
      if (!stageSeen.p60 && p >= 0.6) {
        stageSeen.p60 = true;
        showToast(toastMessages.p60 || fallbackToasts.p60);
      }
      if (!stageSeen.p90 && p >= 0.9) {
        stageSeen.p90 = true;
        showToast(toastMessages.p90 || fallbackToasts.p90);
      }
    }

    onScroll();
    const schedule = () => {
      if (!frame)
        frame = lifetime.frame(() => {
          frame = 0;
          onScroll();
        });
    };
    window.addEventListener('scroll', schedule, { passive: true, signal });
    window.addEventListener('resize', schedule, { passive: true, signal });
    lifetime.observe(new ResizeObserver(schedule)).observe(document.documentElement);
  }

  if (backTop) {
    backTop.addEventListener(
      'click',
      function () {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      },
      { signal }
    );
  }
  return () => {
    lifetime.dispose();
    toast?.classList.remove('visible');
  };
}
