import { createEffectScope } from './effects/lifecycle.js';
import { FRAGMENT_PREVIEW_PAGE_SIZE } from '../utils/fragment-preview-pagination.js';

/** Only same-origin detail links and bounded, text-only preview data reach the DOM. */
export function validateSignalPage(data, { page, totalCount, archiveURL }) {
  const totalPages = Math.ceil(totalCount / FRAGMENT_PREVIEW_PAGE_SIZE);
  if (
    data?.version !== 1 ||
    data.page !== page ||
    data.totalCount !== totalCount ||
    data.totalPages !== totalPages ||
    !Array.isArray(data.entries) ||
    data.entries.length !==
      Math.min(FRAGMENT_PREVIEW_PAGE_SIZE, totalCount - (page - 1) * FRAGMENT_PREVIEW_PAGE_SIZE)
  )
    throw new Error('Invalid preview page.');
  const httpURL = (value) => {
    const url = new URL(value, archiveURL);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid preview URL.');
    return url;
  };
  return data.entries.map((entry) => {
    const url = httpURL(entry.href);
    const root = new URL(archiveURL);
    const id = url.pathname.slice(root.pathname.length);
    if (
      url.origin !== root.origin ||
      !url.pathname.startsWith(root.pathname) ||
      !/^[A-Za-z0-9]{8}\/$/.test(id) ||
      url.search ||
      url.hash ||
      !Number.isFinite(Date.parse(entry.date))
    )
      throw new Error('Invalid preview entry.');
    if (entry.title !== undefined && typeof entry.title !== 'string')
      throw new Error('Invalid title.');
    const preview = entry.preview;
    if (
      !preview ||
      typeof preview.text !== 'string' ||
      preview.text.length > 1500 ||
      (preview.code !== undefined &&
        (typeof preview.code !== 'string' || preview.code.length > 2000))
    )
      throw new Error('Invalid excerpt.');
    if (preview.image) httpURL(preview.image.src);
    return { ...entry, href: url.href };
  });
}

export function initFragmentSignalPages(root) {
  const form = root.querySelector('[data-signal-pager]');
  if (!form) return;
  const input = root.querySelector('[data-signal-page]');
  const previous = root.querySelector('[data-signal-prev]');
  const next = root.querySelector('[data-signal-next]');
  const list = root.querySelector('.fragment-signal-entries');
  const scroll = root.querySelector('.fragment-signal-scroll');
  const status = root.querySelector('[data-signal-page-status]');
  const totalCount = Number(root.dataset.previewTotal);
  const totalPages = Math.ceil(totalCount / FRAGMENT_PREVIEW_PAGE_SIZE);
  if (
    !input ||
    !previous ||
    !next ||
    !list ||
    !scroll ||
    !status ||
    !Number.isSafeInteger(totalCount) ||
    totalCount < 1
  )
    return;
  const base = new URL(root.dataset.previewRoot, window.location.href);
  if (base.origin !== window.location.origin) return;
  const archiveURL = new URL('../', base);
  const scope = createEffectScope('fragment signal pages');
  const initialNodes = [...list.childNodes].map((node) => node.cloneNode(true));
  const cache = new Map();
  let current = 1,
    sequence = 0,
    pending;
  const syncInputWidth = () => {
    input.style.width = `${Math.max(1, Math.min(6, input.value.length))}ch`;
  };
  const setInput = (page) => {
    input.value = String(page);
    syncInputWidth();
  };
  const update = (busy = false) => {
    previous.disabled = busy || current === 1;
    next.disabled = busy || current === totalPages;
    setInput(current);
    list.setAttribute('aria-busy', String(busy));
  };
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const renderEntries = (entries, page) =>
    entries.map((entry, index) => {
      const li = element('li');
      const link = element('a', 'fragment-signal-entry');
      link.href = entry.href;
      const meta = element('div', 'fragment-signal-entry-meta');
      const number = element(
        'span',
        'fragment-signal-index',
        String((page - 1) * FRAGMENT_PREVIEW_PAGE_SIZE + index + 1).padStart(2, '0')
      );
      number.setAttribute('aria-hidden', 'true');
      const date = element('time', '', entry.date.slice(0, 10).replaceAll('-', '.'));
      date.dateTime = entry.date;
      meta.append(number, date);
      link.append(meta);
      if (entry.title) link.append(element('strong', '', entry.title));
      if (entry.preview.text) link.append(element('p', '', entry.preview.text));
      if (entry.preview.image) {
        const data = entry.preview.image;
        const image = element('img', 'fragment-signal-thumbnail');
        image.src = data.src;
        image.alt = typeof data.alt === 'string' ? data.alt : '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.sizes = '(max-width: 480px) calc(100vw - 4rem), 366px';
        for (const key of ['width', 'height'])
          if (Number.isSafeInteger(data[key]) && data[key] > 0) image[key] = data[key];
        if (
          typeof data.srcset === 'string' &&
          data.srcset
            .split(',')
            .every((part) =>
              /^\/(?!\/)[^\s,:?#]*_blog-covers\/[a-z0-9-]+\.webp [1-9]\d*w$/.test(part.trim())
            )
        )
          image.srcset = data.srcset;
        link.append(image);
      }
      if (entry.preview.code) {
        const pre = element('pre', 'fragment-signal-code');
        pre.append(element('code', '', entry.preview.code));
        link.append(pre);
      }
      li.append(link);
      return li;
    });
  const go = async (page) => {
    if (!Number.isSafeInteger(page)) {
      setInput(current);
      return;
    }
    page = Math.max(1, Math.min(totalPages, page));
    const token = ++sequence;
    pending?.abort();
    status.hidden = true;
    update(true);
    const request = new AbortController();
    pending = request;
    const timeout = scope.setTimeout(() => request.abort(), 12000);
    try {
      if (page !== 1 && !cache.has(page)) {
        const response = await fetch(new URL(`${page}.json`, base), {
          signal: request.signal,
          cache: 'no-cache',
        });
        if (!response.ok) throw new Error('Preview unavailable.');
        const entries = validateSignalPage(await response.json(), { page, totalCount, archiveURL });
        if (scope.disposed || token !== sequence) return;
        cache.set(page, entries);
      }
      if (scope.disposed || token !== sequence) return;
      list.replaceChildren(
        ...(page === 1
          ? initialNodes.map((node) => node.cloneNode(true))
          : renderEntries(cache.get(page), page))
      );
      current = page;
      scroll.scrollTop = 0;
    } catch {
      if (!scope.disposed && token === sequence) {
        status.textContent = root.dataset.previewError;
        status.hidden = false;
      }
    } finally {
      scope.clearTimeout(timeout);
      if (!scope.disposed && token === sequence) update();
    }
  };
  scope.listen(previous, 'click', () => void go(current - 1));
  scope.listen(next, 'click', () => void go(current + 1));
  scope.listen(input, 'input', syncInputWidth);
  scope.listen(form, 'submit', (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (/^\d+$/.test(value)) void go(Number(value));
    else setInput(current);
  });
  scope.add(() => {
    pending?.abort();
    cache.clear();
  });
  form.hidden = false;
  update();
  return scope.dispose;
}
