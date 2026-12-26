import { indexArchive } from './archive-index';
import { bindTagResults } from './tag-results';
import { bindArchiveHistory, type ArchiveState } from './archive-history';

export class HarborArchive extends HTMLElement {
  private controller?: AbortController;
  private compact = window.matchMedia('(max-width: 800px)');
  private selected?: HTMLLIElement;
  private filterRows!: ReturnType<typeof indexArchive>;
  private results!: ReturnType<typeof this.filterRows>;
  private preview!: HTMLElement;
  private jumps!: NodeListOf<HTMLButtonElement>;
  private previews = new WeakMap<HTMLLIElement, Element>();

  connectedCallback() {
    this.controller = new AbortController();
    const { signal } = this.controller;
    const saved = bindArchiveHistory(this, signal);
    this.addEventListener('pointerover', this.onPreview, { signal });
    this.addEventListener('focusin', this.onPreview, { signal });
    this.addEventListener('click', this.onClick, { signal });
    this.querySelector('input')!.addEventListener('input', this.filter, { signal });
    this.addEventListener('keydown', this.onKey, { signal });
    this.compact.addEventListener('change', this.syncLayout, { signal });
    this.refresh(saved?.tag ? undefined : saved);
    bindTagResults(this, this.refresh, signal, saved);
  }

  private refresh = (saved?: ArchiveState) => {
    this.filterRows = indexArchive(this.querySelectorAll<HTMLLIElement>('li[data-month]'));
    this.preview = this.querySelector<HTMLElement>('.harbor-preview')!;
    this.jumps = this.querySelectorAll<HTMLButtonElement>('[data-jump]');
    // Adopt the rendered preview, including when returning from filtered results.
    this.selected = this.querySelector('.harbor-row[aria-current]')?.closest('li') ?? undefined;
    if (this.selected && this.preview.firstElementChild) {
      this.previews.set(this.selected, this.preview.firstElementChild);
    }
    if (saved) this.querySelector('input')!.value = saved.query;
    this.filter();
    this.syncLayout();
    if (!saved) return;
    const row = this.results.visible.find(
      (item) => item.querySelector('a')?.href === saved.article
    );
    if (row) this.select(row);
    this.querySelector('harbor-tag-strip')?.scrollTo(saved.stripLeft, 0);
    this.querySelector('.harbor-timeline div')?.scrollTo(saved.monthsLeft, 0);
  };

  disconnectedCallback() {
    this.controller?.abort();
  }

  private onPreview = (event: PointerEvent | FocusEvent) => {
    if (this.compact.matches || !(event.target instanceof Element)) return;
    if (event instanceof PointerEvent && event.pointerType === 'touch') return;
    const row = event.target.closest('.harbor-row')?.closest('li');
    if (row) this.select(row);
  };

  private onClick = (event: MouseEvent) => {
    if (
      !(event.target instanceof Element) ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const jump = event.target.closest<HTMLButtonElement>('[data-jump]');
    if (jump) {
      const row = this.results.firstByMonth.get(jump.dataset.jump!);
      this.select(row);
      row?.querySelector('a')?.focus();
      return;
    }
    const row = event.target.closest('.harbor-row')?.closest('li');
    if (row) {
      // Preserve the selection for Back and let the native link navigate.
      this.select(row);
    }
  };

  private onKey = (event: KeyboardEvent) => {
    if (!(event.target instanceof Element) || !event.target.matches('.harbor-row')) {
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }
    event.preventDefault();
    const { visible } = this.results;
    const index = visible.indexOf(event.target.closest('li')!);
    const row = visible[index + (event.key === 'ArrowDown' ? 1 : -1)];
    if (row) {
      this.select(row);
      row.querySelector('a')?.focus();
    }
  };

  private filter = () => {
    const term = this.querySelector('input')!.value.trim().toLowerCase();
    this.results = this.filterRows(term);
    const { visible, firstByMonth } = this.results;
    this.querySelector<HTMLElement>('[role=status]')!.hidden = visible.length > 0;
    for (const jump of this.jumps) {
      const disabled = !firstByMonth.has(jump.dataset.jump!);
      if (jump.disabled !== disabled) {
        jump.disabled = disabled;
      }
    }
    this.select(visible[0]);
  };

  private select(row?: HTMLLIElement) {
    if (this.selected === row) return;
    this.selected?.querySelector('a')?.removeAttribute('aria-current');
    this.selected = row;
    row?.querySelector('a')?.setAttribute('aria-current', 'true');
    this.renderPreview();
    for (const jump of this.jumps) {
      const current = String(jump.dataset.jump === row?.dataset.month);
      if (jump.getAttribute('aria-current') !== current) {
        jump.setAttribute('aria-current', current);
      }
    }
  }

  private syncLayout = () => {
    const target = this.compact.matches ? '_self' : '_blank';
    for (const link of this.querySelectorAll<HTMLAnchorElement>('.harbor-row')) {
      link.target = target;
    }
    this.renderPreview();
  };

  private renderPreview() {
    const row = this.compact.matches ? undefined : this.selected;
    if (row) {
      // Move the template's article on first use and retain it for repeat selections.
      let content = this.previews.get(row);
      if (!content) {
        content = row.querySelector('template')!.content.firstElementChild!;
        this.previews.set(row, content);
      }
      if (this.preview.firstElementChild !== content) this.preview.replaceChildren(content);
    } else if (this.preview.firstElementChild) {
      this.preview.replaceChildren();
    }
  }
}
