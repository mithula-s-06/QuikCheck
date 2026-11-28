import { expect, test } from '@playwright/test';

test.describe('Single-page checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Your Cart & Checkout' })).toBeVisible();
    await expect(page.getByTestId('empty-cart-message')).toBeVisible();
    await expect(page.getByTestId('order-total')).toHaveText('$0.00');
  });

  test('successful checkout produces an order confirmation with reference', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Baking tray to cart' }).click();
    await expect(page.getByTestId('cart-item-baking-tray')).toBeVisible();
    await expect(page.getByTestId('order-total')).toHaveText('$9.00');

    await page.getByRole('button', { name: 'Add Desk Lamp to cart' }).click();
    await expect(page.getByTestId('cart-item-desk-lamp')).toBeVisible();
    await expect(page.getByTestId('order-total')).toHaveText('$29.00');

    await page.getByLabel('Customer Name *').fill('Alex Rivera');
    await page.getByRole('button', { name: 'Place Order' }).click();

    const confirmation = page.getByTestId('order-confirmation');
    await expect(confirmation).toHaveCount(1);
    await expect(confirmation).toBeVisible();
    await expect(confirmation.getByRole('heading', { name: 'Order Confirmed' })).toBeVisible();
    await expect(confirmation).toContainText('Alex Rivera');
    await expect(confirmation).toContainText('$29.00');
    await expect(page.getByTestId('order-reference')).toHaveText(/^QC-[A-Z0-9]{6}$/);
    await expect(page.getByRole('button', { name: 'Order Placed' })).toBeDisabled();
  });

  test('missing required name blocks checkout and preserves entered cart state', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Baking tray to cart' }).click();
    await expect(page.getByTestId('line-total-baking-tray')).toHaveText('Line total: $9.00');
    await expect(page.getByTestId('order-total')).toHaveText('$9.00');

    await page.getByRole('button', { name: 'Place Order' }).click();

    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('Customer name is required.');
    await expect(page.getByTestId('order-confirmation')).toHaveCount(0);

    // Cart item and total remain preserved after blocked submission
    await expect(page.getByTestId('cart-item-baking-tray')).toBeVisible();
    await expect(
      page.getByRole('spinbutton', { name: 'Quantity for Baking tray' })
    ).toHaveValue('1');
    await expect(page.getByTestId('order-total')).toHaveText('$9.00');
  });

  test('quantity change and item removal update line and order totals exactly', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Baking tray to cart' }).click();
    await page.getByRole('button', { name: 'Add Desk Lamp to cart' }).click();
    await expect(page.getByTestId('order-total')).toHaveText('$29.00');

    const trayQtyInput = page.getByRole('spinbutton', {
      name: 'Quantity for Baking tray',
    });

    await page.getByRole('button', { name: 'Increase quantity for Baking tray' }).click();
    await expect(trayQtyInput).toHaveValue('2');
    await expect(page.getByTestId('line-total-baking-tray')).toHaveText('Line total: $18.00');
    await expect(page.getByTestId('order-total')).toHaveText('$38.00');

    await trayQtyInput.fill('3');
    await expect(page.getByTestId('line-total-baking-tray')).toHaveText('Line total: $27.00');
    await expect(page.getByTestId('order-total')).toHaveText('$47.00');

    await page.getByRole('button', { name: 'Decrease quantity for Desk Lamp' }).click();
    await expect(page.getByTestId('cart-item-desk-lamp')).toHaveCount(0);
    await expect(page.getByTestId('order-total')).toHaveText('$27.00');
  });
});
