import { createEffectScope } from '../effects/lifecycle.js';

export function initReadProgress() {
  const scope = createEffectScope('read-progress');
  try {
    mount(scope);
  } catch (error) {
    scope.dispose();
    throw error;
  }
  return scope.dispose;
}

function mount(scope) {
  const progress = document.querySelector('.ai-read-progress');
  const toast = document.querySelector('.ai-stage-toast');
  const articlePanel = document.querySelector('.ai-article > .prose');
  if (toast && articlePanel) {
    bindToastPosition(scope, toast, articlePanel);
  }
  if (progress) {
    trackProgress(scope, progress, toast, articlePanel);
  }
}

function bindToastPosition(scope, toast, articlePanel) {
  function position() {
    positionStageToast(toast, articlePanel);
  }
  position();
  scope.listen(window, 'resize', position, { passive: true });
  const observer = new ResizeObserver(position);
  observer.observe(articlePanel);
  scope.add(() => observer.disconnect());
}

function trackProgress(scope, progress, toast, articlePanel) {
  let toastTimer = 0;
  let hasScrolled = false;
  const stages = [
    [0.1, toast?.dataset?.toastP10 || 'context parsed 10%'],
    [0.3, toast?.dataset?.toastP30 || 'context parsed 30%'],
    [0.6, toast?.dataset?.toastP60 || 'inference stable 60%'],
    [0.9, toast?.dataset?.toastDone || 'output finalized'],
  ];
  let nextStage = 0;
  function showStageToast(msg) {
    if (!toast) {
      return;
    }
    positionStageToast(toast, articlePanel);
    toast.textContent = msg;
    toast.classList.add('visible');
    scope.clearTimeout(toastTimer);
    toastTimer = scope.setTimeout(function () {
      toast.classList.remove('visible');
    }, 1800);
  }

  let frame = 0;
  let previousProgress;
  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const p = scrollHeight > 0 ? Math.min(1, scrollTop / scrollHeight) : 1;
    if (p !== previousProgress) {
      progress.style.setProperty('--read-progress', String(p));
      previousProgress = p;
    }
    if (!hasScrolled && scrollTop > 6) {
      hasScrolled = true;
    }
    if (!hasScrolled) {
      return;
    }
    while (nextStage < stages.length && p >= stages[nextStage][0]) {
      showStageToast(stages[nextStage][1]);
      nextStage++;
    }
  }

  function scheduleProgress() {
    if (frame) {
      return;
    }
    frame = scope.requestAnimationFrame(function () {
      frame = 0;
      updateProgress();
    });
  }
  updateProgress();
  scope.listen(window, 'scroll', scheduleProgress, { passive: true });
  scope.listen(window, 'resize', scheduleProgress, { passive: true });
}

function positionStageToast(toast, articlePanel) {
  if (toast && articlePanel) {
    toast.style.setProperty(
      '--article-right',
      Math.ceil(articlePanel.getBoundingClientRect().right) + 'px'
    );
  }
}
