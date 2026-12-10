import { test, expect } from '@playwright/test';
import { HomePage } from './pages/home-page';

// S2, expected result from the PO's answers (A1): search matches the text anywhere in the name,
// so searching "hammer" must show Sledgehammer.
test('S2 search "hammer" shows every product with hammer in its name, including Sledgehammer', async ({ page }) => {
  // Known defect D1 (docs/defects.md): search "hammer" leaves out Sledgehammer in both the UI and the API,
  // although "ham" finds it. Remove this mark when D1 is fixed.
  test.fail();

  const home = new HomePage(page);
  await home.goto();
  await home.search('hammer');

  // Wait until the search has applied: every product shown contains "hammer" (retries, no fixed wait)
  await expect(home.productNames.first()).toBeVisible();
  await expect(home.productNames.filter({ hasNotText: /hammer/i })).toHaveCount(0);

  // The actual check: Sledgehammer is in the results
  await expect(home.productNames.filter({ hasText: /^\s*Sledgehammer\s*$/ })).toHaveCount(1);
});