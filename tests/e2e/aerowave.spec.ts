import { expect, test } from '@playwright/test';

test('AeroWave samples the same clip in both scroll directions', async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let loads = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('AeroWave-v2.glb')) loads++;
  });
  await page.goto('/aerowave/', { waitUntil: 'domcontentloaded' });
  const track = page.locator('[data-mode]');
  await expect(track).toHaveAttribute('data-mode', 'live', { timeout: 45000 });
  const stage = track.locator('[data-clip]');
  async function scrub(fraction: number, seconds: number) {
    await track.evaluate((el, f) => {
      const height = el.querySelector('canvas')!.clientHeight;
      window.scrollTo({
        top: (el.clientHeight - height) * f,
        behavior: 'instant',
      });
    }, fraction);
    await expect
      .poll(async () => Number(await stage.getAttribute('data-clip')), {
        timeout: 15000,
      })
      .toBeCloseTo(seconds, 1);
  }
  await scrub(0.325, 2.0167);
  await scrub(0.45, 4.0333);
  await scrub(0.53, 4.0333);
  for (const name of ['Rear', 'Right', 'Left', 'Front']) {
    const button = page.getByRole('button', { name, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(track).toHaveAttribute('data-direction', name);
  }
  await scrub(0.9, 2.0167);
  await scrub(0.98, 0);
  await scrub(0.9, 2.0167);
  await scrub(0.45, 4.0333);
  await scrub(0.325, 2.0167);
  await scrub(0, 0);
  expect(loads).toBe(1);
  expect(errors).toEqual([]);
});

test('reduced motion keeps AeroWave readable without WebGL', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/aerowave/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-mode]')).toHaveAttribute(
    'data-mode',
    'static',
  );
  await expect(page.locator('canvas')).toBeHidden();
  await page.getByRole('button', { name: 'Left', exact: true }).click();
  await expect(page.getByText(/Left input/)).toBeVisible();
  await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
});
