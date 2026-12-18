import { atlasRenderers } from './atlas/views.js';
import { mountAtlasPan } from './atlas/pan.js';
import { mountAtlasZoom } from './atlas/zoom.js';
import { categories, visibleRecords } from './model.js';
import { categoryLabel } from './labels.js';
import { opensExternally, sourceUrl } from './opening.js';

export function renderFiles(host, state, matches, { records, topics, locale, labels, knowledge }) {
  const topic =
    state.mode !== 'search' && topics.find((topic) => topic.category === state.category);

  const path = filePath(state, topic, { locale, knowledge });
  const panes = element('div', undefined, 'dt-file-panes');

  const dirs = directories(state, { records, labels, topics, locale });
  const list = fileList(matches, topic, labels);
  panes.append(dirs, list);
  const footer = element('div', undefined, 'dt-explorer-footer');
  const actions = element('div');
  actions.dataset.fileActions = '';
  const count = element(
    'span',
    state.searchResults
      ? `${matches.length} ${labels.results}`
      : `${matches.length} / ${records.length}`
  );
  count.append(element('span', ` · ${labels.fileKeys}`, 'dt-keyboard-hint'));
  footer.append(count, actions);
  host.replaceChildren(path, panes, footer);
}

export function renderAtlas(host, state, context, { cache, data }) {
  const { locale, labels } = data;
  const path = element(
    'div',
    state.mode === 'search'
      ? `? ${state.query}`
      : context.topic?.title || categoryLabel(state.category, locale) || labels.directory,
    'dt-explorer-path'
  );
  path.append(element('span', `${context.nodes.length} ${labels.recordNodes}`));

  const controls = element('div', undefined, 'dt-atlas-views');
  const chooser = element('div', undefined, 'dt-atlas-view-buttons');
  chooser.setAttribute('role', 'group');
  chooser.setAttribute('aria-label', labels.knowledgeAtlas);
  for (const view of context.views) {
    const control = button(viewLabel(view, labels), 'atlas-view', view.id);
    control.setAttribute('aria-pressed', String(view.id === context.view.id));
    chooser.append(control);
  }
  controls.append(chooser);
  const content = atlasRenderers[context.view.type](context, { element, button, labels });
  cache.panEvents?.abort();
  cache.panEvents = new AbortController();
  mountAtlasPan(content, { signal: cache.panEvents.signal, label: labels.panAtlas });

  const footer = element('div', undefined, 'dt-explorer-footer');

  footer.append(element('span', legend(context, labels)));
  const actions = element('div');
  actions.dataset.fileActions = '';
  actions.dataset.atlasActions = '';
  footer.append(actions);
  host.replaceChildren(path, controls, content, footer);
  if (!context.nodes.length) {
    content.replaceChildren(element('p', labels.empty));
  }
  if (context.view.type === 'graph') {
    mountAtlasZoom(content, { controls, labels, signal: cache.panEvents.signal });
  }
}

export function highlightAtlas(host, context, data) {
  const actions = host.querySelector('[data-atlas-actions]');
  if (actions && context.current) {
    const link = sourceLink(context.current, data);
    link.title = context.current.title;
    actions.replaceChildren(element('strong', context.current.title), link);
  }
  if (context.view.type === 'tree') {
    showReadingNotes(host, context, data.labels);
  }
  host.querySelectorAll('[data-explorer-action]').forEach((node) => {
    if (node.dataset.explorerAction === 'atlas-select') {
      node.setAttribute(
        'aria-pressed',
        String(
          node.dataset.value === context.focusId || node.dataset.value === context.current?.recordId
        )
      );
    }
  });
}

function showReadingNotes(host, { current, nodes }, labels) {
  const previous = host.querySelector('.dt-reading-notes');
  if (previous && previous.dataset.record === current?.recordId) {
    return;
  }
  previous?.remove();
  if (!current?.summary) {
    return;
  }
  const leaf = Array.from(host.querySelectorAll('[data-explorer-action]')).find(
    (node) =>
      node.dataset.explorerAction === 'atlas-select' && node.dataset.value === current.recordId
  );
  if (!leaf) {
    return;
  }
  const notes = element('div', undefined, 'dt-reading-notes');
  notes.dataset.record = current.recordId;
  notes.append(element('p', current.summary));
  const sources = new Set([current.sourceUrl, ...(current.verificationSources ?? [])]);
  for (const url of sources) {
    if (!url?.startsWith('https://')) {
      continue;
    }
    const link = element('a', new URL(url).hostname + ' ↗');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = url;
    notes.append(link);
  }
  const related = (current.related ?? [])
    .map((id) => nodes.find((record) => record.recordId === id))
    .filter(Boolean);
  if (related.length) {
    notes.append(element('strong', labels.related));
    for (const record of related) {
      notes.append(button(record.title, 'atlas-related', record.recordId));
    }
  }
  leaf.parentNode.append(notes);
}

export function sourceLink(record, { base, labels }) {
  const link = element('a', labels.openSelected);
  link.href =
    record.siteUrl || (opensExternally(record) ? sourceUrl(record) : `${base}${record.recordId}/`);
  link.dataset.open = record.recordId;
  if (opensExternally(record)) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${record.title} · ${labels.openExternal}`);
  }
  return link;
}

export function button(text, action, value) {
  const node = element('button', text);
  node.type = 'button';
  node.dataset.explorerAction = action;
  if (value !== undefined) {
    node.dataset.value = value;
  }
  return node;
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) {
    node.textContent = text;
  }
  if (className) {
    node.className = className;
  }
  return node;
}

function filePath(state, topic, { locale, knowledge }) {
  const title = topic?.title || categoryLabel(state.category, locale);
  if (topic?.collection) {
    const path = element('div', title, 'dt-explorer-path');
    if (topic.subtitle) {
      path.append(element('small', topic.subtitle));
    }
    return path;
  }
  const node = state.nodeId && knowledge.entities.find((entity) => entity.id === state.nodeId);
  return element(
    'div',
    state.mode === 'search'
      ? `$ search ${state.query}`
      : [title, node?.label || state.nodeId].filter(Boolean).join(' / ') || '$ ls',
    'dt-explorer-path'
  );
}

function directories(state, { records, labels, topics, locale }) {
  const dirs = element('nav', undefined, 'dt-file-dirs');
  dirs.setAttribute('aria-label', labels.directory);
  for (const category of categories(records)) {
    const entry = button(
      `▸ ${topics.find((topic) => topic.category === category)?.title || categoryLabel(category, locale)}  ${visibleRecords(records, { category }).length}`,
      'directory',
      category
    );
    if (category === state.category && state.mode !== 'search') {
      entry.setAttribute('aria-current', 'location');
    }
    dirs.append(entry);
  }

  return dirs;
}

function fileList(matches, topic, labels) {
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
    const section = topic?.sections?.find((section) => section.recordIds.includes(record.recordId));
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

    list.append(fileRow(record, labels));
  }
  if (!matches.length) {
    list.append(element('p', labels.empty));
  }

  return list;
}

function fileRow(record, labels) {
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
  if (record.continuity?.length) {
    row
      .querySelector('.dt-file-name')
      .append(
        element(
          'small',
          (record.continuityLabels || record.continuity).join(' · '),
          'dt-continuity'
        )
      );
  }

  return row;
}

function viewLabel(view, labels) {
  if (view.title) {
    return view.title;
  }
  if (view.layout === 'lineage') {
    return labels.atlasLineage;
  }
  if (view.type === 'timeline') {
    return labels.atlasTimeline;
  }
  if (view.type === 'tree') {
    return labels.atlasTree;
  }
  return labels.atlasGraph;
}

function legend({ view, edges }, labels) {
  if (view.layout === 'lineage') {
    return labels.lineageLegend;
  }
  if (view.type === 'graph') {
    return edges.some((edge) => edge.type) ? labels.semanticLegend : labels.atlasLegend;
  }
  if (view.type === 'tree') {
    return labels.classificationLegend;
  }
  return labels.published;
}
