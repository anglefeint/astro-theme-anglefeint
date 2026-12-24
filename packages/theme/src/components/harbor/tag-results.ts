import { initCyberPagination } from '../../scripts/cyber-pagination.js';
import { savedTagPage, type ArchiveState } from './archive-history';

// Reuse the tag route's rendered controls and results from the same response.
async function loadResults(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok || new URL(response.url).origin !== location.origin) return null;
  const page = document.createElement('template');
  page.innerHTML = await response.text();
  const template = page.content.querySelector<HTMLTemplateElement>('template[data-harbor-tag]');
  const rows = template?.content.querySelector<HTMLElement>('.harbor-results');
  const pagination = page.content.querySelector<HTMLElement>('[data-pagination-component="cyber"]');
  return rows ? { rows, pagination } : null;
}

// Keep the active tag visible without scrolling the document under the header.
function revealTag(strip: HTMLElement, button: HTMLButtonElement) {
  const bounds = strip.getBoundingClientRect();
  const item = button.getBoundingClientRect();
  const inset = Math.min(
    parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.25,
    Math.max(0, (bounds.width - item.width) / 2)
  );
  if (item.left < bounds.left + inset) strip.scrollBy(item.left - bounds.left - inset, 0);
  else if (item.right > bounds.right - inset) strip.scrollBy(item.right - bounds.right + inset, 0);
}

export function bindTagResults(
  host: HTMLElement,
  refresh: (state?: ArchiveState) => void,
  signal: AbortSignal,
  saved?: ArchiveState
) {
  const error = host.querySelector<HTMLElement>('[role="alert"]')!;
  const strip = host.querySelector<HTMLElement>('harbor-tag-strip');
  if (!strip) return;
  const pager = host.parentElement!.querySelector<HTMLElement>('[data-harbor-pagination]')!;
  const original = {
    rows: host.querySelector<HTMLElement>('.harbor-results')!,
    pagination: pager.querySelector<HTMLElement>('[data-pagination-component="cyber"]'),
  };
  const choices = host.querySelectorAll<HTMLButtonElement>('[data-tag-url]');
  const entry = new URL(location.href);
  const requested = entry.searchParams.get('tag');
  const tags = Array.from(choices).filter((choice) => choice.dataset.tagSlug);
  let current = original;
  let active = '';
  let pending: AbortController | undefined;
  signal.addEventListener('abort', () => pending?.abort(), { once: true });

  async function choose(url: string, paging = false, restore?: ArchiveState) {
    pending?.abort();
    const request = new AbortController();
    pending = request;
    const tag = paging ? active : url;
    error.hidden = true;
    host.querySelector<HTMLElement>('#harbor-tags')?.hidePopover?.();
    host.setAttribute('aria-busy', 'true');
    const page = savedTagPage(url, restore);
    const next = tag ? await loadResults(page, request.signal).catch(() => null) : original;
    if (request.signal.aborted) return;
    host.removeAttribute('aria-busy');
    if (!next) {
      error.hidden = false;
      return;
    }
    if (current !== next) {
      current.rows.replaceWith(next.rows);
      pager.replaceChildren(...(next.pagination ? [next.pagination] : []));
      if (next.pagination) initCyberPagination(pager);
    }
    current = next;
    active = tag;
    host.dataset.tagPage = page;
    if (requested && !paging) {
      const slug = tags.find((choice) => choice.dataset.tagUrl === tag)?.dataset.tagSlug;
      const url = new URL(location.href);
      if (slug) url.searchParams.set('tag', slug);
      else url.searchParams.delete('tag');
      history.replaceState(history.state, '', url);
    }
    let selectedButton: HTMLButtonElement | undefined;
    for (const choice of choices) {
      const selected = choice.dataset.tagUrl === tag;
      choice.setAttribute('aria-pressed', String(selected));
      if (!choice.closest('[popover]')) {
        choice.classList.toggle('bevel', selected);
        if (selected && tag) selectedButton = choice;
      }
    }
    if (selectedButton && strip) revealTag(strip, selectedButton);
    else if (!tag) strip?.scrollTo(0, 0);
    host.querySelector('input')!.value = '';
    refresh(restore);
    if (paging) next.rows.querySelector<HTMLElement>('.harbor-row')?.focus();
  }

  function onClick(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    )
      return;
    const link = event.target.closest<HTMLAnchorElement | HTMLButtonElement>(
      'a[rel="tag"], [data-tag-url], .pagination a'
    );
    if (!link) return;
    const paging = pager.contains(link);
    if (paging && !active) return;
    event.preventDefault();
    const url =
      link instanceof HTMLButtonElement ? link.dataset.tagUrl! : link.getAttribute('href')!;
    void choose(url, paging);
  }

  host.addEventListener('click', onClick, { signal });
  // Resolve directory links only through the current locale's known tag routes.
  const initial = tags.find((choice) => choice.dataset.tagSlug === (saved?.tag ?? requested));
  if (initial) void choose(initial.dataset.tagUrl!, false, saved);
  pager.addEventListener('click', onClick, { signal });
  pager.addEventListener(
    'pagination-jump',
    (event) => {
      if (!active || !(event instanceof CustomEvent)) return;
      event.preventDefault();
      void choose(event.detail, true);
    },
    { signal }
  );
}
