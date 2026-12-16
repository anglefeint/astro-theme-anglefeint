export function decoderFields(form, labels, pageLabels) {
  function find(selector) {
    return form.querySelector(selector);
  }
  const input = find('[name="decoder-input"]'),
    format = find('[name="decoder-format"]');
  const task = find('[name="decoder-task"]'),
    chain = find('[name="decoder-chain"]');
  const decimals = find('[name="decoder-decimals"]'),
    network = find('[name="decoder-network"]');
  const output = find('.hacker-decoder-output'),
    status = find('.hacker-decoder-status');
  const copy = find('[data-decoder-copy]'),
    reuse = find('[data-decoder-reuse]');
  const history = find('[data-decoder-history]'),
    exportButton = find('[data-decoder-export]');
  const notice = find('[data-decoder-notice]');
  function setStatus(text, state = 'idle') {
    status.textContent = text;
    status.dataset.state = state;
  }

  function currentTask() {
    return task?.value || 'text';
  }
  function options() {
    return {
      task: currentTask(),
      chain: chain?.value,
      decimals: decimals?.value || '',
      network: network?.value,
    };
  }
  function formatName(id) {
    return (
      {
        base64: 'Base64',
        html: labels.html,
        unicode: labels.unicode,
        jwt: 'JWT',
        url: 'URL',
        hex: 'Hex',
        call: pageLabels.callTask,
        address: pageLabels.addressTask,
      }[id] ||
      pageLabels[id] ||
      id
    );
  }
  return {
    form,
    find,
    input,
    format,
    task,
    chain,
    decimals,
    network,
    output,
    status,
    copy,
    reuse,
    history,
    exportButton,
    notice,
    setStatus,
    currentTask,
    options,
    formatName,
  };
}

export function syncControls({ currentTask, form, find, input, chain, task }) {
  const kind = currentTask();
  const taskbar = find('.decoder-taskbar');
  if (taskbar) {
    taskbar.hidden = kind === 'text';
  }
  form.querySelectorAll('[data-decoder-task]').forEach((tab) => {
    const active = tab.dataset.decoderTask === kind;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  find('[role="tabpanel"]')?.setAttribute('aria-labelledby', `decoder-tab-${kind}`);

  form.querySelectorAll('[data-text-control]').forEach((el) => {
    el.hidden = kind !== 'text';
  });
  form.querySelectorAll('[data-crypto-control]').forEach((el) => {
    el.hidden = kind === 'text';
  });
  form.querySelectorAll('[data-address-control]').forEach((el) => {
    el.hidden = kind !== 'address';
  });
  if (task) {
    if (kind === 'address') {
      input.setAttribute('aria-describedby', 'decoder-address-hint');
    } else {
      input.removeAttribute('aria-describedby');
    }
  }
  form.querySelectorAll('[data-decimals-control]').forEach((el) => {
    el.hidden = kind !== 'call';
  });
  const btc = chain?.querySelector('option[value="btc"]');
  if (btc) {
    btc.disabled = kind === 'call';
    if (kind === 'call' && chain.value === 'btc') {
      chain.value = 'evm';
    }
  }
  form.querySelectorAll('[data-network-control]').forEach((el) => {
    el.hidden = kind !== 'address' || chain.value !== 'btc';
  });
}

export function bindControls(fields, state, { signal, pipeline, edit, reset, renderHistory }) {
  const { find, input, format, task, chain, network, reuse } = fields;
  find('[data-decoder-clear]').addEventListener(
    'click',
    () => {
      state.continuing = false;
      reset();
      input.value = '';
      pipeline.clear();
      renderHistory();
      input.focus();
    },
    { signal }
  );

  reuse.addEventListener(
    'click',
    () => {
      const value = state.decoded;
      state.continuing = true;
      reset();
      input.value = value;
      format.value = 'auto';
      if (task) {
        task.value = 'text';
      }
      syncControls(fields);
      input.focus();
    },
    { signal }
  );

  input.addEventListener('input', edit, { signal });
  format.addEventListener('change', edit, { signal });
  for (const control of [task, chain, network]) {
    control?.addEventListener(
      'change',
      () => {
        state.continuing = false;
        edit();
        syncControls(fields);
      },
      { signal }
    );
  }

  bindTabs(fields.form, task, signal);
}

function bindTabs(form, task, signal) {
  const tabs = Array.from(form.querySelectorAll('[data-decoder-task]'));
  tabs.forEach((tab, index) => {
    tab.addEventListener(
      'click',
      () => {
        if (task.value === tab.dataset.decoderTask) {
          return;
        }
        task.value = tab.dataset.decoderTask;
        task.dispatchEvent(new Event('change', { bubbles: true }));
      },
      { signal }
    );
    tab.addEventListener(
      'keydown',
      (event) => {
        let next;
        if (event.key === 'ArrowRight') {
          next = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft') {
          next = (index + tabs.length - 1) % tabs.length;
        } else if (event.key === 'Home') {
          next = 0;
        } else if (event.key === 'End') {
          next = tabs.length - 1;
        }
        if (next === undefined) {
          return;
        }
        event.preventDefault();
        tabs[next].focus();
        tabs[next].click();
      },
      { signal }
    );
  });
}
