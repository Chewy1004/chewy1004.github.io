import { test, expect, type Page } from '@playwright/test';

// test.fail() marks a known, planted defect: the test is expected to fail,
// and Playwright reports a problem if it ever starts passing.
// Each test starts from a fresh page with one Latte in the order.

const setQty = (page: Page, item: string, n: number) =>
  page.getByLabel(`${item} quantity`).fill(String(n));

async function applyCode(page: Page, code: string) {
  await page.getByLabel('Promo code').fill(code);
  await page.getByRole('button', { name: 'Apply' }).click();
}

// Checks only the summary lines that are passed in.
async function expectSummary(page: Page, lines: Record<string, string>) {
  for (const [id, text] of Object.entries(lines)) {
    await expect(page.getByTestId(id)).toHaveText(text);
  }
}

test.beforeEach(async ({ page }) => {
  // The order form opens in its own window. The 3D scene behind it is not needed here.
  await page.route(/three\.min\.js/, (route) => route.abort());
  await page.goto('/#hunt');
  await expect(page.getByLabel('Latte quantity')).toBeVisible();
});

test('TC-01 quantity stops at the upper limit', async ({ page }) => {
  const latte = page.getByLabel('Latte quantity');
  const more = page.getByRole('button', { name: 'More Latte' });
  await setQty(page, 'Latte', 9);
  await more.click();
  await expect(latte).toHaveValue('10');
  await more.click();
  await expect(latte).toHaveValue('10');
  await setQty(page, 'Latte', 11);
  await expect(latte).toHaveValue('10');
  await expectSummary(page, { subtotal: '₱1250.00' });
});

test('TC-02 quantity stops at the lower limit', async ({ page }) => {
  test.fail(true, 'BUG-1: no lower limit');
  const fewer = page.getByRole('button', { name: 'Fewer Latte' });
  await fewer.click();
  await fewer.click();
  await expect(page.getByLabel('Latte quantity')).toHaveValue('0');
  await expectSummary(page, { subtotal: '₱0.00' });
});

test('TC-03 a valid promo code takes 10% off', async ({ page }) => {
  await applyCode(page, 'PURR10');
  await expect(page.locator('#msg')).toHaveText('Promo code applied.');
  await expectSummary(page, { discount: '10%, -₱12.50', total: '₱161.50' });
});

test('TC-04 a promo code works once per order', async ({ page }) => {
  test.fail(true, 'BUG-2: discount stacks');
  await applyCode(page, 'PURR10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expectSummary(page, { discount: '10%, -₱12.50' });
});

test('TC-05 delivery is charged just below ₱500', async ({ page }) => {
  await setQty(page, 'Latte', 0);
  await setQty(page, 'Tuna toast', 3);
  await expectSummary(page, { subtotal: '₱495.00', delivery: '₱49.00', total: '₱544.00' });
});

test('TC-06 delivery is free at exactly ₱500', async ({ page }) => {
  test.fail(true, 'BUG-3: boundary uses > instead of >=');
  await page.getByLabel('Latte quantity').fill('4');
  await expect(page.getByTestId('subtotal')).toHaveText('₱500.00');
  await expect(page.getByTestId('delivery')).toHaveText('Free');
});

test('TC-07 delivery is free just above ₱500', async ({ page }) => {
  await setQty(page, 'Latte', 3);
  await setQty(page, 'Catpuccino', 1);
  await expectSummary(page, { subtotal: '₱515.00', delivery: 'Free', total: '₱515.00' });
});

test('TC-08 an empty name is rejected, then corrected', async ({ page }) => {
  const order = page.getByRole('button', { name: 'Place order' });
  await order.click();
  await expect(page.locator('#msg')).toHaveText('Please enter a name.');
  await page.getByLabel('Name for the order').fill('Mochi');
  await order.click();
  await expect(page.locator('#msg')).toContainText('Order placed for Mochi.');
});

test('TC-09 a name made of spaces is rejected', async ({ page }) => {
  test.fail(true, 'BUG-4: name is not trimmed');
  await page.getByLabel('Name for the order').fill('   ');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.locator('#msg')).toHaveText('Please enter a name.');
});

test('TC-10 Start over leaves nothing behind', async ({ page }) => {
  test.fail(true, 'BUG-5: promo state is not reset');
  await setQty(page, 'Latte', 2);
  await applyCode(page, 'PURR10');
  await page.getByLabel('Name for the order').fill('Mochi');
  await page.getByRole('button', { name: 'Start over' }).click();
  await setQty(page, 'Latte', 1);
  await expectSummary(page, { discount: '₱0.00', total: '₱174.00' });
});

test('TC-11 promo and delivery rules work together', async ({ page }) => {
  const table = [
    { latte: 1, catpuccino: 0, code: false, discount: '₱0.00', delivery: '₱49.00', total: '₱174.00' },
    { latte: 1, catpuccino: 0, code: true, discount: '10%, -₱12.50', delivery: '₱49.00', total: '₱161.50' },
    { latte: 3, catpuccino: 1, code: false, discount: '₱0.00', delivery: 'Free', total: '₱515.00' },
    { latte: 3, catpuccino: 1, code: true, discount: '10%, -₱51.50', delivery: 'Free', total: '₱463.50' },
  ];
  for (const { latte, catpuccino, code, ...expected } of table) {
    await test.step(`${latte} Latte, ${catpuccino} Catpuccino, code: ${code}`, async () => {
      await page.reload();
      await setQty(page, 'Latte', latte);
      await setQty(page, 'Catpuccino', catpuccino);
      if (code) await applyCode(page, 'PURR10');
      await expectSummary(page, expected);
    });
  }
});

test('TC-12 discount follows a changed quantity', async ({ page }) => {
  await applyCode(page, 'PURR10');
  await expectSummary(page, { total: '₱161.50' });
  await setQty(page, 'Latte', 5);
  await expectSummary(page, { discount: '10%, -₱62.50', delivery: 'Free', total: '₱562.50' });
  await setQty(page, 'Latte', 2);
  await expectSummary(page, { discount: '10%, -₱25.00', delivery: '₱49.00', total: '₱274.00' });
});

test('TC-13 a full mixed order from start to finish', async ({ page }) => {
  await setQty(page, 'Latte', 2);
  await setQty(page, 'Catpuccino', 1);
  await setQty(page, 'Tuna toast', 1);
  await expectSummary(page, { subtotal: '₱555.00', delivery: 'Free' });
  await applyCode(page, ' purr10 ');
  await expectSummary(page, { discount: '10%, -₱55.50', total: '₱499.50' });
  await page.getByLabel('Name for the order').fill('Mochi');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.locator('#msg')).toContainText('Order placed for Mochi.');
  await page.getByRole('button', { name: 'Start over' }).click();
  for (const item of ['Latte', 'Catpuccino', 'Tuna toast']) {
    await expect(page.getByLabel(`${item} quantity`)).toHaveValue('0');
  }
  await expect(page.getByLabel('Name for the order')).toHaveValue('');
});

test('TC-14 a wrong code does not remove a valid one', async ({ page }) => {
  await applyCode(page, 'PURR10');
  await applyCode(page, 'WOOF20');
  await expect(page.locator('#msg')).toHaveText('That code is not valid.');
  await expectSummary(page, { discount: '10%, -₱12.50', total: '₱161.50' });
});

test('TC-15 HTML in the name is shown as plain text', async ({ page }) => {
  let scriptRan = false;
  page.on('dialog', async (d) => { scriptRan = true; await d.dismiss(); });
  const attack = '<img src=x onerror=alert(1)>';
  await page.getByLabel('Name for the order').fill(attack);
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.locator('#msg')).toContainText(attack);
  await expect(page.locator('#msg img')).toHaveCount(0);
  expect(scriptRan).toBe(false);
});

test('TC-16 an order can be placed with the keyboard only', async ({ page }) => {
  await page.getByLabel('Promo code').focus();
  await page.keyboard.type('PURR10');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expectSummary(page, { discount: '10%, -₱12.50' });
  await page.keyboard.press('Tab');
  await page.keyboard.type('Mochi');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#msg')).toContainText('Order placed for Mochi.');
});
