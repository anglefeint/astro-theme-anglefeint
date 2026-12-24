// State belongs to this history entry, including each unfiltered pagination URL.
export interface ArchiveState {
  article?: string;
  query: string;
  stripLeft: number;
  monthsLeft: number;
  tag?: string;
  page?: string;
}

export function bindArchiveHistory(host: HTMLElement, signal: AbortSignal) {
  function save() {
    const archive: ArchiveState = {
      article: host.querySelector<HTMLAnchorElement>('.harbor-row[aria-current]')?.href,
      query: host.querySelector('input')!.value,
      stripLeft: host.querySelector('harbor-tag-strip')?.scrollLeft ?? 0,
      monthsLeft: host.querySelector('.harbor-timeline div')?.scrollLeft ?? 0,
      tag: host.querySelector<HTMLElement>('harbor-tag-strip [aria-pressed="true"]')?.dataset
        .tagSlug,
      page: host.dataset.tagPage,
    };
    history.replaceState({ ...history.state, harborArchive: archive }, '');
  }
  window.addEventListener('pagehide', save, { signal });
  return history.state?.harborArchive as ArchiveState | undefined;
}

export function savedTagPage(base: string, state?: ArchiveState) {
  if (!state?.page) return base;
  const suffix = state.page.slice(base.length);
  return state.page.startsWith(base) && /^[1-9]\d*\/?$/.test(suffix) ? state.page : base;
}
