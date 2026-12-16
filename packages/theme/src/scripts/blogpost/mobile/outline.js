import { createEffectScope } from '../../effects/lifecycle.js';
// Only track headings while the reader is using the mobile outline.
function mountOutline(nav, scope) {
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const chapters = [...nav.querySelectorAll(':scope > ul > li')];
  const headings = links.map((link) =>
    document.getElementById(decodeURIComponent(link.hash.slice(1)))
  );
  const title = document.createElement('div');
  title.className = 'outline-monitor';
  title.setAttribute('aria-hidden', 'true');
  title.textContent = nav.getAttribute('aria-label');
  const position = document.createElement('span');
  title.append(position);
  nav.prepend(title);
  function number(n) {
    return String(n).padStart(2, '0');
  }
  let current;
  let frame;
  function update() {
    frame = undefined;
    const line = window.innerHeight * 0.32;
    const index = headings.findLastIndex((h) => h && h.getBoundingClientRect().top <= line);
    if (index === current) {
      return;
    }
    links[current]?.removeAttribute('aria-current');
    current = index;
    links[current]?.setAttribute('aria-current', 'location');
    const chapter = index < 0 ? 0 : chapters.findIndex((item) => item.contains(links[index])) + 1;
    position.textContent = number(chapter) + ' / ' + number(chapters.length);
    title.style.setProperty('--section-progress', (chapter / chapters.length) * 100 + '%');
  }
  update();
  const selected = links[current];
  nav.scrollTop = selected
    ? selected.getBoundingClientRect().top -
      nav.getBoundingClientRect().top +
      nav.scrollTop -
      nav.clientHeight * 0.42
    : 0;
  function schedule() {
    frame ??= scope.requestAnimationFrame(update);
  }
  scope.listen(window, 'scroll', schedule, { passive: true });
  scope.listen(window, 'resize', schedule);
  scope.add(() => {
    title.remove();
    links[current]?.removeAttribute('aria-current');
  });
}

export function bindOutline(toc, active) {
  const summary = toc.querySelector('summary');
  const previous = toc.open;
  toc.open = false;
  active.add(() => {
    toc.open = previous;
  });
  let timer;
  function close() {
    if (!toc.open) {
      return;
    }
    if (toc.contains(document.activeElement)) {
      summary.focus({ preventScroll: true });
    }
    toc.open = false;
  }
  function reset() {
    active.clearTimeout(timer);
    if (toc.open) {
      timer = active.setTimeout(close, 6000);
    }
  }
  const nav = toc.querySelector('nav');
  let outline;
  active.add(() => outline?.dispose());
  active.listen(toc, 'toggle', () => {
    outline?.dispose();
    if (toc.open) {
      outline = createEffectScope('outline position');
      mountOutline(nav, outline);
    }
    reset();
  });
  active.listen(nav, 'scroll', reset, { passive: true });
  for (const event of ['pointermove', 'pointerup', 'focusin', 'keydown']) {
    active.listen(toc, event, reset);
  }
  active.listen(toc, 'click', (event) => {
    if (event.target.closest('a')) {
      close();
    }
  });
  active.listen(document, 'pointerdown', (event) => {
    if (!toc.contains(event.target)) {
      close();
    }
  });
  active.listen(document, 'keydown', (event) => {
    if (event.key === 'Escape') {
      close();
    }
  });
}
