import { test, expect } from '@playwright/test';

// test.fail() marks a known, planted defect: the test is expected to fail,
// and Playwright reports a problem if it ever starts passing.

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('TC-01 quantity stops at 10', async ({ page }) => {
  await page.getByLabel('Latte quantity').fill('10');
  await page.getByRole('button', { name: 'More Latte' }).click();
  await expect(page.getByLabel('Latte quantity')).toHaveValue('10');
});

test('TC-02 quantity cannot go below 0', async ({ page }) => {
  test.fail(true, 'BUG-1: no lower limit');
  await page.getByLabel('Latte quantity').fill('0');
  await page.getByRole('button', { name: 'Fewer Latte' }).click();
  await expect(page.getByLabel('Latte quantity')).toHaveValue('0');
});

test('TC-03 PURR10 takes 10% off', async ({ page }) => {
  await page.getByLabel('Promo code').fill('PURR10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByTestId('discount')).toHaveText('10%, -₱12.50');
});

test('TC-04 PURR10 works once per order', async ({ page }) => {
  test.fail(true, 'BUG-2: discount stacks');
  await page.getByLabel('Promo code').fill('PURR10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByTestId('discount')).toHaveText('10%, -₱12.50');
});

test('TC-05 delivery is charged at ₱495', async ({ page }) => {
  await page.getByLabel('Latte quantity').fill('0');
  await page.getByLabel('Tuna toast quantity').fill('3');
  await expect(page.getByTestId('subtotal')).toHaveText('₱495.00');
  await expect(page.getByTestId('delivery')).toHaveText('₱49.00');
});

test('TC-06 delivery is free at exactly ₱500', async ({ page }) => {
  test.fail(true, 'BUG-3: boundary uses > instead of >=');
  await page.getByLabel('Latte quantity').fill('4');
  await expect(page.getByTestId('subtotal')).toHaveText('₱500.00');
  await expect(page.getByTestId('delivery')).toHaveText('Free');
});

test('TC-07 delivery is free at ₱515', async ({ page }) => {
  await page.getByLabel('Latte quantity').fill('3');
  await page.getByLabel('Catpuccino quantity').fill('1');
  await expect(page.getByTestId('subtotal')).toHaveText('₱515.00');
  await expect(page.getByTestId('delivery')).toHaveText('Free');
});

test('TC-08 an empty name is rejected', async ({ page }) => {
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.locator('#msg')).toHaveText('Please enter a name.');
});

test('TC-09 a name of spaces is rejected', async ({ page }) => {
  test.fail(true, 'BUG-4: name is not trimmed');
  await page.getByLabel('Name for the order').fill('   ');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.locator('#msg')).toHaveText('Please enter a name.');
});

test('TC-10 Start over clears the discount', async ({ page }) => {
  test.fail(true, 'BUG-5: promo state is not reset');
  await page.getByLabel('Promo code').fill('PURR10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await page.getByRole('button', { name: 'Start over' }).click();
  await page.getByLabel('Latte quantity').fill('1');
  await expect(page.getByTestId('discount')).toHaveText('₱0.00');
});
