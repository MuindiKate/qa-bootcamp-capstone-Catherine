# QA capstone: Toolshop release 2.4 (search, filter and sort)

Automated UI and API tests in TypeScript (Playwright) for the Toolshop practice site, plus my test plan, defect reports and release recommendation.

## Run the tests

```bash
npm ci
npx playwright install chromium
npm test
```

No `.env` is needed: the site address falls back to https://practicesoftwaretesting.com. You need internet, because the tests run against the live site and API.

## What the suite covers

| Test file | Scenario | Type |
|---|---|---|
| tests/smoke.spec.ts | The home page loads | UI |
| tests/s1-search-api.spec.ts | S1: search finds a word anywhere in a product name | API |
| tests/s2-search-ui.spec.ts | S2: searching "hammer" shows Sledgehammer | UI |
| tests/s6-special-characters-api.spec.ts | S6: special characters never cause an error, and are searched as plain text | API |
| tests/s9-price-range-api.spec.ts | S9: the price range only returns prices inside it | API |
| tests/s10-search-and-category-ui.spec.ts | S10: search and category filters apply together | UI |
| tests/s12-sort-api.spec.ts | S12: sort by price is in order across pages | API |

Expected result: 9 passed, including 3 expected failures for known defects.

## What it doesn't cover

- Prices exactly on the edge of a price range (S8), name sort (S14) and response time (S16). These were tested by hand or skipped: see `docs/test-plan.md`.
- Same-price sort order, mobile and accessibility, and maximum search length. The product owner hasn't decided these.
- Login, cart and checkout, which aren't part of this release.

## Known defects (expected failures)

These tests are marked `test.fail()`. They pass while the bug is there, and fail once it's fixed, which is the signal to remove the mark.

- **D1 (High):** searching "hammer" leaves out Sledgehammer. Tests S1 and S2.
- **D2 (Medium):** "<b>" is searched as "b", so special characters aren't treated as plain text. Test S6b.

Full reports in `docs/defects.md`.

## Documents

- `docs/test-plan.md`: scope, risks, scenarios and results
- `docs/defects.md`: defect reports
- `docs/release-recommendation.md`: my recommendation
- `docs/ai-log.md`: how I used AI