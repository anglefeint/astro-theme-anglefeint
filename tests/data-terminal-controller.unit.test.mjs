import { test } from 'node:test';
import assert from 'node:assert/strict';
import { URL } from 'node:url';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { sourceWindowTemplate } from './fixtures/data-source-window.mjs';
import { initDataTerminal } from '../packages/theme/src/scripts/data-terminal/controller.js';

import { parseRoute } from '../packages/theme/src/scripts/data-terminal/navigation/index.js';
const route = () => parseRoute(globalThis.location, '/en/dldata/');
for (const initialPath of ['/en/dldata/', '/en/dldata/AF-000001/']) {
  test(`entry at ${initialPath} shows native panels without opening sources until requested`, async (t) => {
    const f = nativeEnvironment(t),
      root = f.node('main'),
      payload = f.node('script');
    const saved = Object.getOwnPropertyDescriptor(globalThis, 'location');
    globalThis.location = new URL(initialPath, 'https://example.test');
    t.after(() => {
      if (saved) Object.defineProperty(globalThis, 'location', saved);
      else delete globalThis.location;
    });
    const records = [1, 2].map((n) => ({
      recordId: `AF-00000${n}`,
      title: `Source ${n}`,
      category: 'computing',
      published: n === 1 ? '1950' : '1955',
      sourceUrl: `https://source.test/${n}`,
      tags: [],
      related: [],
    }));
    records.push({
      recordId: 'AF-000003',
      title: 'External source',
      category: 'computing',
      sourceUrl: 'https://source.test/external',
      openMode: 'external',
      tags: [],
      related: [],
    });
    const externalTabs = [];
    f.window.open = (...args) => {
      externalTabs.push(args);
      return null;
    };
    payload.textContent = JSON.stringify({
      records: [
        ...records,
        { ...records[0], recordId: 'AF-999999', category: 'other', title: 'Other directory work' },
      ],
      locale: 'en',
      base: '/en/dldata/',
      initialId: records[0].recordId,
      knowledge: {
        entities: [{ id: 'concept-test-chapter', kind: 'concept', label: 'Chapter' }],
        relations: [
          {
            id: 'chapter-work',
            from: 'AF-000002',
            to: 'concept-test-chapter',
            type: 'belongs_to',
            basis: 'curation',
            evidence: ['https://source.test/2'],
          },
        ],
      },
      openOnLoad: true, // A legacy cached payload must not auto-open either.
    });
    const selectors = new Map(
      [
        ['[data-source-tabs]', 'div'],
        ['[data-docked-files]', 'div'],
        ['[data-docked-graph]', 'div'],
        ['[data-announcement]', 'p'],
        ['[data-tree]', 'div'],
        ['[data-results-section]', 'section'],
        ['[data-results-title]', 'h2'],
        ['[data-results]', 'ul'],
        ['[data-no-results]', 'p'],
        ['.dt-command', 'section'],
        ['[data-command-surface]', 'div'],
        ['[data-command-input]', 'textarea'],
        ['[data-command-output]', 'pre'],
        ['[data-console-toggle]', 'button'],
      ].map(([selector, tag]) => [selector, f.node(tag)])
    );
    selectors.set('[data-source-window-template]', sourceWindowTemplate(f));
    f.document.createElementNS = (_, tag) => f.node(tag);
    root.querySelector = (selector) => selectors.get(selector) || null;
    const links = records.map((r) => {
      const a = f.node('a');
      a.dataset.open = r.recordId;
      a.closest = (s) => (s === '[data-open]' ? a : null);
      return a;
    });
    const menuFolders = records.map((record, index) => {
      const folder = f.node('details');
      folder.dataset.menuFolder = `nested-${index}`;
      folder.dataset.menuRecords = JSON.stringify([record.recordId]);
      folder.open = false;
      return folder;
    });
    root.querySelectorAll = (s) =>
      s === '[data-open]' ? links : s === '[data-menu-folder]' ? menuFolders : [];
    const search = { dataset: { labels: '{}' } };
    f.document.querySelector = (s) =>
      s === '[data-search]' ? search : s === '[data-terminal]' ? root : null;
    const searchIndex = async (query) => {
      const ids =
        { Other: ['AF-999999'], Source: ['AF-000001', 'AF-000002', 'AF-000003'] }[query] || [];
      return ids.map((id) => ({ data: async () => ({ url: '/en/dldata/' + id + '/' }) }));
    };
    f.document.querySelectorAll = () => [];
    f.document.getElementById = () => payload;
    const entries = [];
    f.window.history = {
      pushState(_s, _t, url) {
        entries.push(url.href);
        this.state = _s;
        globalThis.location = new URL(url);
      },
    };
    selectors.get('.dt-command').contains = () => true;
    initDataTerminal({ searchIndex });
    f.cleanup.push(() => f.event(f.window, 'pagehide'));
    const tick = async () => {
      for (let i = 0; i < 20; i++) await Promise.resolve();
    };
    const viewers = () =>
      root.children.filter((n) => n.tagName === 'DIALOG' && !('externalConfirm' in n.dataset));
    const output = selectors.get('[data-command-output]');
    assert.equal(viewers().length, 0);
    assert.match(selectors.get('[data-docked-files]').textContent, /Source 1/);
    assert.match(selectors.get('[data-docked-graph]').textContent, /Source 1/);
    assert.equal(externalTabs.length, 0);
    assert.equal(menuFolders[0].open, true);
    assert.equal(menuFolders[1].open, false);
    menuFolders[0].open = false;
    const topicFolder = f.node('details'),
      topicSummary = f.node('summary');
    topicFolder.dataset.category = 'computing';
    topicFolder.open = false;
    topicSummary.parentElement = topicFolder;
    topicSummary.closest = (selector) => (selector === 'summary' ? topicSummary : null);
    const beforeTopicClick = globalThis.location.href;
    const indexBeforeTopicClick = selectors.get('[data-docked-files]').children[0];
    const atlasBeforeTopicClick = selectors.get('[data-docked-graph]').children[0];
    for (const expectedOpen of [true, false]) {
      const event = new globalThis.Event('click', { cancelable: true });
      Object.defineProperty(event, 'target', { value: topicSummary });
      selectors.get('[data-tree]').dispatchEvent(event);
      await tick();
      assert.equal(topicFolder.open, expectedOpen);
      assert.equal(menuFolders[0].open, false);
      assert.equal(globalThis.location.href, beforeTopicClick);
      assert.equal(selectors.get('[data-docked-files]').children[0], indexBeforeTopicClick);
      assert.equal(selectors.get('[data-docked-graph]').children[0], atlasBeforeTopicClick);
    }
    const chapter = f.node('details'),
      chapterSummary = f.node('summary');
    chapter.dataset.topicSection = 'concept-test-chapter';
    chapterSummary.parentElement = chapter;
    chapterSummary.closest = (selector) => (selector === 'summary' ? chapterSummary : null);
    const chooseChapter = () => {
      const event = new globalThis.Event('click', { cancelable: true });
      Object.defineProperty(event, 'target', { value: chapterSummary });
      selectors.get('[data-tree]').dispatchEvent(event);
    };
    chapter.closest = (selector) => (selector === '[data-category]' ? topicFolder : null);
    // Simulate browser Back to a different directory, then choose the chapter.
    globalThis.location = new URL('/en/dldata/#files/other', 'https://example.test');
    f.event(f.window, 'popstate');
    await tick();
    chooseChapter();
    assert.equal(route().category, 'computing');
    assert.equal(chapter.open, true);
    assert.equal(route().nodeId, 'concept-test-chapter');
    assert.doesNotMatch(selectors.get('[data-docked-files]').textContent, /Source 1/);
    assert.match(selectors.get('[data-docked-files]').textContent, /Source 2/);
    assert.match(selectors.get('[data-docked-graph]').textContent, /Source 1/);
    chooseChapter();
    assert.equal(chapter.open, false);
    assert.match(selectors.get('[data-docked-files]').textContent, /Source 1/);
    const toggle = selectors.get('[data-console-toggle]');
    f.event(toggle, 'click');
    assert.ok(root.hasAttribute('data-console-expanded'));
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    f.event(toggle, 'click');
    assert.ok(!root.hasAttribute('data-console-expanded'));
    const filesHost = selectors.get('[data-docked-files]');
    const row = filesHost
      .querySelectorAll('button')
      .find((button) => button.dataset.fileId === 'AF-000002');
    row.closest = (selector) => (selector === '[data-explorer-action]' ? row : null);
    const select = new globalThis.Event('click');
    Object.defineProperty(select, 'target', { value: row });
    filesHost.dispatchEvent(select);
    await tick();
    assert.match(route().currentId, /AF-000002/);
    assert.ok(selectors.get('[data-docked-graph]').textContent.includes('Source 2'));
    assert.equal(viewers().length, 0); // Single-click only selects.
    const atlasHost = selectors.get('[data-docked-graph]');
    function chooseView(value) {
      const control = atlasHost
        .querySelectorAll('button')
        .find(
          (node) => node.dataset.explorerAction === 'atlas-view' && node.dataset.value === value
        );
      control.closest = (selector) => (selector === '[data-explorer-action]' ? control : null);
      const event = new globalThis.Event('click');
      Object.defineProperty(event, 'target', { value: control });
      atlasHost.dispatchEvent(event);
    }
    assert.equal(menuFolders[1].open, true);
    menuFolders[1].open = false;
    chooseView('chronology');
    assert.equal(menuFolders[1].open, false);
    assert.equal(route().atlasView, 'chronology');
    assert.ok(atlasHost.querySelector('.dt-atlas-timeline'));
    const timelineUrl = new URL(globalThis.location);
    chooseView('connections');
    globalThis.location = timelineUrl;
    f.event(f.window, 'popstate');
    await tick();
    assert.ok(atlasHost.querySelector('.dt-atlas-timeline'));
    assert.equal(viewers().length, 0);
    const nativeLink = new globalThis.Event('click', { cancelable: true });
    Object.defineProperties(nativeLink, { target: { value: links[2] }, button: { value: 0 } });
    root.dispatchEvent(nativeLink);
    assert.equal(nativeLink.defaultPrevented, true);
    assert.equal(viewers().length, 0);
    assert.equal(externalTabs.length, 0); // External URLs wait for confirmation.
    const confirmation = root.children.find((node) => 'externalConfirm' in node.dataset);
    assert.equal(confirmation.open, undefined); // Single-click selects even external sidebar files.
    const sidebarDouble = new globalThis.Event('dblclick', { cancelable: true });
    Object.defineProperties(sidebarDouble, { target: { value: links[2] }, button: { value: 0 } });
    root.dispatchEvent(sidebarDouble);
    await tick();
    assert.ok(confirmation.textContent.includes(records[2].sourceUrl));
    confirmation.querySelectorAll('button')[0].dispatchEvent(new globalThis.Event('click'));
    assert.equal(externalTabs.length, 0); // Cancelling opens nothing.
    await tick();
    const startup = output.textContent;
    assert.match(startup, /ls -l/);
    const openingRow = filesHost
      .querySelectorAll('button')
      .find((button) => button.dataset.fileId === 'AF-000002');
    openingRow.closest = (selector) =>
      ['[data-explorer-action]', '[data-file-id]'].includes(selector) ? openingRow : null;
    const click = new globalThis.Event('click', { cancelable: true });
    Object.defineProperties(click, { target: { value: openingRow }, button: { value: 0 } });
    filesHost.dispatchEvent(click);
    assert.equal(viewers().length, 0);
    const doubleClick = new globalThis.Event('dblclick');
    Object.defineProperty(doubleClick, 'target', { value: openingRow });
    filesHost.dispatchEvent(doubleClick);
    await tick();
    const firstWindow = viewers()[0],
      firstFrame = firstWindow.querySelector('[data-source-frame]');
    assert.equal(firstFrame.src, records[1].sourceUrl);
    assert.equal(output.textContent, startup);
    f.event(selectors.get('.dt-command'), 'click');
    const input = selectors.get('[data-command-input]');
    input.value = 'rand';
    f.event(input, 'input');
    f.event(f.document, 'keydown', { key: 'Tab' });
    assert.equal(input.value, 'random');
    input.value = 'open AF-';
    f.event(input, 'input');
    f.event(f.document, 'keydown', { key: 'Tab' });
    assert.match(output.textContent, /open AF-000001/);
    assert.match(output.textContent, /open AF-000003/);
    assert.equal(externalTabs.length, 0); // Tab lists candidates, never opens a URL.

    const command = async (text) => {
      input.value = text;
      f.event(input, 'input');
      f.event(f.document, 'keydown', { key: 'Enter' });
      await tick();
    };
    await command('open AF-000001');
    assert.equal(viewers().length, 2);
    assert.ok(viewers().every((v) => v.open && !v.hidden));
    assert.equal(firstFrame.src, records[1].sourceUrl);
    const secondWindow = viewers()[1],
      secondFrame = secondWindow.querySelector('[data-source-frame]');
    assert.equal(secondFrame.src, records[0].sourceUrl);
    await command('open AF-000003');
    assert.equal(externalTabs.length, 0);
    confirmation.querySelectorAll('button')[1].dispatchEvent(new globalThis.Event('click'));
    assert.deepEqual(externalTabs, [[records[2].sourceUrl, '_blank', 'noopener,noreferrer']]);
    assert.equal(viewers().length, 2);
    await command('vi AF-000001');
    assert.ok(root.hasAttribute('data-terminal-reading'));
    assert.ok(viewers().every((v) => v.hidden));
    assert.equal(firstFrame.src, records[1].sourceUrl);
    f.event(f.document, 'keydown', { key: 'Escape' });
    const bar = selectors.get('[data-source-tabs]'),
      button = bar.children[0].children[0];
    button.closest = (s) => (s === '[data-source-tab]' ? button : null);
    const activate = new globalThis.Event('click');
    Object.defineProperty(activate, 'target', { value: button });
    bar.dispatchEvent(activate);
    await tick();
    assert.ok(!firstWindow.hidden);
    assert.equal(firstFrame.src, records[1].sourceUrl);
    // Clicking an inactive window's close control must not enqueue a reopen.
    f.event(secondWindow, 'pointerdown');
    f.event(firstWindow, 'pointerdown');
    const closing = f.node('button');
    closing.dataset.sourceAction = 'close';
    closing.closest = (selector) =>
      selector === '[data-source-action]'
        ? closing
        : selector === '[data-source-window]'
          ? firstWindow
          : null;
    const closeClick = new globalThis.Event('click');
    Object.defineProperties(closeClick, { target: { value: closing }, button: { value: 0 } });
    root.dispatchEvent(closeClick);
    await tick();
    assert.equal(viewers().length, 1);
    assert.equal(firstFrame.src, 'about:blank');
    assert.equal(secondFrame.src, records[0].sourceUrl);
    const sidebarClick = new globalThis.Event('click', { cancelable: true });
    Object.defineProperties(sidebarClick, { target: { value: links[1] }, button: { value: 0 } });
    root.dispatchEvent(sidebarClick);
    await tick();
    assert.equal(viewers().length, 1); // Selecting a closed sidebar file does not reopen it.
    const sidebarOpen = new globalThis.Event('dblclick', { cancelable: true });
    Object.defineProperties(sidebarOpen, { target: { value: links[1] }, button: { value: 0 } });
    root.dispatchEvent(sidebarOpen);
    await tick();
    assert.equal(viewers().length, 2);
    const reopened = viewers().find((v) => v.dataset.sourceWindow === 'AF-000002');
    const closeReopened = f.node('button');
    closeReopened.dataset.sourceAction = 'close';
    closeReopened.closest = (selector) =>
      selector === '[data-source-action]'
        ? closeReopened
        : selector === '[data-source-window]'
          ? reopened
          : null;
    const closeAgain = new globalThis.Event('click');
    Object.defineProperties(closeAgain, { target: { value: closeReopened }, button: { value: 0 } });
    root.dispatchEvent(closeAgain);
    await tick();
    await command('files');
    await command('graph');
    assert.equal(viewers().length, 1); // Tools focus the mounted panels, not duplicate dialogs.
    const priorRecord = route().currentId;
    const priorView = route().atlasView;
    await command('search Other');
    assert.match(globalThis.location.hash, /^#search\?q=Other&record=AF-999999$/);
    assert.equal(globalThis.location.search, '');
    await command('search Missing');
    const reset = f.node('button');
    reset.closest = (selector) => (selector === '[data-reset]' ? reset : null);
    const leave = new globalThis.Event('click');
    Object.defineProperties(leave, { target: { value: reset }, button: { value: 0 } });
    root.dispatchEvent(leave);
    await tick();
    assert.equal(!!route().query, false);
    assert.equal(route().currentId, priorRecord);
    assert.equal(route().atlasView, priorView);
    assert.equal(selectors.get('[data-tree]').hidden, false);
    await command('search Source');
    const resultList = selectors.get('[data-results]');
    const stableResult = resultList.children[0];
    const resultLink = stableResult.children[0];
    resultLink.closest = (selector) => (selector === '[data-open]' ? resultLink : null);
    const selectResult = new globalThis.Event('click', { cancelable: true });
    Object.defineProperties(selectResult, { target: { value: resultLink }, button: { value: 0 } });
    root.dispatchEvent(selectResult);
    await tick();
    assert.equal(resultList.children[0], stableResult); // Selection must not destroy the pending double-click target.
    const keyboardOpen = new globalThis.Event('keydown', { cancelable: true });
    Object.defineProperties(keyboardOpen, {
      target: { value: resultLink },
      key: { value: 'Enter' },
    });
    root.dispatchEvent(keyboardOpen);
    await tick();
    assert.equal(keyboardOpen.defaultPrevented, true);
    assert.equal(viewers().length, 1);
    f.event(f.window, 'pagehide');
    assert.equal(viewers().length, 0);
    assert.equal(firstFrame.src, 'about:blank');
    assert.equal(secondFrame.src, 'about:blank');
    initDataTerminal({ searchIndex });
    assert.equal(viewers().length, 0);
    assert.equal(root.dataset.pane, undefined);

    globalThis.matchMedia = (query) => ({ matches: query === '(max-width: 720px)' });
    const functionBar = f.node('footer');
    selectors.set('[data-function-keys]', functionBar);
    for (const [path, expected] of [
      ['/en/dldata/#directory/computing?record=AF-000002', 'directory'],
      ['/en/dldata/#atlas/computing?record=AF-000002', 'graph'],
      ['/en/dldata/#terminal/computing', 'terminal'],
      [initialPath, initialPath === '/en/dldata/' ? 'directory' : 'files'],
      ['/en/dldata/?dir=computing', 'directory'],
      ['/en/dldata/#search?q=Source', 'files'],
      ['/en/dldata/#files/computing?record=AF-000002', 'files'],
    ]) {
      f.event(f.window, 'pagehide');
      globalThis.location = new URL(path, 'https://example.test');
      initDataTerminal({ searchIndex });
      assert.equal(root.dataset.pane, expected, path);
    }
    function tap(pane) {
      const button = f.node('button');
      button.dataset.pane = pane;
      button.closest = (selector) => (selector === 'button[data-pane]' ? button : null);
      const event = new globalThis.Event('click');
      Object.defineProperty(event, 'target', { value: button });
      functionBar.dispatchEvent(event);
    }
    const count = entries.length;
    tap('graph');
    tap('directory');
    tap('directory');
    assert.equal(entries.length, count + 2);
    assert.equal(globalThis.location.hash, '#directory/computing?record=AF-000002');
    f.event(f.window, 'pagehide');
    initDataTerminal({ searchIndex });
    assert.equal(root.dataset.pane, 'directory');
    globalThis.location = new URL(entries.at(-2));
    f.event(f.window, 'popstate');
    f.event(f.window, 'hashchange');
    await tick();
    assert.equal(root.dataset.pane, 'graph');
    globalThis.location = new URL(entries.at(-1));
    f.event(f.window, 'hashchange');
    await tick();
    assert.equal(root.dataset.pane, 'directory');
    assert.equal(entries.length, count + 2);
  });
}
