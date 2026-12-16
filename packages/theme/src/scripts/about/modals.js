import { createTitleReveal } from '../effects/title-reveal.js';
import { createWindowController } from '../window-controller.js';
import { mountKeyboard } from './modal-keyboard.js';
import { mountScriptFolders } from './modal-scripts.js';
let cleanupAboutModals;
let decoderModule;

function loadDecoder() {
  return (decoderModule ||= import('./decoder-tool.js')
    .then(async (tool) => {
      await tool.prepareStyles();
      return tool;
    })
    .catch((error) => {
      decoderModule = undefined;
      throw error;
    }));
}

export function initAboutModals(
  runtimeConfig,
  prefersReducedMotion,
  decoderClock,
  loadTool = loadDecoder
) {
  cleanupAboutModals?.();
  const overlay = document.getElementById('hacker-modal');
  if (!overlay) {
    return;
  }
  const modalBody = overlay.querySelector('.hacker-modal-body');
  const modalTitle = overlay.querySelector('.hacker-modal-title');
  const modalEl = overlay.querySelector('.hacker-modal');
  const decoderEntry = overlay.querySelector('[data-decoder-entry]');

  const { openModal, dispose: disposeTools } = createTools(
    { modalBody, modalTitle, modalEl, overlay, decoderEntry },
    { runtimeConfig, prefersReducedMotion, decoderClock, loadTool }
  );
  const listeners = new AbortController();
  document
    .querySelectorAll('.hacker-folder[data-modal]')
    .forEach((button) =>
      button.addEventListener(
        'click',
        () => openModal(runtimeConfig.modalContent?.[button.dataset.modal]),
        { signal: listeners.signal }
      )
    );

  let disposed = false;
  function dispose() {
    if (disposed) {
      return;
    }
    disposed = true;

    disposeTools();
    listeners.abort();
    if (cleanupAboutModals === dispose) {
      cleanupAboutModals = undefined;
    }
  }
  cleanupAboutModals = dispose;
  return dispose;
}

function createTools(
  { modalBody, modalTitle, modalEl, overlay, decoderEntry },
  { runtimeConfig, prefersReducedMotion, decoderClock, loadTool }
) {
  const decoder = lazyDecoder(overlay, modalBody, { runtimeConfig, decoderClock, loadTool });
  let cleanupKeyboard, cleanupScripts;
  const titleReveal = createTitleReveal(modalTitle, prefersReducedMotion);

  function stopTool() {
    decoder.cancel();
    modalBody.removeAttribute('aria-busy');
    titleReveal.stop();
    if (decoderEntry) {
      decoderEntry.hidden = true;
    }

    cleanupScripts?.();
    cleanupScripts = undefined;
    cleanupKeyboard?.();
    cleanupKeyboard = undefined;
    modalEl.classList.remove('hacker-modal-wide', 'hacker-modal-decoder');
  }
  const shell = createWindowController(overlay, { onClose: stopTool });
  function openModal(data) {
    if (!data) {
      return;
    }
    stopTool();
    titleReveal.reveal(data.title);
    if (decoderEntry) {
      decoderEntry.hidden = data.type !== 'decryptor';
    }
    modalBody.innerHTML = data.body;
    modalBody.className =
      'hacker-modal-body' +
      (data.type === 'keyboard' ? ' hacker-modal-keyboard' : '') +
      (data.type === 'scripts' ? ' hacker-modal-scripts-wrap' : '');
    if (data.type === 'guide') {
      const guide = document.getElementById('about-guide');
      modalBody.replaceChildren(guide.content.cloneNode(true));
    } else if (data.type === 'decryptor') {
      modalEl.classList.add('hacker-modal-decoder');

      decoder.mount();
    } else if (data.type === 'keyboard') {
      modalEl.classList.add('hacker-modal-wide');
      cleanupKeyboard = mountKeyboard(overlay, modalBody, runtimeConfig);
    } else if (data.type === 'scripts') {
      const template = document.getElementById('hacker-scripts-folders-tpl');
      if (template) {
        modalBody.replaceChildren(template.content.cloneNode(true));
      }
      modalEl.classList.add('hacker-modal-wide');
      cleanupScripts = mountScriptFolders(modalBody, runtimeConfig.scriptFolderLabels || {});
    }
    shell.open();
  }

  return {
    openModal,
    dispose() {
      shell.dispose();
      stopTool();
    },
  };
}

function lazyDecoder(overlay, modalBody, { runtimeConfig, decoderClock, loadTool }) {
  let decryptor;
  let revision = 0;

  return {
    cancel() {
      revision++;
      decryptor?.stop();
    },
    mount() {
      const request = revision;
      modalBody.setAttribute('aria-busy', 'true');
      void loadTool()
        .then(({ createDecoderController }) => {
          if (request !== revision) {
            return;
          }
          const template = document.getElementById('hacker-decoder-tpl');
          if (template) {
            modalBody.replaceChildren(template.content.cloneNode(true));
          }
          decryptor ||= createDecoderController(
            overlay,
            runtimeConfig.decoderLabels || {},
            decoderClock
          );
          decryptor.start();
        })
        .catch(() => {
          if (request === revision) {
            decryptor?.stop();
            modalBody.textContent = runtimeConfig.decoderLabels?.loadFailed || '';
          }
        })
        .finally(() => {
          if (request === revision) {
            modalBody.removeAttribute('aria-busy');
          }
        });
    },
  };
}
