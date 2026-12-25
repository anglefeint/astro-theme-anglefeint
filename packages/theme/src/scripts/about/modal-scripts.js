// Article folders own their copy action, independent of window and Decoder lifetimes.
export function mountScriptFolders(root, labels) {
  const listeners = new AbortController();
  let revision = 0;
  root.addEventListener(
    'click',
    async (event) => {
      const button = event.target.closest('[data-copy-script-title]');
      if (!button) {
        return;
      }
      const label = button
        .closest('.hacker-script-card')
        .querySelector('.hacker-script-folder-label');
      const request = ++revision;
      const status = root.querySelector('.hacker-script-copy-status');
      try {
        await navigator.clipboard.writeText(label.getAttribute('title'));
        if (!listeners.signal.aborted && request === revision) {
          status.textContent = labels.copied;
        }
      } catch {
        if (listeners.signal.aborted || request !== revision) {
          return;
        }
        const range = document.createRange();
        range.selectNodeContents(label);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        status.textContent = labels.failed;
      }
    },
    { signal: listeners.signal }
  );
  return () => {
    listeners.abort();
  };
}
