import { test, expect } from '@playwright/test';

test('customer-facing storefront routes load', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/business|Giftly/i);

  await page.goto('/shop');
  await expect(page.getByRole('heading', { name: 'Shop' })).toBeVisible();

  await page.goto('/account/login');
  await expect(page.getByRole('heading', { name: 'Customer login' })).toBeVisible();
});

test('admin login route loads', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});

test.describe('responsive smoke', () => {
  for (const viewport of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`${viewport.name} storefront routes do not overflow horizontally`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      for (const route of ['/', '/shop', '/cart', '/account/login', '/admin/login']) {
        await page.goto(route);
        await page.waitForLoadState('domcontentloaded');
        const hasHorizontalOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
        );
        expect(hasHorizontalOverflow, `${route} overflow at ${viewport.name}`).toBe(false);
      }
    });
  }
});
