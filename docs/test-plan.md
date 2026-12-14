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
| Same-price sort order | PO: not decided. Low impact. I note what I see but don't test against an expected result. |
| Very long search text | PO: no maximum decided. Low likelihood and low impact, only cosmetic. |
| Mobile and accessibility | PO: not decided for this release. If it ships, the business accepts this gap. |
| Load and performance testing | No tools or permission to load a shared live site. I only time single requests. |
| Login, cart, checkout | Not part of this release. |
| Security testing beyond special characters | Out of scope on a shared practice site. |

## 3. Assumptions and PO answers

| ID | What I assumed | PO answer (Thu 10 Dec) | Source now |
|---|---|---|---|
| A1 | Search matches the text anywhere in a product name | Yes, anywhere in the name | PO answers |
| A2 | Search ignores capital letters | Yes, capitals don't matter | PO answers |
| A3 | Spaces at the start and end are ignored | Yes | PO answers |
| A4 | An empty search shows the full catalogue | Yes | PO answers |
| A5 | Special characters are plain text and never break the page | Yes | PO answers |
| A6 | Both ends of the price range are included | Yes, both ends | PO answers |
| A7 | Search, category and price filters all apply together | Yes | PO answers |
| A8 | Sort applies to all results across every page | Yes, all results | PO answers |
| A9 | With equal prices, any order is fine as long as prices are in order | Not decided | Still an assumption |
| A10 | No results shows a clear message, never a blank page | Yes | PO answers |
| A11 | "Quick" means results within about 2 seconds | Yes, about 2 seconds | PO answers |
| A12 | Mobile and accessibility are not part of this release | Not decided | Still an assumption |
| A13 | If min price is higher than max, the page shows no results or a message, never an error | Not asked | New assumption |
| A14 | There is no maximum search length, but a very long search must not break the page | Not decided | Still an assumption |

## 4. Risks

| # | Risk | Likelihood | Impact | Why | A test idea |
|---|---|---|---|---|---|
| 1 | Search misses products whose name contains the search word | High (confirmed) | High | "hammer" doesn't return Sledgehammer. The PO confirmed search must match anywhere in the name, so this is a defect. | Search "hammer" and check every product with "hammer" in its name is returned |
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
| 12 | Mobile or accessibility problems | Medium | Medium | Some shoppers can't use the feature | Excluded, PO hasn't decided |

## 5. Scenarios

| ID | Scenario | Steps | Expected result | Source | UI/API | Automate? |
|---|---|---|---|---|---|---|
| S1 | Search finds a word anywhere in the name | GET /products/search?q=hammer | Every product whose name contains "hammer" (any case, anywhere, including Sledgehammer) is returned | PO answers (A1) | API | Yes |
| S2 | Search finds a word anywhere in the name (UI) | Search "hammer" in the search box | Sledgehammer is in the results | PO answers (A1) | UI | Yes |
| S3 | Search ignores capital letters | Search "HAMMER" and "hammer" | Same products for both | PO answers (A2) | API | Manual |
| S4 | Search trims spaces | Search "  pliers  " and "pliers" | Same products for both | PO answers (A3) | API | Manual |
| S5 | Empty search | Click Search with an empty box | The full catalogue shows | PO answers (A4) | UI | Manual |
| S6 | Special characters | Search %, ' and <b> | The page loads, no error, a normal result or no-results message | PO answers (A5) | UI | Manual |
| S7 | No results | Search "zzzzzz" | A clear "no products found" message, not a blank page | PO answers (A10) | UI | Manual |
| S8 | Price range includes both ends | Pick a real product's price from the API, then GET /products?between=price,{price},{price} | That product is in the results | PO answers (A6) | API | Yes (in S9) |
| S9 | Price range only shows prices inside it, ends included | Read a live product price, then GET /products?between=price,{price},{price} | That product is returned, and every price returned equals that price | Brief + PO answers (A6) | API | Yes |
| S10 | Search plus category combine | Search "hammer", then tick the Hammer category | Every result contains "hammer" and is in Hammer | Brief + PO answers (A7) | UI | Yes |
| S11 | Search plus category plus price combine | Search, tick a category, set a price range | Every result matches all three | Brief + PO answers (A7) | UI | Manual |
| S12 | Sort by price low to high across pages | GET /products?sort=price,asc for page 1 and page 2 | Prices go up on each page, and page 2's first price is at least page 1's last | Brief + PO answers (A8) | API | Yes |
| S13 | Sort by price high to low | GET /products?sort=price,desc | Prices go down | Brief | API | Manual |
| S14 | Sort by name A–Z and Z–A | Choose each sort in the UI | Names are in alphabetical / reverse order | Brief | UI | Manual |
| S15 | UI and API agree | Search "hammer" in the UI and the API | Same products | Brief ("accurate") | Both | Manual |
| S16 | Search is quick | Time GET /products/search?q=hammer | The response arrives within about 2 seconds | PO answers (A11) | API | Manual |
| S17 | Min price higher than max | GET /products?between=price,50,10 | No error: an empty list or a message | Assumption A13 | API | Manual |

## 6. Test data and environment

- **Where:** the live site and API above, in Chromium (Playwright) and Chrome by hand. CI runs on GitHub Actions (ubuntu-latest).
- **Data:** no hard-coded product counts, ids or prices, because the catalogue changes (50 products on Tuesday, 62 on Wednesday).
  - Search words with known matches: "hammer", "pliers", plus "zzzzzz" for no results.
  - Prices for the price range test are read from the API at the start of the test, not typed in.
  - Category names are used through the page's checkboxes, not ids.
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

## Changes after the PO answers (Thu 10 Dec)

- A1 to A8, A10 and A11 now use the PO's answers as their source. All of them matched what I'd assumed.
- A1 confirmed means the Sledgehammer result is a defect, so risk 1 is now "High (confirmed)" and S1 and S2 are marked with test.fail().
- Kept A9, A12 and A14 as assumptions because the PO said "not decided".
- Added A13 and S17 (min price higher than max), which I hadn't thought to ask about.

## Automation list (riskiest first)

| Order | Scenario | UI/API | Why I chose it |
|---|---|---|---|
| 1 | S1: search finds a word anywhere in the name | API | Top risk and a confirmed defect. Quick and stable through the API. Marked test.fail(). |
| 2 | S2: search "hammer" shows Sledgehammer | UI | The same defect from the shopper's side. Marked test.fail(). |
| 3 | S12: sort by price works across pages | API | High impact if it breaks, and checkable with no hard-coded data. |
| 4 | S9: price range only shows prices inside it | API | Directly tests "accurate" results, and it's repeatable. |
| 5 | S10: search plus category combine | UI | Protects risk 2 (filters combining) and uses a page object. |

**Left manual:** S3 to S7, S11 and S13 to S17. One-off or exploratory checks, or already covered by the automated ones.

**Why S8 was ranked below S12, S9 and S10, although it's risk 3:** it needs a real product's exact price looked up at runtime and a range built around it, which was more work and more fragile than the others, and S9 already checked the inside of the range. After feedback, I changed S9 to read a live price and check a range with both ends on it, so S8 is now covered too.

## What I built

| ID | Status | Result |
|---|---|---|
| S1 | Automated (API) | Fails, known defect D1, marked test.fail() |
| S2 | Automated (UI) | Fails, known defect D1, marked test.fail() |
| S3 | Tested by hand | Pass: "hammer" and "HAMMER" both return 6 |
| S4 | Tested by hand | Pass: "  pliers  " and "pliers" both return 4 |
| S5 | Tested by hand | Pass: empty search shows the full catalogue |
| S6 | Tested by hand, then automated (API) | Fail, defect D2: "<b>" is searched as "b". S6a passes (no errors, normal response body), S6b marked test.fail() |
| S7 | Tested by hand | Pass: "There are no products found." |
| S8 | Covered by S9 (automated, API) | Pass: a range with both ends on a real product's price returns that product |
| S9 | Automated (API) | Pass: reads a live price and checks both range ends are included |
| S10 | Automated (UI, S10a and S10b) | Pass |
| S11 | Not tested | S10b already proves search and category apply together. Adding price was lower risk |
| S12 | Automated (API) | Pass |
| S13 | Tested by hand | Pass: prices go down |
| S14 | Not tested | Name sort is lower risk than price sort, which S12 covers |
| S15 | Covered by S1 and S2 | The UI and the API give the same 6 results for "hammer" |
| S16 | Not tested | No timing measured. Out of scope on a shared live site |
| S17 | Tested by hand | Pass: total 0, empty list, no error |
| O1 | Found by hand | Observation: one-letter search in the UI does nothing |

**Coverage:** 14 of 17 scenarios tested. Not tested: S11, S14, S16.