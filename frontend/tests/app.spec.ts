import { test, expect } from '@playwright/test';

test('landing is readable, images load, and search validation appears once', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByLabel('From', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Search trains' }).click();
  await expect(page.getByText('Choose a travel date', { exact: true })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await page.locator('h1').evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(32);
  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});

test('station suggestions and train search reach the real backend', async ({ page }) => {
  await page.goto('/');
  const source = page.getByLabel('From', { exact: true });
  const response = page.waitForResponse(r => r.url().includes('/api/stations/suggestions') && r.ok());
  await source.fill('Delhi');
  await response;
  await source.fill('NDLS');
  await page.getByLabel('To', { exact: true }).fill('CSMT');
  const date = new Date();
  date.setDate(date.getDate() + 1);
  await page.getByLabel('Journey date').fill(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
  const searchResponse = page.waitForResponse(r => r.url().includes('/api/trains/search') && r.ok());
  await page.getByRole('button', { name: 'Search trains' }).click();
  await searchResponse;
  await expect(page).toHaveURL(/\/search$/);
  await expect(page.getByRole('link', { name: 'Book now' }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('authentication routes show one error per field and protect account pages', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.getByText('Email is required', { exact: true })).toHaveCount(1);
  await expect(page.getByText('Password is required', { exact: true })).toHaveCount(1);
  await page.goto('/account');
  await expect(page).toHaveURL(/\/login$/);
  for (const route of ['/register', '/forgot-password', '/reset-password', '/verify-email', '/does-not-exist']) {
    await page.goto(route);
    await expect(page.locator('h1, h2').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});
