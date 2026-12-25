import { test, expect, type Page } from '@playwright/test';

// Checks for the website itself. The café order form has its own suite in cafe.spec.ts.

const intro = (page: Page) => page.locator('.intro');

test.beforeEach(async ({ page }) => {
  // Keep the suite independent of Google Fonts.
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ contentType: 'text/css', body: '' }));
});

test('intro shows the motto on every load, then gets out of the way', async ({ page }) => {
  for (const url of ['/', '/', '/#top']) {
    await page.goto('about:blank');
    await page.goto(url);
    await expect(intro(page)).toBeVisible();
    await expect(intro(page)).toContainText('Make it work. Make it right. Make it fast.');
    await expect(intro(page)).toBeHidden({ timeout: 4500 });
  }
  await page.reload();
  await expect(intro(page)).toBeVisible();
});

test('intro does not replay when moving between sections', async ({ page }) => {
  await page.goto('/');
  await expect(intro(page)).toBeHidden({ timeout: 4500 });
  await page.getByRole('navigation').getByRole('link', { name: 'Tools', exact: true }).click();
  await expect(page.locator('#tools')).toBeInViewport();
  await expect(intro(page)).toBeHidden();
});

test('intro can be skipped with a key press', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  await expect(intro(page)).toBeVisible();
  await page.keyboard.press('Shift');
  await expect(intro(page)).toBeHidden({ timeout: 1500 });
});

test('intro still leaves when the main script fails', async ({ page }) => {
  await page.route('/', async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace('const peso=', 'throw new Error("broken on purpose");const peso=');
    await route.fulfill({ response: res, body });
  });
  await page.goto('/');
  await expect(intro(page)).toBeHidden({ timeout: 5000 });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('reduced motion skips the intro and hides nothing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(intro(page)).toBeHidden();
  await expect(page.locator('.rv')).toHaveCount(0);
});

test('menu links reach their section and the active link follows', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Bug hunt', 'Test work', 'API', 'Experience', 'Tools', 'Contact']) {
    const link = page.getByRole('navigation').getByRole('link', { name, exact: true });
    await link.click();
    const id = (await link.getAttribute('href'))!;
    await expect(page.locator(id)).toBeInViewport();
    await expect(link).toHaveAttribute('aria-current', 'true', { timeout: 5000 });
  }
  await expect(page.getByRole('navigation')).toBeInViewport();
});

test('phone menu opens, closes with Escape and closes after a choice', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  const links = page.locator('#links');
  await menu.click();
  await expect(links).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(links).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await links.getByRole('link', { name: 'Tools' }).click();
  await expect(links).toBeHidden();
  await expect(page.locator('#tools')).toBeInViewport();
});

test('theme choice is remembered', async ({ page }) => {
  await page.goto('/');
  const theme = page.getByRole('button', { name: 'Dark theme' });
  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
});

test('finding a bug gives feedback and opens its report', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Latte quantity').fill('4');
  await expect(page.locator('#score')).toHaveText('1 of 5 bugs found');
  await expect(page.locator('#toast')).toBeVisible();
  const card = page.getByRole('button', { name: /BUG-3: Delivery/ });
  await card.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: /BUG-3/ })).toBeVisible();
  await expect(dialog.getByText('QA Status: Failed')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(card).toBeFocused();
});

test('all seven reports open with a working screenshot', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Show all reports' }).click();
  const dialog = page.getByRole('dialog');
  for (let n = 1; n <= 7; n++) {
    await page.locator(`.got[data-bug="${n}"]`).click();
    const shot = dialog.getByRole('img', { name: /highlighted in red/ });
    await expect.poll(() => shot.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(300);
    await dialog.getByRole('button', { name: 'Close report' }).click();
    await expect(dialog).toBeHidden();
  }
});

for (const width of [360, 768, 1440]) {
  test(`page fits and loads cleanly at ${width}px`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(intro(page)).toBeHidden({ timeout: 4500 });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(80);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    await expect(page.locator('.rv')).toHaveCount(0, { timeout: 5000 });
    const broken = await page.locator('main img, footer img').evaluateAll((all) =>
      (all as HTMLImageElement[]).filter((i) => !i.naturalWidth).map((i) => i.src));
    expect(broken).toEqual([]);
    expect(problems).toEqual([]);
  });
}
