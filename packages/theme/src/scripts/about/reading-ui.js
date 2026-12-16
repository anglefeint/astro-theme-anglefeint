import { createLifetime } from './lifetime.js';

const fallbackToasts = {
  p30: 'context parsed',
  p60: 'inference stable',
  p90: 'output finalized',
};

const stages = [
  ['p30', 0.3],
  ['p60', 0.6],
  ['p90', 0.9],
];
export function initAboutReadingUi(runtimeConfig, prefersReducedMotion) {
  const lifetime = createLifetime();
  const { signal } = lifetime;
  const progress = document.querySelector('.hacker-progress');
  const backTop = document.querySelector('.hacker-back-to-top');

  const toast = document.querySelector('.hacker-toast');

  const showToast = bindToast(toast, lifetime);
  if (progress) {
    bindProgress(
      { progress, backTop },
      lifetime,
      showToast,
      runtimeConfig.effects?.scrollToasts || fallbackToasts
    );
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

function bindToast(toast, lifetime) {
  const { signal } = lifetime;
  let toastTimer = 0;
  const articlePanel = document.querySelector('.about-shell > .prose');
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

  function showToast(msg) {
    if (!toast) {
      return;
    }
    positionToast();
    toast.textContent = '> ' + msg;
    toast.classList.add('visible');
    lifetime.clearTimeout(toastTimer);
    toastTimer = lifetime.timeout(function () {
      toast.classList.remove('visible');
    }, 1800);
  }

  return showToast;
}

function bindProgress({ progress, backTop }, lifetime, showToast, toastMessages) {
  const { signal } = lifetime;
  let frame = 0;
  let lastProgress;
  let backTopVisible;

  const stageSeen = { p30: false, p60: false, p90: false };

  let hasScrolled = false;

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const p = scrollHeight > 0 ? Math.min(1, scrollTop / scrollHeight) : 1;
    if (lastProgress !== p) {
      progress.style.setProperty('--read-progress', String(p));
      lastProgress = p;
    }
    const visible = scrollTop > 400;
    if (backTop && backTopVisible !== visible) {
      backTop.classList.toggle('visible', visible);
      backTopVisible = visible;
    }
    if (!hasScrolled && scrollTop > 6) {
      hasScrolled = true;
    }
    if (!hasScrolled) {
      return;
    }

    for (const [stage, threshold] of stages) {
      if (!stageSeen[stage] && p >= threshold) {
        stageSeen[stage] = true;
        showToast(toastMessages[stage] || fallbackToasts[stage]);
      }
    }
  }

  onScroll();

  function schedule() {
    if (!frame) {
      frame = lifetime.frame(() => {
        frame = 0;
        onScroll();
      });
    }
  }
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', schedule, { passive: true, signal });
  lifetime.observe(new ResizeObserver(schedule)).observe(document.documentElement);
}
