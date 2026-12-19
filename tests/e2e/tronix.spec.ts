import { test, expect } from '@playwright/test';

test('TroniX simulation, faults, dashboard and examples work without WebGL', async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type === 'webgl2'
          ? null
          : Reflect.apply(get, this, [type, ...args]);
      },
    });
  });
  await page.goto('/tronix/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-mode=fallback]')).toBeVisible();
  const lab = page.locator('#lab'),
    select = lab.locator('select'),
    result = lab.locator('.tx-output [data-result]');
  const button = (name: string) =>
    page.getByRole('button', { name, exact: true });
  await expect(page.locator('#faq + #lab + #contact')).toHaveCount(1);
  await expect(lab.locator('tbody tr')).toHaveCount(11);
  await button('Fullscreen').click();
  await expect(page.locator('[data-wide=true]')).toHaveCount(1);
  await button('Test DHT11').click();
  await expect(select).toHaveValue('6');
  await expect(result).toHaveText('PASS');
  await button('RESET').click();
  await expect(select).toHaveValue('7');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-wide=false]')).toHaveCount(1);
  for (let i = 0; i < 11; i++) {
    await select.selectOption(String(i));
    await lab.getByRole('button', { name: 'Reset input' }).click();
    if (i === 2) await button('Trigger motion').click();
    if (i === 10) {
      await button('Send').click();
      await expect(lab).toContainText('ACK');
    }
    for (const slider of await lab.getByRole('slider').all())
      await slider.press('ArrowRight');
    await button('Start test').click();
    await expect(result).toHaveText('PASS');
    await lab.getByRole('checkbox').check();
    await button('Start test').click();
    await expect(result).toHaveText('FAIL');
    if (i !== 10) await lab.getByRole('checkbox').uncheck();
  }
  await button('TEST ALL').click();
  await button('ABORT').click();
  await expect(button('TEST ALL')).toBeEnabled();
  await button('TEST ALL').click();
  await expect(page.locator('#dashboard [role=status]')).toContainText(
    '10 passed · 1 failed',
    { timeout: 20000 },
  );
  const code = page.locator('#code');
  for (let i = 0; i < 6; i++) {
    await code.locator('select').selectOption(String(i));
    await button('Run').click();
    await expect(code.locator('pre .active')).toHaveCount(1);
    await button('Pause').click();
    await code.getByRole('button', { name: 'Reset' }).click();
    await expect(code.locator('pre .active')).toHaveCount(0);
  }
  await button('Copy code').click();
  await expect(code).toContainText(/Copied|Select code to copy/);
});
