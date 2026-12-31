# EvidenceLens

**Evidence before opinion.** A privacy-first Chrome/Chromium Manifest V3 browser extension for checking narrowly defined factual statements against authoritative, cited evidence.

![EvidenceLens architecture](docs/architecture.svg)

## What actually works

- Right-click a **selected, complete statement** on a webpage and choose **Check selected claim with EvidenceLens**, or open the extension icon and paste the statement.
- The local, dependency-free rule engine returns **Supported**, **Contradicted**, or **Insufficient evidence**. For supported rule families it shows the actual evidence summary and primary source, not an ungrounded confidence percentage.
- A population claim explicitly attributed to the World Bank can trigger an **optional live** indicator lookup, using a narrowly scoped HTTPS permission and no API key. Results show the year, returned value, comparison tolerance, source and retrieval date. A failure, missing record, or mismatched response abstains.
- Unknown claims offer a deliberately user-initiated source-search workflow. The app asks before sending the text to Google. Search results are a research starting point; it does **not** produce a verdict from snippets.

This is an AI-assisted educational, **rule-based prototype**, not a general-purpose language model or universal misinformation detector. It cannot reliably verify arbitrary English, opinions, breaking news, quotations, multi-sentence arguments, or translated wording. Unsupported claims are unknown, not automatically false. No production efficacy or independent fact-checking accuracy is claimed.

## Installation (free, no accounts)

1. Download this repository and extract it. Keep `manifest.json` and its adjacent files together.
2. In desktop Chrome, navigate to `chrome://extensions`.
3. Enable **Developer mode** and choose **Load unpacked**. Select the repository directory containing `manifest.json`.
4. Click the extension toolbar icon to open the workspace, or select one factual sentence on a webpage and use the context-menu entry.
5. Inspect the source and explanation. For the World Bank example, click **Compare official annual data** and approve the optional host permission if desired.

This is a source release only, **not listed in the Chrome Web Store**. Chrome for iOS does not install desktop Manifest V3 extensions this way. A normal browser preview can be served with `python3 -m http.server 8000 --bind 127.0.0.1`; open [localhost:8000](http://127.0.0.1:8000/index.html). The preview runs local checks; it intentionally does not perform the extension's live permission flow.

## Try it

| Claim | Expected result |
| --- | --- |
| There are eight planets in our solar system. | Supported (NASA) |
| Earth is the largest planet in our solar system. | Contradicted (NASA) |
| The Moon reflects sunlight. | Supported (NASA) |
| Antibiotics can treat viral infections. | Contradicted (CDC, general educational fact only) |
| Pure water boils at 100°C at standard atmospheric pressure. | Supported (USGS reference conditions) |
| The speed of light in a vacuum is 299,792,458 m/s. | Supported (NIST, exact SI definition) |
| This supplement will cure every disease. | Insufficient evidence |
| According to the World Bank, the population of Canada in 2020 was about 38 million. | Optional live comparison |

For a population lookup, the country and year must be explicit. "About 38 million" uses ±500,000; "about 38.0 million" uses ±50,000. Exact whole-person numbers do not receive an arbitrary tolerance. Population data are revised; the verdict is tied to that source and annual indicator, not every possible demographic definition.

## Engineering

| File | Responsibility |
| --- | --- |
| `manifest.json` | Required context menu/session storage and one optional host permission |
| `worker.js` | User-initiated selection handoff; no page URL, no content script |
| `engine.mjs` | Fully anchored rules, source registry, conservative abstention, typed-by-contract population request, record validation and fail-closed adapter |
| `ui.mjs` | Accessible, responsive evidence workspace; permission gating; no HTML interpolation of input |
| `tests/` | Fixed claim fixtures, ambiguous/multi-claim regressions, mocked Chrome APIs, local UI contract and malformed data handling |

### Privacy and limitations

- No background page monitoring, automatic webpage upload, account, LLM, analytics, or external dependency.
- Selected text is stored temporarily in extension-session memory under a random request ID. It is removed when the page consumes it. Abandoned entries expire logically after five minutes and are cleaned on subsequent selection requests; extension session storage is cleared on browser restart.
- The live data adapter sends only the selected country's mapped ISO code and year to the fixed World Bank indicator endpoint. It uses no credentials, rejects redirects, and fails closed on invalid records or timeouts. The optional host permission can be revoked in Chrome extension settings. Granting it does not cause automatic network requests.
- The research button asks before sending text to the user's search service. The external service has its own privacy policy.
- Local source summaries are bundled notes checked against official primary-source documentation on 2026-12-31, not live retrieval or quotations. See [source methodology](docs/SOURCES.md).
- No use for health, legal, or financial decisions without independent professional verification. No classification of people, publishers, or ideologies.

## Verify locally

```bash
node --test tests/*.test.mjs
```

Node.js ≥ 20 with built-in test runner. No package installation is required. See [evaluation notes](docs/EVALUATION.md) for exact results and limits.

## Extending the catalog

1. Choose a reliable source that directly establishes a well-scoped fact. Record the original link, date, conditions and an original summary.
2. Add a narrow, fully anchored parser in `engine.mjs`. Distinguish exact, approximate and missing conditions.
3. Add positive, negative and confusing near-match fixtures. Ambiguous claims should abstain.
4. If an external data source is needed, give it a fixed HTTPS allowlist and an explicit user action. Validate the entire response's identity and missing-data state before comparing. Do not give the extension general page-reading access.
5. Run the tests; manually verify the source and user flow before adding a new release.

A future real-evidence retrieval/model based version would require source fetching under consent, evidence quality evaluation, independently labeled test claims, temporal/source consistency checks and citation-specific entailment. Those are roadmap items, not shipped features.
