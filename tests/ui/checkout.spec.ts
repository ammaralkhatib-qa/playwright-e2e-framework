import { test, expect } from '../../src/fixtures';
import { products } from '../../data/products';
import { validCustomer, checkoutValidationCases, TAX_RATE } from '../../data/checkout';
import { roundToCents, sum } from '../../src/utils/money';

test.describe('Checkout', () => {
  test(
    'completes an order end to end with correct totals',
    { tag: '@smoke' },
    async ({
      page,
      loggedInPage,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
      checkoutCompletePage,
    }) => {
      const chosen = [products.backpack, products.bikeLight];

      await test.step('add products and open the cart', async () => {
        await loggedInPage.addToCart(...chosen);
        await loggedInPage.header.openCart();
        await expect(cartPage.itemNames).toHaveText(chosen);
        await cartPage.checkoutButton.click();
      });

      await test.step('enter customer information', async () => {
        await checkoutInfoPage.submit(validCustomer);
        await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
      });

      await test.step('overview shows item total + 8% tax = total', async () => {
        await expect(checkoutOverviewPage.itemNames).toHaveText(chosen);
        const itemTotal = sum(await checkoutOverviewPage.getPrices());
        const expectedTax = roundToCents(itemTotal * TAX_RATE);

        expect(await checkoutOverviewPage.getSummary()).toEqual({
          itemTotal,
          tax: expectedTax,
          total: roundToCents(itemTotal + expectedTax),
        });
      });

      await test.step('finish the order', async () => {
        await checkoutOverviewPage.finishButton.click();
        await expect(checkoutCompletePage.header).toHaveText('Thank you for your order!');
        await expect(loggedInPage.header.cartBadge).toBeHidden();
      });

      await test.step('return to the catalogue with an empty cart', async () => {
        await checkoutCompletePage.backHomeButton.click();
        await expect(page).toHaveURL(/\/inventory\.html$/);
        await expect(loggedInPage.addToCartButton(products.backpack)).toBeVisible();
      });
    },
  );

  test.describe('customer information validation', () => {
    test.beforeEach(async ({ loggedInPage, cartPage }) => {
      await loggedInPage.addToCart(products.backpack);
      await loggedInPage.header.openCart();
      await cartPage.checkoutButton.click();
    });

    for (const { title, info, expectedError } of checkoutValidationCases) {
      test(
        `blocks continue: ${title}`,
        { tag: '@regression' },
        async ({ page, checkoutInfoPage }) => {
          await checkoutInfoPage.submit(info);

          await expect(checkoutInfoPage.errorMessage).toHaveText(expectedError);
          await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
        },
      );
    }
  });

  test(
    'totals are correct for every product in the catalogue',
    { tag: '@regression' },
    async ({ loggedInPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
      const allNames = await loggedInPage.getNames();
      const catalogueTotal = sum(await loggedInPage.getPrices());

      await loggedInPage.addToCart(...allNames);
      await loggedInPage.header.openCart();
      await cartPage.checkoutButton.click();
      await checkoutInfoPage.submit(validCustomer);

      const summary = await checkoutOverviewPage.getSummary();
      expect(summary.itemTotal).toBe(catalogueTotal);
      expect(summary.tax).toBe(roundToCents(catalogueTotal * TAX_RATE));
      expect(summary.total).toBe(roundToCents(summary.itemTotal + summary.tax));
    },
  );

  test(
    'cancelling on the overview keeps the cart',
    { tag: '@regression' },
    async ({ page, loggedInPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
      await loggedInPage.addToCart(products.boltTShirt);
      await loggedInPage.header.openCart();
      await cartPage.checkoutButton.click();
      await checkoutInfoPage.submit(validCustomer);

      await checkoutOverviewPage.cancelButton.click();

      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(loggedInPage.header.cartBadge).toHaveText('1');
    },
  );
});
