# Checkout Test Plan & Exploratory Results

## 1. Prioritised Checkout Risks

| Priority | Risk | Impact | Mitigation / Verification |
| --- | --- | --- | --- |
| **P0** | **Duplicate submission on rapid double-click** | Customer receives two order confirmations / duplicate charges. | Synchronous `useRef` guard (`orderSubmittedRef`) + immediate disabled button state (`Order Placed`). Verified manually via rapid `dblclick`. |
| **P0** | **Total calculation mismatch** | Line totals or order total drift due to floating-point math (`0.1 + 0.2`) or stale state after quantity edits/removals. | Integer-cent arithmetic (`priceCents * quantity`) formatted via `formatCents`. Covered by automated Playwright check #3. |
| **P0** | **Checkout succeeds with empty cart or blank required field** | Invalid/unfulfillable order confirmed without items or customer name. | Validation checks both `cartItems.length === 0` and `!customerName.trim()`. Covered by automated check #2 and manual empty-cart check. |
| **P1** | **Validation error wipes customer input** | Customer loses cart items or typed name after a blocked checkout attempt. | State preserved on validation failure. Covered by automated check #2 and manual empty-cart check. |
| **P2** | **Quantity input edge cases** | Removing item via `-` at qty `1` or clearing input while typing causes glitches or NaN totals. | `-` at qty `1` removes item; intermediate invalid input retains last valid integer quantity until blur. |

---

## 2. Automated Browser Checks (`tests/checkout.spec.js`)

Run with:
```bash
npm run test:e2e
```

| # | Test Name | What It Verifies | Latest Result |
| --- | --- | --- | --- |
| 1 | `successful checkout produces an order confirmation with reference` | Adding both products (`Baking tray` `$9.00` + `Desk Lamp` `$20.00` = `$29.00`), entering `Alex Rivera`, clicking `Place Order` produces 1 confirmation with `QC-XXXXXX` reference and disables submit (`Order Placed`). | **PASS** (662ms) |
| 2 | `missing required name blocks checkout and preserves entered cart state` | Adding `Baking tray` (`$9.00`) and submitting with blank name shows `Customer name is required.`, renders 0 confirmations, and preserves cart item, qty `1`, and `$9.00` total. | **PASS** (502ms) |
| 3 | `quantity change and item removal update line and order totals exactly` | Increasing `Baking tray` to `2` (`$18.00`, order `$38.00`) then `3` (`$27.00`, order `$47.00`), and decrementing `Desk Lamp` from `1` removes it and updates order total to `$27.00`. | **PASS** (593ms) |

Suite summary: **3 passed (5.4s)** against Vite dev server (`http://127.0.0.1:4173`) in headless Chromium. Structured results saved in `test-results/results.json`.

---

## 3. Manual / Exploratory Test Record

> **Environment note:** Desktop Chrome remote debugging (`DevToolsActivePort`) was not enabled in the local environment, so exploratory checks were executed in headless Chromium via Playwright against the live Vite dev server at `http://127.0.0.1:4173/`.

### Check A: Empty Cart Checkout Attempt
- **Steps:**
  1. Open `http://127.0.0.1:4173/` in a clean state.
  2. Confirm cart displays empty message (`Your cart is empty. Add an item from the product list to begin.`) and Order Total `$0.00`.
  3. Enter `Jamie Chen` into `Customer Name *` while leaving the cart empty.
  4. Click `Place Order`.
- **Expected Result:** Checkout is blocked, a clear empty-cart validation alert is displayed, `Jamie Chen` remains preserved in the input, and 0 order confirmations appear.
- **Actual Result:** **PASS.**
  - Alert displayed: `Your cart is empty. Add at least one item before placing an order.`
  - `Customer Name *` value preserved: `Jamie Chen`
  - Order confirmations rendered: `0`
  - Console / page errors: `None`

### Check B: Rapid Double-Click on Place Order
- **Steps:**
  1. From the state above (with `Jamie Chen` still entered), click `+ Add to Cart` for `Baking tray` (`$9.00`).
  2. Confirm Order Total updates to `$9.00`.
  3. Perform a rapid double-click (`dblclick`) on the `Place Order` button.
- **Expected Result:** Only one order confirmation and one order reference are produced; the submit button locks/disables so a second confirmation cannot be created.
- **Actual Result:** **PASS.**
  - Order confirmations rendered: `1`
  - Order Reference generated: `QC-HVVDRX`
  - Confirmation summary shown: `Thank you, Jamie Chen! Your order has been received.` / `Baking tray × 1 — $9.00` / `Total Charged: $9.00`
  - Submit button state after double-click: text `Order Placed`, `disabled: true`
  - Console / page errors: `None`

### Defects Found
- **None in the final verified build.**
