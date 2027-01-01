import { test, expect } from '@playwright/test';

test('search recovers from a failed index load and clears stale results', async ({ page }) => {
  await page.goto('/en/blog/');
  const index = '**/pagefind/anglefeint.json';
  await page.route(index, (route) => route.abort());
  await page.locator('[data-search-open]').click();
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('searchbox');
  await expect(input).toBeFocused();
  const retry = dialog.locator('[data-search-retry]');
  await expect(retry).toBeVisible();
  await input.fill('Anglefeint');
  await page.unroute(index);
  await retry.click();
  const links = dialog.locator('.search-results a');
  await expect(links.first()).toBeVisible();
  await input.fill('qxzvnonexistentresultkwjz');
  await expect(links).toHaveCount(0);
});

test('Chinese search stays in the selected language', async ({ page }) => {
  await page.goto('/zh-hant/blog/');
  const trigger = page.locator('[data-search-open]');
  await trigger.click();
  await page.getByRole('searchbox').fill('Anglefeint');
  const results = page.locator('.search-results a');
  await expect(results.first()).toBeVisible();
  const paths = await results.evaluateAll((links) => links.map((link) => link.pathname));
  expect(paths.every((url) => url.startsWith('/zh-hant/'))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
