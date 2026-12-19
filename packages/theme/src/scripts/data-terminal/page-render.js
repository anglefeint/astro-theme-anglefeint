import { visibleRecords } from './model.js';
import { opensExternally, sourceUrl } from './opening.js';
export function createPageRenderer({ root, $, base, locale, labels }, records, live, docked) {
  let revealedTreeSelection;
  let searchResultsKey;

  function renderFooter() {
    const reading = root.hasAttribute('data-terminal-reading');
    root.querySelectorAll('[data-console-action]').forEach((button) => {
      button.disabled = reading;
    });
  }
  function render({ revealSelection = true } = {}) {
    const { state } = live;
    const record = records.find((r) => r.recordId === live.state.currentId);
    if (record && live.opening) {
      live.opening = false;
      live.sourceTabs.open(record);
    }

    describeRecord(record, { base, locale, labels });
    live.sourceTabs?.refresh();
    docked.forEach((view) => view.render());
    renderFooter();

    root.querySelectorAll('[data-select-category]').forEach((button) => {
      if (button.dataset.selectCategory === state.category) {
        button.setAttribute('aria-current', 'location');
      } else {
        button.removeAttribute('aria-current');
      }
    });
    const browsing = state.mode === 'browse';
    const back = $('[data-reset]');
    if (back) {
      back.hidden = browsing;
    }
    $('[data-tree]').hidden = !browsing;
    $('[data-results-section]').hidden = browsing;
    if (!browsing) {
      renderResults(state);
    }
    // Reveal the selected work's ancestors only when navigation changes selection.
    // Rendering unrelated state must not reset folders opened by the user.
    const treeSelection = `${state.category}/${state.currentId}`;
    if (revealSelection && treeSelection !== revealedTreeSelection) {
      root.querySelectorAll('[data-menu-folder]').forEach((details) => {
        if (JSON.parse(details.dataset.menuRecords).includes(state.currentId)) {
          details.open = true;
        }
      });
    }
    revealedTreeSelection = treeSelection;
    root.querySelectorAll('[data-open]').forEach((a) => {
      if (a.dataset.open === state.currentId) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }

  function renderResults(state) {
    const matches = visibleRecords(records, state);
    $('[data-results-title]').textContent = `${matches.length} ${labels.results} / ${state.query}`;
    const resultsKey = JSON.stringify(
      matches.map((r) => [r.recordId, r.title, sourceUrl(r), opensExternally(r)])
    );
    if (searchResultsKey !== resultsKey) {
      searchResultsKey = resultsKey;

      $('[data-results]').replaceChildren(
        ...matches.map((record) => resultItem(record, base, labels))
      );
    }
    $('[data-no-results]').hidden = Boolean(matches.length);
  }

  return { render, renderFooter };
}

function describeRecord(record, { base, locale, labels }) {
  document.title = record && location.pathname !== base ? `${record.title} | DL Data` : 'DL Data';
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      'content',
      record?.translations?.[locale]?.summary ||
        record?.summary ||
        record?.title ||
        labels.description
    );
}

function resultItem(r, base, labels) {
  const a = document.createElement('a');
  a.href = r.siteUrl || (opensExternally(r) ? sourceUrl(r) : `${base}${r.recordId}/`);
  if (opensExternally(r)) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', `${r.title} · ${labels.openExternal}`);
  }
  a.dataset.open = r.recordId;
  a.textContent = r.title + (opensExternally(r) ? ' ↗' : '');
  const li = document.createElement('li');
  li.append(a);
  return li;
}

export function updateHead() {
  const path = location.pathname;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) {
    canonical.href = new URL(path, canonical.href).href;
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical.href);
  }
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => {
    const href = new URL(link.href);
    const index = href.pathname.indexOf('/dldata/');
    if (index >= 0) {
      href.pathname = href.pathname.slice(0, index) + path.slice(path.indexOf('/dldata/'));
      link.href = href.href;
    }
  });
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
}
