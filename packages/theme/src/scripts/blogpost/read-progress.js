import { createEffectScope } from '../effects/lifecycle.js';
function mount(scope) {
  var progress = document.querySelector('.ai-read-progress');
  var toast = document.querySelector('.ai-stage-toast');
  var articlePanel = document.querySelector('.ai-article > .prose');
  function positionStageToast() {
    if (toast && articlePanel) {
      toast.style.setProperty(
        '--article-right',
        Math.ceil(articlePanel.getBoundingClientRect().right) + 'px'
      );
    }
  }
  if (toast && articlePanel) {
    positionStageToast();
    scope.listen(window, 'resize', positionStageToast, { passive: true });
    const observer = new ResizeObserver(positionStageToast);
    observer.observe(articlePanel);
    scope.add(() => observer.disconnect());
  }
  var stageSeen = { p10: false, p30: false, p60: false, done: false };
  var toastTimer = 0;
  var hasScrolled = false;
  var toastText = {
    p10: 'context parsed 10%',
    p30: 'context parsed 30%',
    p60: 'inference stable 60%',
    done: 'output finalized',
  };

  if (toast && toast.dataset) {
    toastText.p10 = toast.dataset.toastP10 || toastText.p10;
    toastText.p30 = toast.dataset.toastP30 || toastText.p30;
    toastText.p60 = toast.dataset.toastP60 || toastText.p60;
    toastText.done = toast.dataset.toastDone || toastText.done;
  }

  function showStageToast(msg) {
    if (!toast) return;
    positionStageToast();
    toast.textContent = msg;
    toast.classList.add('visible');
    scope.clearTimeout(toastTimer);
    toastTimer = scope.setTimeout(function () {
      toast.classList.remove('visible');
    }, 1800);
  }

  if (progress) {
    var frame = 0;
    var previousProgress;
    function updateProgress() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      var p = scrollHeight > 0 ? Math.min(1, scrollTop / scrollHeight) : 1;
      if (p !== previousProgress) {
        progress.style.setProperty('--read-progress', String(p));
        previousProgress = p;
      }
      if (!hasScrolled && scrollTop > 6) hasScrolled = true;
      if (!hasScrolled) return;
      if (!stageSeen.p10 && p >= 0.1) {
        stageSeen.p10 = true;
        showStageToast(toastText.p10);
      }
      if (!stageSeen.p30 && p >= 0.3) {
        stageSeen.p30 = true;
        showStageToast(toastText.p30);
      }
      if (!stageSeen.p60 && p >= 0.6) {
        stageSeen.p60 = true;
        showStageToast(toastText.p60);
      }
      if (!stageSeen.done && p >= 0.9) {
        stageSeen.done = true;
        showStageToast(toastText.done);
      }
    }

    function scheduleProgress() {
      if (frame) return;
      frame = scope.requestAnimationFrame(function () {
        frame = 0;
        updateProgress();
      });
    }
    updateProgress();
    scope.listen(window, 'scroll', scheduleProgress, { passive: true });
    scope.listen(window, 'resize', scheduleProgress, { passive: true });
  }
}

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
