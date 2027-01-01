import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium, expect } from '@playwright/test';

export async function checkTemplatePages(base, customized, { evidence, results }) {
  const browser = await chromium.launch();
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  await context.tracing.start({ screenshots: true, snapshots: true });
  let success = false;
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base + '/en/');
    await expect(page.locator('footer .footer-credits')).toHaveCount(customized ? 0 : 1);
    if (customized) {
      await checkCustomized(page, base);
    } else {
      await checkDefault(page, base);
    }
    assert.deepEqual(errors, []);
    await page.screenshot({
      path: path.join(evidence, customized ? 'customized.png' : 'default.png'),
    });
    await checkDecoder(page, base, customized);
    assert.deepEqual(errors, []);
    await page.screenshot({
      path: path.join(evidence, customized ? 'decoder-customized.png' : 'decoder-default.png'),
    });
    results.push({ check: 'installed Decoder text/call/address examples', status: 'passed' });
    success = true;
    results.push({
      check: customized ? 'customized browser' : 'default browser',
      status: 'passed',
    });
  } finally {
    await context.tracing.stop(success ? {} : { path: path.join(evidence, 'failure-trace.zip') });
    await browser.close();
  }
}

async function checkCustomized(page, base) {
  await expect(page.locator('main h1')).toHaveText('Acceptance home heading');
  await expect(page.locator('.home-signal-message')).toHaveText('Acceptance shared signal');
  await expect(page).toHaveTitle('Acceptance site');
  await expect(page.locator('body')).toContainText('Acceptance hero');
  await expect(page.locator('#lang-select option')).toHaveCount(2);
  await expect(page.locator('#lang-select option[value="/zh-hant/"]')).toHaveText('測試中文');
  await expect(page.locator('[data-search-open]')).toHaveCount(0);
  await expect(page.locator('a.home-post-title')).toHaveCount(1);
  const requests = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/music/tone.wav')) {
      requests.push(request.url());
    }
  });
  await page.goto(base + '/en/blog/default-locales/');
  await expect(page.locator('.ai-article-toc')).toHaveCount(0);
  const deck = page.locator('[data-music-deck]');
  await expect(deck).toBeVisible();
  await expect(deck.locator('[data-action="play"]')).toBeEnabled();
  assert.equal(requests.length, 0, 'music must not preload');
  await deck.locator('[data-action="play"]').click();
  await expect(deck).toHaveAttribute('data-status', 'playing');
  assert(requests.length > 0);
  await deck.locator('[data-action="play"]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(deck.locator('[data-action="expand"]')).toHaveAttribute('aria-expanded', 'false');
  await deck.locator('[data-action="expand"]').click();
  await expect(deck.locator('[data-action="expand"]')).toHaveAttribute('aria-expanded', 'true');
}

async function checkDefault(page, base) {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + '/zh-hant/blog/');
    await expect(page.locator('[data-music-deck]')).toHaveCount(0);
    await page.locator('[data-search-open]').click();
    await page.getByRole('searchbox').fill('mastodon');
    await expect(page.locator('.search-results a').first()).toBeVisible();
    const links = await page
      .locator('.search-results a')
      .evaluateAll((items) => items.map((item) => item.pathname));
    assert(links.every((link) => link.startsWith('/zh-hant/')));
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await page.goto(base + '/zh-hant/blog/starter-guide-1-configure-your-site/');
    await expect(page.locator('.ai-article-toc')).toBeVisible();
    await expect(page.locator('.code-copy').first()).toBeVisible();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + '/en/about/');
  const aboutPanel = page.locator('#about-reading-window');
  await page.locator('[data-about-action="close"]').click();
  await expect(aboutPanel).toBeHidden();
  await expect(page.locator('[data-about-restore]')).toBeHidden();
  await page.locator('[data-about-open]').click();
  await expect(aboutPanel).toBeVisible();
  await page.locator('[data-about-action="minimize"]').click();
  await page.locator('[data-about-restore]').click();
  await expect(aboutPanel).toBeVisible();
  await page.locator('[data-about-action="maximize"]').click();
  await expect
    .poll(() => page.evaluate(() => globalThis.document.fullscreenElement?.id))
    .toBe('about-reading-window');
  await page.keyboard.press('Escape');
  await expect
    .poll(() => page.evaluate(() => Boolean(globalThis.document.fullscreenElement)))
    .toBeFalsy();
}

async function checkDecoder(page, base, customized) {
  await page.goto(base + '/en/decoder/');
  await expect(page.locator('[data-decoder-page]')).toBeVisible();
  const decoderInput = page.locator('[name="decoder-input"]');
  const decoderOutput = page.locator('.hacker-decoder-output');
  async function decode() {
    await page.locator('.hacker-decoder-submit').click();
    await expect(decoderOutput).toHaveAttribute('data-decoder-state', 'done');
    await expect(page.locator('.hacker-decoder-status')).toHaveAttribute('data-state', 'done');
  }
  await decoderInput.fill('SGVsbG8=');
  await decode();
  await expect(decoderOutput).toHaveText('Hello');
  await page.locator('[data-decoder-task="call"]').click();
  await page.locator('[name="decoder-decimals"]').fill('6');
  await page.locator('[data-decoder-example]').click();
  await decode();
  assert.equal(JSON.parse(await decoderOutput.textContent()).amount, '1');
  await page.locator('[data-decoder-task="address"]').click();
  for (const chain of ['evm', 'tron', 'btc']) {
    await page.locator('[name="decoder-chain"]').selectOption(chain);
    await page.locator('[data-decoder-example]').click();
    await decode();
    assert(JSON.parse(await decoderOutput.textContent()).address);
  }
  await expect(page.locator('footer a[href="/en/decoder/"]')).toHaveCount(1);
  if (customized) {
    await expect(page.locator('[data-music-deck]')).toHaveAttribute('data-collapsed', 'true');
  }
}

export async function checkFragmentNavigation(base) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`${base}/en/fragments/#User0001`);
    await expect(page).toHaveURL(`${base}/en/fragments/2/#User0001`);
    await expect(page.locator('[data-fragment-id="User0001"]')).toBeFocused();
    await expect(page.locator('[data-fragment-link]')).toHaveAttribute(
      'href',
      '/en/fragments/User0001/'
    );
    const pagination = page.locator('[data-pagination-component="starcraft"]');
    await expect(pagination.locator('[aria-current="page"]')).toHaveText('2');
    await pagination.getByRole('link', { name: '1', exact: true }).click();
    await expect(page).toHaveURL(`${base}/en/fragments/`);
  } finally {
    await browser.close();
  }
}
