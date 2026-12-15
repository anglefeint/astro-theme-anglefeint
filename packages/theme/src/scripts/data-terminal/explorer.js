import { directoryPath } from './session.js';
import { atlasContext } from './atlas/model.js';
import { atlasRenderers } from './atlas/views.js';
import { mountAtlasPan } from './atlas/pan.js';
import { mountAtlasZoom } from './atlas/zoom.js';
import { categories, visibleRecords, activeRecords } from './model.js';
import { categoryLabel } from './labels.js';
import { opensExternally, sourceUrl } from './opening.js';

// Native views over the same DL Data records. No fetched copies, separate index or simulated data.
export function createNativeExplorer({
  isMobile = () => false,
  records,
  locale,
  labels,
  base,
  getState,
  execute,
  openWindow,
  signal,
  topics = [],
  knowledge = { entities: [], relations: [] },
  onSelect,
  onView,
}) {
  const find = (id) =>
    getState().searchResults?.find((r) => r.recordId === id) ??
    records.find((record) => record.recordId === id);
  const open = (kind, id) => {
    if (kind === 'graph' && id) onSelect?.(id);
    openWindow(kind);
  };
  function mount(kind, host) {
    host.className = 'dt-explorer';
    let selectedId = getState().currentId;
    let fileSignature;
    let atlasSignature;
    let panEvents;
    signal.addEventListener('abort', () => panEvents?.abort(), { once: true });
    if (kind !== 'files') host.className += ' dt-atlas';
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
      link.href =
        record.siteUrl ||
        (opensExternally(record) ? sourceUrl(record) : `${base}${record.recordId}/`);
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
        actions.replaceChildren(
          sourceLink(record),
          ...(record.siteUrl ? [] : [button(labels.relationMap, 'graph', id)])
        );
    }
    function files() {
      const state = getState();
      const matches = visibleRecords(records, state);
      if (matches.some((record) => record.recordId === state.currentId))
        selectedId = state.currentId;
      const signature = JSON.stringify([
        state.mode,
        state.category,
        state.query,
        matches.map((record) => record.recordId),
      ]);
      if (signature === fileSignature) {
        select(selectedId);
        return;
      }
      fileSignature = signature;
      if (!matches.some((record) => record.recordId === selectedId))
        selectedId = matches[0]?.recordId;
      const topic =
        state.mode !== 'search' && topics.find((topic) => topic.category === state.category);
      const title = topic?.title || categoryLabel(state.category, locale);
      const node = state.nodeId && knowledge.entities.find((entity) => entity.id === state.nodeId);
      const path = element(
        'div',
        state.mode === 'search'
          ? `$ search ${state.query}`
          : [title, node?.label || state.nodeId].filter(Boolean).join(' / ') || '$ ls',
        'dt-explorer-path'
      );
      if (topic?.collection) {
        path.classList.add('dt-collection-banner');
        path.replaceChildren(
          element(
            'span',
            `${labels.collection} ${topic.collection} // ${topic.kind === 'universe' ? labels.universeCollection : labels.publicSources}`,
            'dt-collection-code'
          ),
          element('strong', topic.title.toUpperCase()),
          element('small', topic.subtitle || '')
        );
      }
      const panes = element('div', undefined, 'dt-file-panes');
      const dirs = element('nav', undefined, 'dt-file-dirs');
      dirs.setAttribute('aria-label', labels.directory);
      for (const category of categories(records)) {
        const entry = button(
          `▸ ${topics.find((topic) => topic.category === category)?.title || categoryLabel(category, locale)}  ${visibleRecords(records, { category }).length}`,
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
      const columns = element('div', undefined, 'dt-file-columns');
      columns.append(
        element('span', 'ID'),
        element('span', labels.document),
        element('span', labels.type)
      );
      list.append(columns);
      let previousSection;
      for (const record of matches) {
        const section = topic?.sections?.find((section) =>
          section.recordIds.includes(record.recordId)
        );
        if (section && section.id !== previousSection) {
          const heading = element(
            'div',
            `${section.number} / ${section.title}${section.period ? ' // ' + section.period : ''}`,
            'dt-file-section'
          );
          heading.append(element('small', section.description || ''));
          list.append(heading);
          previousSection = section.id;
        }
        const row = button('', 'select', record.recordId);
        row.dataset.fileId = record.recordId;
        row.className = 'dt-file-row';
        row.title = record.originalTitle || record.title;
        row.append(
          element('span', record.recordId, 'dt-file-id'),
          element(
            'span',
            record.title + (record.personal ? ` [${labels.localMark}]` : ''),
            'dt-file-name'
          ),
          element('span', record.typeLabel || record.type, 'dt-file-type')
        );
        if (record.continuity?.length)
          row
            .querySelector('.dt-file-name')
            .append(
              element(
                'small',
                (record.continuityLabels || record.continuity).join(' · '),
                'dt-continuity'
              )
            );
        list.append(row);
      }
      if (!matches.length) list.append(element('p', labels.empty));
      panes.append(dirs, list);
      const footer = element('div', undefined, 'dt-explorer-footer');
      const actions = element('div');
      actions.dataset.fileActions = '';
      const count = element(
        'span',
        state.searchResults
          ? `${matches.length} ${labels.results}`
          : `${matches.length} / ${activeRecords(records).length}`
      );
      count.append(element('span', ` · ${labels.fileKeys}`, 'dt-keyboard-hint'));
      footer.append(count, actions);
      host.replaceChildren(path, panes, footer);
      select(selectedId);
    }
    function graph() {
      const state = getState();
      const context = atlasContext(records, topics, state, knowledge);
      const path = element(
        'div',
        state.mode === 'search'
          ? `? ${state.query}`
          : context.topic?.title || categoryLabel(state.category, locale) || labels.directory,
        'dt-explorer-path'
      );
      path.append(element('span', `${context.nodes.length} ${labels.recordNodes}`));
      const signature = JSON.stringify([
        state.category,
        state.mode,
        state.query,
        context.view.id,
        context.nodes,
        context.edges,
        context.timeline,
        context.groups,
      ]);
      const highlight = () => {
        const actions = host.querySelector('[data-atlas-actions]');
        if (actions && context.current) {
          const link = sourceLink(context.current);
          link.title = context.current.title;
          actions.replaceChildren(element('strong', context.current.title), link);
        }
        host.querySelectorAll('[data-explorer-action]').forEach((node) => {
          if (node.dataset.explorerAction === 'atlas-select')
            node.setAttribute(
              'aria-pressed',
              String(
                node.dataset.value === context.focusId ||
                  node.dataset.value === context.current?.recordId
              )
            );
        });
      };
      // Keep the map, scroll position and manually expanded branches on selection.
      if (signature === atlasSignature) {
        highlight();
        return;
      }
      atlasSignature = signature;
      const controls = element('div', undefined, 'dt-atlas-views');
      const chooser = element('div', undefined, 'dt-atlas-view-buttons');
      chooser.setAttribute('role', 'group');
      chooser.setAttribute('aria-label', labels.knowledgeAtlas);
      for (const view of context.views) {
        const control = button(
          view.title ||
            (view.layout === 'lineage'
              ? labels.atlasLineage
              : view.type === 'timeline'
                ? labels.atlasTimeline
                : view.type === 'tree'
                  ? labels.atlasTree
                  : labels.atlasGraph),
          'atlas-view',
          view.id
        );
        control.setAttribute('aria-pressed', String(view.id === context.view.id));
        chooser.append(control);
      }
      controls.append(chooser);
      const content = atlasRenderers[context.view.type](context, { element, button, labels });
      panEvents?.abort();
      panEvents = new AbortController();
      mountAtlasPan(content, { signal: panEvents.signal, label: labels.panAtlas });
      const footer = element('div', undefined, 'dt-explorer-footer');
      footer.append(
        element(
          'span',
          context.view.layout === 'lineage'
            ? labels.lineageLegend
            : context.view.type === 'graph'
              ? context.edges.some((edge) => edge.type)
                ? labels.semanticLegend
                : labels.atlasLegend
              : context.view.type === 'tree'
                ? labels.classificationLegend
                : labels.published
        )
      );
      const actions = element('div');
      actions.dataset.fileActions = '';
      actions.dataset.atlasActions = '';
      footer.append(actions);
      host.replaceChildren(path, controls, content, footer);
      if (!context.nodes.length) content.replaceChildren(element('p', labels.empty));
      if (context.view.type === 'graph')
        mountAtlasZoom(content, { controls, labels, signal: panEvents.signal });
      highlight();
    }
    const render = () => (kind === 'files' ? files() : graph());
    function navigate(id) {
      select(id);
      onSelect?.(id);
    }
    host.addEventListener(
      'click',
      (event) => {
        const target = event.target.closest('[data-explorer-action]');
        if (!target) return;
        const { explorerAction: action, value } = target.dataset;
        if (action === 'directory') void execute(`cd ${directoryPath(value)}`);
        if (action === 'select') {
          if (isMobile()) void execute(`open ${value}`);
          else navigate(value);
        }
        if (action === 'graph') open('graph', value);
        if (action === 'atlas-select') {
          if (event.target.closest('summary')) event.preventDefault();
          onSelect?.(value);
          host.querySelectorAll('[data-explorer-action]').forEach((node) => {
            if (node.dataset.explorerAction === 'atlas-select' && node.dataset.value === value)
              node.focus();
          });
        }
        if (action === 'atlas-reset') onSelect?.('');
        if (action === 'atlas-view') {
          onView?.(value);
          host.querySelectorAll('[data-explorer-action]').forEach((node) => {
            if (node.dataset.explorerAction === 'atlas-view' && node.dataset.value === value)
              node.focus();
          });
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
          navigate(rows[next].dataset.fileId);
          rows[next].focus();
        }
      },
      { signal }
    );
    host.addEventListener(
      'dblclick',
      (event) => {
        const row = event.target.closest('[data-file-id]');
        if (row && !isMobile()) void execute(`open ${row.dataset.fileId}`);
      },
      { signal }
    );
    return { render };
  }
  return { mount, open };
}
