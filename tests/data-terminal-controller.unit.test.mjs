import { test } from 'node:test';
import assert from 'node:assert/strict';
import { URL } from 'node:url';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { sourceWindowTemplate } from './fixtures/data-source-window.mjs';
import { initDataTerminal } from '../packages/theme/src/scripts/data-terminal/controller.js';

for (const initialPath of ['/en/data/', '/en/data/AF-000001/']) {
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
      records,
      locale: 'en',
      base: '/en/data/',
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
    root.querySelectorAll = (s) => (s === '[data-open]' ? links : []);
    f.document.querySelector = (s) => (s === '[data-terminal]' ? root : null);
    f.document.querySelectorAll = () => [];
    f.document.getElementById = () => payload;
    f.window.history = {
      pushState(_s, _t, url) {
        globalThis.location = new URL(url);
      },
    };
    selectors.get('.dt-command').contains = () => true;
    initDataTerminal();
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
    chooseChapter();
    assert.equal(chapter.open, true);
    assert.equal(globalThis.location.searchParams.get('node'), 'concept-test-chapter');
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
    assert.match(globalThis.location.pathname, /AF-000002/);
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
    chooseView('chronology');
    assert.equal(globalThis.location.searchParams.get('view'), 'chronology');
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
    await command('files');
    await command('graph');
    assert.equal(viewers().length, 1); // Tools focus the mounted panels, not duplicate dialogs.
    f.event(f.window, 'pagehide');
    assert.equal(viewers().length, 0);
    assert.equal(firstFrame.src, 'about:blank');
    assert.equal(secondFrame.src, 'about:blank');
    initDataTerminal();
    assert.equal(viewers().length, 0);
  });
}
