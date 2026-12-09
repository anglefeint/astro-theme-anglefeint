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
      for (let i = 0; i < 6; i++) await Promise.resolve();
    };
    const viewers = () => root.children.filter((n) => n.tagName === 'DIALOG');
    const output = selectors.get('[data-command-output]');
    assert.equal(viewers().length, 0);
    assert.match(selectors.get('[data-docked-files]').textContent, /Source 1/);
    assert.match(selectors.get('[data-docked-graph]').textContent, /Source 1/);
    assert.equal(externalTabs.length, 0);
    const nativeLink = new globalThis.Event('click', { cancelable: true });
    Object.defineProperties(nativeLink, { target: { value: links[2] }, button: { value: 0 } });
    root.dispatchEvent(nativeLink);
    assert.equal(nativeLink.defaultPrevented, false);
    assert.equal(viewers().length, 0);
    assert.equal(externalTabs.length, 0); // Native link navigation, without a duplicate JS popup.
    await tick();
    const startup = output.textContent;
    assert.match(startup, /ls -l/);
    const click = new globalThis.Event('click', { cancelable: true });
    Object.defineProperties(click, { target: { value: links[1] }, button: { value: 0 } });
    root.dispatchEvent(click);
    await tick();
    const firstWindow = viewers()[0],
      firstFrame = firstWindow.querySelector('[data-source-frame]');
    assert.equal(firstFrame.src, records[1].sourceUrl);
    assert.equal(output.textContent, startup);
    f.event(selectors.get('.dt-command'), 'click');
    const input = selectors.get('[data-command-input]');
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
