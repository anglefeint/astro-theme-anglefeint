import assert from 'node:assert/strict';

export async function checkInitialState(browser, baseURL, { route, collapsed, width }) {
  const explicit = await browser.newContext({ viewport: { width, height: 900 } });
  try {
    await explicit.addInitScript((savedCollapsed) => {
      sessionStorage.setItem(
        'anglefeint-music-v1',
        JSON.stringify({
          src: '/music/tone.wav',
          collapsed: savedCollapsed,
          shouldResume: false,
        })
      );
    }, !collapsed);
    const tab = await explicit.newPage();
    await tab.goto(`${baseURL}/${route}/`);
    await tab.waitForFunction(() => !document.querySelector('[data-action="expand"]').disabled);
    assert.equal(
      await tab.locator('[data-music-deck]').getAttribute('data-collapsed'),
      String(collapsed)
    );
    assert.equal(
      await tab.locator('[data-action="expand"]').getAttribute('aria-expanded'),
      String(!collapsed)
    );
    if (!collapsed) {
      await tab.setViewportSize({ width: width === 390 ? 1440 : 390, height: 900 });
      assert.equal(await tab.locator('[data-music-deck]').getAttribute('data-collapsed'), 'false');
      await tab.evaluate(() => {
        window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
      });
      assert.equal(await tab.locator('[data-music-deck]').getAttribute('data-collapsed'), 'false');
    }
    await tab.locator('[data-action="expand"]').click();
    assert.equal(
      await tab.locator('[data-music-deck]').getAttribute('data-collapsed'),
      String(!collapsed)
    );
  } finally {
    await explicit.close();
  }
}
