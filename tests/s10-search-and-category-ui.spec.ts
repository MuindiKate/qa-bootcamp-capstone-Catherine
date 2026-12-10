import { test, expect } from '@playwright/test';
import { HomePage } from './pages/home-page';

// S10, expected result from the brief and the PO's answers (A7): search and category filters apply together.

test('S10a UI search "hammer" plus category Hammer shows only hammers', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.search('hammer');
  await expect(home.productNames.filter({ hasNotText: /hammer/i })).toHaveCount(0);

  await home.filterByCategory('Hammer');
  await expect(home.categoryCheckbox('Hammer')).toBeChecked();

  // Results still show, and every one still matches the search
  await expect(home.productNames.first()).toBeVisible();
  await expect(home.productNames.filter({ hasNotText: /hammer/i })).toHaveCount(0);
});

test('S10b UI search "hammer" plus category Pliers shows no results, because nothing matches both', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();
  await home.search('hammer');
  await expect(home.productNames.filter({ hasNotText: /hammer/i })).toHaveCount(0);

  await home.filterByCategory('Pliers');
  await expect(home.categoryCheckbox('Pliers')).toBeChecked();

  // PO answers (A10): no results shows a clear message, never a blank page
  await expect(page.getByText(/no products found/i)).toBeVisible();
  await expect(home.productNames).toHaveCount(0);
});