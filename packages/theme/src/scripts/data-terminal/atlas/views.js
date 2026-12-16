let arrowSerial = 0;
// Native DOM/SVG views; no runtime code generation or cross-origin inspection.
function graph(context, { element, button, labels }) {
  const canvas = element('div', undefined, 'dt-relation-canvas dt-atlas-network');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  // Stage names are non-interactive headings, never additional graph nodes.
  const positions = new Map();
  const lineage = context.view.layout === 'lineage';
  const width = lineage ? 640 : 960;

  const height = lineage
    ? layoutLineage(context, canvas, positions, { element, labels })
    : layoutGroups(context, canvas, positions, element);
  const viewport = element('div', undefined, 'dt-atlas-graph-viewport');
  canvas.style.height = `${height}px`;
  canvas.dataset.mapHeight = String(height);
  canvas.dataset.mapWidth = String(width);
  canvas.dataset.fitWidth = String(lineage);
  canvas.style.width = `${width}px`;
  svg.setAttribute('viewBox', `0 0 1000 ${height}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const arrowId = appendMarker(svg);
  canvas.append(svg);
  appendNodes(context, { button, element, labels }, canvas, { positions, height });
  appendEdges(context.edges, svg, { positions, lineage, width, arrowId }, labels);
  if (!context.nodes.length) {
    canvas.append(element('p', labels.empty));
  }
  const space = element('div', undefined, 'dt-atlas-zoom-space');
  space.append(canvas);
  viewport.append(space);
  return viewport;
}

function layoutLineage(context, canvas, positions, { element, labels }) {
  canvas.classList.add('dt-atlas-lineage');
  const works = new Map(context.nodes.map((record) => [record.recordId, record]));
  let top = 0;
  const stages = [...context.view.stages];
  const extras = context.nodes.filter(
    (record) => !stages.some((stage) => stage.recordIds.includes(record.recordId))
  );
  if (extras.length) {
    stages.push({ title: labels.local, recordIds: extras.map((record) => record.recordId) });
  }
  for (const stage of stages) {
    const records = stage.recordIds.map((id) => works.get(id)).filter(Boolean);
    if (!records.length) {
      continue;
    }
    const heading = element('div', stage.title, 'dt-atlas-stage dt-lineage-stage');
    heading.style.top = `${top + 12}px`;
    canvas.append(heading);
    records.forEach((record, index) => {
      const alone = records.length % 2 === 1 && index === records.length - 1;
      positions.set(record.recordId, {
        x: alone ? 500 : 250 + (index % 2) * 500,
        y: top + 94 + Math.floor(index / 2) * 120,
      });
    });
    top += 62 + Math.ceil(records.length / 2) * 120;
  }
  return Math.max(600, top);
}
function layoutGroups(context, canvas, positions, element) {
  const columns = 3,
    columnHeights = [0, 0, 0];
  for (const [index, group] of context.groups.entries()) {
    const column = index % columns,
      x = 166 + column * 334,
      top = columnHeights[column];
    if (group.title) {
      const heading = element('div', group.title, 'dt-atlas-stage');
      heading.style.left = `${x / 10}%`;
      heading.style.top = `${top + 12}px`;
      canvas.append(heading);
    }
    group.records.forEach((record, row) =>
      positions.set(record.recordId, { x, y: top + 84 + row * 100 })
    );
    columnHeights[column] += 54 + group.records.length * 100;
  }
  return Math.max(600, ...columnHeights);
}

function appendMarker(svg) {
  const arrowId = `dt-atlas-arrow-${++arrowSerial}`;
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
  for (const [key, value] of Object.entries({
    id: arrowId,
    viewBox: '0 0 10 10',
    refX: 9,
    refY: 5,
    markerWidth: 6,
    markerHeight: 6,
    orient: 'auto-start-reverse',
  })) {
    marker.setAttribute(key, String(value));
  }
  const tip = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  tip.setAttribute('d', 'M0 0 L10 5 L0 10 z');
  tip.setAttribute('fill', '#83efc0');
  marker.append(tip);
  defs.append(marker);
  svg.append(defs);

  return arrowId;
}
function appendNodes(context, { button, element, labels }, canvas, { positions, height }) {
  context.nodes.forEach((record) => {
    const { x, y } = positions.get(record.recordId);
    const node = button('', 'atlas-select', record.recordId);
    node.className = 'dt-relation-node';
    node.setAttribute(
      'aria-pressed',
      String(record.recordId === context.current?.recordId || record.recordId === context.focusId)
    );
    node.style.setProperty('--node-x', `${x / 10}%`);
    node.style.setProperty('--node-y', `${(y / height) * 100}%`);
    node.title = record.originalTitle || record.title;
    node.append(
      element('span', `${record.published || labels.unknownDate} · ${record.recordId}`),
      element('strong', record.title),
      element('small', record.author || '')
    );
    canvas.append(node);
  });
}
function appendEdges(edges, svg, { positions, lineage, width, arrowId }, labels) {
  for (const edge of edges) {
    const from = positions.get(edge.from),
      to = positions.get(edge.to);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    for (const [key, value] of Object.entries({ x1: from.x, y1: from.y, x2: to.x, y2: to.y })) {
      line.setAttribute(key, String(value));
    }
    if (!edge.curated || edge.type === 'cites') {
      line.setAttribute('stroke-dasharray', '4 5');
    }
    if (edge.type) {
      const dx = to.x - from.x,
        dy = to.y - from.y;
      const halfWidth = ((lineage ? 145 : 140) / width) * 1000;
      const halfHeight = lineage ? 58 : 42;
      const fraction = Math.min(
        0.45,
        1 / Math.max(Math.abs(dx) / halfWidth, Math.abs(dy) / halfHeight)
      );
      line.setAttribute('x1', String(from.x + dx * fraction));
      line.setAttribute('y1', String(from.y + dy * fraction));
      line.setAttribute('x2', String(to.x - dx * fraction));
      line.setAttribute('y2', String(to.y - dy * fraction));
      line.setAttribute('marker-end', `url(#${arrowId})`);
    }
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');

    if (edge.type) {
      title.textContent = `${edge.type} (${edge.basis})`;
    } else if (edge.curated) {
      title.textContent = labels.explicitRelation;
    } else {
      title.textContent = `${labels.sharedTags}: ${edge.tags.join(', ')}`;
    }
    line.append(title);
    svg.append(line);
  }
}
function timeline(context, { element, button, labels }) {
  const list = element('ol', undefined, 'dt-atlas-timeline');
  for (const record of context.timeline) {
    const row = element('li');
    const link = button('', 'atlas-select', record.recordId);
    link.setAttribute(
      'aria-pressed',
      String(record.recordId === context.current?.recordId || record.recordId === context.focusId)
    );
    link.append(
      element('time', record.published || labels.unknownDate),
      element('strong', record.title),
      element('small', record.author || record.recordId)
    );
    row.append(link);
    list.append(row);
  }
  if (!context.timeline.length) {
    list.append(element('li', labels.noDates));
  }
  return list;
}
function tree(context, { element, button, labels }) {
  const host = element('div', undefined, 'dt-atlas-tree');
  for (const group of context.groups) {
    const section = element('details');
    section.open = true;
    section.append(element('summary', group.title || labels.all));
    if (group.period || group.description) {
      section.append(
        element(
          'p',
          [group.period, group.description].filter(Boolean).join(' · '),
          'dt-collection-description'
        )
      );
    }
    const list = element('ul');
    for (const record of group.records) {
      const row = element('li');
      const control = button(record.title, 'atlas-select', record.recordId);
      if (record.continuity?.length) {
        control.append(
          element(
            'small',
            (record.continuityLabels || record.continuity).join(' · '),
            'dt-continuity'
          )
        );
      }
      control.setAttribute('aria-pressed', String(record.recordId === context.current?.recordId));
      control.title = `${record.originalTitle || record.title} · ${record.recordId} · ${record.author || ''}`;
      row.append(control);
      list.append(row);
    }
    section.append(list);
    host.append(section);
  }
  return host;
}
export const atlasRenderers = { graph, timeline, tree };
