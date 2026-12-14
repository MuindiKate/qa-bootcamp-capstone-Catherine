# AI log: Toolshop release 2.4 capstone

I used AI as allowed, mainly to draft and to explain. The testing work itself was mine: I explored the site, ran every test, diagnosed every failure, collected the evidence and made every decision. Every expected result comes from the brief, the PO's answers or a stated assumption, never from AI. I never pasted keys, passwords or .env files into AI.

## Wed 9 Dec: planning

**What I did myself**
- Read the brief and wrote my own requirements and "need to know" lines before using AI.
- Explored the UI by hand: search, filters, sort, empty search, no results.
- Called the API directly in the browser to compare it with the UI. That's where I found that "hammer" leaves out Sledgehammer while "ham" finds it.
- Ranked the risks from what I'd seen: search went to number one because I'd already watched it fail.

**AI use**
- **Prompt:** "Help me turn this brief into requirements, PO questions, a ranked risk table and a test plan with sources."
- **Why I asked that way:** I wanted a first draft to react to, then checked each line against what I'd seen on the live site.
- **One useful point AI raised:** compare the last price on page 1 with the first price on page 2, to prove sort works across pages.
- **One thing it got wrong:** some expected results were based on what the app does today. I changed every one to a named source (the brief or an assumption).

## Thu 10 Dec: building the tests

**What I did myself**
- Checked each assumption against the PO's answers and updated the plan.
- Ran every test locally, one by one and as a suite, and pushed each change to main.
- Ran S1, S2 and S6b once without test.fail(), read the errors, and confirmed each failed exactly on the defect (S2: "Expected 1, Received 0" on the Sledgehammer check), not on a locator.
- Ran 7 scenarios by hand (S3 to S7, S13, S17), with curl and the browser, and took a screenshot of each result.
- Found D2 by hand: "<b>" returned 13 products. I searched "%", "'" and "<b>" one at a time, then compared "<b>" with "b" to work out that the < and > were being stripped.
- Noticed that a one-letter search in the UI does nothing while the API returns 13, and logged it as an observation, because the PO set no rule for it.
- When S9 and S12 reported "No tests found", worked out that the files had never been saved, and recreated them.
- Wrote and checked the defect reports, and ran a fresh clone plus CI.

**AI use**
- **Prompt:** "Write Playwright tests in TypeScript for my scenarios S1, S2, S9, S10 and S12, with a page object, role-based locators, no fixed waits and no hard-coded data."
- **Why I asked that way:** I gave it the task's rules up front so the draft would follow them, then reviewed every line.
- **What I checked in the AI's code:**
  1. S1 builds the expected list from the live catalogue and reads every page (the do/while over last_page), so no count is hard-coded.
  2. S2 waits until every result contains "hammer" before looking for Sledgehammer, so it can't pass on the unfiltered home page.
  3. S10: the first version could pass even if the category filter were ignored, so I asked for S10b, a category that shares no products with the search.
- **One useful point AI raised:** test.fail() accepts any failure, so a marked test has to be proven to fail for the right reason.
- **One thing it got wrong:** the S10 gap above. It passed, but it didn't prove anything about the category filter.

## Fri 11 Dec: tidy-up, recommendation and handover

**What I did myself**
- Compared my results with my release criteria and decided on Hold.
- Ran the final fresh clone and checked every repo link in a private window.
- Found that docs/ai-log.md was missing from GitHub (404), worked out it had never been saved, and created it.
- Recorded and reviewed my handover (4:24).

**AI use**
- **Prompt:** "Help me update my README and test plan to match what I built, and draft a release recommendation from my release criteria and results."
- **Why I asked that way:** I gave it my criteria and results so the recommendation would follow from the evidence, not from opinion.
- **One useful point AI raised:** the recommendation should say it rests on the live site matching the release candidate, because I couldn't test the release itself.
- **One thing it got wrong:** it overstated my coverage ("16 of 17" scenarios, and sort tested "everywhere"). I corrected the count and listed what I didn't test, so the documents only claim what I actually did.

## Mon 14 Dec: acting on feedback

**What I did myself**
- Changed S9 to read a real price from the API and check a range with both ends on it. It passed, so S8 is now covered too.
- Added a body check to S6a.
- Tried to make S10a wait for the filtered request. It timed out, and I diagnosed that as a test problem (my wait didn't match the request the site actually sends), not a product problem.
- Re-ran the full suite, CI and a fresh clone before submitting.