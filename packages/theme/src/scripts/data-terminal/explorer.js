import { categories, relatedRecords, visibleRecords } from './model.js';
import { categoryLabel } from './labels.js';
import { opensExternally, sourceUrl } from './opening.js';

// Native views over the same archive. No fetched copies, separate index or simulated data.
export function createNativeExplorer({
  records,
  locale,
  labels,
  base,
  getState,
  execute,
  openWindow,
  signal,
}) {
  let graphId;
  const find = (id) => records.find((record) => record.recordId === id);
  const open = (kind, id) => {
    if (kind === 'graph') graphId = id || getState().currentId;
    openWindow(kind);
  };
  function mount(kind, host) {
    host.className = 'dt-explorer';
    let selectedId = getState().currentId;
    const element = (tag, text, className) => {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      if (className) node.className = className;
      return node;
    };
    const button = (text, action, value) => {
      const node = element('button', text);
      node.type = 'button';
      node.dataset.explorerAction = action;
      if (value !== undefined) node.dataset.value = value;
      return node;
    };
    const sourceLink = (record) => {
      const link = element('a', labels.openSelected);
      link.href = opensExternally(record) ? sourceUrl(record) : `${base}${record.recordId}/`;
      link.dataset.open = record.recordId;
      if (opensExternally(record)) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', `${record.title} · ${labels.openExternal}`);
      }
      return link;
    };
    function select(id) {
      selectedId = id;
      host.querySelectorAll('[data-file-id]').forEach((row) => {
        const selected = row.dataset.fileId === id;
        row.setAttribute('aria-pressed', String(selected));
        row.tabIndex = selected ? 0 : -1;
      });
      const actions = host.querySelector('[data-file-actions]');
      const record = find(id);
      if (actions && record)
        actions.replaceChildren(sourceLink(record), button(labels.relationMap, 'graph', id));
    }
    function files() {
      const state = getState();
      const matches = visibleRecords(records, state);
      if (!matches.some((record) => record.recordId === selectedId))
        selectedId = matches[0]?.recordId;
      const path = element(
        'div',
        state.mode === 'search' ? `? ${state.query}` : state.cwd || '/archives',
        'dt-explorer-path'
      );
      const panes = element('div', undefined, 'dt-file-panes');
      const dirs = element('nav', undefined, 'dt-file-dirs');
      dirs.setAttribute('aria-label', labels.directory);
      dirs.append(button('/archives', 'directory', ''));
      for (const category of categories(records)) {
        const entry = button(
          `▸ ${categoryLabel(category, locale)}  ${records.filter((record) => record.category === category).length}`,
          'directory',
          category
        );
        if (category === state.category && state.mode !== 'search')
          entry.setAttribute('aria-current', 'location');
        dirs.append(entry);
      }
      const list = element('div', undefined, 'dt-file-list');
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', labels.fileBrowser);
      list.append(
        element('div', 'ID / NAME                                     TYPE', 'dt-file-columns')
      );
      for (const record of matches) {
        const row = button('', 'select', record.recordId);
        row.dataset.fileId = record.recordId;
        row.className = 'dt-file-row';
        row.append(
          element('span', record.recordId, 'dt-file-id'),
          element('span', record.title, 'dt-file-name'),
          element('span', record.type, 'dt-file-type')
        );
        list.append(row);
      }
      if (!matches.length) list.append(element('p', labels.empty));
      panes.append(dirs, list);
      const footer = element('div', undefined, 'dt-explorer-footer');
      const actions = element('div');
      actions.dataset.fileActions = '';
      footer.append(
        element('span', `${matches.length} / ${records.length} · ${labels.fileKeys}`),
        actions
      );
      host.replaceChildren(path, panes, footer);
      select(selectedId);
    }
    function graph() {
      const current = find(graphId) || find(getState().currentId) || records[0];
      if (!current) {
        host.replaceChildren(element('p', labels.emptyArchive));
        return;
      }
      graphId = current.recordId;
      const related = relatedRecords(records, current, 6);
      const path = element('div', `/relations/${current.recordId}`, 'dt-explorer-path');
      const canvas = element('div', undefined, 'dt-relation-canvas');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 1000 600');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      canvas.append(svg);
      const node = (record, x, y, center = false) => {
        const entry = button('', 'pivot', record.recordId);
        entry.className = `dt-relation-node${center ? ' dt-relation-center' : ''}`;
        entry.style.setProperty('--node-x', `${x / 10}%`);
        entry.style.setProperty('--node-y', `${y / 6}%`);
        entry.append(element('span', record.recordId), element('strong', record.title));
        if (!center) {
          const curated = current.related.includes(record.recordId);
          entry.append(
            element(
              'small',
              curated
                ? labels.explicitRelation
                : `${labels.sharedTags}: ${record.tags.filter((tag) => current.tags.includes(tag)).join(', ')}`
            )
          );
        }
        canvas.append(entry);
      };
      related.forEach((record, index) => {
        const x = index % 2 ? 810 : 190;
        const y = 105 + Math.floor(index / 2) * 195;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        for (const [key, value] of Object.entries({ x1: 500, y1: 300, x2: x, y2: y }))
          line.setAttribute(key, String(value));
        svg.append(line);
        node(record, x, y);
      });
      node(current, 500, 300, true);
      const footer = element('div', undefined, 'dt-explorer-footer');
      footer.append(
        element(
          'span',
          related.length
            ? `${current.recordId} · ${related.length} ${labels.related}`
            : labels.noRelations
        ),
        sourceLink(current)
      );
      host.replaceChildren(path, canvas, footer);
    }
    let previousCurrent = getState().currentId;
    const render = () => {
      if (getState().currentId !== previousCurrent) {
        previousCurrent = getState().currentId;
        selectedId = previousCurrent;
        graphId = previousCurrent;
      }
      return kind === 'files' ? files() : graph();
    };
    host.addEventListener(
      'click',
      (event) => {
        const target = event.target.closest('[data-explorer-action]');
        if (!target) return;
        const { explorerAction: action, value } = target.dataset;
        if (action === 'directory') void execute(`cd /archives${value ? `/${value}` : ''}`);
        if (action === 'select') select(value);
        if (action === 'graph') open('graph', value);
        if (action === 'pivot') {
          graphId = value;
          graph();
          host.querySelector('.dt-relation-center')?.focus();
        }
      },
      { signal }
    );
    host.addEventListener(
      'keydown',
      (event) => {
        const row = event.target.closest('[data-file-id]');
        if (!row) return;
        if (event.key === 'Enter') {
          event.preventDefault();
          void execute(`open ${row.dataset.fileId}`);
        } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault();
          const rows = [...host.querySelectorAll('[data-file-id]')];
          const index = rows.indexOf(row);
          const next =
            event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? rows.length - 1
                : Math.max(
                    0,
                    Math.min(rows.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))
                  );
          select(rows[next].dataset.fileId);
          rows[next].focus();
        }
      },
      { signal }
    );
    host.addEventListener(
      'dblclick',
      (event) => {
        const row = event.target.closest('[data-file-id]');
        if (row) void execute(`open ${row.dataset.fileId}`);
      },
      { signal }
    );
    return { render };
  }
  return { mount, open };
}
