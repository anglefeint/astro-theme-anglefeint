// One route-owned modal; opening happens directly in the confirmation click.
export function createExternalConfirmation({
  root,
  labels,
  signal,
  open = (url) => window.open(url, '_blank', 'noopener,noreferrer'),
}) {
  const { dialog, url, cancel, confirm } = createDialog(labels);
  root.append(dialog);
  let pending, previousFocus;
  function close() {
    pending = undefined;
    if (dialog.open && dialog.close) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    previousFocus?.focus?.({ preventScroll: true });
  }
  cancel.addEventListener('click', close, { signal });
  dialog.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      close();
    },
    { signal }
  );
  confirm.addEventListener(
    'click',
    () => {
      if (!pending) {
        return;
      }
      const href = pending;
      close();
      open(href);
    },
    { signal }
  );
  signal.addEventListener(
    'abort',
    () => {
      pending = undefined;
      dialog.remove();
    },
    { once: true }
  );
  return {
    request(href) {
      if (signal.aborted) {
        return;
      }
      previousFocus = document.activeElement;
      pending = href;
      url.textContent = href;
      if (!dialog.open) {
        if (dialog.showModal) {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }
      cancel.focus();
    },
  };
}

function createDialog(labels) {
  const dialog = document.createElement('dialog');
  dialog.className = 'dt-external-confirm';
  dialog.dataset.externalConfirm = '';
  dialog.setAttribute('aria-labelledby', 'dt-confirm-title');
  dialog.setAttribute('aria-describedby', 'dt-confirm-description');
  const title = document.createElement('h2');
  title.id = 'dt-confirm-title';
  title.textContent = `>_ ${labels.externalTitle}`;
  const description = document.createElement('p');
  description.id = 'dt-confirm-description';
  description.textContent = labels.externalDescription;
  const url = document.createElement('p');
  url.className = 'dt-confirm-url';
  const actions = document.createElement('div');
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = labels.cancelExternal;
  cancel.dataset.cancelExternal = '';
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.textContent = labels.confirmExternal;
  confirm.dataset.confirmExternal = '';
  actions.append(cancel, confirm);
  dialog.append(title, description, url, actions);
  return { dialog, url, cancel, confirm };
}
