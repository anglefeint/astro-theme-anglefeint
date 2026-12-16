import { textExamples as samples, cryptoExample } from './examples.js';
import { decodeText, DECODER_INPUT_LIMIT } from './text.js';
import { createNumericReveal } from '../effects/numeric-reveal.js';
import { createPipeline } from './pipeline.js';
import { renderDecoderHistory } from './history.js';
import { copyResult, downloadResult } from './actions.js';
import { decoderFields, syncControls, bindControls } from './controls.js';
let cryptoModule;

export function createDecoderController(container, labels, clock, pageLabels = {}) {
  let active;
  function stop() {
    if (!active) {
      return;
    }
    const { state, listeners } = active;

    state.revision++;
    state.historyCleanup?.();
    state.historyCleanup = undefined;

    listeners.abort();
    state.animation?.dispose();
    state.animation = undefined;

    active = undefined;
  }
  function start() {
    stop();
    const form = container.matches?.('.hacker-decoder-form')
      ? container
      : container.querySelector('.hacker-decoder-form');
    if (!form) {
      return;
    }

    const listeners = new AbortController();
    const state = { revision: 0, decoded: '', continuing: false };
    active = { listeners, state };
    const fields = decoderFields(form, labels, pageLabels);
    const { signal } = listeners;
    const context = {
      fields,
      state,
      signal,
      labels,
      pageLabels,
      clock,
      pipeline: createPipeline(),
    };
    const actions = createActions(context);
    bindControls(fields, state, { signal, pipeline: context.pipeline, ...actions });
    bindCommands(context, actions);
    window.addEventListener('pagehide', stop, { signal, once: true });
    document.addEventListener('astro:before-swap', stop, { signal, once: true });
    container.addEventListener('window:geometry', () => state.animation?.finish(), { signal });

    actions.reset();
    actions.renderHistory();
    syncControls(fields);
  }
  return { start, stop };
}

function loadCrypto() {
  return (cryptoModule ||= import('./crypto/index.js').catch((error) => {
    cryptoModule = undefined;
    throw new Error('loadFailed', { cause: error });
  }));
}

function createActions({ fields, state, pipeline, signal, labels, pageLabels }) {
  const {
    input,
    format,
    task,
    history,
    exportButton,
    output,
    copy,
    reuse,
    notice,
    formatName,
    setStatus,
  } = fields;
  function renderHistory() {
    if (!history) {
      return;
    }
    const records = pipeline.list();
    exportButton.disabled = !records.length;
    state.historyCleanup?.();
    state.historyCleanup = renderDecoderHistory(history, records, {
      labels,
      pageLabels,
      formatName,
      signal,
      onBack(record, index) {
        pipeline.truncate(index + 1);
        state.continuing = true;
        reset();
        input.value = record.text;
        task.value = 'text';
        format.value = 'auto';
        syncControls(fields);
        renderHistory();
        input.focus();
      },
    });
  }

  function reset() {
    state.revision++;
    state.animation?.dispose();
    state.animation = undefined;
    state.lastCall = undefined;
    state.decoded = '';
    output.textContent = '';
    delete output.dataset.decoderState;
    output.removeAttribute('aria-busy');
    copy.disabled = true;
    reuse.disabled = true;
    setStatus(labels.ready);
    if (notice) {
      notice.textContent = '';
    }
  }
  function edit() {
    reset();
    if (!state.continuing) {
      pipeline.clear();
      renderHistory();
    }
  }

  return { reset, edit, renderHistory };
}

function bindCommands(context, actions) {
  const { fields, signal, pipeline } = context;
  const { form, find, copy, exportButton, decimals } = fields;
  form.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      void submit(context, actions);
    },
    { signal }
  );
  find('[data-decoder-example]').addEventListener('click', () => example(context, actions), {
    signal,
  });
  copy.addEventListener('click', () => copyOutput(context), { signal });
  decimals?.addEventListener('input', () => changePrecision(context, actions), { signal });
  exportButton?.addEventListener('click', () => downloadResult(pipeline.list()), { signal });
}

async function submit(context, { reset, renderHistory }) {
  const { state, fields, pipeline, signal, labels, pageLabels } = context;
  const { input, format, options, copy, reuse, setStatus } = fields;
  reset();
  if (!state.continuing) {
    pipeline.clear();
  }
  const request = state.revision,
    source = input.value,
    params = options();
  copy.disabled = true;
  reuse.disabled = true;
  setStatus(labels.running, 'running');
  try {
    const result =
      params.task === 'text'
        ? decodeText(source, format.value)
        : (await loadCrypto()).runCrypto(source, params);
    if (request !== state.revision || signal.aborted) {
      return;
    }

    showResult(context, { result, params, source, request }, renderHistory);
  } catch (error) {
    if (request === state.revision && !signal.aborted) {
      setStatus(pageLabels[error.message] || labels[error.message] || labels.invalid, 'error');
      renderHistory();
    }
  }
}

function showResult(
  { state, fields, pipeline, signal, labels, pageLabels, clock },
  { result, params, source, request },
  renderHistory
) {
  const { history, output, copy, reuse, setStatus, formatName, notice } = fields;
  const record = {
    input: source,
    text: result.text,
    format: result.format || params.task,
    ...params,
    steps: result.steps,
  };
  if (history) {
    pipeline.add(record);
  }
  state.continuing = false;
  if (params.task === 'call') {
    state.lastCall = { result, record };
  }
  state.decoded = result.text;
  output.textContent = state.decoded;
  output.scrollTop = 0;
  output.setAttribute('aria-busy', 'true');

  function complete() {
    if (request !== state.revision || signal.aborted) {
      return;
    }
    copy.disabled = false;
    reuse.disabled = !state.decoded || state.decoded.length > DECODER_INPUT_LIMIT;
    output.setAttribute('aria-busy', 'false');
    setStatus(
      `${labels.done} · ${formatName(record.format)}${result.format === 'jwt' ? ` · ${labels.jwtWarning}` : ''}`,
      'done'
    );
    if (notice) {
      notice.textContent = pageLabels[result.notice] || '';
    }
    renderHistory();
  }
  state.animation = createReveal(output, clock, source.length, signal);
  state.animation.play(complete);
}

function createReveal(output, clock, inputLength, signal) {
  const revealStyle = getComputedStyle(output);

  function numericStyle(name) {
    const value = revealStyle.getPropertyValue(name).trim();
    return value && Number.isFinite(Number(value)) ? Number(value) : undefined;
  }
  const revealColor = revealStyle.getPropertyValue('--numeric-reveal-color').trim();
  const revealHighlight = revealStyle.getPropertyValue('--numeric-reveal-highlight').trim();
  return createNumericReveal({
    target: output,
    color: revealColor === 'currentColor' ? revealStyle.color : revealColor || undefined,
    highlight:
      revealHighlight === 'currentColor' ? revealStyle.color : revealHighlight || undefined,
    opacityRange: [
      numericStyle('--numeric-reveal-opacity-min'),
      numericStyle('--numeric-reveal-opacity-max'),
    ],
    trailOpacity: numericStyle('--numeric-reveal-trail-opacity'),
    clock,
    durationRangeMs: [1500, 3000],
    fadeMs: 1200,
    inputLength,
    signal,
  });
}

function example({ state, fields, pipeline, labels, signal }, { reset, renderHistory }) {
  const { currentTask, format, chain, network, input, setStatus } = fields;
  state.continuing = false;
  reset();
  pipeline.clear();
  renderHistory();
  const request = state.revision;
  try {
    const value =
      currentTask() === 'text'
        ? samples[format.value] || samples.base64
        : cryptoExample(currentTask(), chain.value, network?.value);
    if (request === state.revision && !signal.aborted) {
      input.value = value;
      input.focus();
    }
  } catch {
    if (request === state.revision && !signal.aborted) {
      setStatus(labels.invalid, 'error');
    }
  }
}

async function copyOutput({ state, signal, labels, fields: { setStatus } }) {
  const request = state.revision;
  try {
    await copyResult(state.decoded);
    if (request === state.revision && !signal.aborted) {
      setStatus(labels.copied, 'done');
    }
  } catch {
    if (request === state.revision && !signal.aborted) {
      setStatus(labels.copyFailed, 'error');
    }
  }
}

async function changePrecision(
  { state, fields, pipeline, signal, labels, pageLabels },
  { edit, renderHistory }
) {
  const { decimals, history, output, copy, reuse, setStatus } = fields;
  if (!state.lastCall) {
    edit();
    return;
  }
  const saved = state.lastCall;
  state.animation?.finish();
  const request = ++state.revision;
  try {
    const next = (await loadCrypto()).updateCallPrecision(saved.result.data, decimals.value);
    if (request !== state.revision || signal.aborted) {
      return;
    }
    const record = {
      ...saved.record,
      decimals: decimals.value,
      text: next.text,
      steps: next.steps,
    };
    if (history) {
      pipeline.truncate(Math.max(0, pipeline.list().length - 1));
      pipeline.add(record);
    }
    state.lastCall = { result: next, record };
    state.decoded = next.text;
    output.textContent = state.decoded;
    copy.disabled = false;
    reuse.disabled = state.decoded.length > DECODER_INPUT_LIMIT;
    setStatus(labels.done, 'done');
    renderHistory();
  } catch (error) {
    if (request !== state.revision || signal.aborted) {
      return;
    }
    state.decoded = '';
    output.textContent = '';
    copy.disabled = true;
    reuse.disabled = true;
    setStatus(pageLabels[error.message] || labels.invalid, 'error');
  }
}
