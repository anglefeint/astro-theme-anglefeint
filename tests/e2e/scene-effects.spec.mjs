import { test, expect } from '@playwright/test';

test.use({ screenshot: 'off' });

for (const width of [1280, 390]) {
  test(`homepage rabbit keeps its position, dimensions and trigger behavior (${width})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/en/');
    const row = page.locator('.home-post-record[data-decode]').first();
    const rabbit = row.locator('[data-white-rabbit]');
    await expect(rabbit).toHaveCSS('position', 'absolute');
    await expect(rabbit).toHaveCSS('width', width > 720 ? '22px' : '13px');
    await expect(rabbit).toHaveCSS('height', width > 720 ? '28px' : '19px');
    await row.locator('a').first().focus();
    await expect(rabbit).toHaveAttribute('data-decoding', 'true');
    await expect(row.locator('.home-white-rabbit')).toHaveCSS('opacity', '1');
    await expect(rabbit).not.toHaveAttribute('data-decoding', { timeout: 2000 });
    await expect(rabbit.locator('svg')).toHaveCSS('opacity', '1');
    const archive = page.locator('.home-archive-command');
    await archive.focus();
    await expect(archive.locator('[data-white-rabbit]')).toHaveCSS('left', '0px');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(archive.locator('[data-white-rabbit] canvas')).toBeHidden();
    await expect(archive.locator('[data-white-rabbit] svg')).toHaveCSS('opacity', '1');
  });
}

test('About mounts the viewport searchlights on demand and releases them on toggle', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en/about/');
  const toggle = page.locator('[data-about-spotlight-toggle]');
  const light = page.locator('[data-cyber-spotlight]');
  await expect(light).toHaveCount(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(light).toHaveCount(1);
  await expect(light).toHaveCSS('position', 'fixed');
  await expect(light).toHaveCSS('z-index', '5');
  await expect(light).toHaveCSS('opacity', '1');
  await expect(light.locator('.cyber-spotlight-tl')).toHaveCSS('animation-duration', '12s');
  await expect(light.locator('.cyber-spotlight-tr')).toHaveCSS('animation-duration', '24s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(light.locator('.cyber-spotlight-tl')).toHaveCSS('animation-name', 'none');
  await expect(light.locator('.cyber-spotlight-tr')).toHaveCSS('animation-name', 'none');
  await toggle.click();
  await expect(light).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
});

for (const width of [1280, 390]) {
  for (const route of ['blog', 'tags']) {
    test(`${route} retains viewport rain sprites and mobile thinning (${width})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/en/${route}/`);
      await expect(page.locator('[data-cyber-spotlight]')).toHaveCount(0);
      const rain = page.locator('[data-cyber-rain]');
      await expect(rain.locator('.cyber-rain-drop')).toHaveCount(48);
      await expect(page.locator('[data-cyber-dust]')).toHaveCount(0);
      await expect(rain).toHaveCSS('position', 'fixed');
      await expect(rain).toHaveCSS('z-index', '6');
      await expect(rain).toHaveCSS('opacity', route === 'tags' ? '0.7' : '1');
      await expect(rain.locator('.cyber-rain-drop:visible')).toHaveCount(width <= 720 ? 24 : 48);
      const row = route === 'tags' ? '-40px' : '0px';
      for (const [type, x] of [
        ['normal', 0],
        ['thin', -8],
        ['fog', -16],
        ['skew', 0],
      ]) {
        const drop = rain.locator('.cyber-rain-drop--' + type).first();
        await expect(drop).toHaveCSS('background-image', /^url\(/);
        await expect(drop).toHaveCSS('background-position', `${x}px ${row}`);
        await expect(drop).toHaveCSS('clip-path', 'none');
        await expect(drop).toHaveCSS('filter', 'none');
      }
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(rain).toBeHidden();
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(rain).toBeVisible();
      await expect(rain.locator('.cyber-rain-drop')).toHaveCount(48);
    });
  }
}
