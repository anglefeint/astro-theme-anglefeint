/* global window, document, getComputedStyle, DOMMatrixReadOnly */
import { expect } from '@playwright/test';

export async function checkRain(page, origin) {
  await page.goto(`${origin}/effects-test/`);
  await page.waitForFunction(() => window.effectFixture);
  const first = page.locator('#rain-first [data-cyber-rain]');
  const second = page.locator('#rain-second [data-cyber-rain]');
  for (const rain of [first, second]) {
    await expect(rain.locator('.cyber-rain-drop')).toHaveCount(48);
    await expect(rain).toHaveCSS('pointer-events', 'none');
    for (const type of ['normal', 'thin', 'fog', 'skew']) {
      await expect(rain.locator(`.cyber-rain-drop--${type}`)).toHaveCount(12);
    }
  }
  // Rain initialization itself needs no paired dust root.
  await expect(page.locator('#rain-first [data-cyber-dust]')).toHaveCount(0);
  await verifyDropRanges(first);
  expect(await midpoint(first.locator('.cyber-rain-drop--normal').first())).toBeCloseTo(90, 1);
  expect(await midpoint(second.locator('.cyber-rain-drop--normal').first())).toBeCloseTo(60, 1);
  await page.locator('#rain-first').evaluate((el) => {
    el.style.height = '240px';
  });
  expect(await midpoint(first.locator('.cyber-rain-drop--normal').first())).toBeCloseTo(120, 1);
  await page.evaluate(() => window.effectFixture.rain[0].pause());
  await expect(first.locator('.cyber-rain-drop--thin').first()).toHaveCSS(
    'animation-play-state',
    'paused'
  );
  await expect(second.locator('.cyber-rain-drop--thin').first()).toHaveCSS(
    'animation-play-state',
    'running'
  );
  await page.evaluate(() => window.effectFixture.rain[0].resume());
  await expect(first.locator('.cyber-rain-drop--thin').first()).toHaveCSS(
    'animation-play-state',
    'running'
  );
  expect(
    await page.evaluate(
      () =>
        window.effectFixture.mountCyberRain(
          document.querySelector('#rain-first [data-cyber-rain]')
        ) === window.effectFixture.rain[0]
    )
  ).toBe(true);
  await first.evaluate((el) => {
    el.append(document.createElement('span'));
  });
  await page.evaluate(() => window.effectFixture.rain[0].dispose());
  await expect(first.locator('.cyber-rain-drop')).toHaveCount(0);
  await expect(first.locator('span')).toHaveCount(1);
  await expect(second.locator('.cyber-rain-drop')).toHaveCount(48);
  await page.evaluate(() =>
    window.effectFixture.mountCyberRain(document.querySelector('#rain-first [data-cyber-rain]'))
  );
  await expect(first.locator('.cyber-rain-drop')).toHaveCount(48);
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(first.locator('.cyber-rain-drop:visible')).toHaveCount(24);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(first).toBeHidden();
  await expect(second).toBeHidden();
}

export async function checkDust(page, origin) {
  await page.goto(`${origin}/effects-test/`);
  await page.waitForFunction(() => window.effectFixture);
  const first = page.locator('#dust-first [data-cyber-dust]');
  const second = page.locator('#dust-second [data-cyber-dust]');
  await expect(first.locator('.cyber-dust-particle')).toHaveCount(22);
  await expect(second.locator('.cyber-dust-particle')).toHaveCount(22);
  await expect(first).toHaveCSS('position', 'absolute');
  await expect(first.locator('.cyber-dust-particle').first()).toHaveCSS(
    'animation-name',
    'cyber-dust-float'
  );
  await page.evaluate(() => window.effectFixture.dust[0].pause());
  await expect(first.locator('.cyber-dust-particle').first()).toHaveCSS(
    'animation-play-state',
    'paused'
  );
  await expect(second.locator('.cyber-dust-particle').first()).toHaveCSS(
    'animation-play-state',
    'running'
  );
  await page.evaluate(() => window.effectFixture.dust[0].dispose());
  await expect(first.locator('.cyber-dust-particle')).toHaveCount(0);
  await expect(second.locator('.cyber-dust-particle')).toHaveCount(22);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(second.locator('.cyber-dust-particle:visible')).toHaveCount(11);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(second).toBeHidden();
}

async function verifyDropRanges(first) {
  expect(
    await first.locator('.cyber-rain-drop').evaluateAll((drops) =>
      drops.every((drop) => {
        const left = parseFloat(drop.style.left),
          delay = parseFloat(drop.style.animationDelay);
        const duration = parseFloat(drop.style.animationDuration),
          opacity = Number(drop.style.opacity);
        return (
          left >= 0 &&
          left <= 100 &&
          delay >= -5 &&
          delay <= 1 &&
          duration >= 3.3 &&
          duration <= 5 &&
          opacity >= 0.12 &&
          opacity <= 0.45
        );
      })
    )
  ).toBe(true);
}
async function midpoint(drop) {
  return drop.evaluate((el) => {
    const animation = el.getAnimations()[0];
    animation.effect.updateTiming({ delay: 0, duration: 1000, iterations: 1 });
    animation.pause();
    animation.currentTime = 500;
    return new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
  });
}
