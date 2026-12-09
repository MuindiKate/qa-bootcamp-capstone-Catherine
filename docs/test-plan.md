# Test plan: Toolshop release 2.4, product search, filter and sort

**Tester:** Catherine Muindi
**Environment:** live site https://practicesoftwaretesting.com and API https://api.practicesoftwaretesting.com
**Note:** I can't test the release candidate, so I test the live site against the product owner's requirements. My recommendation rests on the live site matching the release.

## 1. Scope

- Search by name: partial matches, capital letters, spaces, special characters, no results.
- Filters combined: search plus category plus price range.
- Price range limits: products priced exactly on the min or max.
- Sort by name and by price, across all pages.
- The UI and API agreeing on the same search.
- A basic speed check on the search API response.

## 2. Exclusions

| What | Why |
|---|---|
| Same-price sort order | Low impact, and there's no rule yet. I note what I see but don't test against an expected result. |
| Very long search text | Low likelihood and low impact, only cosmetic. |
| Mobile and accessibility | Not in the brief. Asked the PO. If it ships, the business accepts this gap. |
| Load and performance testing | No tools or permission to load a shared live site. I only time single requests. |
| Login, cart, checkout | Not part of this release. |
| Security testing beyond special characters | Out of scope on a shared practice site. |

## 3. Assumptions

| ID | Assumption | Status |
|---|---|---|
| A1 | Search matches the text anywhere in a product name ("hammer" returns Sledgehammer). | Waiting on PO |
| A2 | Search ignores capital letters. | Waiting on PO |
| A3 | Spaces at the start and end of a search are ignored. | Waiting on PO |
| A4 | An empty search shows the full catalogue. | Waiting on PO |
| A5 | Special characters are treated as plain text and never break the page. | Waiting on PO |
| A6 | Both ends of the price range are included. | Waiting on PO |
| A7 | Search, category and price filters all apply together. | Waiting on PO |
| A8 | Sort applies to all results across every page. | Waiting on PO |
| A9 | With equal prices, any order is fine as long as prices are in order. | Waiting on PO |
| A10 | No results shows a clear message, never a blank page. | Waiting on PO |
| A11 | "Quick" means results within about 2 seconds under normal conditions. | Waiting on PO |
| A12 | Mobile and accessibility are not part of this release. | Waiting on PO |

## 4. Risks

| # | Risk | Likelihood | Impact | Why | A test idea |
|---|---|---|---|---|---|
| 1 | Search misses products whose name contains the search word | High | High | Seen while exploring: "hammer" doesn't return Sledgehammer. Shoppers think it isn't sold. | Search "hammer" and check every product with "hammer" in its name is returned |
| 2 | Filters don't combine correctly | Medium | High | Shoppers get products that don't match and stop trusting the results | Search, tick a category and set a price range, then check every result matches all three |
| 3 | Price range leaves out products priced exactly on the limit | Medium | High | Products disappear with no hint why | Set a range ending on an exact product price |
| 4 | Sort only orders the visible page | Low | High | Shoppers miss cheaper products on later pages | Check page 2's first price isn't lower than page 1's last |
| 5 | Special characters break the search or the page | Low | High | Error page and a possible security issue | Search %, ', <b> |
| 6 | Search is case-sensitive or doesn't trim spaces | Low | Medium | Shoppers typing in capitals or with spaces get nothing | Compare "HAMMER", "  hammer  " and "hammer" |
| 7 | The UI and API show different results | Low | Medium | One of them is wrong | Compare the UI count with the API total |
| 8 | No results shows a blank page | Low | Medium | The shopper thinks the site is broken | Search "zzzzzz" |
| 9 | Results are slow | Low | Medium | Shoppers leave | Time the search API response |
| 10 | Same-price products change order | Medium | Low | Slightly confusing | Sort twice and compare |
| 11 | Very long search text breaks the layout | Low | Low | Rare and cosmetic | Paste 500 characters |
| 12 | Mobile or accessibility problems | Medium | Medium | Some shoppers can't use the feature | Excluded, waiting on PO |

## 5. Scenarios

| ID | Scenario | Steps | Expected result | Source | UI/API | Automate? |
|---|---|---|---|---|---|---|
| S1 | Search finds a word anywhere in the name | GET /products/search?q=hammer | Every product whose name contains "hammer" (any case, anywhere, including Sledgehammer) is returned | Brief ("accurate") + A1 | API | Yes |
| S2 | Search finds a word anywhere in the name (UI) | Search "hammer" in the search box | Sledgehammer is in the results | Brief + A1 | UI | Yes |
| S3 | Search ignores capital letters | Search "HAMMER" and "hammer" | Same products for both | A2 | API | Yes |
| S4 | Search trims spaces | Search "  pliers  " and "pliers" | Same products for both | A3 | API | Manual |
| S5 | Empty search | Click Search with an empty box | The full catalogue shows | A4 | UI | Manual |
| S6 | Special characters | Search %, ' and <b> | The page loads, no error, a normal result or no-results message | A5 | UI | Manual |
| S7 | No results | Search "zzzzzz" | A clear "no products found" message, not a blank page | A10 | UI | Yes |
| S8 | Price range includes both ends | Pick a real product's price from the API, then GET /products?between=price,{price},{price+10} | That product is in the results | A6 | API | Yes |
| S9 | Price range only shows prices inside it | GET /products?between=price,10,20 | Every price is from 10 to 20 inclusive | Brief + A6 | API | Yes |
| S10 | Search plus category combine | Search "hammer", then tick the Hammer category | Every result contains "hammer" and is in Hammer | Brief + A7 | UI | Yes |
| S11 | Search plus category plus price combine | Search, tick a category, set a price range | Every result matches all three | Brief + A7 | UI | Manual |
| S12 | Sort by price low to high across pages | GET /products?sort=price,asc for page 1 and page 2 | Prices go up on each page, and page 2's first price is at least page 1's last | Brief + A8 | API | Yes |
| S13 | Sort by price high to low | GET /products?sort=price,desc | Prices go down | Brief | API | Manual |
| S14 | Sort by name A–Z and Z–A | Choose each sort in the UI | Names are in alphabetical / reverse order | Brief | UI | Manual |
| S15 | UI and API agree | Search "pliers" in the UI and the API | Same number of products | Brief ("accurate") | Both | Manual |
| S16 | Search is quick | Time GET /products/search?q=hammer | The response arrives within about 2 seconds | A11 | API | Manual |

## 6. Test data and environment

- **Where:** the live site and API above, in Chromium (Playwright) and Chrome by hand. CI runs on GitHub Actions (ubuntu-latest).
- **Data:** no hard-coded product counts or ids, because the catalogue changes (50 products on Tuesday, 62 on Wednesday).
  - Search words with known matches: "hammer", "pliers", plus "zzzzzz" for no results.
  - Prices for boundary tests are read from the API at the start of the test, not typed in.
  - Category ids come from GET /categories/tree at runtime.
- **Risks to the environment:** the site is shared and its data resets. A failure is checked against product, test or environment before it's reported.

## 7. Release criteria

**Ship** if:
- All High-impact scenarios (S1, S2, S8, S9, S10, S12) pass.
- No open defect stops a shopper finding a product that exists.

**Ship with known risks** if:
- Only Medium or Low defects are open, each written up with evidence, and the team accepts them.
- Or a "not decided" area (same-price order, mobile, accessibility) is untested and the PO accepts that gap.

**Hold** if:
- Search leaves out products that match the search word (S1/S2 fail with a confirmed defect).
- Filters or sort show wrong products or the wrong order (S9, S10, S12 fail).
- Any search breaks the page or shows an error (S6 fails).


## Automation list (for Thursday, riskiest first)

| Order | Scenario | UI/API | Why I chose it |
|---|---|---|---|
| 1 | S1: search finds a word anywhere in the name | API | Top risk and already seen failing (Sledgehammer missing). Quick and stable through the API. Marked test.fail() if the PO confirms the defect. |
| 2 | S12: sort by price works across pages | API | High impact if it breaks. Compare page 1's last price with page 2's first price, with no hard-coded data. |
| 3 | S9: price range only shows prices inside it | API | Directly tests "accurate" results. Repeatable, and checking every price catches a broken filter straight away. |
| 4 | S10: search plus category combine | UI | Required UI case. Protects risk 2 and reuses my HomePage page object from Week 2. |
| 5 | S2: search "hammer" shows Sledgehammer | UI | Proves the top defect from the shopper's side. Short test with role-based locators. |

**Left manual:** S4, S5, S6, S11, S13 to S16. One-off or exploratory checks, or already covered by the automated ones.

**Next most important one I left out:** S8 (price range includes products priced exactly on the limit). It needs a product's exact price picked at runtime, so I'll run it by hand first and automate it only if time is left.