// One official client.js embed per list page; closing only hides the dialog.
export function initFragmentComments() {
  const dialog = document.querySelector('[data-fragment-dialog]');
  if (!(dialog instanceof HTMLDialogElement) || dialog.dataset.ready) {
    return;
  }
  dialog.dataset.ready = 'true';
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const host = dialog.querySelector('[data-fragment-widget]');
  const status = dialog.querySelector('[data-fragment-status]');
  const loading = dialog.querySelector('[data-signal-loading]');
  const retry = dialog.querySelector('[data-fragment-retry]');

  let active, timer, oldOverflow;
  const discussion = createDiscussion(dialog, host, state, options);
  retry.addEventListener('click', discussion.retry, options);
  bindDialogActions(dialog, open, options);

  dialog.addEventListener(
    'close',
    () => {
      hide();
      active?.focus();
    },
    options
  );
  document.addEventListener(
    'astro:before-swap',
    () => {
      if (dialog.open) {
        dialog.close();
      }
      hide();
      discussion.disconnect();
      controller.abort();
      delete dialog.dataset.ready;
    },
    { once: true, signal: controller.signal }
  );

  function open(button) {
    active = button;

    dialog.querySelector('[data-fragment-summary]').textContent = button
      .closest('article')
      .querySelector('.fragment-body')
      .textContent.trim()
      .slice(0, 300);
    oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();

    discussion.show(button.dataset.fragmentTerm);
  }
  function state(value) {
    if (!dialog.open) {
      return;
    }
    window.clearTimeout(timer);
    renderStatus({ dialog, loading, host, status, retry }, value);
    if (value === 'loading') {
      timer = window.setTimeout(() => state('failed'), 15000);
    }
  }

  function hide() {
    window.clearTimeout(timer);
    loading.hidden = true;
    host.style.visibility = 'hidden';
    host.inert = true;
    status.textContent = '';
    retry.hidden = true;
    delete dialog.dataset.commentState;
    if (oldOverflow !== undefined) {
      document.body.style.overflow = oldOverflow;
      oldOverflow = undefined;
    }
  }
}
function bindDialogActions(dialog, open, options) {
  document.querySelectorAll('[data-fragment-comments]').forEach((button) => {
    button.addEventListener('click', () => open(button), options);
  });

  dialog
    .querySelector('[data-fragment-close]')
    .addEventListener('click', () => dialog.close(), options);
  dialog.addEventListener(
    'click',
    (event) => {
      if (event.target !== dialog) {
        return;
      }
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        dialog.close();
      }
    },
    options
  );
}

function renderStatus({ dialog, loading, host, status, retry }, value) {
  dialog.dataset.commentState = value;
  loading.hidden = value !== 'loading';
  host.hidden = value === 'failed';
  host.style.visibility = value === 'ready' ? 'visible' : 'hidden';
  host.inert = value !== 'ready';
  host.setAttribute('aria-busy', String(value === 'loading'));

  status.textContent = '';
  if (value === 'loading') {
    status.textContent = status.dataset.loading;
  }
  if (value === 'failed') {
    status.textContent = status.dataset.error;
  }
  retry.hidden = value !== 'failed';
}

function createDiscussion(dialog, host, state, options) {
  const template = dialog.querySelector('[data-giscus-template]');
  const config = JSON.parse(dialog.querySelector('[data-fragment-config]').textContent);

  let desired = '';
  const request = createDiscussionRequest(state, showDiscussion);

  const client = createClient(host, options, {
    receive: request.receive,
    loaded: request.loaded,
    failClient,
    state,
  });
  return {
    show(term) {
      desired = term;
      showDiscussion();
    },
    retry,
    disconnect() {
      client.disconnect();
    },
  };

  function showDiscussion() {
    if (!dialog.open) {
      return;
    }
    if (!client.script) {
      loadClient();
      return;
    }
    if (request.waiting) {
      state('loading');
      return;
    }
    if (request.resolved === desired) {
      state(request.status);
      return;
    }
    request.start(desired);

    client.request(desired, config.lang);
  }
  function retry() {
    if (client.frame) {
      // Reload the same iframe; do not create another client or listener.
      request.reset();
      client.reload();
    } else {
      showDiscussion();
    }
  }
  function loadClient() {
    if (document.querySelector('.giscus') !== host) {
      state('failed');
      return;
    }
    request.start(desired, true);

    client.load(dialog, template, desired);
  }
  function failClient() {
    client.remove();
    request.fail();
  }
}

function createClient(host, options, { receive, loaded, failClient, state }) {
  let script, frame;
  const observer = new MutationObserver(bindFrame);
  observer.observe(host, { childList: true });
  window.addEventListener(
    'message',
    (event) => {
      if (event.origin !== 'https://giscus.app' || event.source !== frame?.contentWindow) {
        return;
      }
      if (event.data?.giscus && typeof event.data.giscus === 'object') {
        receive(event.data.giscus);
      }
    },
    options
  );

  return {
    get script() {
      return script;
    },
    get frame() {
      return frame;
    },
    disconnect() {
      observer.disconnect();
    },
    reload() {
      frame.setAttribute('src', frame.getAttribute('src'));
    },
    remove() {
      script.remove();
      script = undefined;
    },
    request(desired, lang) {
      sendTerm(frame, desired, lang);
    },

    load(dialog, template, desired) {
      script = document.createElement('script');
      for (const attribute of template.content.querySelector('script').attributes) {
        script.setAttribute(attribute.name, attribute.value);
      }
      script.setAttribute('data-term', desired);
      script.async = true;

      const once = { once: true, signal: options.signal };
      script.addEventListener('error', failClient, once);
      script.addEventListener(
        'load',
        () => {
          bindFrame();
          if (!frame) {
            failClient();
          }
        },
        once
      );
      dialog.append(script);
    },
  };
  function bindFrame() {
    if (frame) {
      return;
    }
    frame = host.querySelector('iframe.giscus-frame');
    if (!frame) {
      return;
    }

    frame.addEventListener('load', loaded, options);
    frame.addEventListener('error', () => state('failed'), options);
  }
}

function sendTerm(frame, desired, lang) {
  frame.contentWindow.postMessage(
    {
      giscus: {
        setConfig: {
          term: desired,
          strict: true,
          emitMetadata: true,
          lang,
        },
      },
    },
    'https://giscus.app'
  );
}

function createDiscussionRequest(state, onResolved) {
  let initialTerm = '',
    requested = '',
    resolved = '';
  let pending = false,
    frameLoaded = false,
    failed = false,
    earlyMessage;

  return {
    receive,
    loaded,
    reset,
    get waiting() {
      return !frameLoaded || pending;
    },
    get resolved() {
      return resolved;
    },
    get status() {
      return failed ? 'failed' : 'ready';
    },
    start(term, initial = false) {
      if (initial) {
        initialTerm = term;
      }
      requested = term;
      pending = true;
      state('loading');
    },
    fail() {
      pending = false;
      state('failed');
    },
  };
  function reset() {
    frameLoaded = false;
    pending = true;
    failed = false;
    earlyMessage = undefined;
    requested = initialTerm;
    resolved = '';
    state('loading');
  }
  function receive(data) {
    if (!pending) {
      return;
    }
    // Serialize target changes so an old response never reveals the wrong thread.
    if (data.discussion?.title !== requested && typeof data.error !== 'string') {
      return;
    }
    if (!frameLoaded) {
      earlyMessage = data;
      return;
    }
    pending = false;
    resolved = requested;
    failed = typeof data.error === 'string' && !data.error.includes('Discussion not found');
    onResolved();
  }

  function loaded() {
    // The official client may reload after a session change. Its original
    // URL still targets initialTerm; resynchronize before revealing it.
    if (frameLoaded) {
      reset();
    }
    frameLoaded = true;
    if (earlyMessage) {
      const message = earlyMessage;
      earlyMessage = undefined;
      receive(message);
    }
  }
}
