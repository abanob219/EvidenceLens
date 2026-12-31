# Evaluation

The test cases are deliberately authored regression fixtures for the declared grammars and data adapters. They are **not representative of real internet claims** or independently labeled held-out data, and must not be reported as model accuracy.

## Verified on 2026-12-31

- All **53 automated tests** in Node's built-in runner passed: exact/paraphrased covered claim comparisons, unknown/ambiguous/combined claims, units, precision, approved lookup parameters, simulated data failures and structured response validation, Manifest V3 permission surface, context menu worker contract and mocked UI flow.
- One current official World Bank endpoint request was made using curl, then its actual JSON was passed to the same comparison function used by the extension. Canada 2020 returned **38,028,638** people, data update 2026-12-16. "About 38 million" produced Supported with ±500,000 tolerance. This point-in-time result may change with revisions.
- The browser DOM and Chrome permission API tests are mocks, not an actual installed-browser end-to-end run. On the test machine Chromium's launcher was available but its browser binary was absent, so real extension installation and permission prompts could not be validated. See the manual checklist below.

## Manual browser checklist

- Load unpacked directory with no manifest errors.
- Right-click an ordinary webpage selection to open a new EvidenceLens tab showing exactly the selection, then check result/source. Multiple selected claims must return insufficient.
- Clear and try each example. Test a large paste without silently truncating.
- Decline World Bank optional permission and confirm no lookup is made.
- Try again; grant optional permission and confirm a live response with the exact country/year. Inspect network panel; no raw webpage or claim should be sent.
- Revoke optional permission, disable network, and verify abstention.
- Trigger a search and cancel the confirmation. No outbound search should open. Inspect actual research results with context rather than assuming snippets establish correctness.
- Verify source links and keyboard/mobile-width readability in the extension workspace.

Future independent evaluation should include source drift, paraphrasing beyond the current grammar, compounds, adversarial phrasing, ambiguous units, temporal context and independently annotated true/false/unknown claims. Measure coverage and abstention separately from correctness.
