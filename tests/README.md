# Browser integration check

Install the frontend and backend, then build as described in [SETUP](../docs/SETUP.md). Install Playwright with `npm install --no-save --package-lock=false --prefix tests playwright`. Use installed Google Chrome or set CHROME_PATH to a Chromium executable. Run `node tests/browser.cjs` from the project root.

The script refreshes the numbered UI screenshots. Run in a clean working copy. It intercepts the test origin in Chrome and dispatches requests to Express in process. The temporary collection adapter runs real Mongoose casting and validation without connecting to Atlas. It tests the browser, API handlers and grading logic independently of database infrastructure.

Checks include protected entry, registration mismatch, invalid and valid login, restored session, profile update, note saving, malformed PDF rejection, text PDF extraction, creating a four-question quiz, five attempts, answer review, history, analytics, revision, mobile menu, logout, invalid JWT, second-account isolation and horizontal overflow at the captured viewport sizes.

A passing test ends in PASS. The checked viewports are 1440 × 930, 820 × 1180, 390 × 844 and 320 × 690. Screenshots save the full scrollable content. A separate test with MongoDB is still required for persistence.
