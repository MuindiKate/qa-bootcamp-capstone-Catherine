# Defects: Toolshop release 2.4, search, filter and sort

## Defect D1: Search "hammer" leaves out Sledgehammer
- **Where:** search box on https://practicesoftwaretesting.com and GET https://api.practicesoftwaretesting.com/products/search?q=hammer
- **Environment:** Chromium (Playwright) and Chrome, Windows 11, 10 Dec 2026, live site
- **Steps to repeat:**
  1. Open https://practicesoftwaretesting.com
  2. Type "hammer" in the search box and click Search
  3. Compare with a search for "ham"
- **Expected:** every product with "hammer" anywhere in its name is shown, including Sledgehammer (source: PO answers, "Does search match part of a name? Yes, anywhere in the name")
- **Actual:** "hammer" shows 6 products and Sledgehammer is missing. "ham" shows 7 products, including Sledgehammer. The UI and the API both behave this way, so the problem is in search itself, not in the page.
- **Evidence:** tests/s1-search-api.spec.ts and tests/s2-search-ui.spec.ts, both marked test.fail(). Run without the mark: S2 fails at the Sledgehammer check (Expected 1, Received 0), and S1's diff shows Sledgehammer in the expected list but not in the results. Screenshots in the Day 19 deliverables.
- **Severity:** High. A shopper searching for what they want never sees a product we sell, so they think we don't stock it, and the shop loses the sale. A shorter search finding more than a longer one also breaks trust in search.

## Defect D2: Special characters are not treated as plain text ("<b>" is searched as "b")
- **Where:** search box on https://practicesoftwaretesting.com and GET https://api.practicesoftwaretesting.com/products/search?q=%3Cb%3E
- **Environment:** Chromium (Playwright) and Chrome, Windows 11, 10 Dec 2026, live site
- **Steps to repeat:**
  1. Open https://practicesoftwaretesting.com
  2. Type "<b>" in the search box and click Search
  3. Call GET /products/search?q=b and compare
- **Expected:** "<b>" is searched as plain text. No product name contains "<b>", so the shopper sees "There are no products found." (source: PO answers, "Special characters are treated as plain text, and they must never break the page")
- **Actual:** "13 products found for '<b>'": Combination Pliers, Bolt Cutters, Claw Hammer with Fiberglass Handle and others. These are exactly the 13 products the API returns for "b", so the < and > are stripped before searching. "%" and "'" on their own correctly return 0 products, and the page doesn't break.
- **Evidence:** tests/s6-special-characters-api.spec.ts (S6b, marked test.fail()). UI screenshot of "13 products found for '<b>'". API responses for q=<b> and q=b.
- **Severity:** Medium. The page doesn't break and nothing is lost, but the shopper gets results that have nothing to do with what they typed. Stripping tags without telling anyone also means the search isn't doing what the PO decided, which is worth a developer's look.

## Observation O1: A one-letter search in the UI does nothing
- **Where:** search box on https://practicesoftwaretesting.com
- **Steps to repeat:** type "b" in the search box and click Search
- **Expected:** not decided. The PO set no minimum search length. If there is a minimum, the shopper should be told.
- **Actual:** the page stays the same, with no results and no message. The API returns 13 products for q=b, so the UI and the API disagree.
- **Severity:** Low. Few shoppers search for one letter, but the silent page could look broken. Logged as an observation and a question for the PO rather than a defect, because there's no source for the expected result.
