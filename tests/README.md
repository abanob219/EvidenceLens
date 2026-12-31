# Test suite

From the repository root, run `node --test tests/*.test.mjs` using Node.js 20 or newer. No npm dependencies are needed.

The cases cover narrow rule verdicts and abstention, the official-data adapter contract, mocked context menu and permission handling, and UI state transitions. The tests are regression fixtures, not independent fact-checking accuracy measurements. See [evaluation notes](../docs/EVALUATION.md).
