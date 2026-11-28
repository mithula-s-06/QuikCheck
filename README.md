# QuikCheck

A single-page React checkout application with fixed-price products (`Baking tray` at `$9.00` and `Desk Lamp` at `$20.00`), live line/order totals, form validation, duplicate-submission protection, and an automated Playwright browser test suite.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended) and `npm`

## Setup

Install dependencies:

```bash
npm install
```

## Run the Application

Start the local development server:

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173/`).

### Production Build & Preview

```bash
npm run build
npm run preview
```

## Run Browser Tests (Playwright)

1. Install Playwright's Chromium browser binary (first time only):

   ```bash
   npx playwright install chromium
   ```

2. Run the automated browser test suite:

   ```bash
   npm run test:e2e
   ```

   Playwright automatically starts the Vite dev server on `http://127.0.0.1:4173` (configured in `playwright.config.js`) and runs the 3 checks in `tests/checkout.spec.js`:
   - **Successful checkout**: Adds items, enters `Customer Name *`, places order, and verifies one `Order Confirmed` summary with a `QC-XXXXXX` reference.
   - **Missing required field**: Submits with a blank name, verifies checkout is blocked with an alert, and confirms cart items/totals remain preserved.
   - **Quantity & removal updates**: Changes item quantities (`+` button and numeric input), removes an item, and verifies exact line totals and order total.

   The latest structured test results are also written to `test-results/results.json`.

3. Optional interactive / headed test modes:

   ```bash
   npx playwright test --headed
   npx playwright test --ui
   ```

## Project Files

- `src/App.jsx` — Single-page checkout logic, validation, and confirmation UI
- `src/index.css` — Application styling
- `index.html` — HTML entry point (`<title>QuikCheck</title>`)
- `tests/checkout.spec.js` — Automated Playwright browser checks
- `playwright.config.js` — Playwright and dev server configuration
- `TEST_PLAN.md` — Prioritised checkout risks and exploratory check results (empty cart & rapid double-click)
