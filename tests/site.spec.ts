import { test, expect, type Page } from '@playwright/test';

// Checks for the website itself. The café order form has its own suite in cafe.spec.ts.
// The 3D library is blocked, so these run fast and also prove the page works without 3D.

const intro = (page: Page) => page.locator('.intro');

test.beforeEach(async ({ page }) => {
  await page.route(/three\.min\.js/, (r) => r.abort());
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ contentType: 'text/css', body: '' }));
});

test('intro shows the motto, then gets out of the way', async ({ page }) => {
  await page.goto('/');
  await expect(intro(page)).toBeVisible();
  await expect(intro(page)).toContainText('Make it work. Make it right. Make it fast.');
  await expect(intro(page)).toBeHidden({ timeout: 5000 });
});

test('intro still leaves when the scripts fail', async ({ page }) => {
  await page.route(/(cafe|world)\.js/, (r) => r.abort());
  await page.goto('/');
  await expect(intro(page)).toBeHidden({ timeout: 6000 });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('reduced motion skips the intro', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(intro(page)).toBeHidden();
});

test('without 3D, every section card is still readable', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/no3d/, { timeout: 6000 });
  for (const id of ['about', 'stop-hunt', 'stop-work', 'stop-experience', 'stop-tools', 'contact']) {
    await expect(page.locator(`#${id} h2`)).toBeVisible();
  }
});

for (const [id, heading] of [
  ['hunt', /This café has five bugs/],
  ['work', /How I would test/],
  ['experience', /Three years of testing/],
  ['tools', /What I work with/],
] as const) {
  test(`the ${id} window opens from its link`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await expect(page.locator(`#${id}`).getByRole('heading', { name: heading })).toBeVisible();
  });
}

test('theme choice is remembered', async ({ page }) => {
  await page.goto('/');
  await expect(intro(page)).toBeHidden({ timeout: 5000 });
  await page.getByRole('button', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
});

test('finding a bug unlocks its report', async ({ page }) => {
  await page.goto('/#hunt');
  await page.getByLabel('Latte quantity').fill('4');
  await expect(page.locator('#score')).toHaveText('1 of 5 bugs found');
  await page.locator('#reports [data-bug="3"]').click();
  const report = page.locator('#report');
  await expect(report.getByRole('heading', { name: /BUG-3/ })).toBeVisible();
  await expect(report.getByText('QA Status: Failed')).toBeVisible();
  await report.getByRole('button', { name: 'Close report' }).click();
  await expect(report).toBeHidden();
});

test('all seven reports have a working screenshot', async ({ page }) => {
  const check = async (n: number) => {
    await page.locator(`#reports [data-bug="${n}"], #apireps [data-bug="${n}"]`).click();
    const shot = page.locator('#report').getByRole('img', { name: /highlighted in red/ });
    await expect.poll(() => shot.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(300);
    await page.getByRole('button', { name: 'Close report' }).click();
    await expect(page.locator('#report')).toBeHidden();
  };
  await page.goto('/#hunt');
  await page.locator('#reveal').click();
  for (const n of [1, 2, 3, 4, 5]) await check(n);
  await page.goto('/#work');
  for (const n of [6, 7]) await check(n);
});

test('resume and contact links are correct', async ({ page, request }) => {
  await page.goto('/');
  const resume = await page.getByRole('link', { name: 'Resume' }).first().getAttribute('href');
  const file = await request.get(`/${resume}`);
  expect(file.ok()).toBe(true);
  expect(file.headers()['content-type']).toContain('pdf');
  await expect(page.locator('#contact a[href^="mailto:"]')).toHaveCount(1);
  await expect(page.locator('#contact a[href*="linkedin.com/in/"]')).toHaveCount(1);
  await expect(page.locator('#contact a[href*="github.com/Chewy1004"]')).toHaveCount(1);
});

for (const width of [360, 768, 1440]) {
  test(`page fits and loads cleanly at ${width}px`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.setViewportSize({ width, height: 800 });
    for (const url of ['/', '/#hunt', '/#work', '/#experience', '/#tools']) {
      await page.goto('about:blank');
      await page.goto(url);
      await expect(intro(page)).toBeHidden({ timeout: 5000 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(width);
    }
    expect(problems).toEqual([]);
  });
}
