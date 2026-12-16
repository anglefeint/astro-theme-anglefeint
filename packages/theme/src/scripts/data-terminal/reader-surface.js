import { createReaderProgress } from './reader-progress.js';

export function createReaderSurface(
  doc,
  { record, locale, t, sharedProgress, readerStyles },
  { signal, change, zoom, state }
) {
  doc.documentElement.lang = locale || 'en';
  doc.title = record.title;
  const style = doc.createElement('style');
  style.textContent = readerStyles;
  doc.head.append(style);

  function el(tag, text) {
    const n = doc.createElement(tag);
    if (text !== undefined) {
      n.textContent = text;
    }
    return n;
  }

  const header = el('header'),
    main = el('main'),
    sheet = el('div'),
    status = el('div');
  sheet.id = 'sheet';
  status.id = 'status';
  status.setAttribute('role', 'status');
  const statusText = el('div'),
    retry = el('button', `[ ${t.retry} ]`);
  retry.id = 'retry';
  retry.hidden = true;
  const meter = el('progress'),
    transfer = el('div');
  meter.max = 100;
  meter.value = 0;
  meter.hidden = Boolean(sharedProgress);
  meter.id = 'transfer-progress';
  meter.setAttribute('aria-label', t.progress);
  transfer.id = 'transfer-detail';
  const activity = el('span');
  activity.id = 'loading-activity';
  activity.hidden = true;
  activity.setAttribute('aria-hidden', 'true');
  status.append(activity, statusText, meter, transfer, retry);
  const progress = sharedProgress || createReaderProgress({ meter, detail: transfer, activity });

  const mode = el('span', record.recordId + ' / ' + modeLabel(record.reader, t));
  header.append(mode);
  const controls = createControls({ el, header, t, signal }, { state, change, zoom });
  const details = el('details'),
    summary = el('summary', t.text),
    copy = el('div');
  copy.id = 'copy';
  details.append(summary, copy);
  details.hidden = true;
  main.append(status, sheet, details);
  doc.body.replaceChildren(header, main);

  return { el, main, sheet, copy, details, status, statusText, retry, progress, controls };
}

function modeLabel(reader, t) {
  if (reader === 'scan') {
    return t.scan;
  }
  if (reader === 'text') {
    return t.prose;
  }
  return t.pdf;
}

function createControls({ el, header, t, signal }, { state, change, zoom }) {
  function control(label, action) {
    const n = el('button', label);
    n.type = 'button';
    n.addEventListener('click', action, { signal });
    header.append(n);
    return n;
  }

  const previous = control('‹', () => change(state.page - 1));
  previous.setAttribute('aria-label', t.previous);
  const input = el('input');
  input.type = 'number';
  input.min = '1';
  input.setAttribute('aria-label', t.page);
  header.append(input);
  const position = el('span');
  position.id = 'position';
  header.append(position);
  const next = control('›', () => change(state.page + 1));
  next.setAttribute('aria-label', t.next);
  control('−', () => zoom(state.scale / 1.25)).setAttribute('aria-label', `${t.zoom} −`);
  control('+', () => zoom(state.scale * 1.25)).setAttribute('aria-label', `${t.zoom} +`);
  control(t.fit, () => zoom(1));

  input.addEventListener('change', () => void change(Number(input.value)), { signal });

  function controls() {
    input.value = String(state.page);
    input.max = String(state.count);
    position.textContent = `/ ${state.count || '—'}`;
    previous.disabled = state.page <= 1 || !state.count;
    next.disabled = state.page >= state.count || !state.count;
    input.disabled = !state.count;
  }

  return controls;
}
