/* global window, MessageEvent, parent */
import { expect } from '@playwright/test';
import { URL } from 'node:url';
// Minimal provider contract stub; production loads the unmodified remote client.js.
const clientStub = `const s=document.currentScript,d=s.dataset,f=document.createElement('iframe');
f.className='giscus-frame giscus-frame--loading';f.title='Comments';
f.src='https://giscus.app/'+d.lang+'/widget?'+new URLSearchParams({term:d.term,strict:d.strict,emitMetadata:d.emitMetadata});
f.addEventListener('load',()=>f.classList.remove('giscus-frame--loading'));
document.querySelector('.giscus').append(f);`;
function initialReport(initial) {
  if (initial === 'ready') {
    return 'report();';
  }
  if (!initial) {
    return '';
  }
  return `parent.postMessage({giscus:{error:${JSON.stringify(initial)}}},'*');`;
}
export function providerHTML(initial = 'ready', holdUpdates = false) {
  return `<!doctype html><body><p>Giscus fixture</p><script>
let term=new URLSearchParams(location.search).get('term');document.body.dataset.term=term;
const report=()=>parent.postMessage({giscus:{discussion:{title:term}}},'*');
addEventListener('load',()=>{${initialReport(initial)}});
addEventListener('message',e=>{const c=e.data?.giscus?.setConfig;if(!c)return;
term=c.term;document.body.dataset.term=term;${holdUpdates ? '' : 'report();'}});
</script>`;
}
export async function stub(page, provider = () => providerHTML()) {
  const counts = { clients: 0, frames: 0 };
  await page.route('https://giscus.app/**', async (route) => {
    if (new URL(route.request().url()).pathname === '/client.js') {
      counts.clients++;
      await route.fulfill({
        contentType: 'application/javascript',
        headers: { 'access-control-allow-origin': '*' },
        body: clientStub,
      });
    } else {
      counts.frames++;
      await route.fulfill({ contentType: 'text/html', body: provider(counts.frames) });
    }
  });
  return counts;
}

export async function checkRetry(page, origin) {
  await page.clock.install();
  const counts = await stub(page, (n) => providerHTML(n === 1 ? null : 'ready'));
  await page.goto(`${origin}/zh/fragments/`);
  await page.locator('[data-fragment-comments]').first().click();
  const dialog = page.locator('[data-fragment-dialog]'),
    frame = page.locator('iframe.giscus-frame');
  await expect(frame).not.toHaveClass(/--loading/);
  await frame.evaluate((el) => {
    el.dataset.retained = 'yes';
  });
  await expect(dialog).toHaveAttribute('data-comment-state', 'loading');
  await expect(dialog.locator('[data-fragment-status]')).toContainText('正在加载');
  await page.evaluate(() =>
    window.dispatchEvent(
      new MessageEvent('message', {
        origin: 'https://giscus.app',
        source: window,
        data: { giscus: { discussion: { title: 'fragment/Third003' } } },
      })
    )
  );
  await expect(dialog).toHaveAttribute('data-comment-state', 'loading');
  await page.clock.fastForward(15001);
  await expect(dialog).toHaveAttribute('data-comment-state', 'failed');
  await expect(dialog.locator('[data-fragment-status]')).toContainText('网络');
  await expect(dialog.locator('[data-fragment-status]')).toHaveCSS('clip-path', 'none');
  await dialog.locator('[data-fragment-retry]').click();
  await expect(dialog).toHaveAttribute('data-comment-state', 'ready');
  await expect(frame).toHaveAttribute('data-retained', 'yes');
  expect(counts).toEqual({ clients: 1, frames: 2 });
}

export async function checkReducedMotion(page, origin) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await stub(page, () => providerHTML(null));
  await page.goto(`${origin}/en/fragments/`);
  await page.locator('[data-fragment-comments]').first().click();
  const dialog = page.locator('[data-fragment-dialog]');
  await expect(dialog).toHaveAttribute('data-comment-state', 'loading');
  await expect(dialog.locator('.fragment-connection')).toHaveAttribute('aria-hidden', 'true');
  await expect(dialog.locator('.protoss-loading')).toBeVisible();
  await expect(dialog.locator('.warp-flow')).toHaveCount(2);
  for (const part of await dialog.locator('.warp-flow').all()) {
    await expect(part).toHaveCSS('animation-name', 'none');
  }
  await expect(dialog.locator('[data-fragment-status]')).toContainText('Loading');
  await expect(dialog.locator('[data-fragment-status]')).toHaveCSS('clip-path', 'inset(50%)');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
}

export async function checkLateReady(page, origin) {
  await page.clock.install();
  const counts = await stub(page, () => providerHTML(null));
  await page.goto(`${origin}/en/fragments/`);
  const button = page.locator('[data-fragment-comments]').first(),
    dialog = page.locator('[data-fragment-dialog]');
  await button.click();
  await expect(page.locator('iframe.giscus-frame')).not.toHaveClass(/--loading/);
  await page.keyboard.press('Escape');
  await page.clock.fastForward(20000);
  await expect(dialog).not.toHaveAttribute('data-comment-state');
  await expect(dialog.locator('[data-fragment-status]')).toBeEmpty();
  await page
    .frameLocator('iframe.giscus-frame')
    .locator('body')
    .evaluate(() =>
      parent.postMessage({ giscus: { discussion: { title: 'fragment/Third003' } } }, '*')
    );
  await button.click();
  await expect(dialog).toHaveAttribute('data-comment-state', 'ready');
  expect(counts).toEqual({ clients: 1, frames: 1 });
}

export async function checkStaleReply(page, origin) {
  const counts = await stub(page, () => providerHTML(null, true));
  await page.goto(`${origin}/en/fragments/`);
  const buttons = page.locator('[data-fragment-comments]'),
    dialog = page.locator('[data-fragment-dialog]');
  const remote = page.frameLocator('iframe.giscus-frame').locator('body');
  await buttons.first().click();
  await expect(page.locator('iframe.giscus-frame')).not.toHaveClass(/--loading/);
  await page.keyboard.press('Escape');
  await buttons.nth(1).click();
  await remote.evaluate(() =>
    parent.postMessage({ giscus: { discussion: { title: 'fragment/Third003' } } }, '*')
  );
  await expect(remote).toHaveAttribute('data-term', 'fragment/Second02');
  await remote.evaluate(() =>
    parent.postMessage({ giscus: { discussion: { title: 'fragment/Third003' } } }, '*')
  );
  await expect(dialog).toHaveAttribute('data-comment-state', 'loading');
  await expect(dialog.locator('[data-fragment-summary]')).toContainText('Second02 body');
  await remote.evaluate(() =>
    parent.postMessage({ giscus: { discussion: { title: 'fragment/Second02' } } }, '*')
  );
  await expect(dialog).toHaveAttribute('data-comment-state', 'ready');
  expect(counts).toEqual({ clients: 1, frames: 1 });
}

export async function checkClientFailure(page, origin) {
  let clients = 0;
  await page.route('https://giscus.app/**', async (route) => {
    if (new URL(route.request().url()).pathname === '/client.js') {
      if (++clients === 1) {
        await route.abort();
      } else {
        await route.fulfill({
          contentType: 'application/javascript',
          headers: { 'access-control-allow-origin': '*' },
          body: clientStub,
        });
      }
    } else {
      await route.fulfill({ contentType: 'text/html', body: providerHTML() });
    }
  });
  await page.goto(`${origin}/en/fragments/`);
  await page.locator('[data-fragment-comments]').first().click();
  const dialog = page.locator('[data-fragment-dialog]');
  await expect(dialog).toHaveAttribute('data-comment-state', 'failed');
  await dialog.locator('[data-fragment-retry]').click();
  await expect(dialog).toHaveAttribute('data-comment-state', 'ready');
  await expect(page.locator('iframe.giscus-frame')).toHaveCount(1);
  expect(clients).toBe(2);
}
